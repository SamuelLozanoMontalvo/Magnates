"use strict";

/* ---------- DATOS ----------
   Los proyectos viven en data/proyectos.json:
   [{ "nombre": "...", "url": "sitio.com", "portada": "ruta/imagen.png" }]
   (url opcional; por defecto "Diseño") */
const DATA_URL = "data/proyectos.json";
let PROJECTS = [];
const CATEGORIAS = ["Desarrollo web", "Piezas gráficas", "Automatizaciones"];
let PAGES = []; // página i (>=1) = PAGES[i-1]
let CATEGORY_PAGES = {};
let TOTAL_PAGES = 2; // página 0 = Contents (siempre par para el libro)
let LAST_SPREAD = 0;
const PER_GAL = 3; // piezas por hoja en las galerías
/* Cada sección empieza en hoja izquierda (índice par) con su título;
   las siguientes hojas llevan el contenido. */

const buildPages = () => {
  PAGES = [];
  CATEGORY_PAGES = {};

  let n = 0;

  CATEGORIAS.forEach((cat) => {
    const items = PROJECTS.filter((p) => p.categoria === cat);

    if (!items.length) return;

    while (PAGES.length % 2 === 0) {
      PAGES.push({ t: "blank" });
    }

    // Guardar la página donde comienza la categoría
    CATEGORY_PAGES[cat] = PAGES.length + 1;

    PAGES.push({
      t: "title",
      cat,
      n: ++n,
      count: items.length,
    });

    items.forEach((p) => {
      p.page = PAGES.length + 1;

      if (p.galeria) {
        const total = Math.ceil(p.galeria.length / PER_GAL);

        for (let k = 0; k < total; k++) {
          PAGES.push({
            t: "gal",
            p,
            part: k + 1,
            total,
            items: p.galeria.slice(k * PER_GAL, (k + 1) * PER_GAL),
          });
        }
      } else {
        PAGES.push({ t: "proj", p });
      }
    });
  });
};

const recalc = () => {
  buildPages();
  const t = PAGES.length + 1;
  TOTAL_PAGES = t % 2 ? t + 1 : t;
  LAST_SPREAD = TOTAL_PAGES / 2 - 1;
};

const $ = (s) => document.querySelector(s);
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const DUR = RM ? 30 : 1100;
const sleep = (ms) => new Promise((r) => setTimeout(r, RM ? 0 : ms));

/* ---------- ARTE (portada como canvas, usada en transición pixelada) ---------- */
const AW = 600,
  AH = 780;
const artCache = new Map();
function artCanvas(idx) {
  if (!artCache.has(idx)) {
    const c = document.createElement("canvas");
    c.width = AW;
    c.height = AH;
    const d = PAGES[idx - 1];
    const p = d && d.t === "proj" ? d.p : null;
    const ctx = c.getContext("2d");
    ctx.fillStyle = d && d.t === "proj" ? "#111" : "#f4f1e8";
    ctx.fillRect(0, 0, AW, AH);
    const im = p && p.img;
    if (im && im.complete && im.naturalWidth) {
      const s = Math.max(AW / im.naturalWidth, AH / im.naturalHeight);
      const w = im.naturalWidth * s,
        h = im.naturalHeight * s;
      ctx.drawImage(im, (AW - w) / 2, (AH - h) / 2, w, h);
    }
    if (p) {
      ctx.fillStyle = "rgba(0,0,0,.4)";
      ctx.fillRect(0, 0, AW, AH);
      ctx.fillStyle = "#fff";
      ctx.font = "700 22px Manrope, sans-serif";
      ctx.fillText(p.url, 30, 50);
      ctx.font = "italic 400 84px 'Instrument Serif', Georgia, serif";
      ctx.fillText(p.nombre, 30, AH - 50, AW - 60);
    } else if (d && d.t === "title") {
      ctx.fillStyle = "#161513";
      ctx.font = "italic 400 76px 'Instrument Serif', Georgia, serif";
      ctx.fillText(d.cat, 40, AH / 2, AW - 80);
    }
    artCache.set(idx, c);
  }
  return artCache.get(idx);
}

/* ---------- PÁGINAS ---------- */
const LOGO_SVG = '<img id = "js" src="img/logo-negro.png" alt="quillon logo">';
function makePage(i, anim) {
  const el = document.createElement("div");
  el.className = "pg-inner" + (anim ? " anim" : "");
  if (i === 0) {
    const sec = (cat) => {
      const page = CATEGORY_PAGES[cat];

      return `
    <section class="cat">
      <h3>${cat}</h3>
      <ul>
        ${
          page
            ? `<li>
                <button data-page="${page}">${cat}</button>
              </li>`
            : '<li class="empty">Próximamente</li>'
        }
      </ul>
    </section>
  `;
    };

    el.innerHTML = `<div class="contents"><h2>Contents</h2><div class="cats">${CATEGORIAS.map(sec).join("")}</div></div>`;
    return el;
  }
  const d = PAGES[i - 1];
  if (i === 1 && (!PAGES[0] || PAGES[0].t === "blank")) {
    // hoja derecha junto al índice: logo centrado
    el.innerHTML = `<div class="page-logo">${LOGO_SVG}</div>`;
    return el;
  }
  if (!d || d.t === "blank") return el; // página en blanco
  const num = String(i).padStart(2, "0");
  if (d.t === "title") {
    el.innerHTML = `<div class="work title-work" style="position:absolute;inset:0" aria-label="${d.cat}">
    <span class="tw-n">Sección ${String(d.n).padStart(2, "0")}</span>
    <h2 class="tw-t">${d.cat}</h2>
    <span class="tw-c">${d.count} ${d.count === 1 ? "proyecto" : "proyectos"}</span></div>`;
    return el;
  }
  const p = d.p;
  if (d.t === "gal") {
    el.innerHTML = `<div class="work gal-work" style="position:absolute;inset:0" aria-label="${p.nombre}">
    <div class="gal-head"><span>${p.url}</span><b>${d.part} / ${d.total}</b></div>
    <div class="gal n${d.items.length}">${d.items
      .map(
        (g) =>
          `<img src="${encodeURI(g)}" alt="" decoding="async" draggable="false">`,
      )
      .join("")}</div></div>`;
    return el;
  }
  const isLink =
    /^https?:\/\//i.test(p.url) || /^[\w-]+(\.[\w-]+)+/.test(p.url);

  const href = isLink
    ? /^https?:\/\//i.test(p.url)
      ? p.url
      : `https://${p.url}`
    : null;
  el.innerHTML = `<div class="work light" style="position:absolute;inset:0" aria-label="${p.nombre}">
    <div class="art"><img src="${p.portada}" alt="" draggable="false"></div>
<div class="work-url">
  ${
    href
      ? `<a href="${href}" target="_blank"
           rel="noopener noreferrer">${p.url}</a>`
      : p.url
  }
</div>  
<div class="work-name">${p.nombre}</div>
    <span class="pnum">${num}</span></div>`;
  return el;
}
const setPage = (host, i, anim = true) =>
  host.replaceChildren(makePage(i, anim));

/* ---------- TRANSICIÓN PIXELADA ---------- */
async function pixelRun(host, from, to, swap) {
  if (RM || from === 0 || to === 0) {
    if (swap) swap();
    return;
  }
  const ov = document.createElement("div");
  ov.className = "px-ov";
  const cv = document.createElement("canvas");
  cv.width = host.clientWidth;
  cv.height = host.clientHeight;
  const num = document.createElement("div");
  num.className = "px-num";
  ov.append(cv, num);
  host.append(ov);
  const ctx = cv.getContext("2d"),
    sm = document.createElement("canvas");
  const steps = (
    from !== null
      ? [
          [64, from],
          [32, from],
          [16, from],
          [8, from],
          [4, from],
        ]
      : []
  ).concat([
    [4, to],
    [8, to],
    [16, to],
    [32, to],
    [64, to],
  ]);
  let swapped = from === null;
  for (let s = 0; s < steps.length; s++) {
    const [r, idx] = steps[s];
    if (!swapped && idx === to) {
      swap && swap();
      swapped = true;
      host.append(ov);
    }
    sm.width = r;
    sm.height = Math.round((r * AH) / AW);
    sm.getContext("2d").drawImage(artCanvas(idx), 0, 0, sm.width, sm.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sm, 0, 0, cv.width, cv.height);
    num.textContent = Math.round((86 * (s + 1)) / steps.length);
    await sleep(75);
  }
  ov.remove();
}

/* ---------- MÁQUINA DE ESTADOS ---------- */
const book = $("#book"),
  cover = $("#cover"),
  leaf = $("#leaf"),
  pgL = $("#pgL"),
  pgR = $("#pgR");
const mq = matchMedia("(max-width:760px)");
let state = "closed",
  k = 0,
  m = 1,
  single = mq.matches;
const setState = (s) => {
  state = s;
  document.body.dataset.state = s;
};
const pad = (n) => String(n).padStart(2, "0");

function updatePager() {
  $("#count").textContent = single
    ? `${pad(m)} / ${pad(TOTAL_PAGES - 1)}`
    : `${pad(k + 1)} / ${pad(LAST_SPREAD + 1)}`;
  updateTabs();
}

/* ---------- Separadores (accesos rápidos) ---------- */
const tabsEl = document.createElement("nav");
tabsEl.className = "tabs";
tabsEl.setAttribute("aria-label", "Accesos rápidos");
book.append(tabsEl);
function renderTabs() {
  tabsEl.replaceChildren(
    ...CATEGORIAS.map((cat, i) => {
      const b = document.createElement("button");
      b.className = "tab tab-" + (i + 1);
      b.dataset.cat = cat;
      b.textContent = cat;
      const pg = CATEGORY_PAGES[cat];
      if (!pg) {
        b.disabled = true;
        b.title = "Próximamente";
      } else b.addEventListener("click", () => goTo(pg));
      return b;
    }),
  );
  updateTabs();
}
function updateTabs() {
  const cur = single ? m : 2 * k + 1;
  let act = null;
  CATEGORIAS.forEach((c) => {
    if (CATEGORY_PAGES[c] && CATEGORY_PAGES[c] <= cur) act = c;
  });
  tabsEl.querySelectorAll(".tab").forEach((b) =>
    b.classList.toggle("active", b.dataset.cat === act),
  );
}
function render() {
  if (single) {
    pgL.replaceChildren();
    setPage(pgR, m, false);
  } else {
    setPage(pgL, 2 * k, false);
    setPage(pgR, 2 * k + 1, false);
  }
  updatePager();
}

async function openBook() {
  if (state !== "closed") return;
  setState("opening");
  single = mq.matches;
  document.body.classList.add("has-book");
  setPage($("#coverBack"), 0, false);
  $("#coverBack").replaceChildren(makePage(0, false));
  k = 0;
  m = 1;
  if (single) setPage(pgR, 1, true);
  else {
    setPage(pgL, 0, false);
    setPage(pgR, 1, true);
  }
  updatePager();
  sc.target = 1.07;
  book.classList.remove("closed");
  cover.classList.add("open");
  await sleep(DUR + 30);
  pgL.classList.remove("noleft");
  cover.hidden = true;
  book.classList.add("ready");
  setState("open");
}
async function closeBook() {
  if (state !== "open") return;
  setState("opening");
  book.classList.remove("ready");
  cover.hidden = false;
  cover.style.transition = "none";
  cover.offsetWidth;
  cover.style.transition = "";
  pgL.classList.add("noleft");
  sc.target = 1;
  book.classList.add("closed");
  cover.classList.remove("open");
  await sleep(DUR + 30);
  document.body.classList.remove("has-book");
  setState("closed");
}

async function flip(dir) {
  setState("flipping");
  const t = "translateZ(2px) rotateY(";
  const lF = $("#leafFront"),
    lB = $("#leafBack");
  let front, back, reveal, revealIdx;
  if (dir > 0) {
    front = makePage(2 * k + 1, false);
    back = makePage(2 * k + 2, false);
    setPage(pgR, 2 * k + 3, true);
    reveal = pgR;
    revealIdx = 2 * k + 3;
  } else {
    front = makePage(2 * k - 1, false);
    back = makePage(2 * k, false);
    setPage(pgL, 2 * k - 2, true);
    reveal = pgL;
    revealIdx = 2 * k - 2;
  }
  lF.replaceChildren(front);
  lB.replaceChildren(back);
  leaf.style.transition = "none";
  leaf.style.transform = t + (dir > 0 ? "0" : "-180") + "deg)";
  leaf.hidden = false;
  leaf.offsetWidth;
  leaf.style.transition = `transform ${DUR}ms var(--flip-ease)`;
  leaf.classList.add("shade");
  book.classList.add("flipping");
  leaf.style.transform = t + (dir > 0 ? "-180" : "0") + "deg)";
  await sleep(DUR * 0.45);
  pixelRun(reveal, null, revealIdx, null);
  await sleep(DUR * 0.55 + 30);
  if (dir > 0) {
    pgL.replaceChildren(back);
    k++;
  } else {
    pgR.replaceChildren(front);
    k--;
  }
  leaf.hidden = true;
  leaf.classList.remove("shade");
  book.classList.remove("flipping");
  updatePager();
  setState("open");
}

async function gotoSpread(n) {
  if (n === k) return;
  if (Math.abs(n - k) === 1) return flip(n > k ? 1 : -1);
  setState("flipping");
  await Promise.all([
    pixelRun(pgL, 2 * k, 2 * n, () => setPage(pgL, 2 * n, true)),
    pixelRun(pgR, 2 * k + 1, 2 * n + 1, () => setPage(pgR, 2 * n + 1, true)),
  ]);
  k = n;
  updatePager();
  setState("open");
}
async function gotoPage(n) {
  if (n === m || n < 1 || n > TOTAL_PAGES - 1) return;
  setState("flipping");
  const old = m;
  m = n;
  await pixelRun(pgR, old, n, () => setPage(pgR, n, true));
  updatePager();
  setState("open");
}
function goTo(page) {
  if (state !== "open") return;
  closeDrawer();
  single ? gotoPage(page) : gotoSpread(Math.floor(page / 2));
}
function next() {
  if (state !== "open") return;
  if (single) gotoPage(m + 1);
  else if (k < LAST_SPREAD) flip(1);
}
function prev() {
  if (state !== "open") return;
  if (single) {
    m > 1 ? gotoPage(m - 1) : closeBook();
  } else k === 0 ? closeBook() : flip(-1);
}

/* ---------- Panel de índice (móvil) ---------- */
const drawer = $("#drawer");
function openDrawer() {
  $("#drawerBody").replaceChildren(makePage(0, false));
  drawer.classList.add("show");
  drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() {
  drawer.classList.remove("show");
  drawer.setAttribute("aria-hidden", "true");
}

/* ---------- Eventos ---------- */
cover.addEventListener("click", openBook);
cover.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openBook();
  }
});
$("#next").addEventListener("click", next);
$("#prev").addEventListener("click", prev);
$("#drawerClose").addEventListener("click", closeDrawer);


document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-page]");
  if (b) goTo(+b.dataset.page);
});
document.addEventListener("click", (e) => {
  if (e.key === "ArrowRight") next();
  else if (e.key === "ArrowLeft") prev();
  else if (e.key === "Escape") closeDrawer();
});
mq.addEventListener("change", () => {
  if (state === "open") {
    single = mq.matches;
    if (single) m = Math.max(1, Math.min(2 * k + 1, TOTAL_PAGES - 1));
    else k = Math.floor(m / 2);
    render();
  } else single = mq.matches;
});

/* Parallax interno de las páginas de trabajo */

document.addEventListener("mousemove", (e) => {
  const w = e.target.closest?.(".work");
  if (!w) return;

  // Solo aplicar Parallax a páginas que tengan .art
  const a = w.querySelector(".art");
  if (!a) return;

  const r = w.getBoundingClientRect();

  a.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5) * 2);

  a.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5) * 2);
});

/* ---------- Parallax global suave (rAF + lerp) ---------- */
const tilt = $("#tilt"),
  props = [...document.querySelectorAll(".prop")],
  scene = $("#scene");
const mouse = { x: 0, y: 0 },
  cur = { x: 0, y: 0 },
  sc = { v: 1, target: 1 };
addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = (e.clientY / innerHeight) * 2 - 1;
});
(function loop() {
  const L = 0.06;
  cur.x += (mouse.x - cur.x) * L;
  cur.y += (mouse.y - cur.y) * L;
  sc.v += (sc.target - sc.v) * 0.07;
  if (!RM) {
    scene.style.setProperty("--lx", 50 + cur.x * 7 + "%");
    scene.style.setProperty("--ly", 48 + cur.y * 6 + "%");
    props.forEach((p) => {
      const d = +p.dataset.depth;
      p.style.transform = `translate(${cur.x * -d}px,${cur.y * -d}px)`;
    });
    tilt.style.transform = `rotateX(${14 - cur.y * 2}deg) rotateY(${cur.x * 3}deg) scale(${sc.v})`;
  } else tilt.style.transform = `rotateX(8deg) scale(${sc.v})`;
  requestAnimationFrame(loop);
})();

/* Carga de proyectos desde JSON y primer render */

async function loadProjects() {
  try {
    const res = await fetch(DATA_URL);

    if (!res.ok) {
      throw new Error(`Error HTTP: ${res.status}`);
    }

    const data = await res.json();

    // Normalizar todas las categorías y proyectos
    PROJECTS = data.flatMap((d) => {
      const proyectos = Array.isArray(d.proyectos) ? d.proyectos : [d];

      return proyectos.map((p) => {
        const img = new Image();

        if (p.portada) {
          img.src = p.portada;
        }

        return {
          ...p,
          categoria: p.categoria || d.categoria,
          url: p.url || "Diseño",
          img,
        };
      });
    });

    // Ordenar por categorías
    PROJECTS.sort(
      (a, b) =>
        CATEGORIAS.indexOf(a.categoria) - CATEGORIAS.indexOf(b.categoria),
    );

    // Esperar la carga de las portadas
    await Promise.all(
      PROJECTS.filter((p) => p.portada).map(
        (p) =>
          new Promise((resolve) => {
            if (p.img.complete) {
              resolve();
            } else {
              p.img.onload = resolve;
              p.img.onerror = resolve;
            }
          }),
      ),
    );

    console.log("Proyectos cargados:", PROJECTS);
  } catch (e) {
    console.error("No se pudo cargar " + DATA_URL, e);
  }

  recalc();
  renderTabs();
  artCache.clear();
  setPage(pgR, 1, false);
  updatePager();
}

loadProjects();

/* ---------- Lightbox: ampliar imagen de la galería ---------- */
const lb = document.createElement("div");
lb.className = "lightbox";
lb.setAttribute("role", "dialog");
lb.setAttribute("aria-label", "Imagen ampliada");
lb.innerHTML =
  '<button class="lb-close" aria-label="Cerrar">&times;</button><img alt="">';
document.body.append(lb);
const lbImg = lb.querySelector("img");
const closeLb = () => lb.classList.remove("show");
document.addEventListener("click", (e) => {
  const im = e.target.closest && e.target.closest(".gal img");
  if (im) {
    lbImg.src = im.currentSrc || im.src;
    lb.classList.add("show");
  } else if (lb.classList.contains("show")) closeLb();
});
document.addEventListener(
  "keydown",
  (e) => {
    if (!lb.classList.contains("show")) return;
    if (e.key === "Escape") closeLb();
    e.stopImmediatePropagation(); // no pasar de hoja con el lightbox abierto
  },
  true,
);