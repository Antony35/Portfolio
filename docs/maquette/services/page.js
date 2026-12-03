/*
 * Les mouvements de la maquette. Le site a déjà typing.ts, wire.ts, visuals.ts
 * et theme.ts : seuls les réglages ci-dessous sont nouveaux.
 */
/** Accueil : 70 et 120. */
const CHARACTERS_PER_SECOND = { title: 80, text: 140 };
/** Le dessin du haut se joue une fois, sans défilement. Moins de 5 s (WCAG 2.2.2). */
const DRAWING_LASTS = 3600;

const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

/* Thème */
const toggle = $("[data-theme-toggle]");
const showPressed = () =>
  toggle.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
toggle.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  showPressed();
});
showPressed();

/* Menu mobile */
$("#menu").addEventListener("click", (event) => {
  if (event.target.closest("a") && $("#menu").matches(":popover-open")) {
    $("#menu").hidePopover();
  }
});

/* Dessin du service */
const visual = $("[data-visual]");
if (!still.matches) {
  visual.style.setProperty("--progress", "0");
  new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      requestAnimationFrame(function step(now) {
        const progress = still.matches
          ? 1
          : Math.min(1, Math.max(0, (now - start) / DRAWING_LASTS));
        visual.style.setProperty("--progress", progress.toFixed(3));
        if (progress < 1) requestAnimationFrame(step);
      });
    },
    { threshold: 0.6 },
  ).observe(visual);
}

/* Écriture : la logique de typing.ts */
function startTyping() {
  const toType = new Highlight();
  const caret = new Highlight();
  CSS.highlights.set("to-type", toType);
  CSS.highlights.set("caret", caret);
  const hidden = new Map();
  for (const element of $$("[data-type]")) {
    const range = new Range();
    range.selectNodeContents(element);
    toType.add(range);
    hidden.set(element, range);
  }
  delete root.dataset.typing;

  const typedAt = new Map();
  function typeOut(element) {
    const range = hidden.get(element);
    const isTitle = element.dataset.type === "title";
    const speed = CHARACTERS_PER_SECOND[element.dataset.type];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let startsAt = performance.now();
    if (isTitle) {
      typedAt.set(element, startsAt + (element.textContent.length / speed) * 1000);
    } else {
      const title = element.parentElement.querySelector('[data-type="title"]');
      startsAt = Math.max(startsAt, typedAt.get(title) ?? 0);
    }
    const caretRange = new Range();
    requestAnimationFrame(function step(now) {
      let offset = Math.floor((Math.max(0, now - startsAt) / 1000) * speed);
      const node = nodes.find((text) => {
        if (offset < text.length) return true;
        offset -= text.length;
        return false;
      });
      if (!node) {
        toType.delete(range);
        caret.delete(caretRange);
        return;
      }
      range.setStart(node, offset);
      if (now > startsAt) {
        caretRange.setStart(node, offset);
        caretRange.setEnd(node, offset + 1);
        caret.add(caretRange);
      }
      requestAnimationFrame(step);
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        typeOut(target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  for (const element of hidden.keys()) {
    const node = element.closest("[data-node]");
    if (!node) observer.observe(element);
    else node.addEventListener("lit", () => typeOut(element), { once: true });
  }
}
if (root.dataset.typing !== undefined) startTyping();

/* Fil : de la première étape à la lampe, tout droit */
const wired = $(".wired");
const nodes = $$("[data-node]");
const lamp = $(".end");
const [off, lit] = $$(".wire path");
let wireTop = 0;
let length = 0;
let litLength = 0;
let moving = false;

function readingLine() {
  const scrollable = root.scrollHeight - innerHeight;
  const progress = scrollable > 0 ? scrollY / scrollable : 1;
  return innerHeight * (0.7 + 0.3 * progress ** 6);
}

function update() {
  const line = readingLine();
  for (const node of nodes) {
    const reached = still.matches || node.getBoundingClientRect().top < line;
    if (reached === node.hasAttribute("data-lit")) continue;
    node.toggleAttribute("data-lit", reached);
    if (reached) node.dispatchEvent(new Event("lit"));
  }
  if (!moving) {
    moving = true;
    requestAnimationFrame(moveCurrent);
  }
}

function moveCurrent() {
  const reader = readingLine() - wired.getBoundingClientRect().top - wireTop;
  const atEnd = scrollY + innerHeight >= root.scrollHeight - 2;
  const target =
    still.matches || atEnd ? length : Math.min(length, Math.max(0, reader));
  const delay = target - litLength;
  const arrived = still.matches || Math.abs(delay) < 0.5;
  litLength = arrived ? target : litLength + delay * 0.16;
  lit.style.strokeDashoffset = String(length - litLength);
  lamp.toggleAttribute("data-lit", litLength >= length - 1);
  if (arrived) moving = false;
  else requestAnimationFrame(moveCurrent);
}

function draw() {
  const origin = wired.getBoundingClientRect();
  const first = nodes[0].firstElementChild;
  const end = lamp.getBoundingClientRect();
  const x =
    Number.parseFloat(getComputedStyle(root).getPropertyValue("--wire-inset")) *
    Number.parseFloat(getComputedStyle(root).fontSize);
  // Le milieu de la première boule, posée sur la première ligne du titre.
  wireTop =
    first.getBoundingClientRect().top -
    origin.top +
    Number.parseFloat(getComputedStyle(first).lineHeight) / 2;
  const bottom = end.top + end.height / 2 - origin.top;
  const right = end.left - origin.left;
  length = bottom - wireTop + right - x;
  for (const path of [off, lit]) {
    path.setAttribute("d", `M${x} ${wireTop}V${bottom}H${right}`);
  }
  lit.style.strokeDasharray = `${length} ${length}`;
  update();
}

// Une question dépliée allonge la page : le fil se redessine.
new ResizeObserver(draw).observe(wired);
addEventListener("scroll", update, { passive: true });
still.addEventListener("change", update);
