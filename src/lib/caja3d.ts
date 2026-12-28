// Vista 3D de las cajas. Todo se arma a partir de una planta (polígono) y sus paredes.
// Uso: const v = crearVista(contenedor); v.poner(modelo); v.abrir(true);
import * as T from 'three';
import type { Forma } from '../data/productos';

export interface ModeloCaja {
  largo: number; ancho: number; alto: number; // cm
  forma: Forma;
  color: string; tinta: string; // hex
  marca: string;
  acento?: string; // hex, costados y asa
}
export interface Vista { poner(m: ModeloCaja): void; abrir(b: boolean): void; destruir(): void }
type Punto = [number, number];
type Material = T.Material | T.Material[];

const KRAFT = '#c99a68';

export function crearVista(cont: HTMLElement): Vista {
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const lienzo = ren.domElement;
  lienzo.tabIndex = 0; lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', 'Caja en 3D con tus medidas. Usa las flechas para girarla.');
  cont.append(lienzo);

  const esc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60);
  esc.add(new T.HemisphereLight('#ffffff', '#c9b199', .75 * Math.PI));
  const sol = new T.DirectionalLight('#fff4e6', .85 * Math.PI); sol.position.set(-4.5, 6, 2); sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0008; sol.shadow.normalBias = .012;
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); esc.add(sol);
  const piso = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .24 }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = -.004; piso.receiveShadow = true; esc.add(piso);

  // Fibra sutil del cartón
  const fibra = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!;
    x.fillStyle = '#fbfbfb'; x.fillRect(0, 0, 256, 256);
    let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 1500; i++) { x.fillStyle = az() > .5 ? 'rgba(255,255,255,.5)' : 'rgba(90,60,30,.09)'; x.fillRect(az() * 256, az() * 256, 2 + az() * 9, 1); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const mat = (h: string, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: h, roughness: .85, map: fibra, ...o });

  let raiz: T.Group | null = null, mover: (v: number) => void = () => {}, est: ModeloCaja | null = null, dims = { l: 1, w: 1, h: 1 };
  const esfera = [new T.Sphere(), new T.Sphere()];
  let giro = -1.9, alza = .62, giroQ = -.62, alzaQ = .5, ap = 0, apQ = 0, cuadro = 0;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)');
  if (quieto.matches) giro = giroQ;

  // Etiquetas de medidas
  const et = ['L', 'W', 'H'].map(() => { const e = document.createElement('span'); e.className = 'cota'; cont.append(e); return e; });

  function planta(forma: Forma, l: number, w: number): Punto[] { // vista desde arriba; el frente es +z. El primer lado siempre es el de atrás.
    const a = l / 2, b = w / 2;
    if (forma === 'sombrero') { const c = Math.min(l, w) * .29; return [[a - c, -b], [-a + c, -b], [-a, -b + c], [-a, b - c], [-a + c, b], [a - c, b], [a, b - c], [a, -b + c]]; }
    if (forma === 'pizza') { const c = Math.min(l, w) * .24; return [[a, -b], [-a, -b], [-a, b - c], [-a + c, b], [a - c, b], [a, b - c]]; }
    return [[a, -b], [-a, -b], [-a, b], [a, b]];
  }
  const figura = (pts: Punto[], k = 1) => { const s = new T.Shape(); pts.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x * k, -z * k)); s.closePath(); return s; };

  /** Hueco rectangular con esquinas redondeadas, centrado en (0, y) */
  const redondo = (an: number, al: number, r: number, y: number) => {
    const p = new T.Path(), a = an / 2, b = al / 2;
    p.moveTo(-a + r, y - b); p.lineTo(a - r, y - b); p.absarc(a - r, y - b + r, r, -Math.PI / 2, 0, false);
    p.lineTo(a, y + b - r); p.absarc(a - r, y + b - r, r, 0, Math.PI / 2, false);
    p.lineTo(-a + r, y + b); p.absarc(-a + r, y + b - r, r, Math.PI / 2, Math.PI, false);
    p.lineTo(-a, y - b + r); p.absarc(-a + r, y - b + r, r, Math.PI, Math.PI * 1.5, false); return p;
  };

  function limpiar() {
    if (!raiz) return;
    esc.remove(raiz);
    raiz.traverse((o) => {
      const m = o as T.Mesh; m.geometry?.dispose();
      for (const x of [m.material ?? []].flat() as T.MeshStandardMaterial[]) { if (x.map && x.map !== fibra) x.map.dispose(); x.dispose(); }
    });
  }

  function construir() {
    if (!est) return;
    const { largo: L, ancho: W, alto: H, forma, color, tinta, marca, acento } = est;
    limpiar();
    const grupo = raiz = new T.Group(); esc.add(grupo);
    const k = 2 / Math.hypot(L, W, H), l = L * k, w = W * k, h = H * k, t = .018;
    dims = { l, w, h };
    const claro = color === '#f4efe8', dentro = claro || forma === 'dentro' ? '#fbf7f1' : KRAFT;
    const fuera = mat(color), int = mat(dentro, { side: T.DoubleSide }), canto = mat('#a97b4c');
    const linea = new T.LineBasicMaterial({ color: '#000', transparent: true, opacity: .2 });
    const pon = (g: T.Object3D, geo: T.BufferGeometry, m: Material, borde = true) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); if (borde) o.add(new T.LineSegments(new T.EdgesGeometry(geo, 25), linea)); return o; };

    // Pared vertical sobre el lado i de una planta
    const pared = (g: T.Object3D, pts: Punto[], i: number, y0: number, alto: number, m: Material = [fuera, fuera, canto, canto, fuera, int], e = 0) => {
      const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length], largo = Math.hypot(x2 - x1, z2 - z1);
      const nx = (z2 - z1) / largo, nz = -(x2 - x1) / largo;
      const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, s = Math.sign(nx * mx + nz * mz) || 1; // hacia afuera
      const o = pon(g, new T.BoxGeometry(largo + e, alto, t), m);
      o.position.set(mx + nx * s * (e / 2 - t / 2), y0 + alto / 2, mz + nz * s * (e / 2 - t / 2));
      o.rotation.y = Math.atan2(nx * s, nz * s); return o;
    };
    // Placa horizontal con cara exterior e interior
    const placa = (g: T.Object3D, pts: Punto[], y: number, kk = 1, arriba = true) => {
      const o = pon(g, new T.ExtrudeGeometry(figura(pts, kk), { depth: t, bevelEnabled: false }), fuera);
      o.rotation.x = -Math.PI / 2; o.position.y = y;
      const c = pon(g, new T.ShapeGeometry(figura(pts, kk * .995)), int, false); c.castShadow = false;
      c.rotation.x = -Math.PI / 2; c.position.y = arriba ? y - .003 : y + t + .003;
    };
    const tubo = (g: T.Object3D, pts: number[][], r: number, col: string) => pon(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), 40, r, 10), mat(col, { map: null, roughness: .6 }), false);
    // Texto impreso
    const texto = (g: T.Object3D, an: number, al: number, pos: number[], rx: number, col = tinta) => {
      if (!marca) return;
      const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.min(2048, Math.round(1024 * al / an)));
      const x = c.getContext('2d')!, f = (n: number) => x.font = `800 ${n}px Saira, "Arial Black", sans-serif`;
      let n = Math.min(c.height * .6, 300); f(n); n = Math.min(n, n * 900 / x.measureText(marca).width); f(n);
      x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(marca, 512, c.height / 2);
      const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8;
      const o = new T.Mesh(new T.PlaneGeometry(an, al), new T.MeshStandardMaterial({ map: m, transparent: true, roughness: .8, depthWrite: false }));
      o.position.set(pos[0], pos[1], pos[2]); o.rotation.x = rx; o.receiveShadow = true; g.add(o);
    };

    const pts = planta(forma, l, w), N = pts.length, todos = [...pts.keys()], base = new T.Group(), tapa = new T.Group();
    grupo.add(base, tapa);
    placa(base, pts, 0, .99, false);
    const lado = todos.find(i => Math.abs(pts[i][1] - w / 2) < 1e-6 && Math.abs(pts[(i + 1) % N][1] - w / 2) < 1e-6) ?? 0;
    const frente = Math.abs(pts[lado][0] - pts[(lado + 1) % N][0]);

    if (forma === 'bolsa') {
      const costado = acento ? mat(acento) : fuera;
      todos.forEach(i => pared(base, pts, i, 0, h, i % 2 ? [costado, costado, canto, canto, costado, int] : undefined));
      const r = l * .16, a = Math.min(.5, l * .42), asa = acento ? acento : claro || color === KRAFT ? '#231a15' : '#f4efe8';
      for (const z of [w / 2 + .012, -w / 2 - .012]) tubo(base, [[-r, h - .1, z], [-r, h + a * .45, z], [-r * .55, h + a * .9, z], [0, h + a, z], [r * .55, h + a * .9, z], [r, h + a * .45, z], [r, h - .1, z]], .017, asa);
      texto(base, l * .86, h * .7, [0, h * .46, w / 2 + .004], 0);
      mover = () => {};
    } else if (forma === 'maletin') {
      todos.filter(i => i !== lado).forEach(i => pared(base, pts, i, 0, h - t, [fuera, fuera, fuera, fuera, fuera, int]));
      placa(base, pts, h - t);
      const a = Math.min(l * .2, .24), y = h + .15;
      tubo(base, [[-a, h - .01, 0], [-a, h + .08, 0], [-a * .8, y, 0], [0, y + .012, 0], [a * .8, y, 0], [a, h + .08, 0], [a, h - .01, 0]], .026, '#1b1716');
      tapa.position.set(-l / 2, 0, w / 2);
      const p = pon(tapa, new T.BoxGeometry(l, h, t), [fuera, fuera, fuera, fuera, fuera, int]); p.position.set(l / 2, h / 2, t / 2);
      const c = pon(tapa, new T.BoxGeometry(t, h * .94, w * .3), [int, int, int, int, int, int]); c.position.set(l - t * 1.8, h / 2, -w * .15);
      texto(tapa, l * .86, h * .6, [l / 2, h / 2, t + .004], 0);
      mover = v => { tapa.rotation.y = -v * 1.95; };
    } else if (forma === 'portafolio') { // el frente se abate hacia adelante
      const ext: Material = [fuera, fuera, fuera, fuera, fuera, int];
      todos.filter(i => i !== lado).forEach(i => pared(base, pts, i, 0, h - t, ext));
      placa(base, pts, h - t);
      const a = Math.min(l * .16, .26);
      tubo(base, [[-a, h - .01, 0], [-a * .85, h + .07, 0], [0, h + .13, 0], [a * .85, h + .07, 0], [a, h - .01, 0]], .024, acento ?? '#1b1716');
      tapa.position.set(0, 0, w / 2);
      pon(tapa, new T.BoxGeometry(l, h, t), ext).position.set(0, h / 2, t / 2);
      pon(tapa, new T.BoxGeometry(l * .94, t, w * .8), int).position.set(0, h - t * 2.2, -w * .4);
      for (const x of [-1, 1]) pon(tapa, new T.BoxGeometry(t, h * .7, w * .8), int).position.set(x * (l / 2 - t * 2), h * .5, -w * .4);
      texto(tapa, l * .86, h * .6, [0, h / 2, t + .004], 0);
      mover = v => { tapa.rotation.x = v * 1.5; };
    } else if (forma === 'cajon') { // la charola (tapa) sale de la funda (base) hacia un lado
      placa(base, pts, h - t);
      todos.filter(i => i % 2 === 0).forEach(i => pared(base, pts, i, 0, h));
      const m = t * 1.6, q: Punto[] = pts.map(([x, z]) => [x - Math.sign(x) * .004, z - Math.sign(z) * m]);
      const blanco = mat('#fbf8f3'), hondo = mat('#cbbfb3', { side: T.DoubleSide }); // hondo: blanco en sombra
      todos.forEach(i => pared(tapa, q, i, m, h - m * 2.4, [blanco, blanco, blanco, blanco, blanco, hondo]));
      const piso = pon(tapa, new T.ShapeGeometry(figura(q, .99)), hondo, false); piso.rotation.x = -Math.PI / 2; piso.position.y = m + .004;
      texto(base, l * .8, w * .7, [0, h + .006, 0], -Math.PI / 2);
      mover = v => { tapa.position.x = -v * l * .55; };
    } else if (forma === 'ventana') { // frente inclinado
      const zt = -w * .08, s = Math.hypot(w / 2 - zt, h), a = l / 2;
      int.color.set(color); // por dentro es del mismo color
      pared(base, pts, 0, 0, h);
      placa(base, [[a, -w / 2], [-a, -w / 2], [-a, zt], [a, zt]], h - t);
      const perfil = new T.Shape(); perfil.moveTo(-w / 2, 0); perfil.lineTo(w / 2, 0); perfil.lineTo(zt, h); perfil.lineTo(-w / 2, h); perfil.closePath();
      for (const x of [-a + t, a]) { const o = pon(base, new T.ExtrudeGeometry(perfil, { depth: t, bevelEnabled: false }), fuera); o.rotation.y = -Math.PI / 2; o.position.x = x; }
      tapa.position.set(0, 0, w / 2); tapa.rotation.x = -Math.atan2(w / 2 - zt, h);
      const cara = new T.Shape(); cara.moveTo(-a, 0); cara.lineTo(a, 0); cara.lineTo(a, s); cara.lineTo(-a, s); cara.closePath();
      cara.holes.push(redondo(l * .6, s * .62, s * .06, s * .62));
      pon(tapa, new T.ExtrudeGeometry(cara, { depth: t, bevelEnabled: false }), fuera).position.z = -t;
      const vidrio = pon(tapa, new T.PlaneGeometry(l * .62, s * .64), new T.MeshStandardMaterial({ color: '#dfe9ee', transparent: true, opacity: .22, roughness: .1, depthWrite: false }), false);
      vidrio.position.set(0, s * .62, -t); vidrio.castShadow = false;
      texto(tapa, l * .7, s * .22, [0, s * .15, .004], 0);
      mover = () => {};
    } else if (forma === 'lonchera') { // dos hojas con asa y dos solapas laterales que se traban en ella
      // PROPORCIONES, tomadas de una caja real. Aquí "alto" es el del cuerpo, sin contar el asa.
      const sube = w * .4;                      // del cuerpo al doblez del asa
      const ha = Math.min(w * .57, l * .5);     // alto del asa
      const largoSolapa = sube + ha * 1.25;     // solapas laterales
      const abreHoja = .7, abreAsa = .85, abreSolapa = .7; // cuánto se abre cada parte (radianes)

      const a = l / 2 - t, s = Math.hypot(w / 2, sube), inc = Math.atan2(w / 2, sube), g = t * .8;
      if (new T.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l < .2) { linea.color.set('#fff'); linea.opacity = .3; } // dobleces visibles en colores oscuros
      todos.forEach(i => pared(base, pts, i, 0, h));
      // Pieza plana recortada: por fuera del color elegido, por dentro cartón
      const pieza = (gr: T.Object3D, f: T.Shape, grosor: number, borde = true) => {
        pon(gr, new T.ExtrudeGeometry(f, { depth: grosor, bevelEnabled: false }), fuera, borde);
        pon(gr, new T.ShapeGeometry(f), int, false).position.z = -.002;
      };
      // Pestaña del fondo
      const pes = new T.Shape(), pa = l * .27, pb = w * .5, pr = w * .16;
      pes.moveTo(-pa, 0); pes.lineTo(pa, 0); pes.lineTo(pa * .85, pb - pr); pes.quadraticCurveTo(pa * .8, pb, pa * .8 - pr, pb); pes.lineTo(-pa * .8 + pr, pb); pes.quadraticCurveTo(-pa * .8, pb, -pa * .85, pb - pr); pes.closePath();
      const fondo = pon(base, new T.ExtrudeGeometry(pes, { depth: t * .6, bevelEnabled: false }), int); fondo.rotation.x = -Math.PI / 2; fondo.position.set(0, t + .006, w / 2 - t);

      // Asa: bloque del ancho de la caja, con una oreja redondeada en cada esquina y una muesca junto a ella
      const an = a * 2, asa = new T.Shape(), lado2 = [[.5, 0], [.5, .93], [.485, .985], [.455, .985], [.336, .85], [.3, 1.04]];
      lado2.forEach(([x, y], i) => asa[i ? 'lineTo' : 'moveTo'](x * an, y * ha));
      [...lado2].reverse().forEach(([x, y]) => asa.lineTo(-x * an, y * ha)); asa.closePath();
      asa.holes.push(redondo(an * .55, ha * .34, ha * .168, ha * .54));
      const hojas = [1, -1].map(z => {
        const eje = new T.Group(), hoja = new T.Group(), mango = new T.Group();
        eje.position.set(0, h, z * w / 2); eje.rotation.y = z > 0 ? 0 : Math.PI; tapa.add(eje); eje.add(hoja);
        pon(hoja, new T.BoxGeometry(an, s, t), [fuera, fuera, canto, canto, fuera, int]).position.set(0, s / 2, -t / 2);
        mango.position.y = s; hoja.add(mango); pieza(mango, asa, g);
        return { hoja, mango };
      });

      // Solapas: lados curvos, punta redonda y ranura por la que pasan las orejas del asa.
      // Van en dos tramos (bajo y alto) porque al cerrar la punta se inclina hacia el asa.
      const r = w * .1, cy = largoSolapa - r, ini = .48, perfil: Punto[] = [];
      const fx = r * Math.cos(ini), fy = cy + r * Math.sin(ini);
      for (let i = 0; i <= 24; i++) { const u = i / 24, q = 1 - u; perfil.push([q * q * w / 2 + 2 * q * u * w * .37 + u * u * fx, 2 * q * u * largoSolapa * .5 + u * u * fy]); }
      for (let i = 1; i <= 10; i++) { const x = ini + (Math.PI / 2 - ini) * i / 10; perfil.push([r * Math.cos(x), cy + r * Math.sin(x)]); }
      const j = perfil.findIndex(([, y]) => y > sube), [x0, y0] = perfil[j - 1], [x1, y1] = perfil[j];
      const corte: Punto = [x0 + (x1 - x0) * (sube - y0) / (y1 - y0), sube];
      const inclina = Math.min(.6, Math.atan(.164 * an / (ha * .85)));
      const tramo = (gr: T.Object3D, d: Punto[], ranura: boolean) => {
        const f = new T.Shape(); [...d, ...[...d].reverse().map(([x, y]): Punto => [-x, y])].forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); f.closePath();
        if (ranura) { const fin = ha * .88 / Math.cos(inclina); f.holes.push(redondo(g * 2.8, fin, g * 1.1, fin / 2 + .012)); }
        pieza(gr, f, t, false);
        for (const m of [1, -1]) for (const z of [-.004, t + .002]) gr.add(new T.Line(new T.BufferGeometry().setFromPoints(d.map(([x, y]) => new T.Vector3(x * m, y, z))), linea));
      };
      const solapas = [1, -1].map(x => {
        const eje = new T.Group(), baja = new T.Group(), alta = new T.Group();
        eje.position.set(x * a, h, 0); eje.rotation.y = x * Math.PI / 2; tapa.add(eje); eje.add(baja); alta.position.y = sube; baja.add(alta);
        tramo(baja, [...perfil.slice(0, j), corte], false);
        tramo(alta, [corte, ...perfil.slice(j)].map(([px, y]): Punto => [px, y - sube]), true);
        return { baja, alta };
      });

      texto(base, l * .86, h * .8, [0, h / 2, w / 2 + .004], 0);
      mover = v => { // primero se destraban las solapas, después se abren las hojas
        const e = Math.min(1, v / .5), q = Math.max(0, (v - .3) / .7);
        solapas.forEach(({ baja, alta }) => { baja.rotation.x = e * abreSolapa; alta.rotation.x = -inclina * (1 - e); });
        hojas.forEach(({ hoja, mango }) => { hoja.rotation.x = -inc + q * (inc + abreHoja); mango.rotation.x = inc + q * (abreAsa - inc); });
      };
    } else if (forma === 'tapa' || forma === 'sombrero') { // tapa suelta
      const som = forma === 'sombrero', falda = h * (som ? .5 : .38), g2: Punto[] = pts.map(([x, z]) => [x + Math.sign(x) * .022, z + Math.sign(z) * .022]);
      todos.forEach(i => { pared(base, pts, i, 0, h - .01); pared(tapa, g2, i, -falda, falda); });
      placa(tapa, g2, 0);
      if (som) {
        const cinta = mat('#1d1917', { map: null });
        todos.forEach(i => { pared(base, pts, i, h * .05, h * .11, cinta, .008); pared(tapa, g2, i, -falda + h * .04, h * .11, cinta, .008); });
        // Costura de la tapa
        const pt = [...g2, g2[0]].map(([x, z]) => new T.Vector3(x * .93, t + .005, z * .93));
        const cos = new T.Line(new T.BufferGeometry().setFromPoints(pt), new T.LineDashedMaterial({ color: '#e6c79a', dashSize: .026, gapSize: .018 })); cos.computeLineDistances(); tapa.add(cos);
        // Soporte interior con hueco ovalado
        const s = figura(pts, .975), hueco = new T.Path(); hueco.absellipse(0, 0, l * .24, w * .29, 0, Math.PI * 2, true); s.holes.push(hueco);
        const so = pon(base, new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 40 }), mat('#fbf8f3')); so.rotation.x = -Math.PI / 2; so.position.y = h * .84;
      }
      if (som) { // asa sobre el costado del frente
        const a = l * .13, z = w / 2 + .02, y = -falda * .5;
        tubo(tapa, [[-a, y, z - .01], [-a * .8, y, z + .06], [0, y, z + .09], [a * .8, y, z + .06], [a, y, z - .01]], .022, '#1b1716');
      }
      texto(tapa, l * .72, w * .5, [0, t + .006, 0], -Math.PI / 2);
      const recta = 1.32, zf = -(w / 2 + falda + .16);
      mover = v => {
        const s = Math.min(1, v / .45), m = Math.max(0, (v - .3) / .7), e = m * m * (3 - 2 * m);
        const alto = h + s * (falda + .1), fin = w / 2 * Math.sin(recta) + .03;
        tapa.position.set(-l * .3 * e, alto + (fin - alto) * e + Math.sin(Math.PI * e) * .35, zf * e); tapa.rotation.x = recta * e;
      };
    } else { // tapa con bisagra atrás
      todos.forEach(i => pared(base, pts, i, 0, h));
      tapa.position.set(0, h, -w / 2);
      const q: Punto[] = pts.map(([x, z]) => [x, z + w / 2]); placa(tapa, q, 0);
      const ceja = Math.min(h * .75, w * .32), c = pon(tapa, new T.BoxGeometry(frente * .94, ceja, t), [int, int, int, int, fuera, int]); c.position.set(0, -ceja / 2, w - t * 2.2); c.castShadow = false;
      const ar = forma === 'suaje' || forma === 'pizza';
      if (forma === 'suaje') { // ranura del frente
        const s = new T.Shape(), a = Math.min(l * .16, h), r = h * .035; s.moveTo(-a, -r); s.lineTo(a, -r); s.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2); s.lineTo(-a, r); s.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5);
        const os = new T.MeshBasicMaterial({ color: '#2a1a0e' });
        for (const g of [new T.ShapeGeometry(s), new T.CircleGeometry(h * .11, 32)]) { const o = new T.Mesh(g, os); o.position.set(0, h * .5, w / 2 + .004); base.add(o); }
      }
      if (forma === 'dentro') texto(tapa, l * .82, w * .6, [0, -.008, w * .47], Math.PI / 2, '#231a15');
      else if (ar) texto(tapa, l * .7, w * .5, [0, t + .005, w / 2], -Math.PI / 2);
      else texto(base, frente * .86, h * .8, [0, h / 2, w / 2 + .004], 0);
      mover = v => { tapa.rotation.x = -v * 1.9; };
    }
    // Encuadre en cerrado y abierto
    [0, 1].forEach(v => { mover(v); grupo.updateMatrixWorld(true); new T.Box3().setFromObject(grupo).getBoundingSphere(esfera[v]); });
    [L, W, H].forEach((n, i) => et[i].textContent = `${n} cm`);
    pedir();
  }

  const v3 = new T.Vector3(), mira = new T.Vector3();
  function pintar() {
    cuadro = 0;
    const an = cont.clientWidth, al = cont.clientHeight; if (!est || !an || !al) return;
    const paso = quieto.matches ? 1 : .11, ir = (a: number, b: number) => Math.abs(b - a) < .0008 ? b : a + (b - a) * paso;
    giro = ir(giro, giroQ); alza = ir(alza, alzaQ); ap = quieto.matches ? apQ : Math.abs(apQ - ap) < .02 ? apQ : ap + Math.sign(apQ - ap) * .02;
    const e = ap * ap * (3 - 2 * ap); mover(ap);
    const pr = Math.min(devicePixelRatio || 1, 2);
    if (lienzo.width !== Math.round(an * pr) || lienzo.height !== Math.round(al * pr)) { ren.setPixelRatio(pr); ren.setSize(an, al, false); }
    cam.aspect = an / al; const mv = cam.fov * Math.PI / 360, mh = Math.atan(Math.tan(mv) * cam.aspect);
    const d = (esfera[0].radius + (esfera[1].radius - esfera[0].radius) * e) * (1.04 + (est.forma === 'lonchera' ? -.27 : est.forma === 'tapa' || est.forma === 'sombrero' ? -.14 : .03) * e) / Math.sin(Math.min(mv, mh));
    mira.lerpVectors(esfera[0].center, esfera[1].center, e);
    cam.position.set(Math.sin(giro) * Math.cos(alza), Math.sin(alza), Math.cos(giro) * Math.cos(alza)).multiplyScalar(d).add(mira);
    cam.lookAt(mira); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    ren.render(esc, cam);
    // Medidas junto a los lados visibles
    const { l, w, h } = dims, sx = Math.sin(giro) >= 0 ? 1 : -1, sz = Math.cos(giro) >= 0 ? 1 : -1, m = .17;
    [[0, 0, sz * (w / 2 + m)], [sx * (l / 2 + m), 0, 0], [sx * (l / 2 + m * .8) , h * .5, -sz * (w / 2 + m * .8)]].forEach((p, i) => {
      v3.set(p[0], p[1], p[2]).project(cam); const c = et[i], a = c.offsetWidth / 2 + 4;
      c.style.transform = `translate(-50%,-50%) translate(${Math.min(an - a, Math.max(a, (v3.x + 1) / 2 * an))}px,${Math.min(al - 14, Math.max(14, (1 - v3.y) / 2 * al))}px)`;
    });
    if (giro !== giroQ || alza !== alzaQ || ap !== apQ) pedir();
  }
  function pedir() { if (!cuadro) cuadro = requestAnimationFrame(pintar); }

  // Girar con mouse, dedo o flechas. En celular, tocar la caja solo la gira; la página se mueve deslizando fuera de ella (touch-action en global.css).
  let ult: Punto | null = null;
  const girar = (dx: number, dy: number) => { giroQ -= dx * .01; alzaQ = Math.min(1.35, Math.max(.06, alzaQ + dy * .008)); pedir(); };
  lienzo.addEventListener('pointerdown', e => { ult = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (!ult) return; girar(e.clientX - ult[0], e.clientY - ult[1]); ult = [e.clientX, e.clientY]; });
  for (const x of ['pointerup', 'pointercancel'] as const) lienzo.addEventListener(x, () => ult = null);
  lienzo.addEventListener('keydown', e => { const d = ({ ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, 18], ArrowDown: [0, -18] } as Record<string, Punto>)[e.key]; if (d) { e.preventDefault(); girar(d[0], d[1]); } });
  const ro = new ResizeObserver(pedir); ro.observe(cont);
  document.fonts?.load('800 40px Saira').then(() => est && construir(), () => {});
  return {
    poner(x) { est = x; construir(); },
    abrir(b) {
      if (est?.forma === 'lonchera' && b !== (apQ === 1)) { giroQ = b ? -.75 : -.62; alzaQ = b ? .84 : .5; } // abierta se ve mejor desde arriba
      apQ = b ? 1 : 0; pedir();
    },
    destruir() { cancelAnimationFrame(cuadro); ro.disconnect(); limpiar(); est = null; fibra.dispose(); ren.dispose(); lienzo.remove(); et.forEach(e => e.remove()); },
  };
}
