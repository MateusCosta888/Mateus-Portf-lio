/* The page's moving parts.
   - The background is the ASCII animals engine (assets/zoo): one species per section of the page,
     drawn on a grid of CW×CH cells that stays aligned with the page while it scrolls.
   - Behind text and scenes the animals keep swimming but fade toward the background (the veil),
     so nothing needs an opaque panel.
   - Every project scene draws on the same grid, so its tiles sit on the background's lines. */
(() => {
  'use strict';
  const { Flock, AsciiRenderer, ANIMALS } = window.Zoo;
  const CW = 10, CH = 14;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const GLYPHS = '%tSX$&#;:+=*';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motion = !reduced;

  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = (x, y) => {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const pick = (str, r) => str[Math.floor(r * str.length) % str.length];

  /* ---------- theme ---------- */
  const THEMES = {
    light: { paper: '#FAFAF8', ink: '#17181B', ink2: '#55585F', mosaic: '#17181B', mosaicGlyph: '#4A4D56', band: '#9AA6CC', veil: 0.8,
      ramp: ['#D5D6DA', '#B5B7BD', '#8D9098', '#686B74', '#464951', '#2A2C31', '#17181B'] },
    dark: { paper: '#050506', ink: '#ECECE6', ink2: '#9A9DA6', mosaic: '#E6E6E0', mosaicGlyph: '#8E9099', band: '#7F93CF', veil: 0.74,
      ramp: ['#2A2B30', '#44464D', '#666970', '#8C8F97', '#B2B4BA', '#D4D5D9', '#F2F2EE'] },
  };
  const C = { orange: '#EE7A3C', blue: '#8EA2D8', blueInk: '#5A6DB0' };
  const root = document.documentElement;
  let themeName = 'light';
  try { themeName = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch { /* storage blocked */ }
  let TH = THEMES[themeName];
  root.dataset.theme = themeName;

  /* ---------- language: English by default, Portuguese on request ---------- */
  // The page's markup is English; PT holds the Portuguese for every [data-i18n] / [data-i18n-aria] key.
  const PT = {
    skip: 'Pular para o conteúdo', nav: 'Principal', 'nav.work': 'Trabalho', 'nav.about': 'Sobre', 'nav.contact': 'Contato',
    hero: 'Escrevo software para <b>Windows</b>, em <b>C++</b> e com <b>agentes de IA</b>. Abaixo, cinco projetos, cada um rodando ao vivo.',
    lunmi: 'Uma assistente de IA para Windows que conversa e age no computador. Ela pede confirmação antes de agir, verifica o resultado e avisa quando não conseguiu confirmar.',
    built: 'Feito com', status: 'Estado', model: 'Modelo', 'model.v': 'Escolhido por quem usa', type: 'Tipo', colors: 'Cores', shortcut: 'Atalho',
    'lunmi.code': 'Código da Lunmi', 'lunmi.beta': 'Baixar a beta', orb: 'Orb da Lunmi, com olhos que seguem o cursor', log: 'Exemplo de conversa com a Lunmi',
    mp: 'Um botão no Claude Code que transforma um pedido vago em um pedido concreto, usando o que a conversa já diz. Ele revisa, não inventa requisitos, e nunca envia nada por você.',
    'mp.type': 'Mod para o Claude Code', 'mp.code': 'Código do Melhorar Prompt',
    'mp.scene': "Antes: agora arruma essa parte q esta ruim. Depois: Agora arruma a validação de e-mail em src/Signup.tsx, que ainda rejeita endereços com '+'. Investiga a causa antes de alterar e não mexe no que já funciona.",
    hp: 'Desenhar no ar com a webcam. O rastreamento encontra 21 pontos da mão: o indicador levantado vira pincel, e a mão fechada vira uma borracha.',
    'hp.colors': '5 tintas e borracha', 'hp.code': 'Código do HandPaint', 'hp.scene': 'Uma mão feita de caracteres desenha com o indicador e apaga com o punho fechado',
    'hp.hint': 'Passe o mouse para desenhar · segure o clique para apagar',
    cx: 'Um sandbox de jogo de deus escrito do zero. O terreno é procedural, e os habitantes seguem máquinas de estado para decidir sozinhos o que fazer.',
    'cx.type': 'Jogo de simulação', 'cx.code': 'Código do ChapiX', 'cx.scene': 'Uma ilha gerada por ruído, com habitantes que cortam árvores e levam madeira para casa', 'cx.hint': 'Clique para erguer terra',
    sg: 'Gestor de sprints com janelas arrastáveis e paleta de comandos. Cada conta pode gerar um link revogável para que agentes de IA leiam o quadro, criem tarefas e marquem trabalho feito.',
    'sg.stack': 'JS sem framework · PHP · MySQL', 'sg.code': 'Código do SprintG', 'sg.scene': 'Quadro com tarefas passando de planeada para em curso e feita',
    portrait: 'Retrato de Mateus Costa em ASCII. Clique para trocar entre ASCII e foto; o cursor mostra a outra versão', 'portrait.hint': 'Passe o mouse para o raio-x · clique para trocar',
    about: 'Sobre', 'about.1': 'Trabalho entre o C++ e a web. Meus projetos vão de um sandbox em Raylib a uma assistente desktop em Electron e Python.',
    'about.2': 'Gosto de software que faz algo concreto na máquina de alguém e que diz com honestidade quando não conseguiu.',
    contact: 'Contato', 'cv.pdf': 'Baixar CV (PDF)', cv: 'Baixar CV',
  };
  // strings the scenes draw themselves
  const SAY = {
    en: {
      dark: 'Dark theme', light: 'Light theme', other: 'Português', otherLang: 'pt-BR',
      desc: 'Mateus Costa writes software for Windows, in C++ and with AI agents. Main project: Lunmi, an assistant that carries out tasks on the computer.',
      draft: "now fix that part that's broken",
      better: "Now fix the e-mail validation in src/Signup.tsx, which still rejects addresses with '+'. Find the cause before changing anything and don't touch what already works.",
      lanes: [['PLANNED', 'PLAN'], ['IN PROGRESS', 'DOING'], ['DONE', 'DONE']],
      move: (id, toDone) => `> move ${id} to ${toDone ? 'done' : 'in progress'}`,
      you: 'you',
      steps: ['Create a folder called Lunmi Test on the desktop.', 'I’ll create the folder “Lunmi Test”. Confirm?', 'Confirm', 'Working on the desktop…', 'Folder created. I checked: it’s on the desktop.'],
    },
    pt: {
      dark: 'Tema escuro', light: 'Tema claro', other: 'English', otherLang: 'en',
      desc: 'Mateus Costa escreve software para Windows, em C++ e com agentes de IA. Projeto principal: a Lunmi, uma assistente que executa tarefas no computador.',
      draft: 'agora arruma essa parte q esta ruim',
      better: "Agora arruma a validação de e-mail em src/Signup.tsx, que ainda rejeita endereços com '+'. Investiga a causa antes de alterar e não mexe no que já funciona.",
      lanes: [['PLANEADA', 'PLAN'], ['EM CURSO', 'CURSO'], ['FEITA', 'FEITA']],
      move: (id, toDone) => `> mover ${id} para ${toDone ? 'feita' : 'em curso'}`,
      you: 'você',
      steps: ['Cria uma pasta chamada Teste Lunmi na área de trabalho.', 'Vou criar a pasta “Teste Lunmi”. Confirma?', 'Confirmar', 'Executando na área de trabalho…', 'Pasta criada. Verifiquei: ela está na área de trabalho.'],
    },
  };
  const EN = {};
  document.querySelectorAll('[data-i18n]').forEach(el => { EN[el.dataset.i18n] = el.innerHTML; });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { EN[el.dataset.i18nAria] = el.getAttribute('aria-label'); });
  let lang = 'en';
  try { lang = localStorage.getItem('lang') === 'pt' ? 'pt' : 'en'; } catch { /* storage blocked */ }
  let L = SAY[lang];

  /* ---------- input ---------- */
  const pointer = { x: -1e4, y: -1e4, down: false };
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1e4; });
  addEventListener('pointerup', () => { pointer.down = false; });
  addEventListener('pointercancel', () => { pointer.down = false; });

  /* ---------- background: the animals ---------- */
  const pond = document.getElementById('pond');
  // Section → species. Tuned a little sparser than the reference so text stays readable.
  const TUNE = {
    koi: { density: 1.1, size: 1.35 }, jellyfish: { density: 0.8 }, butterflies: { density: 0.75 }, hummingbirds: { density: 0.8 },
    cranes: { density: 0.8 }, swallows: { density: 0.7 }, moths: { density: 0.8 }, turtles: { density: 0.9 },
  };
  const tuningFor = key => ({ ...ANIMALS[key].defaults, ...(TUNE[key] || {}) });
  let species = document.querySelector('[data-animal]')?.dataset.animal || 'koi';
  let tuning = tuningFor(species);
  let flock = new Flock(ANIMALS[species], tuning);
  const renderer = new AsciiRenderer(pond, tuning);
  renderer.fixedCell = { cw: CW, ch: CH };
  renderer.setFontFamily(MONO);
  renderer.setAnimal(ANIMALS[species], tuning);
  renderer.setTheme(themeName);
  renderer.veilAmount = TH.veil;
  const veilEls = [...document.querySelectorAll('[data-veil]')];
  const sections = [...document.querySelectorAll('[data-animal]')];

  function sizePond() {
    renderer.resize(innerWidth, innerHeight, DPR);
    flock.resize(innerWidth, innerHeight);
  }
  sizePond();
  addEventListener('resize', sizePond);

  let swapping = false;
  function chooseSpecies() {
    if (swapping) return;
    const mid = innerHeight / 2;
    const s = sections.find(el => { const b = el.getBoundingClientRect(); return b.top <= mid && b.bottom > mid; });
    const want = s ? s.dataset.animal : species;
    if (want === species) return;
    swapping = true;
    pond.classList.add('swap');
    setTimeout(() => {
      species = want;
      tuning = tuningFor(species);
      flock = new Flock(ANIMALS[species], tuning);
      renderer.setAnimal(ANIMALS[species], tuning);
      flock.resize(innerWidth, innerHeight);
      if (!motion) for (let i = 0; i < 240; i++) flock.step(1 / 60);
      pond.classList.remove('swap');
      swapping = false;
      if (!motion) once();
    }, 680);
  }

  let acc = 0, lastSplash = 0;
  function drawPond(now, dt) {
    if (motion) {
      acc += dt / 1000;
      let n = 0;
      while (acc >= 1 / 60 && n < 4) { flock.step(1 / 60); acc -= 1 / 60; n++; }
      if (n === 4) acc = 0;
      if (pointer.x > -1e3 && now - lastSplash > 70) { flock.events.push({ x: pointer.x, y: pointer.y, radius: 1, amount: 0.35 }); lastSplash = now; }
    }
    renderer.setScroll(scrollY);
    renderer.setVeil(veilEls.map(el => el.getBoundingClientRect()).filter(b => b.bottom > 0 && b.top < innerHeight), TH.veil);
    renderer.render(flock, motion ? dt / 1000 : 1 / 60);
  }
  addEventListener('pointerdown', e => {
    pointer.down = true;
    if (!motion || e.target.closest('a, button, input, label, canvas[data-scene]')) return;
    flock.startle(e.clientX, e.clientY);
  });

  /* ---------- scene canvases ---------- */
  function setup(canvas, fontScale = 0.74) {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * DPR)), h = Math.max(1, Math.round(r.height * DPR));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(CH * fontScale)}px ${MONO}`;
    return { ctx, r };
  }
  // A tile leaves the grid line (left/top pixel) visible, like the background's cells.
  function painter(ctx) {
    return (px, py, bg, glyph, fg, alpha = 1) => {
      ctx.globalAlpha = alpha;
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(px + 1, py + 1, CW - 1, CH - 1); }
      if (glyph && fg) { ctx.fillStyle = fg; ctx.fillText(glyph, px + CW / 2 + 0.5, py + CH / 2 + 1); }
      ctx.globalAlpha = 1;
    };
  }

  const scenes = [];
  function makeScene(canvas, impl) {
    const sc = { canvas, impl, visible: false, state: null, cols: 0, rows: 0, ox: 0, oy: 0, theme: '' };
    sc.render = (t, dt) => {
      const { ctx, r } = setup(canvas, impl.font || 0.74);
      const W = r.width, H = r.height;
      ctx.clearRect(0, 0, W, H);
      const ox = mod(-Math.round(r.left), CW), oy = mod(-Math.round(r.top + scrollY), CH);
      const cols = Math.floor((W - ox) / CW), rows = Math.floor((H - oy) / CH);
      sc.ox = ox; sc.oy = oy;
      if (!sc.state || cols !== sc.cols || rows !== sc.rows || (impl.themed && sc.theme !== themeName) || (impl.worded && sc.lang !== lang)) {
        sc.cols = cols; sc.rows = rows; sc.theme = themeName; sc.lang = lang; sc.state = impl.init(cols, rows, t);
      }
      const tile = painter(ctx);
      const cell = (cx, cy, bg, g, fg, a) => { if (cx >= 0 && cy >= 0 && cx < cols && cy < rows) tile(ox + cx * CW, oy + cy * CH, bg, g, fg, a); };
      const lp = {
        x: (pointer.x - r.left - ox) / CW, y: (pointer.y - r.top - oy) / CH, px: pointer.x - r.left, py: pointer.y - r.top,
        inside: pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom,
      };
      impl.draw(sc.state, { t, dt, cols, rows, cell, ctx, lp, ox, oy, W, H });
    };
    scenes.push(sc);
    return sc;
  }
  addEventListener('pointerdown', e => {
    for (const sc of scenes) {
      const b = sc.canvas.getBoundingClientRect();
      if (sc.impl.click && sc.state && e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) {
        sc.impl.click(sc.state, Math.floor((e.clientX - b.left - sc.ox) / CW), Math.floor((e.clientY - b.top - sc.oy) / CH));
      }
    }
  });

  function wrap(text, width) {
    const out = [];
    let line = '';
    for (const w of text.split(' ')) {
      if (!line) line = w;
      else if ((line + ' ' + w).length <= width) line += ' ' + w;
      else { out.push(line); line = w; }
      while (line.length > width) { out.push(line.slice(0, width)); line = line.slice(width); }
    }
    if (line) out.push(line);
    return out;
  }
  const words = (cell, x, y, text, fg, bg) => { for (let i = 0; i < text.length; i++) if (text[i] !== ' ' || bg) cell(x + i, y, bg, text[i], fg); };

  /* name: the hero's mosaic lettering */
  const NAME = {
    init(cols, rows, t) {
      const off = document.createElement('canvas');
      off.width = cols * CW; off.height = rows * CH;
      const x = off.getContext('2d');
      x.font = '800 100px Archivo, sans-serif';
      const m = x.measureText('MATEUS'), cap = m.actualBoundingBoxAscent / 100, gap = 0.18;
      const fs = Math.min((cols * CW - CW) / (m.width / 100), rows * CH / (cap * 2 + gap));
      x.font = `800 ${fs}px Archivo, sans-serif`;
      x.fillText('MATEUS', 0, fs * cap);
      x.fillText('COSTA', 0, fs * cap * 2 + fs * gap);
      const img = x.getImageData(0, 0, off.width, off.height).data, cells = [];
      const at = (px, py) => img[(Math.min(off.height - 1, py) * off.width + Math.min(off.width - 1, px)) * 4 + 3];
      // on narrow screens the letters get half-size tiles, two per cell each way, so they stay legible
      const sub = cols < 70 ? 2 : 1, cw = CW / sub, ch = CH / sub;
      for (let cy = 0; cy < rows * sub; cy++) for (let cx = 0; cx < cols * sub; cx++) {
        let a = 0;
        for (const [u, v] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) a += at(Math.floor((cx + u) * cw), Math.floor((cy + v) * ch));
        if (a / (5 * 255) > 0.5) cells.push({ x: cx / sub, y: cy / sub, delay: Math.random() * 900 + cx * 4 / sub, seed: Math.random() });
      }
      return { cells, t0: t, sub };
    },
    draw(s, { t, cell, lp, ctx, ox, oy }) {
      if (s.sub > 1) {
        // small tiles: colour only, no glyph
        const w = CW / s.sub, h = CH / s.sub;
        cell = (cx, cy, bg) => { ctx.fillStyle = bg; ctx.fillRect(ox + cx * CW + 1, oy + cy * CH + 1, w - 1, h - 1); };
      }
      for (const c of s.cells) {
        const age = motion ? t - s.t0 - c.delay : 1e5;
        if (age < 0) continue;
        if (age < 260) { cell(c.x, c.y, C.orange, pick(GLYPHS, Math.random()), '#FBE3D3'); continue; }
        const d = lp.inside ? Math.hypot((c.x - lp.x) * CW, (c.y - lp.y) * CH) : 999;
        if (d < 42) cell(c.x, c.y, C.orange, pick(GLYPHS, Math.random()), '#FBE3D3');
        else if (d < 84) cell(c.x, c.y, C.blue, pick(GLYPHS, hash(c.x, c.y + Math.floor(t / 90))), '#E6EBF8');
        else {
          const band = mod(c.x * CW - t / 2 + c.y * CH * 0.6, 2600);
          const g = pick(GLYPHS, hash(c.x, c.y + Math.floor(t / 2600 + c.seed * 4)));
          cell(c.x, c.y, TH.mosaic, g, band < 70 ? TH.band : TH.mosaicGlyph);
        }
      }
    },
  };

  /* lunmi: particles orbiting the real orb, timed with the demo conversation */
  const lunmi = { mode: 'idle' };
  const LUNMI = {
    init() {
      return {
        parts: Array.from({ length: 46 }, () => ({
          a: Math.random() * Math.PI * 2, r: 1.1 + Math.random() * 0.8, v: (0.4 + Math.random() * 0.8) * (Math.random() < 0.5 ? -1 : 1),
          g: pick("·.:+*'", Math.random()), c: Math.floor(Math.random() * 4),
        })),
        phase: 0,
      };
    },
    draw(s, { dt, cell, t, ox, oy }) {
      const orb = document.querySelector('.orb');
      const o = orb.getBoundingClientRect(), c = orb.parentElement.getBoundingClientRect();
      const cx = o.left - c.left + o.width / 2 - ox, cy = o.top - c.top + o.height / 2 - oy, R = o.width / 2;
      const speed = { idle: 1, listening: 1.7, thinking: 3.2, speaking: 1.4 }[lunmi.mode] || 1;
      const cols = [C.blue, TH.ink, C.blueInk, C.orange];
      if (motion) s.phase += dt * 0.00035 * speed;
      for (const p of s.parts) {
        const a = p.a + s.phase * p.v, rr = R * p.r;
        cell(Math.floor((cx + Math.cos(a) * rr) / CW), Math.floor((cy + Math.sin(a) * rr * 0.92) / CH), null, p.g, cols[p.c]);
      }
      if (lunmi.mode === 'speaking' || lunmi.mode === 'listening') {
        for (let k = 0; k < 2; k++) {
          const prog = mod(t / 1300 + k / 2, 1), rr = R * (1.02 + prog * 0.9), seen = new Set();
          for (let i = 0; i < 120; i++) {
            const an = i / 120 * Math.PI * 2, x = Math.floor((cx + Math.cos(an) * rr) / CW), y = Math.floor((cy + Math.sin(an) * rr) / CH);
            if (seen.has(x * 999 + y)) continue;
            seen.add(x * 999 + y);
            cell(x, y, lunmi.mode === 'speaking' ? 'rgba(142,162,216,.35)' : 'rgba(238,122,60,.3)', null, null, 1 - prog);
          }
        }
      }
    },
  };

  /* melhorar prompt: the vague draft becomes the concrete request, cell by cell */
  const PROMPT = {
    font: 0.8,
    worded: true,
    init(cols, rows, t) {
      const inner = Math.max(12, Math.min(cols - 4, 64));
      const a = wrap('> ' + L.draft, inner), b = wrap('> ' + L.better, inner);
      const n = Math.max(a.length, b.length), cells = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < inner; x++) {
        cells.push({ x, y, a: (a[y] || '')[x] || ' ', b: (b[y] || '')[x] || ' ', d: Math.random() * 0.75 + (y * inner + x) / (n * inner) * 0.25 });
      }
      const h = n + 5;
      return { cells, inner, lines: n, t0: t, top: Math.max(1, Math.floor((rows - h) / 2)) };
    },
    draw(s, { t, cols, rows, cell }) {
      const L = 13600, p = motion ? mod(t - s.t0, L) : 9000;
      let k = 0, press = '', toB = true;
      if (p < 2600) k = 0;
      else if (p < 3200) press = 'm';
      else if (p < 4800) k = (p - 3200) / 1600;
      else if (p < 10600) k = 1;
      else if (p < 11200) { k = 1; press = 'u'; }
      else { k = 1 - Math.min(1, (p - 11200) / 1300); toB = false; }
      const top = s.top, x0 = 1, w = Math.min(cols - 2, s.inner + 2), bottom = Math.min(rows - 2, top + 4 + s.lines);
      // ascii frame, the same one the mod's README draws
      for (let x = x0; x < x0 + w; x++) for (const y of [top, top + 2, bottom]) cell(x, y, null, '-', TH.ink2);
      for (let y = top; y <= bottom; y++) {
        const corner = y === top || y === top + 2 || y === bottom;
        cell(x0, y, null, corner ? '+' : '|', TH.ink2); cell(x0 + w - 1, y, null, corner ? '+' : '|', TH.ink2);
      }
      const b1 = ' Melhorar prompt ', b2 = ' Desfazer ';
      words(cell, x0 + 1, top + 1, b1, press === 'm' ? '#FFF' : '#17181B', press === 'm' ? C.orange : '#F2D9CB');
      if (x0 + 2 + b1.length + b2.length < x0 + w) words(cell, x0 + 2 + b1.length, top + 1, b2, press === 'u' ? '#FFF' : '#17181B', press === 'u' ? C.blueInk : '#E2E7F5');
      for (const c of s.cells) {
        const y = top + 3 + c.y;
        if (y >= bottom) continue;
        const local = (k - c.d * 0.8) / 0.2;
        let ch, bg = null, fg = TH.ink;
        if (local <= 0) ch = c.a;
        else if (local >= 1) ch = c.b;
        else { ch = pick(GLYPHS, Math.random()); bg = toB ? '#FBE3D3' : '#E2E7F5'; fg = toB ? C.orange : C.blueInk; }
        if (ch === ' ' && !bg) continue;
        if (ch === '>' && c.x === 0) fg = C.orange;
        cell(x0 + 1 + c.x, y, bg, ch, fg);
      }
    },
  };

  /* handpaint: an ascii hand that draws with the index finger and erases with a fist */
  const INKS = ['#E2492D', '#EE7A3C', '#E0AE33', '#3F9A5B', '#5A6DB0'];
  // Drawn in 16px units, then sampled on CW×CH cells.
  function handMask(pose, k) {
    const kx = 16 / CW * k, ky = 16 / CH * k, U = 4;
    const GW = Math.ceil(24 * kx), GH = Math.ceil(31 * ky), off = document.createElement('canvas');
    off.width = GW * U; off.height = GH * U;
    const x = off.getContext('2d');
    x.scale(U * kx, U * ky); x.fillStyle = x.strokeStyle = '#000'; x.lineCap = 'round';
    const cap = (a, b, c, d, r) => { x.lineWidth = r * 2; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
    x.beginPath(); x.roundRect(6, 13, 12, 12, 3); x.fill();
    x.fillRect(8, 24, 9, 7);
    if (pose === 'point') { cap(8.6, 15, 8.6, 2.2, 1.55); cap(11.6, 15, 11.9, 11.6, 1.55); cap(14.3, 15.5, 14.6, 12.4, 1.5); cap(16.6, 17, 17.2, 14.6, 1.35); cap(7, 20, 3.2, 14.8, 1.7); }
    else { cap(8.6, 14.5, 8.8, 11.6, 1.65); cap(11.6, 14.2, 11.8, 11.2, 1.65); cap(14.3, 14.5, 14.5, 11.7, 1.6); cap(16.6, 15.8, 16.9, 13.3, 1.45); cap(7.2, 19.5, 12.6, 16.8, 1.75); }
    const d = x.getImageData(0, 0, off.width, off.height).data, on = new Set(), list = [];
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      let a = 0;
      for (let j = 0; j < U; j++) for (let i = 0; i < U; i++) a += d[((gy * U + j) * off.width + gx * U + i) * 4 + 3];
      if (a / (U * U * 255) > 0.45) { on.add(gx + ',' + gy); list.push([gx, gy]); }
    }
    const [ax, ay] = pose === 'point' ? [8.6 * kx, 1.5 * ky] : [12 * kx, 17 * ky];
    return list.map(([gx, gy]) => ({
      dx: gx - Math.round(ax), dy: gy - Math.round(ay),
      edge: !(on.has(gx - 1 + ',' + gy) && on.has(gx + 1 + ',' + gy) && on.has(gx + ',' + (gy - 1)) && on.has(gx + ',' + (gy + 1))),
    }));
  }
  const HAND = {
    init(cols, rows, t) {
      const k = clamp(Math.min(rows * CH / 600, cols * CW / 480), 0.5, 1);
      return { point: handMask('point', k), fist: handMask('fist', k), k, trail: new Map(), last: null, t0: t };
    },
    draw(s, { t, cols, rows, cell, lp }) {
      const p = motion ? mod(t - s.t0, 11000) : 6000;
      let mode, x, y;
      if (lp.inside) { mode = pointer.down ? 'erase' : 'draw'; x = lp.x; y = lp.y; }
      else if (p < 7600) { mode = 'draw'; const a = (t - s.t0) * 0.0009; x = cols * 0.5 + cols * 0.3 * Math.sin(a); y = rows * 0.4 + rows * 0.24 * Math.sin(2 * a); }
      else { mode = 'erase'; x = cols * 0.5 + cols * 0.32 * Math.sin(t * 0.003); y = rows * 0.42 + rows * 0.22 * Math.cos(t * 0.0021); }
      x = Math.round(x); y = Math.round(y);
      const ink = INKS[Math.floor(t / 1800) % INKS.length];
      if (motion) {
        if (mode === 'draw') {
          const from = s.last && s.last.mode === 'draw' ? s.last : { x, y };
          const n = Math.max(Math.abs(x - from.x), Math.abs(y - from.y), 1);
          for (let i = 0; i <= n; i++) {
            const px = Math.round(from.x + (x - from.x) * i / n), py = Math.round(from.y + (y - from.y) * i / n);
            for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]) s.trail.set((px + dx) + ',' + (py + dy), ink);
          }
        } else {
          const rad = (4 * s.k + 1.5) * 16;
          for (const key of [...s.trail.keys()]) {
            const [tx, ty] = key.split(',').map(Number);
            if (Math.hypot((tx - x) * CW, (ty - y) * CH) < rad) s.trail.delete(key);
          }
        }
      }
      s.last = { x, y, mode };
      for (const [key, col] of s.trail) {
        const [tx, ty] = key.split(',').map(Number);
        cell(tx, ty, col, pick(GLYPHS, hash(tx, ty)), 'rgba(255,255,255,.55)');
      }
      for (const m of mode === 'draw' ? s.point : s.fist) {
        cell(x + m.dx, y + m.dy, m.edge ? '#C9A27F' : '#F1DCC8', pick(GLYPHS, hash(m.dx, m.dy + 7)), m.edge ? '#8E6547' : '#C49A77');
      }
    },
  };

  /* chapix: a tiny god-game world with villagers that cut trees and bring wood home */
  function valueNoise(seed) {
    const h = (x, y) => hash(x + seed * 131, y - seed * 71), sm = v => v * v * (3 - 2 * v);
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
      const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  const T = { DEEP: 0, WATER: 1, SAND: 2, GRASS: 3, FOREST: 4, ROCK: 5, HOUSE: 6 };
  const walk = v => v === T.SAND || v === T.GRASS || v === T.HOUSE;
  const WORLD = {
    init(cols, rows, t) {
      const n = valueNoise(Math.floor(Math.random() * 1000)), map = [];
      const fx = CW / 16, fy = CH / 16;  // noise is scaled in 16px units so the island keeps its size
      for (let y = 0; y < rows; y++) {
        const row = [];
        for (let x = 0; x < cols; x++) {
          const dx = (x - cols / 2) / (cols / 2), dy = (y - rows / 2) / (rows / 2);
          let h = n(x * fx * 0.11, y * fy * 0.11) * 0.6 + n(x * fx * 0.25, y * fy * 0.25) * 0.3 + n(x * fx * 0.6, y * fy * 0.6) * 0.1;
          h = h * 0.75 + 0.42 * (1 - Math.min(1, Math.hypot(dx, dy) * 0.95));
          row.push(h < 0.33 ? T.DEEP : h < 0.4 ? T.WATER : h < 0.45 ? T.SAND : h < 0.64 ? T.GRASS : h < 0.74 ? T.FOREST : T.ROCK);
        }
        map.push(row);
      }
      const grass = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (map[y][x] === T.GRASS) grass.push([x, y]);
      grass.sort((a, b) => Math.hypot((a[0] - cols / 2) * CW, (a[1] - rows / 2) * CH) - Math.hypot((b[0] - cols / 2) * CW, (b[1] - rows / 2) * CH));
      const homes = [];
      for (const g of grass) {
        if (homes.length >= 4) break;
        if (homes.every(hm => Math.hypot((hm[0] - g[0]) * CW, (hm[1] - g[1]) * CH) > 100)) { homes.push(g); map[g[1]][g[0]] = T.HOUSE; }
      }
      const folk = [];
      homes.forEach(hm => { for (let i = 0; i < 2; i++) folk.push({ x: hm[0], y: hm[1], home: hm, state: 'wander', tx: hm[0], ty: hm[1], timer: 0, carry: false }); });
      return { map, folk, cols, rows, next: t };
    },
    click(s, cx, cy) {
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 3; x <= cx + 3; x++) {
        if (!s.map[y] || s.map[y][x] === undefined || Math.hypot((x - cx) * CW, (y - cy) * CH) > 34) continue;
        const v = s.map[y][x];
        s.map[y][x] = v === T.DEEP ? T.WATER : v === T.WATER ? T.SAND : v === T.SAND ? T.GRASS : v === T.GRASS ? T.FOREST : v;
      }
    },
    step(s) {
      const { map, cols, rows } = s;
      const at = (x, y) => (map[y] && map[y][x] !== undefined ? map[y][x] : T.DEEP);
      for (const a of s.folk) {
        if (a.state === 'chop') {
          if (--a.timer <= 0) {
            if (at(a.tx, a.ty) === T.FOREST && Math.random() < 0.6) map[a.ty][a.tx] = T.GRASS;
            a.carry = true; a.state = 'home'; a.tx = a.home[0]; a.ty = a.home[1];
          }
          continue;
        }
        const adj = Math.max(Math.abs(a.x - a.tx), Math.abs(a.y - a.ty));
        if (a.state === 'tree' && adj <= 1) { a.state = 'chop'; a.timer = 7; continue; }
        if ((a.state === 'home' && adj <= 0) || (a.state === 'wander' && (adj <= 0 || ++a.timer > 16))) {
          a.carry = false; a.timer = 0;
          let best = null, bd = 1e9;
          if (Math.random() < 0.6) {
            for (let y = a.y - 9; y <= a.y + 9; y++) for (let x = a.x - 12; x <= a.x + 12; x++) {
              const d = Math.hypot((x - a.x) * CW, (y - a.y) * CH) + Math.random() * 30;
              if (at(x, y) === T.FOREST && d < bd) { bd = d; best = [x, y]; }
            }
          }
          if (best) { a.state = 'tree'; [a.tx, a.ty] = best; }
          else { a.state = 'wander'; a.tx = clamp(a.home[0] + Math.round((Math.random() - 0.5) * 18), 0, cols - 1); a.ty = clamp(a.home[1] + Math.round((Math.random() - 0.5) * 12), 0, rows - 1); }
          continue;
        }
        const dx = Math.sign(a.tx - a.x), dy = Math.sign(a.ty - a.y);
        const tries = [[dx, dy], [dx, 0], [0, dy], [dy, dx], [-dy, -dx], [Math.round(Math.random() * 2 - 1), Math.round(Math.random() * 2 - 1)]];
        for (const [mx, my] of tries) if ((mx || my) && walk(at(a.x + mx, a.y + my))) { a.x += mx; a.y += my; break; }
      }
      if (Math.random() < 0.3) {
        const x = Math.floor(Math.random() * cols), y = Math.floor(Math.random() * rows);
        if (at(x, y) === T.GRASS && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => at(x + u, y + v) === T.FOREST)) map[y][x] = T.FOREST;
      }
    },
    draw(s, { t, cell }) {
      if (motion && t > s.next) { WORLD.step(s); s.next = t + 160; }
      const wave = Math.floor(t / 450);
      for (let y = 0; y < s.rows; y++) for (let x = 0; x < s.cols; x++) {
        const v = s.map[y][x], r = hash(x, y);
        if (v === T.DEEP) cell(x, y, '#86A6D8', (x + y + wave) % 4 === 0 ? '~' : null, '#C6D5EF');
        else if (v === T.WATER) cell(x, y, '#AFC5EA', (x * 2 + y + wave) % 5 === 0 ? '~' : null, '#E3EBF8');
        else if (v === T.SAND) cell(x, y, '#EEDFB9', r < 0.3 ? '.' : null, '#C9B587');
        else if (v === T.GRASS) cell(x, y, '#BFD9A0', r < 0.35 ? (r < 0.15 ? '"' : ',') : null, '#83AA66');
        else if (v === T.FOREST) cell(x, y, '#6E9C58', r < 0.5 ? '^' : 'T', '#2F5B2B');
        else if (v === T.ROCK) cell(x, y, '#B9B4A9', r < 0.4 ? '^' : '.', '#86817A');
        else cell(x, y, '#C9693A', 'H', '#FCE5D4');
      }
      for (const a of s.folk) {
        if (a.state === 'chop') cell(a.tx, a.ty, C.orange, pick('/\\|-', Math.random()), '#FFF');
        cell(a.x, a.y, '#17181B', a.carry ? '&' : '@', a.carry ? '#E0AE33' : '#F6B58C');
      }
    },
  };

  /* sprintg: cards cross the board, sometimes through the command palette */
  const PRI = [['#FBE3D3', C.orange], ['#E2E7F5', C.blueInk], ['#E3EFD9', '#4F8A4C']];
  const SPRINT = {
    init(cols, rows, t) {
      const laneW = Math.floor((cols - 1) / 3), slots = clamp(Math.floor((rows - 4) / 4), 2, 6);
      const top = Math.max(0, Math.floor((rows - (slots * 4 + 3)) / 2));
      let id = 11;
      const mk = lane => ({ id: 'T-' + id++, lane, pri: Math.floor(Math.random() * 3), x: 0, y: 0, flash: 0 });
      const lanes = [[mk(0), mk(0), mk(0), mk(0)], [mk(1), mk(1), mk(1)], [mk(2), mk(2)]];
      const s = { laneW, slots, top, lanes, mk, next: t + 1500, count: 0, palette: null };
      SPRINT.layout(s, true);
      return s;
    },
    layout(s, snap) {
      s.lanes.forEach((list, li) => list.forEach((c, i) => {
        c.tx = 1 + li * s.laneW; c.ty = s.top + 3 + i * 4;
        if (snap) { c.x = c.tx; c.y = c.ty; }
      }));
    },
    act(s, t) {
      const [a, b, c] = s.lanes;
      const from = b.length && (Math.random() < 0.55 || !a.length) ? b : a;
      if (!from.length) { a.push(s.mk(0)); return; }
      const card = from.shift(), to = s.lanes[s.lanes.indexOf(from) + 1];
      to.push(card); card.flash = t + 600;
      if (b.length > s.slots) { const over = b.shift(); over.flash = t + 600; c.push(over); }
      while (c.length > s.slots) c.shift();
      if (a.length < 3) { const n = s.mk(0); n.x = 1; n.y = s.top + 3 + a.length * 4 + 6; a.push(n); }
      SPRINT.layout(s, false);
    },
    draw(s, { t, dt, cols, rows, cell }) {
      if (motion && t > s.next) {
        s.count++;
        if (s.count % 4 === 0 && !s.palette) {
          const b = s.lanes[1].length ? s.lanes[1][0] : s.lanes[0][0];
          s.palette = { text: L.move(b ? b.id : 'T-1', s.lanes[1].includes(b)), t0: t };
          s.next = t + 1700;
        } else { s.palette = null; SPRINT.act(s, t); s.next = t + 1300; }
      }
      L.lanes.forEach(([long, short], i) => words(cell, 1 + i * s.laneW, s.top + 1, s.laneW - 2 >= long.length ? long : short, TH.ink2));
      for (const list of s.lanes) for (const c of list) {
        c.x += (c.tx - c.x) * Math.min(1, dt * 0.01); c.y += (c.ty - c.y) * Math.min(1, dt * 0.01);
        const x = Math.round(c.x), y = Math.round(c.y), w = s.laneW - 1;
        if (y + 2 >= rows) continue;
        const [bg, fg] = c.flash > t ? [C.orange, '#FFF'] : PRI[c.pri];
        for (let j = 0; j < 3; j++) for (let i = 0; i < w; i++) cell(x + i, y + j, bg, null, null);
        words(cell, x + 1, y + 1, c.id, c.flash > t ? '#FFF' : '#17181B');
        if (w > 7) cell(x + w - 2, y + 1, null, c.pri === 0 ? '!' : c.pri === 1 ? '=' : '-', fg);
      }
      if (s.palette) {
        const txt = s.palette.text.slice(0, Math.floor((t - s.palette.t0) / 45));
        const w = Math.min(cols - 2, s.palette.text.length + 4), x0 = Math.floor((cols - w) / 2), y0 = Math.floor(rows / 2) - 2;
        for (let j = 0; j < 4; j++) for (let i = 0; i < w; i++) cell(x0 + i, y0 + j, '#17181B', null, null);
        words(cell, x0 + 2, y0 + 1, 'Ctrl+K', '#9AA6CC');
        words(cell, x0 + 2, y0 + 2, txt.slice(0, w - 4), '#FAFAF8');
      }
    },
  };

  /* portrait: the author's own ASCII conversion. A click swaps ASCII and photo with a wipe from the
     click; the pointer is an x-ray that always shows the other one. */
  const photo = new Image();
  photo.src = 'assets/mateus-costa-recorte.png';  // background removed, so it sits on either theme
  let portraitPhoto = false, flip = null;
  const PORTRAIT = {
    themed: true,
    init(cols, rows) {
      // the portrait keeps the photo's 3:4 frame, snapped to whole cells
      let ph = rows * CH, pw = Math.floor(ph * 0.75 / CW) * CW;
      if (pw > cols * CW) { pw = cols * CW; ph = Math.floor(pw / 0.75 / CH) * CH; }
      const s = { pw, ph, reveal: 0, px: [], ox: 0, oy: 0 };
      const src = window.PORTRAIT_TXT;
      if (src) {
        // half-cell tiles: two per cell across and down
        const sw = CW / 2, sh = CH / 2, nc = Math.floor(pw / sw), nr = Math.floor(ph / sh);
        for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
          const x0 = Math.floor(i / nc * src.w), x1 = Math.max(x0 + 1, Math.floor((i + 1) / nc * src.w));
          const y0 = Math.floor(j / nr * src.h), y1 = Math.max(y0 + 1, Math.floor((j + 1) / nr * src.h));
          let sum = 0, n = 0, bg = 0;
          for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
            const ch = src.data[y * src.w + x];
            if (ch === 'x') bg++; else { sum += +ch / 4; n++; }
          }
          if (bg > (x1 - x0) * (y1 - y0) / 2 || !n) continue;
          const ink = 1 - sum / n;
          if (ink < 0.08) continue;
          s.px.push({ x: i * sw, y: j * sh, ink, sw, sh });
        }
      }
      PORTRAIT.last = s;
      return s;
    },
    click(s, cx, cy) {
      if (cx * CW > s.pw || cy * CH > s.ph) return;
      PORTRAIT.toggle(s.ox + (cx + 0.5) * CW, s.oy + (cy + 0.5) * CH);
    },
    toggle(x, y) {
      portraitPhoto = !portraitPhoto;
      flip = motion ? { t0: performance.now(), x, y } : null;
      const c = document.querySelector('canvas[data-scene="portrait"]');
      if (c) c.setAttribute('aria-pressed', String(portraitPhoto));
      if (!motion) once();
    },
    draw(s, { ctx, ox, oy, lp, dt, t }) {
      s.ox = ox; s.oy = oy;
      const { pw, ph } = s;
      const layer = which => {
        if (which === 'photo') { if (photo.complete && photo.naturalWidth) ctx.drawImage(photo, ox, oy, pw, ph); return; }
        const ramp = TH.ramp;
        for (const p of s.px) {
          ctx.fillStyle = ramp[Math.min(ramp.length - 1, Math.floor(p.ink * ramp.length))];
          ctx.fillRect(ox + p.x + 1, oy + p.y + 1, p.sw - 1, p.sh - 1);
        }
      };
      // draw `which` only inside the whole cells within R of (cx, cy)
      const inCells = (cx, cy, R, which) => {
        ctx.save();
        ctx.beginPath();
        const c0 = Math.max(0, Math.floor((cx - R - ox) / CW)), c1 = Math.ceil((cx + R - ox) / CW);
        const r0 = Math.max(0, Math.floor((cy - R - oy) / CH)), r1 = Math.ceil((cy + R - oy) / CH);
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const x = ox + c * CW, y = oy + r * CH;
          if (x + CW > ox + pw || y + CH > oy + ph) continue;
          if (Math.hypot(x + CW / 2 - cx, y + CH / 2 - cy) < R) ctx.rect(x, y, CW, CH);
        }
        ctx.clip();
        ctx.clearRect(ox, oy, pw, ph);
        layer(which);
        ctx.restore();
      };
      const base = portraitPhoto ? 'photo' : 'ascii', other = portraitPhoto ? 'ascii' : 'photo';
      if (flip) {
        const R = (t - flip.t0) * 1.1, far = Math.hypot(pw, ph) * 1.1;
        if (R >= far) flip = null;
        else { layer(other); inCells(flip.x, flip.y, R, base); }
      }
      if (!flip) layer(base);
      const over = lp.inside && lp.px >= ox && lp.px <= ox + pw && lp.py >= oy && lp.py <= oy + ph;
      s.reveal = clamp(s.reveal + (over ? 1 : -1) * (motion ? dt / 350 : 1), 0, 1);
      if (over) { s.lastX = lp.px; s.lastY = lp.py; }
      if (s.reveal > 0 && s.lastX !== undefined && !flip) inCells(s.lastX, s.lastY, 96 * s.reveal, other);
    },
  };

  const IMPLS = { name: NAME, lunmi: LUNMI, prompt: PROMPT, hand: HAND, world: WORLD, sprint: SPRINT, portrait: PORTRAIT };

  /* ---------- the lunmi demo conversation ---------- */
  const STEPS = [
    { at: 0, mode: 'idle' },
    { at: 700, mode: 'listening', you: true, n: 0 },
    { at: 2900, mode: 'thinking', n: 1 },
    { at: 4700, mode: 'thinking', you: true, n: 2 },
    { at: 5600, mode: 'thinking', n: 3 },
    { at: 7300, mode: 'speaking', n: 4 },
  ];
  const said = st => (st.n === undefined ? '' : L.steps[st.n]);
  const LOOP = 12500, log = document.getElementById('lunmi-log');
  let logStart = 0;
  const line = (st, text) => `<li class="${st.you ? 'you' : 'her'}"><span>${st.you ? L.you : 'lunmi'}</span>${text.replace(/</g, '&lt;')}</li>`;
  function runLog(t) {
    if (!log) return;
    const p = mod(t - logStart, LOOP);
    let mode = 'idle', html = '';
    for (const st of STEPS) {
      if (p < st.at) break;
      mode = p > LOOP - 1500 ? 'idle' : st.mode;
      if (said(st)) html += line(st, said(st).slice(0, Math.floor((p - st.at) / 22)));
    }
    if (log.dataset.html !== html) { log.innerHTML = html; log.dataset.html = html; }
    if (lunmi.mode !== mode) { lunmi.mode = mode; if (window.__lunmiOrb) window.__lunmiOrb.setMode(mode); }
  }
  const staticLog = () => { if (log) log.innerHTML = STEPS.filter(said).map(st => line(st, said(st))).join(''); };

  /* ---------- headings that resolve from glyphs ---------- */
  function decode(el, t0) {
    const text = el.dataset.text;
    const run = now => {
      const k = (now - t0) / 22;
      let out = '';
      for (let i = 0; i < text.length; i++) out += text[i] === ' ' || i < k - 6 ? text[i] : i < k ? pick(GLYPHS, Math.random()) : ' ';
      el.textContent = out;
      if (k < text.length + 6) requestAnimationFrame(run); else el.textContent = text;
    };
    requestAnimationFrame(run);
  }

  /* ---------- loop, controls, boot ---------- */
  let last = performance.now(), raf = 0;
  function frame(now) {
    const dt = Math.min(50, now - last);
    last = now;
    chooseSpecies();
    drawPond(now, dt);
    for (const sc of scenes) if (sc.visible) sc.render(now, dt);
    if (motion) { runLog(now); raf = requestAnimationFrame(frame); }
  }
  function once() { const n = performance.now(); last = n; frame(n); }

  const themeBtn = document.getElementById('theme');
  function setMotion(on) {
    motion = on;
    if (window.__lunmiOrb) window.__lunmiOrb.setActive(on);
    cancelAnimationFrame(raf);
    if (on) { last = performance.now(); raf = requestAnimationFrame(frame); }
    else {
      if (flock.time < 4) for (let i = 0; i < 240; i++) flock.step(1 / 60);
      staticLog(); once();
    }
  }
  function setTheme(name) {
    themeName = name; TH = THEMES[name];
    root.dataset.theme = name;
    try { localStorage.setItem('theme', name); } catch { /* storage blocked */ }
    themeBtn.textContent = name === 'dark' ? L.light : L.dark;
    themeBtn.setAttribute('aria-pressed', String(name === 'dark'));
    document.querySelector('meta[name="theme-color"]').content = TH.paper;
    renderer.setTheme(name);
    if (!motion) once();
  }
  themeBtn.addEventListener('click', () => setTheme(themeName === 'dark' ? 'light' : 'dark'));
  const langBtn = document.getElementById('lang');
  function setLang(next) {
    lang = next; L = SAY[next];
    root.lang = next === 'pt' ? 'pt-BR' : 'en';
    try { localStorage.setItem('lang', next); } catch { /* storage blocked */ }
    const dict = next === 'pt' ? PT : EN;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.innerHTML = dict[el.dataset.i18n];
      if (el.hasAttribute('data-decode')) { el.dataset.text = el.textContent; el.setAttribute('aria-label', el.textContent); }
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', dict[el.dataset.i18nAria]));
    document.querySelector('meta[name="description"]').content = L.desc;
    langBtn.textContent = L.other;
    langBtn.lang = L.otherLang;
    themeBtn.textContent = themeName === 'dark' ? L.light : L.dark;
    if (log) { log.dataset.html = ''; if (!motion) staticLog(); }
    if (!motion) once();
  }
  langBtn.addEventListener('click', () => setLang(lang === 'en' ? 'pt' : 'en'));
  setTheme(themeName);
  setLang(lang);

  Promise.all([document.fonts.load(`600 12px ${MONO}`), document.fonts.load('800 100px Archivo')]).catch(() => {}).finally(() => {
    renderer.restyle();
    document.querySelectorAll('canvas[data-scene]').forEach(c => makeScene(c, IMPLS[c.dataset.scene]));
    const pc = document.querySelector('canvas[data-scene="portrait"]');
    pc?.addEventListener('keydown', e => {
      const s = PORTRAIT.last;
      if ((e.key === 'Enter' || e.key === ' ') && s) { e.preventDefault(); PORTRAIT.toggle(s.ox + s.pw / 2, s.oy + s.ph / 2); }
    });
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const sc = scenes.find(s => s.canvas === e.target);
        if (sc) { sc.visible = e.isIntersecting; if (!motion && sc.visible) sc.render(performance.now(), 0); }
      }
    }, { rootMargin: '80px' });
    scenes.forEach(s => io.observe(s.canvas));
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { seen.unobserve(e.target); if (motion) decode(e.target, performance.now()); }
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-decode]').forEach(el => { el.dataset.text = el.textContent; el.setAttribute('aria-label', el.textContent); seen.observe(el); });
    addEventListener('scroll', () => { if (!motion) once(); }, { passive: true });
    if (!reduced) {
      // rise from below, staggered within each block
      const groups = ['.hero .under > *', '.proj .txt > *', '.proj .stage', '.about .stage', '.about .txt > *', '.contact .txt > *', 'footer'];
      const els = [...document.querySelectorAll(groups.join(','))];
      // in from below when scrolling down, from above when scrolling up; leaving resets it for next time
      const rise = new IntersectionObserver(entries => {
        for (const e of entries) {
          const el = e.target;
          if (e.isIntersecting) el.classList.add('in');
          else { el.classList.remove('in'); el.dataset.from = e.boundingClientRect.top < 0 ? 'top' : 'bottom'; }
        }
      }, { rootMargin: '-6% 0px -6% 0px' });
      els.forEach(el => {
        const i = [...el.parentElement.children].indexOf(el);
        el.style.setProperty('--d', Math.min(i, 5) * 0.14 + 's');
        el.classList.add('rise');
        rise.observe(el);
      });
    }
    addEventListener('pointermove', () => { if (!motion) once(); }, { passive: true });
    logStart = performance.now();
    if (reduced) setMotion(false); else setMotion(true);
  });
})();
