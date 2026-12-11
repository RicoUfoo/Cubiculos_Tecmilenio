# Brandon para la cinemática — modelado por piezas (una por "hueso") para que encaje en el rig de cinematica-brandon-jp.html
# Coordenadas: escribo todo en ejes de three.js (x, y arriba, z al frente) y convierto a Blender (x, -z, y).
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix, Euler

SALIDA = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "/tmp/blender/brandon"
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
T = lambda x, y, z: Vector((x, -z, y))

def material(nombre, color, rough=0.6, metal=0.0, sheen=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    return m
srgb = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4))
M = {
    "piel": material("Piel", srgb("e8bf9e"), 0.55),
    "pelo": material("Pelo", srgb("94704c"), 0.62),
    "chamarra": material("Chamarra", srgb("1d2335"), 0.55, 0.0),
    "polo": material("Polo", srgb("ecebe6"), 0.8),
    "pantalon": material("Pantalon", srgb("15171c"), 0.75),
    "tenis": material("Tenis", srgb("f1f0ec"), 0.6),
    "suela": material("Suela", srgb("cfcac0"), 0.8),
    "cierre": material("Cierre", srgb("c9ccd2"), 0.3, 1.0),
    "ojo": material("Ojo", srgb("f4f1ec"), 0.25),
    "iris": material("Iris", srgb("5a3b22"), 0.2),
    "ceja": material("Ceja", srgb("6b4b33"), 0.85),
    "labio": material("Labio", srgb("cf8f80"), 0.5),
    "boca": material("Boca", srgb("4a1a1a"), 0.6),
    "dientes": material("Dientes", srgb("f3efe6"), 0.3),
    "pupila": material("Pupila", srgb("0c0806"), 0.15),
}

import numpy as np
def piel_textura():                                                     # piel estilizada: variación de tono, poros finos y rubor en mejillas
    W, H = 1024, 512; rng = np.random.default_rng(4)
    u = np.linspace(0, 1, W)[None, :]; v = np.linspace(0, 1, H)[:, None]; base = np.array([0xec, 0xc6, 0xa8]) / 255.0          # en sRGB (así se guarda el PNG)
    g = rng.random((H // 32 + 2, W // 32 + 2)); yi = np.linspace(0, g.shape[0] - 2, H); xi = np.linspace(0, g.shape[1] - 2, W)
    y0 = yi.astype(int)[:, None]; x0 = xi.astype(int)[None, :]; fy = (yi % 1)[:, None]; fx = (xi % 1)[None, :]
    manchas = (g[y0, x0] * (1 - fx) * (1 - fy) + g[y0, x0 + 1] * fx * (1 - fy) + g[y0 + 1, x0] * (1 - fx) * fy + g[y0 + 1, x0 + 1] * fx * fy) - 0.5
    poros = rng.random((H, W)) - 0.5
    mejilla = sum(np.exp(-(((u - 0.75 - du) ** 2) / 0.0012 + ((v - 0.42) ** 2) / 0.0025)) for du in (-0.06, 0.06))
    img = np.empty((H, W, 4), np.float32)
    for c in range(3): img[..., c] = base[c] * (1 + 0.07 * manchas + 0.035 * poros) + (0.035 if c == 0 else -0.01) * mejilla
    for _ in range(25):                                                 # imperfecciones chiquitas (lunarcitos/rojeces) en mejillas y barbilla
        cu = 0.75 + rng.normal(0, 0.06); cv = 0.38 + abs(rng.normal(0, 0.07)); rr = 2 + rng.random() * 3
        d = np.exp(-(((u - cu) * W) ** 2 + ((v - cv) * H) ** 2) / (rr * rr)); img[..., 0] -= 0.03 * d; img[..., 1] -= 0.05 * d; img[..., 2] -= 0.05 * d
    img[..., 3] = 1; im = bpy.data.images.new("PielB", W, H); im.pixels = np.clip(img, 0, 1).ravel(); im.filepath_raw = "/tmp/blender/piel_brandon.png"; im.file_format = "PNG"; im.save()
    m = bpy.data.materials.new("PielTexB"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.52; return m
M["pielTex"] = piel_textura()

# ---------------- esqueleto de empties (mismas medidas que humano() en la cinemática) ----------------
def vacio(nombre, padre, off):
    e = bpy.data.objects.new(nombre, None); esc.collection.objects.link(e); e.empty_display_size = 0.04
    if padre: e.parent = padre
    e.location = T(*off); return e
raiz = vacio("raiz", None, (0, 0, 0)); cadera = vacio("cadera", raiz, (0, 0.98, 0)); pecho = vacio("pecho", cadera, (0, 0.1, 0)); cabeza = vacio("cabeza", pecho, (0, 0.64, 0))
J = {"raiz": raiz, "cadera": cadera, "pecho": pecho, "cabeza": cabeza}
for lado, s in (("I", -1), ("D", 1)):
    h = vacio("hombro" + lado, pecho, (s * 0.27, 0.46, 0)); c = vacio("codo" + lado, h, (0, -0.3, 0)); m = vacio("mano" + lado, c, (0, -0.27, 0))
    mu = vacio("muslo" + lado, cadera, (s * 0.1, 0, 0)); r = vacio("rodilla" + lado, mu, (0, -0.45, 0)); p = vacio("pie" + lado, r, (0, -0.45, 0))
    J.update({"hombro" + lado: h, "codo" + lado: c, "mano" + lado: m, "muslo" + lado: mu, "rodilla" + lado: r, "pie" + lado: p})

# ---------------- herramientas de modelado ----------------
# Las formas orgánicas se hacen con METABALLS (se funden suavecito como plastilina); los detalles chiquitos con cajas.
K = 0.565                                   # con rigidez 2, una metaball sale al 56.5 % de su radio (calibrado)
class Hacer:
    def __init__(s, mb=None, bm=None): s.mb, s.bm = mb, bm
    def elipsoide(s, c, r, rot=(0, 0, 0), seg=20, anillos=14):
        if s.mb is not None:
            e = s.mb.elements.new(type="ELLIPSOID"); R = max(r); e.radius = R / K; e.stiffness = 2.0
            e.size_x, e.size_y, e.size_z = r[0] / R, r[2] / R, r[1] / R; e.co = T(*c); e.rotation = Euler((rot[0], -rot[2], rot[1])).to_quaternion(); return
        v = bmesh.ops.create_uvsphere(s.bm, u_segments=seg, v_segments=anillos, radius=1.0)["verts"]
        bmesh.ops.scale(s.bm, vec=(r[0], r[2], r[1]), verts=v)
        if any(rot): bmesh.ops.rotate(s.bm, cent=(0, 0, 0), matrix=Euler((rot[0], -rot[2], rot[1])).to_matrix(), verts=v)
        bmesh.ops.translate(s.bm, vec=T(*c), verts=v)
    def cilindro(s, y0, y1, r0, r1, c=(0, 0), esc_z=1.0):
        if s.mb is not None:
            e = s.mb.elements.new(type="CAPSULE"); e.radius = (r0 + r1) / 2 / K; e.stiffness = 2.0; e.size_x = abs(y1 - y0) / 2; e.size_y = esc_z; e.size_z = 1
            e.co = T(c[0], (y0 + y1) / 2, c[1]); e.rotation = Euler((0, math.pi / 2, 0)).to_quaternion(); return
        v = bmesh.ops.create_cone(s.bm, cap_ends=True, segments=20, radius1=r0, radius2=r1, depth=abs(y1 - y0))["verts"]
        bmesh.ops.scale(s.bm, vec=(1, esc_z, 1), verts=v); bmesh.ops.translate(s.bm, vec=T(c[0], (y0 + y1) / 2, c[1]), verts=v)
    def segmento(s, p0, p1, r):                       # cápsula de metaball (o tubo, si no hay metaballs) entre dos puntos (ejes three)
        a, b = T(*p0), T(*p1); d = b - a
        if s.mb is None:
            v = bmesh.ops.create_cone(s.bm, cap_ends=True, segments=8, radius1=r, radius2=r, depth=d.length + r)["verts"]
            bmesh.ops.rotate(s.bm, cent=(0, 0, 0), matrix=Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix(), verts=v); bmesh.ops.translate(s.bm, vec=(a + b) / 2, verts=v); return
        e = s.mb.elements.new(type="CAPSULE"); e.radius = r / K; e.stiffness = 2.0
        e.size_x = max(d.length / 2, 1e-4); e.co = (a + b) / 2; e.rotation = Vector((1, 0, 0)).rotation_difference(d.normalized())
    def caja(s, c, tam, rot=(0, 0, 0)):
        v = bmesh.ops.create_cube(s.bm, size=1.0)["verts"]; bmesh.ops.scale(s.bm, vec=(tam[0], tam[2], tam[1]), verts=v)
        if any(rot): bmesh.ops.rotate(s.bm, cent=(0, 0, 0), matrix=Euler((rot[0], -rot[2], rot[1])).to_matrix(), verts=v)
        bmesh.ops.translate(s.bm, vec=T(*c), verts=v)

def pieza(nombre, junta, mat, construir, res=None, diezmar=None, off=(0, 0, 0), restar=None, suave=0):
    dg = bpy.context.evaluated_depsgraph_get()
    if res:                                   # metaballs -> malla
        mb = bpy.data.metaballs.new(nombre + "_mb"); mb.resolution = res; mb.threshold = 0.6; construir(Hacer(mb=mb))
        tmp = bpy.data.objects.new(nombre + "_mb", mb); esc.collection.objects.link(tmp); dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(dg)); bpy.data.objects.remove(tmp)
    else:
        bm = bmesh.new(); construir(Hacer(bm=bm)); me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nombre, me); esc.collection.objects.link(ob); ob.parent = J[junta]; ob.location = T(*off)
    ayudantes = []
    if restar:
        for c, r in restar:
            bh = bmesh.new(); Hacer(bm=bh).elipsoide(c, r, seg=32, anillos=20); mh = bpy.data.meshes.new("h"); bh.to_mesh(mh); bh.free()
            oh = bpy.data.objects.new("h", mh); esc.collection.objects.link(oh); oh.parent = ob.parent; oh.location = ob.location
            b = ob.modifiers.new("hueco", "BOOLEAN"); b.operation = "DIFFERENCE"; b.object = oh; b.solver = "EXACT"; ayudantes.append(oh)
    if suave: sm = ob.modifiers.new("alisar", "SMOOTH"); sm.factor = 0.5; sm.iterations = suave
    if diezmar: d = ob.modifiers.new("ligero", "DECIMATE"); d.ratio = diezmar
    if ob.modifiers:
        dg = bpy.context.evaluated_depsgraph_get(); final = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = final
    ob.data.name = nombre; ob.data.materials.clear(); ob.data.materials.append(M[mat])
    for p in ob.data.polygons: p.use_smooth = True
    for oh in ayudantes: bpy.data.objects.remove(oh)
    return ob

# ---------------- CABEZA esculpida (esfera deformada: lisa, simétrica en X, sin pellizcos) ----------------
OJO_Y, OJO_X, OJO_Z = 0.122, 0.046, 0.113
def clamp01(v): return max(0.0, min(1.0, v))
def perfil(y, tabla):
    for (y0, v0), (y1, v1) in zip(tabla, tabla[1:]):
        if y0 <= y <= y1: return v0 + (v1 - v0) * (y - y0) / (y1 - y0)
    return tabla[0][1] if y < tabla[0][0] else tabla[-1][1]
ANCHO = [(-1.0, 0.56), (-0.94, 0.72), (-0.84, 0.86), (-0.7, 0.92), (-0.5, 0.93), (-0.3, 0.97), (0.0, 1.0), (1.0, 1.0)]   # mandíbula cuadrada y marcada
def cabeza_b(h):
    bm = h.bm; ret = bmesh.ops.create_uvsphere(bm, u_segments=80, v_segments=60, radius=1.0, calc_uvs=True)
    for v in ret["verts"]:
        x, y, z = v.co.x, v.co.z, -v.co.y
        frente = clamp01((z + 0.35) / 1.3)
        sx = 1 - (1 - perfil(y, ANCHO)) * (0.45 + 0.55 * frente)
        sx *= 1 + 0.035 * math.exp(-((y + 0.1) / 0.17) ** 2)              # pómulos
        sx *= 1 - 0.045 * math.exp(-((y + 0.42) / 0.1) ** 2) * frente + 0.045 * math.exp(-((y + 0.74) / 0.08) ** 2)   # mejilla hundida bajo el pómulo y ángulo de la mandíbula
        sz = 1 - 0.06 * max(0.0, -y) ** 1.4
        hocico = 0.012 * math.exp(-((y + 0.5) / 0.22) ** 2) * frente ** 2
        adelante = 0.022 * clamp01((-y - 0.62) / 0.3) * frente ** 1.5 + hocico   # barbilla fuerte
        v.co = T(x * 0.118 * sx, (0.128 + y * 0.165) if y < 0 else (0.128 + y * 0.155), z * 0.14 * sz + adelante - 0.012)
pieza("B_cabeza", "cabeza", "pielTex", cabeza_b,
      restar=[((s * OJO_X, OJO_Y, OJO_Z + 0.01), (0.021, 0.0145, 0.018)) for s in (-1, 1)] + [((0, 0.037, 0.12), (0.018, 0.0032, 0.0065))])
def cuello_b(bm): bm.cilindro(-0.12, -0.01, 0.05, 0.048, c=(0, -0.02))
pieza("B_cuello", "cabeza", "pielTex", cuello_b)
def nariz_b(bm):                                                        # volumen natural (sobre todo de perfil)
    bm.elipsoide((0, 0.1, 0.124), (0.0095, 0.03, 0.011), rot=(-0.32, 0, 0))
    bm.elipsoide((0, 0.075, 0.137), (0.0145, 0.0128, 0.0138))
    for s in (-1, 1): bm.elipsoide((s * 0.0135, 0.0695, 0.127), (0.0088, 0.0082, 0.0088))
pieza("B_nariz", "cabeza", "pielTex", nariz_b, res=0.002, diezmar=0.55)
def fosas_b(bm):
    for s in (-1, 1): bm.elipsoide((s * 0.0072, 0.0632, 0.133), (0.0036, 0.002, 0.004), seg=10, anillos=6)
pieza("B_fosas", "cabeza", "boca", fosas_b)
def orejas_b(bm):
    for s in (-1, 1): bm.elipsoide((s * 0.119, 0.105, -0.01), (0.013, 0.031, 0.021), rot=(0, s * 0.3, 0)); bm.elipsoide((s * 0.123, 0.095, 0.0), (0.006, 0.012, 0.01))
pieza("B_orejas", "cabeza", "pielTex", orejas_b, res=0.0025, diezmar=0.5)
for lado, s in (("I", -1), ("D", 1)):
    def ojo_b(bm): bm.elipsoide((0, 0, 0), (0.0152, 0.0152, 0.0152), seg=18, anillos=12)
    o = pieza("B_ojo" + lado, "cabeza", "ojo", ojo_b, off=(s * OJO_X, OJO_Y, OJO_Z))
    def iris_b(bm): bm.elipsoide((0, -0.001, 0.0112), (0.0104, 0.0104, 0.0052), seg=16, anillos=8)
    ir = pieza("B_iris" + lado, "cabeza", "iris", iris_b); ir.parent = o; ir.location = (0, 0, 0)
    def pupila_b(bm): bm.elipsoide((0, -0.001, 0.0152), (0.0047, 0.0047, 0.0022), seg=12, anillos=6)
    pu = pieza("B_pupila" + lado, "cabeza", "pupila", pupila_b); pu.parent = o; pu.location = (0, 0, 0)
    def parpado_b(h):                                                   # párpado de arriba: tapa un poco el ojo → mirada tranquila
        r = bmesh.ops.create_uvsphere(h.bm, u_segments=28, v_segments=16, radius=0.0172)
        bmesh.ops.delete(h.bm, geom=[v for v in r["verts"] if v.co.z < 0.0032 or v.co.y > 0.006], context="VERTS")
        bmesh.ops.rotate(h.bm, cent=(0, 0, 0), matrix=Euler((0.2, 0, 0)).to_matrix(), verts=h.bm.verts[:])
    pa = pieza("B_parpado" + lado, "cabeza", "pielTex", parpado_b); pa.parent = o; pa.location = (0, 0, 0)
    def pestana_b(h):                                                   # línea de pestañas en el borde del párpado (define la mirada)
        rr, yy = 0.0176, 0.0032; pts = []
        for k in range(13):
            a = -1.25 + 2.5 * k / 12; xx = rr * math.sin(a) * 0.97; zz = math.sqrt(max(0.0, rr * rr - xx * xx - yy * yy)); pts.append((xx, yy, zz))
        for p0, p1 in zip(pts, pts[1:]): h.segmento(p0, p1, 0.0011)
        bmesh.ops.rotate(h.bm, cent=(0, 0, 0), matrix=Euler((0.2, 0, 0)).to_matrix(), verts=h.bm.verts[:])
    pe = pieza("B_pestana" + lado, "cabeza", "pupila", pestana_b); pe.parent = o; pe.location = (0, 0, 0)
    def ceja_b(bm):                                                     # ceja suave: arco natural, fina hacia afuera
        pts = [(-s * 0.022, -0.002, 0.003), (-s * 0.009, 0.0015, 0.003), (s * 0.006, 0.0025, 0.0015), (s * 0.019, 0.0005, -0.003), (s * 0.028, -0.004, -0.008)]
        rad = [0.0042, 0.0045, 0.0042, 0.0035, 0.0025]
        for k in range(len(pts) - 1): bm.segmento(pts[k], pts[k + 1], rad[k])
    pieza("B_ceja" + lado, "cabeza", "ceja", ceja_b, res=0.0013, diezmar=0.5, off=(s * 0.046, 0.152, 0.126))
# boca sin labios: una línea con las comisuras un poquito arriba (sonrisa leve); se abre al hablar
def boca_b(bm):
    bm.elipsoide((0, 0, 0), (0.0145, 0.0016, 0.0045), seg=16, anillos=8)
    for s in (-1, 1): bm.elipsoide((s * 0.0135, 0.0012, -0.0006), (0.008, 0.0013, 0.004), rot=(0, 0, s * 0.3), seg=12, anillos=6)
boca = pieza("B_boca", "cabeza", "boca", boca_b, off=(0, 0.037, 0.113))
def dientes_b(bm): bm.elipsoide((0, 0.0008, 0.0012), (0.013, 0.0009, 0.003), seg=12, anillos=6)
dn = pieza("B_dientes", "cabeza", "dientes", dientes_b); dn.parent = boca; dn.location = (0, 0, 0)

# ---------------- PELO: castaño claro, volumen arriba y fleco barrido de lado ----------------
def pelo_b(bm):
    bm.elipsoide((0, 0.155, -0.025), (0.126, 0.112, 0.143))              # casco
    bm.elipsoide((0, 0.09, -0.092), (0.114, 0.09, 0.066))                # nuca
    bm.elipsoide((0, 0.222, 0.0), (0.095, 0.04, 0.105))                 # volumen de arriba
    bm.elipsoide((0.02, 0.232, 0.05), (0.07, 0.032, 0.07), rot=(0.2, 0, -0.1))
    for s in (-1, 1): bm.elipsoide((s * 0.121, 0.155, -0.02), (0.016, 0.05, 0.065))   # patillas
    bm.elipsoide((-0.04, 0.215, 0.115), (0.07, 0.028, 0.05), rot=(0.5, 0, 0.25))    # fleco
    bm.elipsoide((0.02, 0.205, 0.125), (0.065, 0.026, 0.046), rot=(0.55, 0, 0.35))
    bm.elipsoide((0.068, 0.19, 0.118), (0.05, 0.024, 0.042), rot=(0.55, 0, 0.5))
    bm.elipsoide((0.1, 0.175, 0.095), (0.035, 0.028, 0.04), rot=(0.4, 0, 0.6))
    import random; random.seed(7)
    for i in range(22):                                                    # mechones
        a = -2.4 + i * 0.22; rad = 0.12 + random.random() * 0.008; y = 0.185 + random.random() * 0.055
        bm.elipsoide((math.sin(a) * rad * 0.85, y, math.cos(a) * rad * 0.8 - 0.01), (0.026, 0.016, 0.07), rot=(0.9, a + 0.6, 0.3))
pieza("B_pelo", "cabeza", "pelo", pelo_b, res=0.006, diezmar=0.28, suave=1,
      restar=[((0, 0.03, 0.11), (0.17, 0.15, 0.12)), ((0.135, 0.07, -0.01), (0.05, 0.075, 0.08)), ((-0.135, 0.07, -0.01), (0.05, 0.075, 0.08))])                    # despeja la cara

# ---------------- TORSO: chamarra azul marino abierta + polo blanca con cierre ----------------
def chamarra_b(bm):
    bm.elipsoide((0, 0.32, 0), (0.185, 0.28, 0.112))
    bm.elipsoide((0, 0.07, 0), (0.17, 0.12, 0.105))
    for s in (-1, 1):
        bm.elipsoide((s * 0.2, 0.465, 0), (0.07, 0.05, 0.075))                         # hombros
        bm.elipsoide((s * 0.075, 0.43, 0.092), (0.04, 0.14, 0.025), rot=(0.1, 0, s * -0.25))   # solapas
    bm.elipsoide((0, 0.565, -0.03), (0.11, 0.055, 0.09))                             # cuello de la chamarra
pieza("B_chamarra", "pecho", "chamarra", chamarra_b, res=0.008, diezmar=0.28, suave=1,
      restar=[((0, 0.42, 0.14), (0.055, 0.2, 0.055))])                               # abertura del frente
def polo_b(bm):
    bm.elipsoide((0, 0.39, 0.04), (0.08, 0.2, 0.07))
    for s in (-1, 1): bm.elipsoide((s * 0.04, 0.565, 0.065), (0.045, 0.03, 0.012), rot=(-0.6, 0, s * 0.5))   # cuello de la polo
pieza("B_polo", "pecho", "polo", polo_b, res=0.006, diezmar=0.28)
def cierre_b(bm):
    bm.caja((0, 0.505, 0.11), (0.007, 0.1, 0.006)); bm.caja((0, 0.458, 0.114), (0.013, 0.018, 0.006))
pieza("B_cierre", "pecho", "cierre", cierre_b)
def cadera_b(bm):
    bm.elipsoide((0, 0.0, 0), (0.175, 0.11, 0.115)); bm.elipsoide((0, -0.06, 0.01), (0.14, 0.07, 0.1))
pieza("B_cadera", "cadera", "pantalon", cadera_b, res=0.01, diezmar=0.28)

# ---------------- BRAZOS ----------------
for lado, s in (("I", -1), ("D", 1)):
    def manga_b(bm): bm.elipsoide((0, -0.01, 0), (0.06, 0.065, 0.062)); bm.cilindro(-0.29, -0.03, 0.054, 0.054)
    pieza("B_manga" + lado, "hombro" + lado, "chamarra", manga_b, res=0.008, diezmar=0.28)
    def ante_b(bm): bm.elipsoide((0, 0, 0), (0.05, 0.045, 0.05)); bm.cilindro(-0.235, -0.02, 0.047, 0.047); bm.elipsoide((0, -0.235, 0), (0.054, 0.028, 0.054))
    pieza("B_antebrazo" + lado, "codo" + lado, "chamarra", ante_b, res=0.008, diezmar=0.28)
    def mano_b(bm):
        bm.cilindro(-0.03, 0.015, 0.027, 0.027)                                       # muñeca
        bm.elipsoide((0, -0.06, 0.0), (0.021, 0.046, 0.042))                          # palma
        for i, z in enumerate((-0.028, -0.009, 0.01, 0.028)):                         # dedos medio cerrados
            l = (0.024, 0.028, 0.027, 0.022)[i]
            bm.elipsoide((-s * 0.006, -0.106, z), (0.011, l, 0.0105), rot=(0, 0, -s * 0.35))
            bm.elipsoide((-s * 0.021, -0.128, z), (0.0105, 0.017, 0.01), rot=(0, 0, -s * 1.0))
        bm.elipsoide((-s * 0.012, -0.055, 0.045), (0.011, 0.028, 0.012), rot=(0.6, 0, -s * 0.3))   # pulgar
    pieza("B_mano" + lado, "mano" + lado, "piel", mano_b, res=0.003, diezmar=0.28)

# ---------------- PIERNAS Y TENIS ----------------
    def muslo_b(bm): bm.elipsoide((0, -0.02, 0), (0.08, 0.07, 0.08)); bm.cilindro(-0.43, -0.04, 0.072, 0.072)
    pieza("B_muslo" + lado, "muslo" + lado, "pantalon", muslo_b, res=0.009, diezmar=0.28)
    def espinilla_b(bm): bm.elipsoide((0, 0, 0), (0.064, 0.05, 0.064)); bm.cilindro(-0.42, -0.02, 0.06, 0.06)
    pieza("B_espinilla" + lado, "rodilla" + lado, "pantalon", espinilla_b, res=0.009, diezmar=0.28)
    def tenis_b(bm):
        bm.elipsoide((0, -0.03, 0.045), (0.05, 0.045, 0.12)); bm.elipsoide((0, -0.01, -0.03), (0.048, 0.055, 0.058)); bm.elipsoide((0, 0.0, 0.02), (0.04, 0.035, 0.06))
    pieza("B_tenis" + lado, "pie" + lado, "tenis", tenis_b, res=0.005, diezmar=0.28)
    def suela_b(bm): bm.elipsoide((0, -0.072, 0.045), (0.056, 0.02, 0.135))
    pieza("B_suela" + lado, "pie" + lado, "suela", suela_b, res=0.005, diezmar=0.28)

tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in esc.objects if o.type == "MESH")
print("TRIANGULOS", tris)
bpy.ops.wm.save_as_mainfile(filepath=SALIDA + ".blend")
bpy.ops.export_scene.gltf(filepath=SALIDA + ".glb", export_format="GLB", export_apply=True, export_yup=True, export_animations=False)
print("OK")
