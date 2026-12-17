/* Shop page: filtering by category/search param + sorting. */
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("shopGrid");
  const empty = document.getElementById("shopEmpty");
  const title = document.getElementById("shopTitle");
  const sortSelect = document.getElementById("sortSelect");
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  const cat = (params.get("cat") || "").toLowerCase();
  const q = (params.get("q") || "").trim().toLowerCase();

  const titles = { new: "New & Featured", men: "Men", women: "Women", kids: "Kids", sale: "Sale" };
  title.textContent = q ? 'Results for "' + q + '"' : (titles[cat] || "All Products");

  function currentList() {
    let list = PRODUCTS.slice();
    if (cat && titles[cat]) list = list.filter(p => p.catKey === cat);
    if (q) list = list.filter(p => (p.name + " " + p.cat).toLowerCase().includes(q));
    switch (sortSelect.value) {
      case "price-asc": list.sort((a, b) => a.price - b.price); break;
      case "price-desc": list.sort((a, b) => b.price - a.price); break;
      case "name": list.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return list;
  }

  function render() {
    const list = currentList();
    empty.hidden = list.length > 0;
    renderInto(grid, list, { reveal: true });
  }

  sortSelect.addEventListener("change", render);
  render();
});