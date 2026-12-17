/* Shared app logic: cart store, header, drawer, toasts, product rendering. */

/* ---------- Cart store (localStorage) ---------- */
const CartStore = {
  KEY: "velocity_cart_v1",
  read() {
    try { return JSON.parse(localStorage.getItem(this.KEY)) || []; }
    catch { return []; }
  },
  write(items) {
    try { localStorage.setItem(this.KEY, JSON.stringify(items)); } catch { /* storage unavailable */ }
    updateCartCount();
  },
  add(id, size) {
    const items = this.read();
    const line = items.find(i => i.id === id && i.size === size);
    if (line) line.qty += 1;
    else items.push({ id, size, qty: 1 });
    this.write(items);
  },
  setQty(id, size, qty) {
    let items = this.read().filter(i => !(i.id === id && i.size === size));
    if (qty > 0) items.push({ id, size, qty });
    this.write(items);
  },
  remove(id, size) { this.setQty(id, size, 0); },
  count() { return this.read().reduce((n, i) => n + i.qty, 0); },
  total() {
    return this.read().reduce((sum, i) => {
      const p = PRODUCTS.find(p => p.id === i.id);
      return sum + (p ? p.price * i.qty : 0);
    }, 0);
  },
  clear() { this.write([]); }
};

function rm(v) { return "RM " + v.toFixed(2); }

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (!el) return;
  const n = CartStore.count();
  el.hidden = n === 0;
  el.textContent = n;
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- Mobile drawer ---------- */
function setupDrawer() {
  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  if (!toggle || !drawer || !backdrop) return;

  const setOpen = (open) => {
    drawer.hidden = !open;
    backdrop.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setOpen(drawer.hidden));
  backdrop.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

/* ---------- Product card rendering (XSS-safe: textContent only) ---------- */
function shoeArt(hue) {
  // Simple original SVG shoe illustration, tinted by hue.
  return '<svg viewBox="0 0 120 70" role="img" aria-hidden="true">' +
    '<path d="M8 52c0-6 6-8 14-10 10-3 18-10 26-18 4-4 9-6 14-4l6 3c4 2 9 3 14 3l24 4c6 1 10 5 10 10v6c0 3-2 5-5 5H13c-3 0-5-2-5-5v-4Z" fill="hsl(' + hue + ',70%,55%)"/>' +
    '<path d="M8 56h104c0 4-3 6-7 6H15c-4 0-7-2-7-6Z" fill="#111"/>' +
    '<path d="M48 26c6 8 16 12 30 14" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '</svg>';
}

function productCard(p, { reveal = false } = {}) {
  const card = document.createElement("article");
  card.className = "product-card" + (reveal ? " reveal" : "");

  const media = document.createElement("a");
  media.className = "product-card__media";
  media.href = "product.html?id=" + p.id;
  media.setAttribute("aria-label", p.name + " details");
  media.innerHTML = shoeArt(p.hue);
  if (p.badge) {
    const badge = document.createElement("span");
    badge.className = "product-card__badge" + (p.badge === "Sale" ? " product-card__badge--sale" : "");
    badge.textContent = p.badge;
    media.appendChild(badge);
  }

  const body = document.createElement("div");
  body.className = "product-card__body";

  const name = document.createElement("a");
  name.className = "product-card__name";
  name.href = "product.html?id=" + p.id;
  name.textContent = p.name;

  const cat = document.createElement("p");
  cat.className = "product-card__cat";
  cat.textContent = p.cat;

  const price = document.createElement("p");
  price.className = "product-card__price";
  if (p.oldPrice) {
    const s = document.createElement("s");
    s.textContent = rm(p.oldPrice);
    price.appendChild(s);
  }
  price.appendChild(document.createTextNode(rm(p.price)));

  const add = document.createElement("button");
  add.className = "btn btn--dark product-card__add";
  add.textContent = "Add to Bag";
  add.addEventListener("click", () => {
    CartStore.add(p.id, SIZES[2]);
    showToast(p.name + " added to bag (UK 8). Change size on the product page.");
  });

  body.append(name, cat, price, add);
  card.append(media, body);
  return card;
}

function renderInto(container, products, opts) {
  container.replaceChildren(...products.map(p => productCard(p, opts)));
}

/* ---------- Scroll reveal ---------- */
function setupReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* ---------- Hero carousel ---------- */
function setupHero() {
  const track = document.getElementById("heroTrack");
  if (!track) return;
  const dots = [...document.querySelectorAll(".hero__dot")];
  let index = 0, timer;
  const go = (i) => {
    index = (i + dots.length) % dots.length;
    track.style.transform = "translateX(-" + index * 100 + "%)";
    dots.forEach((d, n) => d.classList.toggle("is-active", n === index));
  };
  const play = () => { timer = setInterval(() => go(index + 1), 6000); };
  const stop = () => clearInterval(timer);
  dots.forEach(d => d.addEventListener("click", () => { stop(); go(+d.dataset.slide); play(); }));
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!mq.matches) play();
  document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  setupDrawer();
  setupReveal();
  setupHero();

  const spot = document.getElementById("spotlightGrid");
  if (spot) renderInto(spot, PRODUCTS.filter(p => p.badge).slice(0, 6), { reveal: true });
});