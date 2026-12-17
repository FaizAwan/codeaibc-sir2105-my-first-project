/* Cart page: render lines, update qty, remove, checkout simulation. */
document.addEventListener("DOMContentLoaded", () => {
  const wrap = document.getElementById("cartItems");
  const emptyBox = document.getElementById("cartEmpty");
  const subEl = document.getElementById("cartSubtotal");
  const totalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (!wrap) return;

  function render() {
    const items = CartStore.read();
    emptyBox.hidden = items.length > 0;
    document.querySelector(".cart-layout").hidden = items.length === 0;
    wrap.replaceChildren();

    items.forEach(line => {
      const p = PRODUCTS.find(x => x.id === line.id);
      if (!p) return;

      const row = document.createElement("div");
      row.className = "cart-item";

      const thumb = document.createElement("div");
      thumb.className = "cart-item__thumb";
      thumb.innerHTML = shoeArt(p.hue);

      const mid = document.createElement("div");
      const name = document.createElement("p");
      name.className = "cart-item__name";
      name.textContent = p.name;
      const meta = document.createElement("p");
      meta.className = "cart-item__meta";
      meta.textContent = p.cat + " · Size " + line.size;
      const controls = document.createElement("div");
      controls.className = "cart-item__controls";

      const qtyLabel = document.createElement("label");
      qtyLabel.className = "sr-only";
      qtyLabel.setAttribute("for", "qty-" + p.id + "-" + line.size);
      qtyLabel.textContent = "Quantity for " + p.name;
      const qty = document.createElement("input");
      qty.type = "number";
      qty.className = "qty-input";
      qty.id = "qty-" + p.id + "-" + line.size;
      qty.min = "1";
      qty.max = "10";
      qty.value = line.qty;
      qty.addEventListener("change", () => {
        const v = Math.max(1, Math.min(10, Number(qty.value) || 1));
        qty.value = v;
        CartStore.setQty(p.id, line.size, v);
        render();
      });

      const remove = document.createElement("button");
      remove.className = "remove-btn";
      remove.textContent = "Remove";
      remove.addEventListener("click", () => {
        CartStore.remove(p.id, line.size);
        showToast(p.name + " removed from bag.");
        render();
      });

      controls.append(qtyLabel, qty, remove);
      mid.append(name, meta, controls);

      const price = document.createElement("p");
      price.className = "cart-item__price";
      price.textContent = rm(p.price * line.qty);

      row.append(thumb, mid, price);
      wrap.appendChild(row);
    });

    const total = CartStore.total();
    subEl.textContent = rm(total);
    totalEl.textContent = rm(total);
  }

  checkoutBtn.addEventListener("click", () => {
    if (CartStore.count() === 0) return;
    if (!confirm("This is a demo checkout. Clear your bag and simulate the order?")) return;
    CartStore.clear();
    showToast("Order simulated. Thanks for trying the demo!");
    render();
  });

  render();
});