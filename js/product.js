/* Product detail page: reads ?id=, renders info, size picker, add to bag. */
document.addEventListener("DOMContentLoaded", () => {
  const layout = document.getElementById("productLayout");
  if (!layout) return;

  const id = Number(new URLSearchParams(location.search).get("id"));
  const p = PRODUCTS.find(x => x.id === id);
  const crumb = document.getElementById("crumbName");

  if (!p) {
    layout.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const msg = document.createElement("p");
    msg.textContent = "Product not found.";
    const link = document.createElement("a");
    link.className = "btn btn--dark";
    link.href = "shop.html";
    link.textContent = "Back to Shop";
    empty.append(msg, link);
    layout.appendChild(empty);
    return;
  }
  crumb.textContent = p.name;
  document.title = p.name + " — VELOCITY";

  const hero = document.createElement("div");
  hero.className = "product-hero";
  hero.innerHTML = shoeArt(p.hue);

  const info = document.createElement("div");
  info.className = "product-info";

  const cat = document.createElement("p");
  cat.className = "product-card__cat";
  cat.textContent = p.cat + " · " + p.gender.charAt(0).toUpperCase() + p.gender.slice(1);

  const h1 = document.createElement("h1");
  h1.textContent = p.name;

  const price = document.createElement("p");
  price.className = "product-info__price";
  if (p.oldPrice) {
    const s = document.createElement("s");
    s.textContent = rm(p.oldPrice) + "  ";
    price.appendChild(s);
  }
  price.appendChild(document.createTextNode(rm(p.price)));

  const desc = document.createElement("p");
  desc.className = "product-info__desc";
  desc.textContent = "Built for " + p.cat.toLowerCase() + " athletes who demand comfort that lasts. Cushioned midsole, breathable upper and grippy outsole — demo product description for learning purposes.";

  const label = document.createElement("span");
  label.className = "field-label";
  label.textContent = "Select Size";
  label.id = "sizeLabel";

  const sizeGrid = document.createElement("div");
  sizeGrid.className = "size-grid";
  sizeGrid.setAttribute("role", "group");
  sizeGrid.setAttribute("aria-labelledby", "sizeLabel");

  let selectedSize = null;
  const error = document.createElement("p");
  error.className = "form-error";

  SIZES.forEach(size => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "size-btn";
    b.textContent = size;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      selectedSize = size;
      error.textContent = "";
      sizeGrid.querySelectorAll(".size-btn").forEach(x => {
        x.classList.toggle("is-selected", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
    });
    sizeGrid.appendChild(b);
  });

  const addBtn = document.createElement("button");
  addBtn.className = "btn btn--dark btn--full";
  addBtn.textContent = "Add to Bag";
  addBtn.addEventListener("click", () => {
    if (!selectedSize) { error.textContent = "Please select a size first."; return; }
    CartStore.add(p.id, selectedSize);
    showToast(p.name + " (" + selectedSize + ") added to bag.");
  });

  info.append(cat, h1, price, desc, label, sizeGrid, error, addBtn);
  layout.append(hero, info);
});