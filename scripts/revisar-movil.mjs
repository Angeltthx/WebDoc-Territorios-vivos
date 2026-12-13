// Revisión del sitio en celular (y de paso en tableta y computador), sin teléfono: abre cada página en Chrome sin
// ventana, en varios tamaños de pantalla, y guarda
//   - una captura de cada una (para mirarla), y
//   - el «plano» de la página: dónde queda cada elemento y sus estilos principales, para comparar dos revisiones y
//     saber si un cambio en los estilos movió algo (lo usa el refactor del CSS: ordenar sin cambiar lo que se ve).
// Uso (con el servidor de desarrollo corriendo, `npm run dev`):
//   node scripts/revisar-movil.mjs capturar [--url http://localhost:5173] [--salida <carpeta>] [--solo 390x844,/3]
//   node scripts/revisar-movil.mjs comparar <carpeta-antes> <carpeta-despues>
// Las capturas van fuera del repositorio (por defecto en ../capturas-movil/<fecha>): no se versionan.
// Chrome: el de Windows (o el que diga la variable CHROME).

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/** Pantallas: las de celular primero (la razón de ser de esto), luego tableta y computador. */
const VIEWPORTS = [
  { name: '320x568', w: 320, h: 568, mobile: true },
  { name: '360x640', w: 360, h: 640, mobile: true },
  { name: '390x844', w: 390, h: 844, mobile: true },
  { name: '430x932', w: 430, h: 932, mobile: true },
  { name: '844x390', w: 844, h: 390, mobile: true },
  { name: '768x1024', w: 768, h: 1024, mobile: true },
  { name: '1440x900', w: 1440, h: 900, mobile: false },
  // Como la laptop del usuario: con «reducir movimiento» activado (las reglas que lo atienden se revisan también).
  { name: '1440x900-reducido', w: 1440, h: 900, mobile: false, reduce: true },
];

/** Las 24 páginas del recorrido, las hojas y las páginas de fuera del recorrido. `@menu` abre el menú; `@mas`, el botón de la claqueta. */
const ROUTES = [
  '/', ...Array.from({ length: 23 }, (_, i) => `/${i + 2}`),
  '/3@menu', '/3@mas',
  '/tienda', '/cuenta-tu-historia', '/el-proyecto', '/visita-nuqui', '/album-musical', '/guia',
];

/** Estilos que se comparan (lo que mueve o cambia el aspecto de algo). */
const PROPS = [
  'display', 'position', 'visibility', 'opacity', 'z-index', 'top', 'right', 'bottom', 'left', 'width', 'height',
  'min-height', 'max-width', 'max-height', 'margin', 'padding', 'gap', 'grid-template-columns', 'grid-template-rows',
  'flex-direction', 'justify-content', 'align-items', 'align-content', 'font-family', 'font-size', 'font-weight',
  'font-style', 'line-height', 'letter-spacing', 'text-transform', 'text-align', 'color', 'background-color',
  'background-image', 'border', 'border-radius', 'box-shadow', 'transform', 'translate', 'filter', 'backdrop-filter',
  'mask-image', 'overflow-x', 'overflow-y', 'writing-mode', 'aspect-ratio', 'object-fit', 'pointer-events',
  'touch-action', 'scroll-snap-type', 'scroll-snap-align', '-webkit-line-clamp', 'white-space', 'text-overflow',
  'animation-name', 'animation-duration', 'animation-delay', 'animation-iteration-count', 'transition-property',
  'transition-duration', 'flex-wrap', 'text-shadow', 'cursor', 'content', 'columns', 'grid-column', 'grid-row',
  'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'r', 'mask', 'border-left', 'outline',
];
/** Clases que dependen del momento (una foto que terminó de bajar, una señal que ya apareció): no cuentan. */
const VOLATILE = /\b(is-loaded|is-shown|is-ready|is-calling|is-idle|is-clipped)\b/g;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const flag = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};

async function capture() {
  const base = flag('--url', 'http://localhost:5173').replace(/\/$/, '');
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const out = resolve(flag('--salida', join(process.cwd(), '..', 'capturas-movil', stamp)));
  const only = flag('--solo', '').split(',').filter(Boolean);
  const viewports = VIEWPORTS.filter((v) => !only.some((o) => /^\d+x\d+/.test(o)) || only.includes(v.name));
  const routes = ROUTES.filter((r) => !only.some((o) => o.startsWith('/')) || only.includes(r));
  mkdirSync(out, { recursive: true });

  const chromePath = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const profile = mkdtempSync(join(tmpdir(), 'revisar-movil-'));
  const port = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(chromePath, [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run',
    '--mute-audio', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank',
  ], { stdio: 'ignore' });

  let browserWs;
  for (let i = 0; i < 60 && !browserWs; i++) {
    try {
      browserWs = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl;
    } catch {
      await sleep(250);
    }
  }
  if (!browserWs) throw new Error('Chrome no respondió');
  const ws = new WebSocket(browserWs);
  await new Promise((r) => ws.addEventListener('open', r));
  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((r) => {
    const id = ++seq;
    pending.set(id, r);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  const results = {};
  for (const vp of viewports) {
    // Una pestaña nueva por pantalla, con el navegador limpio (sin «ya viste el paso a paso»).
    const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
    const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    await s('Page.enable');
    await s('Runtime.enable');
    await s('Emulation.setDeviceMetricsOverride', { width: vp.w, height: vp.h, deviceScaleFactor: 2, mobile: vp.mobile });
    await s('Emulation.setTouchEmulationEnabled', { enabled: vp.mobile, maxTouchPoints: vp.mobile ? 5 : 0 });
    if (vp.mobile) {
      await s('Emulation.setUserAgentOverride', {
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      });
    }
    // Las pantallas táctiles no tienen «hover»: Chrome sin ventana lo emula solo con estos dos.
    const motion = { name: 'prefers-reduced-motion', value: vp.reduce ? 'reduce' : 'no-preference' };
    await s('Emulation.setEmulatedMedia', {
      features: vp.mobile
        ? [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }, motion]
        : [{ name: 'hover', value: 'hover' }, { name: 'pointer', value: 'fine' }, motion],
    });
    const evaluate = async (expression) => (await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;

    for (const route of routes) {
      const [path, action] = route.split('@');
      await s('Page.navigate', { url: base + path });
      await sleep(path === '/24' ? 9000 : 3500);
      if (action === 'menu') await evaluate(`document.querySelector('.menu-btn')?.click()`);
      if (action === 'mas') await evaluate(`document.querySelector('.dock__more')?.click()`);
      if (action) await sleep(1200);
      // Todo quieto: las animaciones terminan (o, las que no terminan nunca, se detienen al principio) y los videos
      // vuelven al primer cuadro, para que dos revisiones se puedan comparar.
      await evaluate(`(async () => {
        await document.fonts.ready;
        for (const a of document.getAnimations()) {
          try { a.finish(); } catch { a.pause(); a.currentTime = 0; }
        }
        for (const v of document.querySelectorAll('video')) { try { v.pause(); v.currentTime = 0; } catch {} }
        // Los dibujos con animación propia (la gota del mapa del recorrido): quietos al final.
        for (const svg of document.querySelectorAll('svg')) { try { svg.pauseAnimations(); svg.setCurrentTime(60); } catch {} }
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      })()`);
      const name = route === '/' ? 'inicio' : route.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-');
      const shot = await s('Page.captureScreenshot', { format: 'jpeg', quality: 72 });
      mkdirSync(join(out, vp.name), { recursive: true });
      writeFileSync(join(out, vp.name, `${name}.jpg`), Buffer.from(shot.result.data, 'base64'));
      const plan = await evaluate(`(${planOfPage.toString()})(${JSON.stringify(PROPS)}, ${VOLATILE.toString()})`);
      results[`${vp.name} ${route}`] = plan;
      process.stdout.write(`${vp.name} ${route}  ${plan ? Object.keys(plan.nodes).length + ' elementos' : 'sin plano'}\n`);
    }
    await send('Target.closeTarget', { targetId });
  }
  writeFileSync(join(out, 'plano.json'), JSON.stringify(results));
  ws.close();
  chrome.kill();
  await sleep(500);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* Chrome aún lo tiene abierto: queda en la carpeta temporal */
  }
  console.log(`\nListo: ${out}`);
}

/**
 * Se ejecuta dentro de la página: el plano de lo que se ve. Cada elemento se nombra por su camino (etiqueta y posición
 * entre sus hermanos, sin las clases, que pueden cambiar con el tiempo) y guarda su caja y sus estilos.
 */
function planOfPage(props, volatile) {
  const nodes = {};
  const vw = innerWidth;
  const vh = innerHeight;
  const pathOf = (el) => {
    const parts = [];
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const i = n.parentElement ? Array.prototype.indexOf.call(n.parentElement.children, n) : 0;
      parts.push(`${n.tagName.toLowerCase()}${i}`);
    }
    return parts.reverse().join('/');
  };
  const styleOf = (cs) => {
    const o = {};
    for (const p of props) o[p] = cs.getPropertyValue(p);
    return o;
  };
  const round = (x) => Math.round(x * 2) / 2;
  for (const el of document.body.querySelectorAll('*')) {
    // Las páginas del recorrido que no se ven no cuentan (cada una se revisa en su propia dirección).
    const page = el.closest('.stack-page');
    if (page && !page.classList.contains('is-active')) continue;
    if (el.closest('script, style, noscript')) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none') {
      nodes[pathOf(el)] = { display: 'none' };
      continue;
    }
    const b = el.getBoundingClientRect();
    // Lejos de la pantalla (lo que está más allá en una fila que se desliza) solo guarda que existe.
    const far = b.bottom < -vh || b.top > 2 * vh || b.right < -vw || b.left > 2 * vw;
    const entry = {
      cls: (typeof el.className === 'string' ? el.className : el.getAttribute('class') || '').replace(volatile, '').replace(/\s+/g, ' ').trim(),
      box: [round(b.left), round(b.top), round(b.width), round(b.height)],
    };
    if (!far) {
      entry.css = styleOf(cs);
      for (const pseudo of ['::before', '::after']) {
        const ps = getComputedStyle(el, pseudo);
        if (ps.content && ps.content !== 'none' && ps.content !== 'normal') entry[pseudo] = styleOf(ps);
      }
    }
    nodes[pathOf(el)] = entry;
  }
  return { url: location.pathname, nodes };
}

/** Dos valores iguales, sin contar el servidor (las dos revisiones pueden venir de puertos distintos). */
const same = (a, b) => a === b || (typeof a === 'string' && typeof b === 'string'
  && a.replace(/https?:\/\/[^/"')]+/g, '') === b.replace(/https?:\/\/[^/"')]+/g, ''));

function compare() {
  const [a, b] = args.slice(1);
  if (!a || !b) throw new Error('Uso: comparar <carpeta-antes> <carpeta-despues>');
  const before = JSON.parse(readFileSync(join(a, 'plano.json'), 'utf8'));
  const after = JSON.parse(readFileSync(join(b, 'plano.json'), 'utf8'));
  let changed = 0;
  const lines = [];
  for (const key of Object.keys(before)) {
    const x = before[key]?.nodes;
    const y = after[key]?.nodes;
    if (!x || !y) {
      lines.push(`${key}: falta en ${x ? 'después' : 'antes'}`);
      changed++;
      continue;
    }
    const diffs = [];
    for (const path of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const p = x[path];
      const q = y[path];
      if (!p || !q) {
        diffs.push(`  ${path}: ${p ? 'ya no está' : 'nuevo'} (${(p || q).cls || ''})`);
        continue;
      }
      const d = [];
      if (JSON.stringify(p.box) !== JSON.stringify(q.box)) d.push(`caja ${JSON.stringify(p.box)} → ${JSON.stringify(q.box)}`);
      for (const part of ['css', '::before', '::after']) {
        // Un pseudoelemento escondido (display: none) es lo mismo que no tenerlo.
        const hidden = (o) => !o || o.display === 'none';
        if (part !== 'css' && hidden(p[part]) && hidden(q[part])) continue;
        const s = p[part] || {};
        const t = q[part] || {};
        for (const prop of new Set([...Object.keys(s), ...Object.keys(t)])) {
          if (same(s[prop], t[prop])) continue;
          d.push(`${part === 'css' ? '' : part + ' '}${prop}: ${s[prop]} → ${t[prop]}`);
        }
      }
      if (p.display !== q.display) d.push(`display: ${p.display} → ${q.display}`);
      if (d.length) diffs.push(`  ${path} (${q.cls || p.cls || ''})\n    ${d.join('\n    ')}`);
    }
    if (diffs.length) {
      changed++;
      lines.push(`${key}: ${diffs.length} elementos cambiaron`, ...diffs.slice(0, 12), diffs.length > 12 ? `  … y ${diffs.length - 12} más` : '');
    }
  }
  const report = lines.filter(Boolean).join('\n');
  writeFileSync(join(b, 'comparacion.txt'), report || 'Sin cambios.');
  console.log(report || 'Sin cambios.');
  console.log(`\n${changed} de ${Object.keys(before).length} vistas con cambios. Detalle en ${join(b, 'comparacion.txt')}`);
  process.exitCode = changed ? 1 : 0;
}

const command = args[0];
if (command === 'capturar') await capture();
else if (command === 'comparar') compare();
else {
  console.log('Uso: node scripts/revisar-movil.mjs capturar [--url …] [--salida …] [--solo 390x844,/3] | comparar <antes> <después>');
  if (!existsSync('package.json')) process.exitCode = 1;
}
