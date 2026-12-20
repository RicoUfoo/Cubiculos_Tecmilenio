/* Fondos vectoriales del opening. El cielo, los edificios y el suelo se mueven
   a distintas velocidades. Se reutilizan la fachada actual y el plano de la planta baja. */
(() => {
  "use strict";
  window.FondosApertura = (lienzo,mundo) => {
    const { sin, cos, PI } = Math;
    const tinta = "#171238", crema = "#fff5db";
    const azar = k => (sin(k * 567.17) * 745.49 % 1 + 1) % 1;
    let g = lienzo, f = 0, fachada, ultima, fachadaDia;
    const paso = (i,j) => Math.min(1,Math.max(0,(f-i)/(j-i)));
    const cuadro = (c,x=0,y=0,w=960,h=540) => { g.fillStyle=c; g.fillRect(x,y,w,h); };
    function local(x,y,e=1,a=0) {
      g.save(); g.translate(x,y); g.scale(e,e); g.rotate(a);
    }
    function color(c,b,n) {
      if (c) { g.fillStyle=c; g.fill(); }
      if (b) { g.lineWidth=n; g.strokeStyle=b; g.stroke(); }
    }
    function forma(p,c,b,n=1.5) {
      g.beginPath(); g.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]);
      if (c) g.closePath();
      color(c,b,n);
    }
    function oval(x,y,r,s,c,b,n=1) {
      g.beginPath(); g.ellipse(x,y,r,s,0,0,2*PI); color(c,b,n);
    }
    function curva(d,c,b,n=1) {
      const p=new Path2D(d);
      if(c) { g.fillStyle=c;g.fill(p); }
      if(b) { g.lineWidth=n;g.strokeStyle=b;g.stroke(p); }
    }
    function degradado(y,h,...colores) {
      const d=g.createLinearGradient(0,y,0,y+h);
      colores.forEach((c,i)=>d.addColorStop(i/(colores.length-1),c));
      return d;
    }
    function halo(x,y,r,c) {
      const d=g.createRadialGradient(x,y,0,x,y,r);
      d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+"00");
      oval(x,y,r,r,d);
    }
    function rotulo(t,x,y,tam,c,b=tinta) {
      g.font=tam+"px ArchivoP3, sans-serif";g.textAlign="center";g.textBaseline="middle";
      if (b) { g.lineWidth=tam*.13;g.strokeStyle=b;g.strokeText(t,x,y); }
      g.fillStyle=c;g.fillText(t,x,y);
    }
    // Paletas de cielo, montañas, contraluz, edificios, cristales y letreros.
    const paletas = [
      ["#733ec2","#ff719d","#ffe0a0","#9b70c6","#674599","#faad89","#70468a","#49347b","#69f3ea"],
      ["#1565b6","#31ceed","#fff8c5","#6ca6c2","#306596","#ffefca","#3d6eaf","#1e4282","#2df7c5"],
      ["#121138","#5630aa","#fd538e","#582e87","#2b225e","#432876","#221950","#1d1247","#41fff9"],
      ["#067061","#81ea86","#ffed70","#3eaaa0","#226683","#ffda7e","#497884","#1c365d","#ff42a4"],
      ["#e98827","#ffd654","#fff3bf","#db7883","#a55486","#ffe2bb","#845381","#47356d","#42f0cd"]
    ];
    function nube(x,y,e,tone) {
      local(x,y,e);
      curva("M-145 8 Q-115 3 -79 2 Q-75 -9 -52 -7 Q-43 -32 -20 -26 C-14 -57 38 -50 40 -24 Q65 -26 73 -6 Q100 -9 111 4 L165 8 Q68 12 32 10 L-63 15 L-40 9Z",tone);
      curva("M-53 3 Q-32 -6 -15 0 Q-4 -28 18 -21 Q14 -39 -4 -37 Q33 -47 37 -16 Q59 -20 66 -2 L96 6Z","#94569636");
      forma([-120,17,32,15,-38,19],tone);
      g.restore();
    }
    function cielo(i,desplaza=0) {
      const [a,b,c,m,l]=paletas[i],noche=i===2;
      cuadro(degradado(0,362,a,b,c));
      const x=724+desplaza*.25, y=noche?91:143;
      halo(x,y,185,noche?"#4bcbffaa":"#fff8a0ed");
      oval(x,y,noche?55:68,noche?55:68,noche?"#dff8ff":"#fff8c3");
      if (noche) {
        for(let j=0;j<106;j++) {
          const r=1+.67*sin(j+f*.14);
          oval(azar(j)*960,azar(j+220)*248,r,r,"#fff4cb");
        }
      } else {
        for(let j=0;j<6;j++) cuadro(b,x-70,y+j*9,140,1+j*.52);
      }
      for(let j=0;j<10;j++) {
        const px=((j*383+f*.34+desplaza*.55+1400)%1400)-220;
        nube(px,40+azar(j+4)*188,.23+azar(j+7)*.84,noche?"#b8a0ff3a":"#fff9e6da");
      }
      for(let k=0;k<2;k++) {
        const p=[-80,400];
        for(let j=0;j<46;j++) p.push(j*26-96+desplaza*.15,243+38*k+38*sin(j*.43+k)+29*azar(j+22*k));
        p.push(1070,400);forma(p,k?l:m);
        for(let j=0;j<36;j+=2) {
          const a=2+j*2;
          forma([p[a],p[a+1],p[a+2],p[a+3],p[a]-18,360],"#251e5b15");
        }
      }
    }
    function arbol(x,y,e,i) {
      const noche=i===2;
      const hojas=noche?["#21173e","#592885","#da49ac","#ffacc2"]:
        i===1?["#123749","#156362","#41ac72","#b6e16c"]:["#36265d","#71377e","#df6298","#ffe297"];
      local(x,y,e);
      forma([-11,0,-6,-34,-10,-82,-27,-107,-8,-92,0,-141,6,-82,39,-115,6,-70,8,-32,17,0],tinta);
      forma([0,-5,4,-59,8,-19,14,-2],hojas[1]);
      for(let k=0;k<18;k++){
        const px=cos(k*2.4)*Math.sqrt(k)*16,py=-118+sin(k*2.4)*Math.sqrt(k)*10,r=19+azar(k)*17;
        oval(px,py,r,r*.87,hojas[0]);
        oval(px-2,py-5,r*.94,r*.71,hojas[1]);
        oval(px-8,py-12,r*.61,r*.48,hojas[2]);
        for(let j=0;j<7;j++){
          const dx=px+r*(azar(j+7*k)-.78),dy=py-14-azar(j+k)*r*.52;
          forma([dx,dy,dx+11,dy-6,dx+5,dy+2,dx-3,dy+3],hojas[j%3?2:3]);
        }
      }
      g.restore();
    }
    function farol(x,y,e,c) {
      local(x,y,e);
      forma([-7,0,-5,-206,6,-206,7,0],tinta);
      cuadro("#8267ae",-4,-202,2,197);
      curva("M0 -190 Q2 -239 51 -220",null,tinta,5);
      forma([28,-219,40,-226,63,-224,74,-216,73,-210,27,-210],tinta);
      cuadro(c,33,-217,35,5);halo(51,-216,41,c+"a8");
      cuadro(tinta,-9,-20,18,20);
      g.restore();
    }
    function edificio(i) {
      const [, , , , ,pared,sombra,vidrio,luz]=paletas[i];
      const cristal=degradado(104,222,vidrio,sombra,vidrio);
      // Las alas del edificio siguen las líneas de fuga hacia la plaza.
      for (const lado of [-1,1]) {
        local(480,347);g.scale(lado,1);g.transform(1,-.14,0,1,0,0);
        cuadro(tinta,72,-172,516,240);
        cuadro(pared,73,-168,510,232);
        for(let k=0;k<3;k++) {
          const py=k*74-159;
          cuadro(sombra,74,py,512,59);
          for(let j=0;j<15;j++){
            const x=79+j*35;
            cuadro(vidrio,x,py+5,31,49);
            cuadro(azar(j+k*61)>.7?luz+"ad":"#fff2",x+2,py+7,27,36);
            forma([x+4,py+7,x+17,py+7,x+4,py+35],"#fff3");
            cuadro(tinta,x+15,py+5,2,47);cuadro(tinta,x,py+16,30,2);
          }
          cuadro(tinta,75,py+52,515,4);cuadro(sombra,75,py+56,515,7);
        }
        for(let x=108;x<560;x+=105) {
          cuadro(tinta,x,-172,17,233);cuadro(pared,x+2,-172,11,233);
          cuadro(sombra,x+7,-172,6,233);
        }
        cuadro(tinta,68,-180,520,9);cuadro(luz,75,-178,513,3);
        g.restore();
      }
      cuadro(tinta,348,111,264,245);cuadro(pared,353,114,254,238);
      cuadro(sombra,371,135,218,217);
      cuadro(cristal,391,138,178,213);
      forma([399,138,471,138,396,297],"#fff3");
      forma([535,138,566,138,449,346,422,346],"#fff2");
      for(let x=388;x<=574;x+=30) cuadro(tinta,x,137,4,210);
      for(let y=142;y<=320;y+=39) cuadro(tinta,390,y,182,4);
      cuadro(tinta,312,87,336,50);cuadro(vidrio,316,91,328,42);
      rotulo("TETAS DEL MILENIO",480,113,25,"#98ffd1");
      cuadro(tinta,317,247,326,22);cuadro(pared,319,249,322,10);
      cuadro(luz,321,260,317,3);
      for(const x of [342,597]) {cuadro(tinta,x,266,23,90);cuadro(pared,x+4,266,10,90);}
      for(let j=0;j<4;j++) {
        cuadro(tinta,329-j*10,344+j*6,302+j*20,7);
        cuadro(pared,329-j*10,344+j*6,302+j*20,3);
      }
    }
    // Los interiores comparten punto de fuga, iluminación del techo y mobiliario.
    function caja(x,y,w,h,r,c,b=tinta,n=2) {
      g.beginPath();g.roundRect(x,y,w,h,r);color(c,b,n);
    }
    function planta(x,y,e) {
      local(x,y,e);
      oval(2,0,27,5,"#15153644");
      for(let j=0;j<9;j++) {
        local(0,-20,1-azar(j)*.33,(j-4)*.3);
        curva("M0 0 Q-24 -39 -1 -70 Q15 -39 0 0",j%2?"#179765":"#48c978","#12595a",1.7);
        curva("M0 -5 L-2 -58",null,"#aeef76",1.4);g.restore();
      }
      forma([-18,-26,18,-26,12,0,-12,0],crema,tinta,2);
      cuadro("#be857e",1,-24,11,23);caja(-19,-29,38,7,2,"#faf5cc");g.restore();
    }
    function mesa(x,y,e,c) {
      local(x,y,e);oval(0,0,99,14,"#27254b35");
      for(const lado of [-1,1]){
        const cx=lado*73;
        for(const k of [-1,1]) forma([cx+13*k,-25,cx+18*k,0],null,tinta,5);
        caja(cx-24,-63,48,39,11,c);
        caja(cx-25,-32,50,12,5,c);cuadro("#fff6",cx-22,-31,43,3);
      }
      oval(0,-3,34,6,tinta);cuadro(tinta,-6,-55,12,50);cuadro("#9db5c5",-3,-50,4,47);
      oval(0,-53,68,14,"#b27753",tinta,2);oval(0,-58,68,14,"#ffe6aa",tinta,2);
      caja(-26,-63,35,5,1,"#e85467",tinta,1);caja(-20,-67,34,4,1,"#5cc5dd",tinta,1);
      planta(28,-59,.32);g.restore();
    }
    function techo() {
      cuadro(degradado(0,344,"#b4dabc","#e5f2d1","#7babaa"),-80,0,1120,356);
      cuadro(degradado(0,81,"#243258","#667e96"),-80,0,1120,81);
      for(let k=-6;k<=6;k++) {
        forma([480+130*k,0,480+77*k,81],null,"#172241",2);
        if(k%2===0) {
          const x=480+89*k;
          forma([x-33+16*k,21,x+33+16*k,21,x+24,55,x-24,55],"#e4ffff","#7bced9",3);
          halo(x,37,62,"#cafffca0");
        }
      }
      cuadro(tinta,-80,78,1120,14);cuadro("#69f3bd",-80,82,1120,4);
      cuadro("#008960",-80,135,1120,8);
      cuadro(tinta,-80,329,1120,20);
    }
    function cristal(x,y,w,h,n) {
      caja(x,y,w,h,1,degradado(y,h,"#317c9c","#94dfea","#faebb4"),tinta,5);
      for(let k=0;k<n;k++) {
        const u=x+k*w/n;
        forma([u+2,y+4,u+w/n-4,y+4,u+3,y+h*.61],"#e2ffff5a");
        cuadro(tinta,u,y,4,h);
      }
      cuadro(tinta,x,y+h*.29,w,5);
      cuadro("#fff9",x+3,y+h*.29+5,w-6,2);
    }
    function libros(x,y,w,h) {
      caja(x,y,w,h,2,"#382947",tinta,4);
      for(let k=0;k<5;k++) {
        const base=y+(k+1)*h/5-6;
        for(let u=x+6;u<x+w-13;u+=12) {
          const a=17+azar(k*9+u)*16;
          const c=["#f3896d","#ffc558","#52c6c1","#728bdb","#aedc62","#f8df9d"][(k+Math.floor(u/12))%6];
          cuadro(c,u,base-a,10,a);cuadro("#fff9",u+1,base-a+4,8,2);
          cuadro("#1b1b4155",u+7,base-a,3,a);cuadro("#272243",u+1,base-6,7,1);
        }
        cuadro("#cb8956",x,base,w,6);cuadro("#ffe0a0",x,base,w,2);
      }
    }
    function estudio(biblioteca) {
      techo();
      if (biblioteca) {
        cristal(242,152,476,181,7);
        for(const x of [-53,735]) libros(x,114,278,221);
        caja(330,98,300,48,4,"#094854");
        rotulo("BIBLIOTECA",480,122,29,crema);
        for(const x of [244,716]) planta(x,361,1.3);
      } else {
        for(const [j,sala] of mundo.cuartos.entries()) {
          const x=24+j*232;
          cristal(x,150,218,188,3);
          cuadro(sala.frente==="escarchado"?"#ecfff8ce":"#effff862",x+4,229,211,79);
          caja(x+51,184,85,154,1,"#16416233",tinta,3);
          cuadro(tinta,x+119,246,5,25);
          caja(x+4,101,210,42,4,j<2?"#008460":"#174963");
          rotulo(sala.numero || sala.nombre.toUpperCase(),x+109,122,j<2?28:19,crema);
          for(let k=0;k<3;k++)cuadro("#fbffdc",x+15+12*k,241,6,6);
        }
        for(const x of [30,245,712,928])planta(x,358,.97);
      }
      mesa(135,389,1.13,"#27a076");mesa(825,389,1.13,"#3586cb");
      mesa(365,344,.71,"#ffbe33");mesa(595,344,.71,"#ffbe33");
    }
    function explanada() {
      techo();
      cristal(286,148,388,184,6);
      caja(325,102,310,42,3,"#14765c");
      rotulo("ADMISIONES",480,123,22,crema);
      for(const [x,nombre,c] of [[10,"LOXO","#c82d51"],[710,"El Cremas","#9550aa"]]){
        caja(x,139,240,198,4,"#322852");
        cuadro(degradado(176,120,"#ac4868","#ffdeab"),x+6,181,228,123);
        for(let j=0;j<9;j++){
          const u=x+13+j*24;
          caja(u,233,15,32,3,["#a4de56","#ffcb3c","#e96370"][j%3],tinta,1.5);
          cuadro(crema,u+1,243,13,10);cuadro(tinta,u+3,229,9,5);
        }
        caja(x-4,264,248,72,3,c);
        cuadro(crema,x,272,240,8);
        caja(x-6,126,252,54,5,c);
        rotulo(nombre,x+120,153,32,crema);
        for(let j=0;j<12;j++) {
          const u=x+20*j,franja=j%2?c:crema;
          cuadro(franja,u,180,20,16);oval(u+10,196,10,8,franja);
        }
      }
      // Pantalla de la explanada, entre los puestos y los sofás.
      cuadro(tinta,469,258,22,90);
      caja(372,154,216,126,6,"#181429");
      cuadro(degradado(162,110,"#1c216c","#d6398c"),380,162,200,110);
      rotulo("PUGBERTO",480,202,27,crema);rotulo("SHOW",480,239,32,"#ffe164");
      for(const x of [275,685])planta(x,356,1.28);
      for(const x of [56,717]) {
        oval(x+94,383,111,9,"#1c164c55");
        caja(x,310,187,69,13,"#146c69");
        for(const k of [12,95])caja(x+k,315,80,38,8,"#32af84");
        caja(x+9,350,169,26,8,"#63d698");
        for(const k of [-4,166])caja(x+k,339,25,39,8,"#229e77");
      }
    }
    function gimnasio() {
      techo();cristal(-65,98,1090,228,16);
      cuadro("#164960",-80,197,1120,16);
      caja(304,106,352,59,4,"#063f42");
      rotulo("GIMNASIO",480,135,37,"#d1ff5c");
      for(const x of [10,715]){
        for(const dx of [0,225])cuadro(tinta,x+dx,215,10,139);
        for(const y of [240,288,336]){
          cuadro("#172343",x,y,232,10);
          for(let j=0;j<5;j++){
            const u=x+18+j*42;
            cuadro("#72758c",u,y-14,32,5);
            for(const d of [0,23]) {
              caja(u+d,y-26,11,26,3,"#37355d");
              cuadro("#9fb6c8",u+d+3,y-23,3,16);
            }
          }
        }
      }
      for(const x of [319,641]) {
        forma([x-49,346,x-60,216,x+60,216,x+49,346],null,tinta,8);
        cuadro("#677899",x-62,242,124,7);
        for(const d of [-66,66])caja(x+d-8,219,16,53,4,"#2b365c");
        cuadro(tinta,x-5,289,10,68);caja(x-42,281,84,22,6,"#da404f");
      }
    }
    function arquitectura(i,tipo) {
      const clave=i+tipo;
      // Durante la onda se ven ambas fachadas en un mismo cuadro.
      if(tipo==="escuela" && i===1 && fachadaDia) return fachadaDia;
      if(ultima===clave) return fachada;
      if(fachada===fachadaDia) fachada=null;
      if(!fachada) fachada=document.createElement("canvas");
      const escala=lienzo.canvas.width/960;
      fachada.width=1120*escala;fachada.height=398*escala;
      const anterior=g;
      g=fachada.getContext("2d");
      g.scale(escala,escala);g.translate(80,0);g.lineJoin="round";
      if(tipo==="gym") gimnasio();
      else if(tipo==="explanada") explanada();
      else if(tipo==="estudio" || tipo==="biblioteca") estudio(tipo==="biblioteca");
      else {
        edificio(i);
        for(const lado of [-1,1]) {
          arbol(480+lado*196,359,.49,i);
          arbol(480+lado*368,373,.67,i);
          arbol(480+lado*483,389,1.47,i);
          farol(480+lado*287,377,.84,paletas[i][8]);
        }
        curva("M-80 7 Q250 123 767 16 T1080 0 M-80 21 Q250 125 767 22 T1080 18",null,tinta,1.4);
      }
      if(tipo==="escuela" && i===1) fachadaDia=fachada;
      g=anterior;ultima=clave;return fachada;
    }
    function plaza(i,tipo,dx=0,baile=false) {
      if(tipo==="escuela") cielo(i,dx);
      const pal=paletas[i];
      cuadro(degradado(332,208,pal[6],baile?pal[7]:pal[5]),0,332,960,208);
      const vx=480+dx;
      for(let j=-9;j<=9;j++) {
        const x=vx+j*149;
        forma([vx+j*20,333,x,540],null,"#28185270",1.5);
        if(baile) {
          const c=["#fe498a","#5dfff8","#fffca0","#b286ff"][(j+9)%4];
          forma([vx+j*21,340,x-42,540,x+12,540],c+"20");
        }
      }
      for(let k=0;k<9;k++) cuadro("#39275674",0,336+k*k*3.4,960,1.7);
      g.drawImage(arquitectura(i,tipo),dx-80,0,1120,398);
      if(tipo!=="escuela") {
        forma([12+dx,83,119+dx,83,512+dx,540,165+dx,540],"#fffad72b");
        if (i===2) cuadro("#30117248");
      }
      if(baile) {
        g.save();g.globalCompositeOperation="screen";
        for(let j=0;j<42;j++){
          const x=(azar(j)*1140+f*2.6)%1140-90, y=379+155*azar(j+17);
          const c=["#60fdfd","#ff38b0","#f9e836","#774fff"][j%4];
          local(x,y,.55+.32*sin(f*.25+j),-.14);
          g.scale(1,.32);halo(0,0,93,c+"ee");oval(0,0,42,42,c+"60");g.restore();
        }
        for(const x of [80,880]){
          local(x,392,1,sin(f*.091+x)*.37);
          forma([-14,0,-224,-550,200,-550,15,0],degradado(-550,550,"#aaffff00","#94ffeebb"));
          g.restore();
        }
        g.restore();
      }
      if(tipo==="escuela") for(let j=0;j<24;j++){
        local(((azar(j)*1234+f*2.46)%1090)-65,(azar(j+44)*610+f*.84)%610-54,.35+azar(j),f*.08+j);
        forma([-8,0,-1,-3,9,0,1,3],i===1?"#d1ff9f":"#ffd0e3");g.restore();
      }
    }
    function diamante(x,y,r,a,c) {
      local(x,y,r,a);
      forma([-1,-.3,-.55,-.78,.55,-.78,1,-.3,0,.92],c,"#fff3d8",.025);
      forma([-1,-.3,0,.92,-.46,-.3,.0,-.77,.46,-.3,1,-.3,.56,-.78,-.56,-.78],"#fff8");
      forma([-.46,-.3,0,.92,.46,-.3],"#fff6");
      forma([-1,-.3,.99,-.3,0,.92],null,"#fff8",.024);
      g.restore();
    }
    function joyas() {
      const rosa=f<383;
      cuadro(degradado(0,540,...(rosa?["#ff90cf","#ffc3ba","#fff7cf"]:["#aa3e28","#ffd148","#9c4d78"])));
      const p=rosa?paso(372,382):paso(1453,1479);
      for(let j=0;j<36;j++){
        const a=j*2.4, d=55+azar(j)*(210+p*650);
        diamante(480+d*cos(a),270+d*sin(a),(30+azar(j+1)*130)*(1-p*.6),a+p,rosa?"#f767a2":"#ffb120");
      }
      diamante(480,260,rosa?340*(1-p):60+860*p,p*.68,rosa?"#ff91c7":"#ffa900");
      halo(480,265,425,"#ffffe4d1");
    }
    // Vista cenital basada en los cuartos, muebles y patio del mapa jugable.
    let plano;
    function dibujarPlano() {
      const anterior=g, escala=2;
      plano=document.createElement("canvas");
      plano.width=plano.height=1280*escala;
      g=plano.getContext("2d");g.scale(escala,escala);
      g.translate(640-16*25,640-17*25);
      g.lineJoin="round";
      cuadro("#1b8665",-320,-300,1500,1500);
      for(let j=0;j<310;j++){
        const x=azar(j+31)*1400-300,y=azar(j+6)*1400-300;
        oval(x+7,y+9,28,28,"#11604d");oval(x,y,27,27,"#5fc367");oval(x-8,y-7,15,14,"#a4df65");
      }
      const ancho=mundo.ancho*25, yPatio=mundo.limiteLobby*25;
      caja(0,0,ancho,yPatio,2,"#fff1c9",tinta,8);
      for(let k=1;k<16;k++) cuadro("#edcfa4",50*k,0,1.5,yPatio);
      for(let k=1;k<11;k++) cuadro("#edcfa4",0,50*k,ancho,1.5);
      for(const sala of mundo.cuartos){
        const x=sala.x0*25,w=(sala.x1-sala.x0)*25,h=sala.y1*25;
        caja(x,0,w,h,1,"#92d4d6",tinta,6);
        cuadro("#fff1c9",25*sala.puerta.x,h-5,25*sala.puerta.ancho,10);
        caja(x+10,10,w-20,31,4,"#124a5d");
        rotulo(sala.numero||sala.nombre,x+w/2,26,16,crema,null);
        for(const m of sala.muebles){
          if(m.t==="mesaLarga")caja(25*m.x,25*m.y,25*m.w,25*m.d,4,"#fff2cb");
          if(m.t==="mesaRedonda")oval(25*m.x,25*m.y,17,17,"#fff2cb",tinta,2);
        }
      }
      for(const m of mundo.mesas) {
        local(m.x*25,m.y*25);
        for(let j=0;j<m.capacidad;j++) {
          g.rotate(2*PI/m.capacidad);
          caja(-11,19,22,20,5,Array.isArray(m.sillas)?m.sillas[j]:m.sillas);
        }
        oval(0,0,25,25,"#db9858",tinta,2);oval(-2,-3,22,22,crema);
        caja(-8,-8,15,12,1,"#67b7c2");g.restore();
      }
      for(const b of mundo.bancas){
        if(b.colores) b.colores.forEach((c,k)=>oval(b.x*25+cos(k*2.1)*22,b.y*25+sin(k*2.1)*22,16,16,c,tinta,1.5));
        else caja(b.x*25,b.y*25,b.w*25,24,6,b.color);
      }
      for(let j=0;j<11;j++) caja(8,203+j*12,82,12,1,"#b9ccdc",tinta,1);
      caja(0,yPatio,ancho,300,1,"#81ce60",tinta,7);
      cuadro("#ffe1a0",365,yPatio,70,300);cuadro("#ffe1a0",75,660,660,55);
      cuadro("#ffe1a0",665,689,70,160);
      oval(400,688,75,75,"#ffe1a0");oval(400,688,42,42,"#27805a","#985032",5);
      for(let j=0;j<225;j++){
        const x=19+azar(j+40)*761,y=570+azar(j+355)*264;
        if(Math.abs(x-400)>45&&Math.abs(y-688)>36) oval(x,y,4,4,["#ff5e8a",crema,"#ffce34"][j%3]);
      }
      for(let j=0;j<28;j++)oval(400+cos(j*2.4)*j*1.25,688+sin(j*2.4)*j*1.25,5,5,[crema,"#ff4079","#ffe056"][j%3]);
      caja(0,849,ancho,540,2,"#ad7862",tinta,8);
      caja(89,899,620,430,5,"#dbad73",crema,5);
      oval(400,1114,89,89,null,crema,4);
      g=anterior;
    }
    function vuelo() {
      if(!plano) dibujarPlano();
      const titulo=f<468, entra=f<1183;
      const p=titulo?paso(383,467):paso(1135,1183);
      const giro=titulo?-.3+p*.39:entra?-.46+.46*p:(f-1183)*.013;
      const zoom=titulo?1.15+.44*paso(445,468):entra?2.85-1.75*p:1.1+.10*sin(f*.066);
      local(480,270,zoom,giro);
      const desvia=titulo?100-154*p:entra?-253*(1-p):0;
      g.drawImage(plano,-640,-640+desvia,1280,1280);g.restore();
      if(!titulo)cuadro(["#fe298825","#ffbb3225","#476bff25","#d4126120"][Math.floor(f/7)%4]);
    }
    function vista() {
      const p=paso(1600,1681);
      if(f<1692){
        local(480,270,1.5-.5*p);
        g.translate(-480,-270+86*(1-p));
        plaza(4,"escuela");
        g.restore();
      } else {
        cielo(4);
        const e=paso(1692,1711);
        for(let j=0;j<14;j++){
          local(480,270,1,j*.45+e*PI);
          nube(0,60+e*337,.37+azar(j)*.7,"#fff6d8");g.restore();
        }
      }
    }
    function pintar(n) {
      f=n;
      cuadro("#070419");
      if(f<24||f>=1824) return;
      if(f<138) {
        if(f<65 || f>=103) {
          local(480,270,1.24);g.translate(-480,-301);
          plaza(2,"escuela",0,true);g.restore();
        }
        else plaza(1,f<83?"estudio":f<93?"gym":"biblioteca");
      } else if(f<372) {
        const k=f<195?0:f<227?1:f<272?2:f<308?3:4;
        plaza([0,1,0,3,2][k],["escuela","gym","estudio","biblioteca","explanada"][k],64*sin(f*.07));
        cuadro(["#ff5dc269","#30ffad4c","#fe329859","#32fac74d","#9c16d253"][k]);
      } else if(f<383 || (f>=1453 && f<1480)) {
        plaza(0,"escuela");
        g.save();g.globalAlpha=.7;joyas();g.restore();
      } else if(f<468) vuelo();
      else if(f<557) plaza(4,"estudio",34*sin(f*.032));
      else if(f<736) plaza(f<633?3:1,f<633?"explanada":"gym",18*sin(f*.03));
      else if(f<812) return; // La foto de la escuela se compone en apertura.js.
      else if(f<899) plaza(3,"escuela",0,true);
      else if(f<987) plaza(2,"explanada",-15,true);
      else if(f<1068) plaza(0,"gym",22,true);
      else if(f<1135) plaza(1,"biblioteca",22*sin(f*.07));
      else if(f<1453) vuelo();
      else if(f<1535) {
        plaza(4,"escuela");
        cuadro("#ff6f3b52");
        for(let j=0;j<24;j++){
          const a=j*2.41,d=340+azar(j)*240;
          diamante(480+d*cos(a),270+d*sin(a),20+azar(j)*58,f*.05+j,"#ffad32");
        }
      } else if(f<1574) {
        plaza(1,"escuela");
      } else if(f<1711) vista();
      else {
        local(480,270,1.24);g.translate(-480,-301);
        plaza(1,"escuela");g.restore();
      }
    }
    function foto(destino=lienzo, instante=f) {
      const anterior=f;
      g=destino; f=instante;
      try { plaza(1,"escuela"); }
      finally { g=lienzo; f=anterior; }
    }
    return { pintar, foto };
  };
})();
