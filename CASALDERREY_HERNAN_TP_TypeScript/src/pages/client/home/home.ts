import { logout, checkAuhtUser } from "../../../utils/auth";
import { getCart, saveCart } from "../../../utils/localStorage";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../admin/home/home.html",
  "USUARIO"
);

interface Categoria { id: number; nombre: string; }
interface Producto {
  id: number;
  nombre: string;
  precio: number;
  descripcion?: string;
  stock: number;
  imagen?: string;
  disponible: boolean;
  categoria?: Categoria;
}

document.getElementById("logoutBtn")?.addEventListener("click", logout);

const productGrid  = document.getElementById("productGrid") as HTMLDivElement;
const categoryList = document.getElementById("categoryList") as HTMLUListElement;
const searchInput  = document.getElementById("searchInput") as HTMLInputElement;
const sortSelect   = document.getElementById("sortSelect") as HTMLSelectElement;
const cartCountEl  = document.getElementById("cartCount") as HTMLSpanElement;

let productos: Producto[] = [];
let selectedCat = "";

const updateCartCount = function() {
  const total = getCart().reduce(function(s, i) { return s + i.cantidad; }, 0);
  cartCountEl.textContent = String(total);
};

const addToCart = function(p: Producto) {
  const cart = getCart();
  const existing = cart.find(function(i) { return i.productoId === p.id; });
  if (existing) {
    if (existing.cantidad < p.stock) {
      existing.cantidad++;
    } else {
      alert("No hay más stock disponible.");
      return;
    }
  } else {
    cart.push({
      productoId: p.id,
      nombre: p.nombre,
      precio: p.precio,
      imagen: p.imagen ?? "",
      cantidad: 1,
    });
  }
  saveCart(cart);
  updateCartCount();
};

const getFiltered = function(): Producto[] {
  const q = searchInput.value.toLowerCase();
  let list = productos.filter(function(p) {
    const matchCat = !selectedCat || String(p.categoria?.id) === selectedCat;
    const matchQ   = p.nombre.toLowerCase().includes(q) ||
                     (p.descripcion ?? "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const sort = sortSelect.value;
  if (sort === "precio-asc")  list = list.sort(function(a, b) { return a.precio - b.precio; });
  if (sort === "precio-desc") list = list.sort(function(a, b) { return b.precio - a.precio; });
  if (sort === "nombre-asc")  list = list.sort(function(a, b) { return a.nombre.localeCompare(b.nombre); });
  if (sort === "nombre-desc") list = list.sort(function(a, b) { return b.nombre.localeCompare(a.nombre); });
  return list;
};

const render = function() {
  const lista = getFiltered();
  if (!lista.length) {
    productGrid.innerHTML = '<div class="empty-state"><span>🔍</span>No se encontraron productos.</div>';
    return;
  }

  productGrid.innerHTML = lista.map(function(p) {
    const noDisp = !p.disponible;
    const sinStock = p.disponible && p.stock === 0;
    const pocaStock = p.disponible && p.stock > 0 && p.stock <= 5;
    const imgSrc = p.imagen ?? "https://placehold.co/300x200?text=Sin+imagen";
    return '<div class="product-card" data-id="' + p.id + '">' +
      '<div class="product-img-wrap">' +
        '<img src="' + imgSrc + '" alt="' + p.nombre + '" onerror="this.src=\'https://placehold.co/300x200?text=Sin+imagen\'">' +
        (noDisp ? '<span class="badge-unavailable">No disponible</span>' : '') +
        (sinStock ? '<span class="badge-unavailable">Sin stock</span>' : '') +
        (pocaStock ? '<span class="badge-low-stock">Ultimas unidades</span>' : '') +
      '</div>' +
      '<div class="product-body">' +
        '<span class="product-cat">' + (p.categoria?.nombre ?? '') + '</span>' +
        '<span class="product-name">' + p.nombre + '</span>' +
        '<div class="product-footer">' +
          '<span class="product-price">$' + p.precio.toFixed(2) + '</span>' +
          '<button class="btn-add-cart" data-id="' + p.id + '"' +
            (noDisp || sinStock ? ' disabled' : '') + '>+ Agregar</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join("");

 

  productGrid.querySelectorAll<HTMLButtonElement>(".btn-add-cart").forEach(function(btn) {
    btn.addEventListener("click", function(e) {
      e.stopPropagation();
      const id = Number(btn.dataset.id);
      const prod = productos.find(function(p) { return p.id === id; });
     if (prod) {
        addToCart(prod);
        // Animación
        btn.textContent = "Agregado";
        btn.classList.add("btn-add-cart--added");
        btn.disabled = true;
        setTimeout(function() {
          btn.textContent = "+ Agregar";
          btn.classList.remove("btn-add-cart--added");
          btn.disabled = false;
        }, 1000);
      }
    });
  });
};

const selectCategory = function(catId: string) {
  selectedCat = catId;
  categoryList.querySelectorAll(".category-item").forEach(function(el) {
    el.classList.toggle("active", (el as HTMLElement).dataset.cat === catId);
  });
  render();
};

const buildCategoryList = function() {
  const seen = new Map<number, Categoria>();
  productos.forEach(function(p) {
    if (p.categoria && !seen.has(p.categoria.id)) seen.set(p.categoria.id, p.categoria);
  });
  const categorias = Array.from(seen.values()).sort(function(a, b) {
    return a.nombre.localeCompare(b.nombre);
  });

  categorias.forEach(function(c) {
    const li = document.createElement("li");
    li.className = "category-item";
    li.dataset.cat = String(c.id);
    li.textContent = c.nombre;
    li.addEventListener("click", function() { selectCategory(String(c.id)); });
    categoryList.appendChild(li);
  });
};

const init = async function() {
  try {
    const res = await fetch("/data/productos.json");
    productos = await res.json();
    buildCategoryList();
    render();
    updateCartCount();
  } catch (err) {
    productGrid.innerHTML = '<div class="empty-state"><span>❌</span>Error al cargar productos.</div>';
  }
};

const todosEl = categoryList.querySelector(".category-item");
if (todosEl) todosEl.addEventListener("click", function() { selectCategory(""); });

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

init();
