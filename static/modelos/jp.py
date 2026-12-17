# JP para la cinemática — modelado por piezas (una por "hueso") para que encaje en el rig de cinematica-brandon-jp.html
# Coordenadas: escribo todo en ejes de three.js (x, y arriba, z al frente) y convierto a Blender (x, -z, y).
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix, Euler

SALIDA = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "/tmp/blender/jp"
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
T = lambda x, y, z: Vector((x, -z, y))

def material(nombre, color, rough=0.6, metal=0.0, sheen=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    return m
srgb = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4))
M = {
    "piel": material("PielJP", srgb("e2ba9e"), 0.52),
    "pelo": material("PeloJP", srgb("2b1e17"), 0.55),
    "barba": material("BarbaJP", srgb("6e5040"), 0.95),
    "playera": material("Playera", srgb("1a1a1c"), 0.85),
    "estampado": material("Estampado", srgb("5b5d63"), 0.7),
    "jeans": material("Jeans", srgb("5f84ad"), 0.85),
    "costura": material("Cinturon", srgb("3a2a20"), 0.5),
    "tenis": material("TenisJP", srgb("18181a"), 0.55),
    "suela": material("SuelaJP", srgb("2c2c2e"), 0.8),
    "armazon": material("Armazon", srgb("0e0e10"), 0.3, 0.0),
    "ojo": material("OjoJP", srgb("f2eee8"), 0.25),
    "iris": material("IrisJP", srgb("2e1c12"), 0.2),
    "pupila": material("PupilaJP", srgb("0a0705"), 0.15),
    "ceja": material("CejaJP", srgb("22170f"), 0.85),
    "labio": material("LabioJP", srgb("cf9084"), 0.5),
    "boca": material("BocaJP", srgb("3e1515"), 0.6),
    "dientes": material("DientesJP", srgb("f1ece2"), 0.3),
}
mica = bpy.data.materials.new("Mica"); mica.use_nodes = True; bm_ = mica.node_tree.nodes["Principled BSDF"]
bm_.inputs["Base Color"].default_value = (*srgb("8f8cff"), 1); bm_.inputs["Roughness"].default_value = 0.02; bm_.inputs["Alpha"].default_value = 0.22
try: mica.surface_render_method = "BLENDED"
except Exception: mica.blend_method = "BLEND"
M["mica"] = mica
import numpy as np
def piel_textura():                                                     # piel estilizada: variación de tono, poros finos y rubor en mejillas
    W, H = 1024, 512; rng = np.random.default_rng(4)
    u = np.linspace(0, 1, W)[None, :]; v = np.linspace(0, 1, H)[:, None]; base = np.array([0xe2, 0xba, 0x9e]) / 255.0          # en sRGB (así se guarda el PNG)
    g = rng.random((H // 32 + 2, W // 32 + 2)); yi = np.linspace(0, g.shape[0] - 2, H); xi = np.linspace(0, g.shape[1] - 2, W)
    y0 = yi.astype(int)[:, None]; x0 = xi.astype(int)[None, :]; fy = (yi % 1)[:, None]; fx = (xi % 1)[None, :]
    manchas = (g[y0, x0] * (1 - fx) * (1 - fy) + g[y0, x0 + 1] * fx * (1 - fy) + g[y0 + 1, x0] * (1 - fx) * fy + g[y0 + 1, x0 + 1] * fx * fy) - 0.5
    poros = rng.random((H, W)) - 0.5
    mejilla = sum(np.exp(-(((u - 0.75 - du) ** 2) / 0.0012 + ((v - 0.42) ** 2) / 0.0025)) for du in (-0.06, 0.06))
    img = np.empty((H, W, 4), np.float32)
    for c in range(3): img[..., c] = base[c] * (1 + 0.07 * manchas + 0.035 * poros) + (0.035 if c == 0 else -0.01) * mejilla
    for _ in range(70):                                                 # imperfecciones chiquitas (lunarcitos/rojeces) en mejillas y barbilla
        cu = 0.75 + rng.normal(0, 0.06); cv = 0.38 + abs(rng.normal(0, 0.07)); rr = 2 + rng.random() * 3
        d = np.exp(-(((u - cu) * W) ** 2 + ((v - cv) * H) ** 2) / (rr * rr)); img[..., 0] -= 0.03 * d; img[..., 1] -= 0.05 * d; img[..., 2] -= 0.05 * d
    img[..., 3] = 1; im = bpy.data.images.new("PielJP", W, H); im.pixels = np.clip(img, 0, 1).ravel(); im.filepath_raw = "/tmp/blender/piel_jp.png"; im.file_format = "PNG"; im.save()
    m = bpy.data.materials.new("PielTexJP"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; nt.links.new(t.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.52; return m
M["pielTex"] = piel_textura()
M["pielNariz"] = M["pielTex"].copy(); M["pielNariz"].node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.3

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

# ---------------- CABEZA: cara más redonda, quijada ancha ----------------
OJO_Y, OJO_X, OJO_Z = 0.122, 0.044, 0.11
def clamp01(v): return max(0.0, min(1.0, v))
def perfil(y, tabla):                                                   # interpolación lineal por tramos
    for (y0, v0), (y1, v1) in zip(tabla, tabla[1:]):
        if y0 <= y <= y1: return v0 + (v1 - v0) * (y - y0) / (y1 - y0)
    return tabla[0][1] if y < tabla[0][0] else tabla[-1][1]
ANCHO = [(-1.0, 0.6), (-0.92, 0.75), (-0.8, 0.86), (-0.6, 0.94), (-0.4, 0.98), (-0.2, 1.0), (0.0, 1.0), (1.0, 1.0)]   # redondeada y suave   # quijada marcada → barbilla
def cabeza_b(h):                                                       # cabeza esculpida: pómulos, mandíbula marcada y barbilla definida
    bm = h.bm; ret = bmesh.ops.create_uvsphere(bm, u_segments=80, v_segments=60, radius=1.0, calc_uvs=True)
    for v in ret["verts"]:
        x, y, z = v.co.x, v.co.z, -v.co.y
        frente = clamp01((z + 0.35) / 1.3)
        sx = 1 - (1 - perfil(y, ANCHO)) * (0.45 + 0.55 * frente)
        sx *= 1 + 0.055 * math.exp(-((y + 0.25) / 0.24) ** 2)            # mejillas rellenas (sin papada)
        sz = 1 - 0.06 * max(0.0, -y) ** 1.4
        hocico = 0.012 * math.exp(-((y + 0.5) / 0.22) ** 2) * frente ** 2  # boca y nariz un poco hacia adelante
        adelante = 0.018 * clamp01((-y - 0.6) / 0.35) * frente + hocico
        v.co = T(x * 0.12 * sx, (0.128 + y * 0.168) if y < 0 else (0.128 + y * 0.148), z * 0.138 * sz + adelante - 0.012)
pieza("B_cabeza", "cabeza", "pielTex", cabeza_b,
      restar=[((s * OJO_X, OJO_Y, OJO_Z + 0.01), (0.022, 0.015, 0.018)) for s in (-1, 1)] + [((0, 0.037, 0.113), (0.016, 0.0032, 0.006))])
def nariz_b(bm):
    bm.elipsoide((0, 0.1, 0.121), (0.009, 0.026, 0.011), rot=(-0.3, 0, 0))
    bm.elipsoide((0, 0.077, 0.131), (0.0155, 0.0135, 0.0145))
    for s in (-1, 1): bm.elipsoide((s * 0.0135, 0.0705, 0.123), (0.0085, 0.008, 0.0085))
pieza("J_nariz", "cabeza", "pielNariz", nariz_b, res=0.002, diezmar=0.55)
def fosas_b(bm):
    for s in (-1, 1): bm.elipsoide((s * 0.0075, 0.0645, 0.128), (0.0038, 0.0021, 0.0042), seg=10, anillos=6)
pieza("J_fosas", "cabeza", "boca", fosas_b)
def orejas_b(bm):
    for s in (-1, 1): bm.elipsoide((s * 0.118, 0.112, -0.012), (0.013, 0.032, 0.022), rot=(0, s * 0.3, 0)); bm.elipsoide((s * 0.122, 0.1, -0.0), (0.006, 0.012, 0.01))
pieza("J_orejas", "cabeza", "pielTex", orejas_b, res=0.0025, diezmar=0.5)
for lado, s in (("I", -1), ("D", 1)):
    def ojo_b(bm): bm.elipsoide((0, 0, 0), (0.0158, 0.0158, 0.0158), seg=18, anillos=12)
    o = pieza("B_ojo" + lado, "cabeza", "ojo", ojo_b, off=(s * OJO_X, OJO_Y, OJO_Z))
    def iris_b(bm): bm.elipsoide((0, 0, 0.0118), (0.0105, 0.0105, 0.0052), seg=16, anillos=8)
    ir = pieza("B_iris" + lado, "cabeza", "iris", iris_b); ir.parent = o; ir.location = (0, 0, 0)
    def pupila_b(bm): bm.elipsoide((0, 0, 0.0158), (0.0052, 0.0052, 0.0024), seg=12, anillos=6)
    pu = pieza("B_pupila" + lado, "cabeza", "pupila", pupila_b); pu.parent = o; pu.location = (0, 0, 0)
    def parpado_b(h):
        r = bmesh.ops.create_uvsphere(h.bm, u_segments=24, v_segments=14, radius=0.0195)
        bmesh.ops.delete(h.bm, geom=[v for v in r["verts"] if v.co.z < 0.006 or v.co.y > 0.01], context="VERTS")
        bmesh.ops.rotate(h.bm, cent=(0, 0, 0), matrix=Euler((0.35, 0, 0)).to_matrix(), verts=h.bm.verts[:])
    pa = pieza("B_parpado" + lado, "cabeza", "pielTex", parpado_b); pa.parent = o; pa.location = (0, 0, 0)
    def ceja_b(bm):                                                  # arco: grueso adentro, fino afuera
        pts = [(-s * 0.024, -0.001, 0.004), (-s * 0.01, 0.0015, 0.004), (s * 0.006, 0.0025, 0.002), (s * 0.02, 0.001, -0.003), (s * 0.03, -0.003, -0.008)]
        rad = [0.0068, 0.0072, 0.0068, 0.0058, 0.0042]
        for k in range(len(pts) - 1): bm.segmento(pts[k], pts[k + 1], rad[k])
    pieza("B_ceja" + lado, "cabeza", "ceja", ceja_b, res=0.0015, diezmar=0.5, off=(s * 0.047, 0.152, 0.126))
def cuello_b(bm): bm.cilindro(-0.12, -0.005, 0.05, 0.048, c=(0, -0.02))     # cuello aparte: no se funde con la quijada
pieza("J_cuello", "cabeza", "piel", cuello_b)
def boca_b(bm): bm.elipsoide((0, 0, 0), (0.0145, 0.0022, 0.004), seg=16, anillos=8)
boca = pieza("B_boca", "cabeza", "boca", boca_b, off=(0, 0.038, 0.108))
def dientes_b(bm): bm.elipsoide((0, 0.0009, 0.0006), (0.011, 0.0009, 0.003), seg=12, anillos=6)
dn = pieza("B_dientes", "cabeza", "dientes", dientes_b); dn.parent = boca; dn.location = (0, 0, 0)
def labsup_b(bm):                                                    # labios chiquitos y suaves; las comisuras suben un poquito (sonrisa leve)
    for s in (-1, 1): bm.elipsoide((s * 0.007, 0.0004, 0), (0.0095, 0.0028, 0.0034), rot=(0, 0, s * 0.22))
pieza("B_labioSup", "cabeza", "labio", labsup_b, res=0.0009, diezmar=0.5, off=(0, 0.0418, 0.1095))
def labinf_b(bm): bm.elipsoide((0, 0, 0), (0.0125, 0.0036, 0.0042), seg=18, anillos=10)
pieza("B_labioInf", "cabeza", "labio", labinf_b, off=(0, 0.0335, 0.109))

# ---------------- BARBA: quitada (JP va sin barba) ----------------
CC, CR = Vector((0, 0.128, -0.012)), Vector((0.12, 0.148, 0.14))

# ---------------- PELO negro corto, un poco despeinado ----------------
def dirEA(e, a): e, a = math.radians(e), math.radians(a); return Vector((math.cos(e) * math.sin(a), math.sin(e), math.cos(e) * math.cos(a)))
def sobreCraneo(d, off):
    d = d.normalized(); p = Vector((CC.x + CR.x * d.x, CC.y + CR.y * d.y, CC.z + CR.z * d.z)); n = Vector((d.x / CR.x, d.y / CR.y, d.z / CR.z)).normalized(); return p + n * off
def mechon(bm, e0, a0, e1, a1, grosor, r0, r1, alto=1.0, pasos=8):
    d0, d1 = dirEA(e0, a0), dirEA(e1, a1); dm = (d0 + d1 + Vector((0, alto, 0))).normalized(); prev = None
    for k in range(pasos + 1):
        u = k / pasos; d = (d0 * (1 - u) ** 2 + dm * 2 * u * (1 - u) + d1 * u * u).normalized()
        p = sobreCraneo(d, grosor * (0.5 + math.sin(u * math.pi) * 0.7)); r = r0 + (r1 - r0) * u
        if prev is not None: bm.segmento(tuple(prev), tuple(p), r)
        prev = p
def pelo_b(bm):
    import random; random.seed(9)
    bm.elipsoide((0, 0.158, -0.025), (0.127, 0.11, 0.146))
    for i in range(28):                                                  # de la coronilla al frente, cayendo de lado sobre la frente
        a0 = 150 + random.random() * 60; e0 = 55 + random.random() * 12
        a1 = 40 - i * 4.0 + random.random() * 6; e1 = 20 + (a1 + 72) * 0.13 + random.random() * 3
        mechon(bm, e0, a0, e1, a1, 0.022 + random.random() * 0.008, 0.024, 0.012, alto=0.85, pasos=12)
        if i % 3 == 0: mechon(bm, e0 + 6, a0 + 10, e1 + 10, a1 - 8, 0.028, 0.019, 0.01, alto=0.9, pasos=10)   # capa de arriba
    for s in (-1, 1):
        for j in range(6): mechon(bm, 50, s * (80 + j * 11), 24, s * (88 + j * 10), 0.008, 0.017, 0.012, alto=0.1, pasos=6)
    for j in range(12): a = 136 + j * 8; mechon(bm, 55, a, -20, a, 0.013, 0.022, 0.014, alto=0.2, pasos=8)
pieza("B_pelo", "cabeza", "pelo", pelo_b, res=0.0055, diezmar=0.45, suave=1,
      restar=[((0, 0.035, 0.11), (0.17, 0.155, 0.12)), ((0, -0.1, 0), (0.2, 0.12, 0.2))])

# ---------------- LENTES: armazón negro grueso rectangular (esquinas redondeadas) y cristal claro ----------------
def rect_redondo(cx, cy, cz, w, h, r, n=6):
    pts = []
    for (qx, qy, a0) in [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]:
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n); x = qx + r * math.cos(a); y = qy + r * math.sin(a)
            pts.append((cx + x, cy + y, cz - abs(cx + x) * 0.12 + 0.006))
    return pts
LEN_W, LEN_H = 0.06, 0.042
def armazon_b(bm):
    for s in (-1, 1):
        pts = rect_redondo(s * 0.053, 0.12, 0.146, LEN_W, LEN_H, 0.01)
        for p0, p1 in zip(pts, pts[1:] + pts[:1]): bm.segmento(p0, p1, 0.0042)
    bm.segmento((-0.023, 0.127, 0.147), (0.023, 0.127, 0.147), 0.0038)                     # puente
pieza("J_armazon", "cabeza", "armazon", armazon_b, res=0.0011)
def patitas_b(bm):                                                     # patitas: tubos normales (las metaballs largas y delgadas salen punteadas)
    for s in (-1, 1):
        bm.segmento((s * 0.083, 0.13, 0.136), (s * 0.121, 0.13, 0.05), 0.0032); bm.segmento((s * 0.121, 0.13, 0.05), (s * 0.119, 0.112, 0.0), 0.003)
pieza("J_patitas", "cabeza", "armazon", patitas_b)
def mica_b(bm):
    for s in (-1, 1):
        pts = rect_redondo(s * 0.053, 0.12, 0.1455, LEN_W - 0.004, LEN_H - 0.004, 0.008); vs = [bm.bm.verts.new(T(*p)) for p in pts]
        f = bm.bm.faces.new(vs if s > 0 else vs[::-1]); r = bmesh.ops.extrude_face_region(bm.bm, geom=[f]); bmesh.ops.translate(bm.bm, vec=T(0, 0, -0.0015), verts=[v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)])
pieza("J_mica", "cabeza", "mica", mica_b)

# ---------------- TORSO: playera negra ajustada sobre pecho ancho ----------------
def playera_b(bm):
    bm.elipsoide((0, 0.33, 0), (0.205, 0.27, 0.12))
    for s in (-1, 1):
        bm.elipsoide((s * 0.08, 0.4, 0.055), (0.09, 0.075, 0.07))                       # pectorales
        bm.elipsoide((s * 0.13, 0.44, -0.03), (0.09, 0.1, 0.08))                         # espalda / dorsales
        bm.elipsoide((s * 0.22, 0.465, 0), (0.08, 0.06, 0.08))                           # hombros
    bm.elipsoide((0, 0.08, 0), (0.17, 0.12, 0.105))
    bm.elipsoide((0, 0.56, -0.01), (0.1, 0.04, 0.085))                                   # cuello redondo
pieza("J_playera", "pecho", "playera", playera_b, res=0.008, diezmar=0.4)
def logo_b(bm):                                                          # emblema de barbero: navaja y peine cruzados
    bm.caja((0, 0.4, 0.128), (0.012, 0.13, 0.004), rot=(0.25, 0, 0.6)); bm.caja((0, 0.4, 0.128), (0.012, 0.13, 0.004), rot=(0.25, 0, -0.6))
    for k in range(6): bm.caja((-0.035 + k * 0.014, 0.355, 0.134), (0.004, 0.02, 0.003), rot=(0.25, 0, 0))
pieza("J_logo", "pecho", "estampado", logo_b)
def cadera_b(bm): bm.elipsoide((0, 0.0, 0), (0.175, 0.115, 0.118)); bm.elipsoide((0, -0.06, 0.01), (0.145, 0.075, 0.1))
pieza("B_cadera", "cadera", "jeans", cadera_b, res=0.01, diezmar=0.5)
def cinturon_b(bm): bm.cilindro(0.065, 0.1, 0.178, 0.178, esc_z=0.68)
pieza("J_cinturon", "cadera", "costura", cinturon_b)

# ---------------- BRAZOS musculosos (manga corta) ----------------
for lado, s in (("I", -1), ("D", 1)):
    def manga_b(bm): bm.elipsoide((0, -0.02, 0), (0.08, 0.085, 0.08)); bm.cilindro(-0.11, -0.04, 0.075, 0.075)
    pieza("B_manga" + lado, "hombro" + lado, "playera", manga_b, res=0.007, diezmar=0.5)
    def biceps_b(bm):
        bm.cilindro(-0.29, -0.06, 0.06, 0.06); bm.elipsoide((0, -0.165, 0.03), (0.068, 0.095, 0.062)); bm.elipsoide((0, -0.15, -0.025), (0.062, 0.1, 0.056))   # bíceps y tríceps
    pieza("J_brazo" + lado, "hombro" + lado, "piel", biceps_b, res=0.006, diezmar=0.4)
    def ante_b(bm): bm.elipsoide((0, -0.055, 0.005), (0.064, 0.09, 0.06)); bm.cilindro(-0.25, -0.02, 0.043, 0.043); bm.elipsoide((0, 0, 0), (0.05, 0.04, 0.05))
    pieza("B_antebrazo" + lado, "codo" + lado, "piel", ante_b, res=0.006, diezmar=0.4)
    def mano_b(bm):
        bm.cilindro(-0.03, 0.015, 0.03, 0.03); bm.elipsoide((0, -0.062, 0.0), (0.024, 0.05, 0.046))
        for i, z in enumerate((-0.03, -0.01, 0.01, 0.03)):
            l = (0.025, 0.029, 0.028, 0.023)[i]
            bm.elipsoide((-s * 0.006, -0.11, z), (0.012, l, 0.0115), rot=(0, 0, -s * 0.35)); bm.elipsoide((-s * 0.022, -0.133, z), (0.011, 0.018, 0.011), rot=(0, 0, -s * 1.0))
        bm.elipsoide((-s * 0.012, -0.056, 0.048), (0.012, 0.03, 0.013), rot=(0.6, 0, -s * 0.3))
    pieza("B_mano" + lado, "mano" + lado, "piel", mano_b, res=0.003, diezmar=0.45)

# ---------------- PIERNAS: jeans claros y tenis negros ----------------
    def muslo_b(bm): bm.elipsoide((0, -0.02, 0), (0.088, 0.075, 0.088)); bm.cilindro(-0.43, -0.04, 0.078, 0.078)
    pieza("B_muslo" + lado, "muslo" + lado, "jeans", muslo_b, res=0.009, diezmar=0.5)
    def espinilla_b(bm): bm.elipsoide((0, 0, 0), (0.07, 0.05, 0.07)); bm.cilindro(-0.42, -0.02, 0.066, 0.066); bm.elipsoide((0, -0.41, 0.0), (0.072, 0.03, 0.072))
    pieza("B_espinilla" + lado, "rodilla" + lado, "jeans", espinilla_b, res=0.009, diezmar=0.5)
    def tenis_b(bm): bm.elipsoide((0, -0.03, 0.045), (0.052, 0.046, 0.122)); bm.elipsoide((0, -0.01, -0.03), (0.05, 0.056, 0.058))
    pieza("B_tenis" + lado, "pie" + lado, "tenis", tenis_b, res=0.005, diezmar=0.5)
    def suela_b(bm): bm.elipsoide((0, -0.072, 0.045), (0.057, 0.02, 0.137))
    pieza("B_suela" + lado, "pie" + lado, "suela", suela_b, res=0.005, diezmar=0.5)

tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in esc.objects if o.type == "MESH")
print("TRIANGULOS", tris)
bpy.ops.wm.save_as_mainfile(filepath=SALIDA + ".blend")
bpy.ops.export_scene.gltf(filepath=SALIDA + ".glb", export_format="GLB", export_apply=True, export_yup=True, export_animations=False)
print("OK")
