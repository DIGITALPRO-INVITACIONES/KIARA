// Convierte el contenido de texto de páginas PDF en párrafos fáciles de leer.
// Entrada: [{n, w, h, items}] (items de pdf.js). Salida: [{t:'p'|'h'|'fig', segs:[{p, s}], w?, h?}]
(function (raiz) {
  const mediana = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0 };
  const cuantil = (a, q) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * q))] };

  function lineas(pag) {
    const l = armar(pag, pag.items); let sube = 0;
    for (let i = 1; i < l.length; i++) if (l[i].y > l[i - 1].y + l[i].tam * 1.5) sube++;
    if (!sube) return l;
    // el PDF guarda las frases en desorden: si la página es de una sola columna, se ordena de arriba abajo
    const it = pag.items.filter(i => typeof i.str === 'string' && i.str.trim()).sort((a, b) => b.transform[5] - a.transform[5]), filas = [];
    for (const i of it) { const f = filas[filas.length - 1]; if (f && f[0].transform[5] - i.transform[5] < 4) f.push(i); else filas.push([i]) }
    const c = pag.w / 2; let cruza = 0;
    for (const f of filas) { f.sort((a, b) => a.transform[4] - b.transform[4]); if (f.some((i, k) => { const x = i.transform[4], y = f[k + 1]?.transform[4] ?? 0; return x < c && Math.max(x + i.width, y - x - i.width < 13 ? y : 0) > c })) cruza++ }
    return cruza > filas.length * 0.35 ? filas.flatMap(f => armar(pag, f.map(i => ({ ...i, hasEOL: false })))) : l;
  }
  function armar(pag, items) {
    const out = []; let l = null;
    for (const it of items) {
      if (typeof it.str !== 'string') continue;
      const [a, b, , , x, y] = it.transform, tam = Math.hypot(a, b) || it.height || 10;
      if (!it.str.trim()) { if (l && it.str) l.s += ' '; if (it.hasEOL) l = null; continue }
      if (l && Math.abs(l.y - y) < Math.max(l.tam, tam) * 0.5 && x > l.x1 - tam) {
        if (x - l.x1 > tam * 0.18 && !l.s.endsWith(' ') && !it.str.startsWith(' ')) l.s += ' ';
        l.s += it.str; l.x1 = x + it.width; if (tam > l.tam) { l.tam = tam; l.y = y }
      } else { l = { s: it.str, x0: x, x1: x + it.width, y, tam, p: pag.n }; out.push(l) }
      if (it.hasEOL) l = null;
    }
    for (const x of out) x.s = x.s.replace(/\s+/g, ' ').trim();
    return out.filter(x => x.s);
  }

  function parrafos(pags) {
    const todo = pags.map(p => ({ p, ls: lineas(p) }));
    // encabezados repetidos y números de página
    const clave = s => s.toLowerCase().replace(/[\d\s.·•|—–-]+/g, ''), cuenta = {};
    const borde = (l, h) => l.y > h * 0.9 || l.y < h * 0.09;
    for (const { p, ls } of todo) for (const k of new Set(ls.filter(l => borde(l, p.h)).map(l => clave(l.s)))) cuenta[k] = (cuenta[k] || 0) + 1;
    for (const o of todo) o.ls = o.ls.filter(l => !((l.y < o.p.h * 0.14 || l.y > o.p.h * 0.88) && /^[\W_]*\d{1,4}[\W_]*$/.test(l.s) || borde(l, o.p.h) && (/^[\W\d_]*$|^[\W_]*[ivxlc]+[\W_]*$/i.test(l.s) || cuenta[clave(l.s)] > 2)));

    const pesos = []; for (const { ls } of todo) for (const l of ls) for (let i = 0; i < l.s.length; i += 10) pesos.push(l.tam);
    const cuerpo = mediana(pesos) || 10, out = [];
    const derecha = mediana(todo.filter(o => o.ls.length > 5).map(o => cuantil(o.ls.map(l => l.x1), .8)));
    let act = null, prev = null;
    for (const { p, ls } of todo) {
      if (ls.reduce((n, l) => n + l.s.length, 0) < 40) { // lámina o página sin texto
        out.push({ t: 'fig', segs: [{ p: p.n, s: '' }], w: p.w, h: p.h });
        prev = act = null; continue;
      }
      // márgenes por columna, para páginas a una o dos columnas
      const dos = ls.filter(l => l.x1 < p.w * 0.53 || l.x0 > p.w * 0.47).length > ls.length * 0.75 && ls.filter(l => l.x0 > p.w * 0.47).length > ls.length * 0.25;
      const col = l => dos && l.x0 > p.w * 0.47 ? 1 : 0, m = [0, 1].map(c => {
        const g = ls.filter(l => col(l) === c); return g.length ? { i: cuantil(g.map(l => l.x0), .3), d: cuantil(g.map(l => l.x1), .8) } : null;
      });
      const saltos = []; for (let i = 1; i < ls.length; i++) { const d = ls[i - 1].y - ls[i].y; if (d > 0) saltos.push(d) }
      const paso = saltos.length ? cuantil(saltos, .25) : cuerpo * 1.3;
      ls.forEach((l, i) => {
        const iz = m[col(l)].i, de = dos ? m[col(l)].d : Math.max(m[0].d, Math.min(derecha, p.w)), ancho = Math.max(1, de - iz);
        l.corta = l.x1 < de - ancho * 0.12; l.muycorta = l.x1 < de - ancho * 0.3;
        const tit = l.s.length < 120 && l.tam > cuerpo * 1.18, fin = prev && /[.!?:»”")\]]\d*$/.test(prev.s);
        const salto = prev && prev.p === l.p ? prev.y - l.y : 0, nuevaPag = !prev || prev.p !== l.p || salto < 0;
        // una frase sin terminar que sigue en minúscula es el mismo párrafo, aunque el escaneo esté torcido
        const sigue = prev && !fin && !/[;,]$/.test(prev.s) && /^[\p{Ll}]/u.test(l.s) && salto < paso * 1.9;
        const corte = !act || (act.t === 'h') !== tit || (tit && Math.abs(prev.tam - l.tam) > 1.5)
          || (!tit && !sigue && (salto > paso * 1.35 || (l.x0 > iz + cuerpo * 0.7 && !(prev.x0 > iz + cuerpo * 0.7 && prev.p === l.p && !prev.corta)) || (prev.corta && fin) || (prev.muycorta && !nuevaPag)));
        if (corte) out.push(act = { t: tit ? 'h' : 'p', segs: [{ p: l.p, s: l.s }] });
        else {
          let u = act.segs[act.segs.length - 1];
          const guion = /[\p{L}][-\u00ad\u2010]$/u.test(u.s) && /^\p{Ll}/u.test(l.s);
          u.s = guion ? u.s.slice(0, -1) : u.s + ' ';
          if (u.p === l.p) u.s += l.s; else act.segs.push({ p: l.p, s: l.s });
        }
        prev = l;
      });
    }
    return out;
  }
  raiz.parrafos = parrafos;
  raiz.textoPlano = items => items.map(i => (i.str || '') + (i.hasEOL ? ' ' : '')).join('').replace(/\s+/g, ' ');
})(typeof module === 'object' ? module.exports : window);
