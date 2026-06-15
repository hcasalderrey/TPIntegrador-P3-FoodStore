import { logout, checkAuhtUser } from "../../../utils/auth";
import { getCart, saveCart } from "../../../utils/localStorage";
import type { CartItem } from "../../../utils/localStorage";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../../pages/admin/home/home.html",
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

const cartCountEl = document.getElementById("cartCount") as HTMLSpanElement;
const content     = document.getElementById("content") as HTMLDivElement;

const updateCartCount = () => {
  const total = getCart().reduce((s, i) => s + i.cantidad, 0);
  cartCountEl.textContent = String(total);
};

const params = new URLSearchParams(window.location.search);
const prodId = Number(params.get("id"));

let cantidad = 1;
let producto: Producto | null = null;

const renderDetail = (p: Producto) => {
  const disponible = p.disponible && p.stock > 0;
  content.innerHTML = `
    <div class="detail-layout">
      <div class="detail-img">
        <img src="${p.imagen ?? 'https://placehold.co/400x300?text=Sin+imagen'}"
             alt="${p.nombre}"
             onerror="this.src='https://placehold.co/400x300?text=Sin+imagen'">
      </div>
      <div class="detail-info">
        <p class="detail-cat">${p.categoria?.nombre ?? ''}</p>
        <h1 class="detail-name">${p.nombre}</h1>
        <p class="detail-price">$${p.precio.toFixed(2)}</p>
        ${p.descripcion ? `<p class="detail-desc">${p.descripcion}</p>` : ''}
        <p class="detail-stock">
          ${p.stock > 0
            ? `<span style="color:#16a34a">✔ En stock</span> — ${p.stock} unidades disponibles`
            : `<span style="color:#dc2626">✖ Sin stock</span>`}
        </p>
        ${disponible ? `
          <div class="qty-row">
            <button class="qty-btn" id="qtyMinus">−</button>
            <span class="qty-val" id="qtyVal">1</span>
            <button class="qty-btn" id="qtyPlus">+</button>
          </div>
          <button id="btnAddCart" class="btn btn-primary" style="font-size:1rem;padding:0.75rem 2rem;">
            🛒 Agregar al carrito
          </button>
        ` : `
          <p class="badge badge-red" style="display:inline-block;font-size:0.9rem;">No disponible</p>
        `}
      </div>
    </div>
  `;

  if (disponible) {
    const qtyVal   = document.getElementById("qtyVal") as HTMLSpanElement;
    const qtyMinus = document.getElementById("qtyMinus") as HTMLButtonElement;
    const qtyPlus  = document.getElementById("qtyPlus") as HTMLButtonElement;

    qtyMinus.addEventListener("click", () => {
      if (cantidad > 1) { cantidad--; qtyVal.textContent = String(cantidad); }
    });
    qtyPlus.addEventListener("click", () => {
      if (cantidad < p.stock) { cantidad++; qtyVal.textContent = String(cantidad); }
      else alert("No hay más stock disponible.");
    });

    document.getElementById("btnAddCart")?.addEventListener("click", () => {
      const cart = getCart();
      const existing = cart.find(i => i.productoId === p.id);
      if (existing) {
        const newCant = existing.cantidad + cantidad;
        if (newCant > p.stock) { alert(`Solo hay ${p.stock} unidades disponibles.`); return; }
        existing.cantidad = newCant;
      } else {
        const item: CartItem = {
          productoId: p.id,
          nombre: p.nombre,
          precio: p.precio,
          imagen: p.imagen ?? "",
          cantidad,
        };
        cart.push(item);
      }
      saveCart(cart);
      updateCartCount();
      alert(`✔ ${p.nombre} (x${cantidad}) agregado al carrito.`);
    });
  }
};

const init = async () => {
  updateCartCount();
  if (!prodId) {
    content.innerHTML = `<div class="empty-state"><span>❌</span>Producto no encontrado.</div>`;
    return;
  }
  try {
    const res = await fetch("/data/productos.json");
    const productos: Producto[] = await res.json();
    producto = productos.find(p => p.id === prodId) ?? null;
    if (!producto) {
      content.innerHTML = `<div class="empty-state"><span>❌</span>Producto no encontrado.</div>`;
      return;
    }
    renderDetail(producto);
  } catch {
    content.innerHTML = `<div class="empty-state"><span>❌</span>Error al cargar el producto.</div>`;
  }
};

init();
