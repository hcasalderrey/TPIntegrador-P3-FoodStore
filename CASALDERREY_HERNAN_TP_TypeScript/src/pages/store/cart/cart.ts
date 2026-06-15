import { logout, checkAuhtUser, getLoggedUser } from "../../../utils/auth";
import { getCart, saveCart, clearCart } from "../../../utils/localStorage";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../../pages/admin/home/home.html",
  "USUARIO"
);

document.getElementById("logoutBtn")?.addEventListener("click", logout);

const cartItemsEl     = document.getElementById("cartItems") as HTMLDivElement;
const cartCountEl     = document.getElementById("cartCount") as HTMLSpanElement;
const summarySubtotal = document.getElementById("summarySubtotal") as HTMLSpanElement;
const summaryTotal    = document.getElementById("summaryTotal") as HTMLSpanElement;
const btnCheckout     = document.getElementById("btnCheckout") as HTMLButtonElement;
const btnClear        = document.getElementById("btnClear") as HTMLButtonElement;
const modal           = document.getElementById("checkoutModal") as HTMLDivElement;
const formaPagoSel    = document.getElementById("formaPago") as HTMLSelectElement;
const orderSummaryMod = document.getElementById("orderSummaryModal") as HTMLDivElement;
const btnCancelModal  = document.getElementById("btnCancelModal") as HTMLButtonElement;
const btnConfirm      = document.getElementById("btnConfirmOrder") as HTMLButtonElement;

const renderCart = () => {
  const cart = getCart();
  const total = cart.reduce(function(s, i) { return s + i.precio * i.cantidad; }, 0);
  const count = cart.reduce(function(s, i) { return s + i.cantidad; }, 0);

  cartCountEl.textContent = String(count);
  summarySubtotal.textContent = "$" + total.toFixed(2);
  summaryTotal.textContent    = "$" + total.toFixed(2);
  btnCheckout.disabled = cart.length === 0;

  if (!cart.length) {
    cartItemsEl.innerHTML = '<div class="empty-state"><span>🛒</span>Tu carrito está vacío. <a href="../../client/home/home.html" style="color:#e85d04">Ir a la tienda</a></div>';
    return;
  }

  cartItemsEl.innerHTML = cart.map(function(item) {
    return '<div class="cart-item-row" data-id="' + item.productoId + '">' +
      '<img class="cart-item-img" src="' + (item.imagen || "https://placehold.co/70x70?text=img") + '" alt="' + item.nombre + '" onerror="this.src=\'https://placehold.co/70x70?text=img\'">' +
      '<div class="cart-item-info">' +
        '<p class="cart-item-name">' + item.nombre + '</p>' +
        '<p class="cart-item-price">$' + item.precio.toFixed(2) + ' c/u</p>' +
        '<div class="qty-ctrl">' +
          '<button class="qty-btn btn-minus" data-id="' + item.productoId + '">−</button>' +
          '<span class="qty-num">' + item.cantidad + '</span>' +
          '<button class="qty-btn btn-plus" data-id="' + item.productoId + '">+</button>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:right;min-width:80px;">' +
        '<p style="font-weight:700;color:#222;">$' + (item.precio * item.cantidad).toFixed(2) + '</p>' +
        '<button class="btn-remove" data-id="' + item.productoId + '" title="Eliminar">✕</button>' +
      '</div>' +
    '</div>';
  }).join("");

  cartItemsEl.querySelectorAll<HTMLButtonElement>(".btn-minus").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.dataset.id);
      const c = getCart();
      const item = c.find(function(i) { return i.productoId === id; });
      if (item) {
        if (item.cantidad > 1) item.cantidad--;
        else c.splice(c.indexOf(item), 1);
        saveCart(c);
        renderCart();
      }
    });
  });

  cartItemsEl.querySelectorAll<HTMLButtonElement>(".btn-plus").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.dataset.id);
      const c = getCart();
      const item = c.find(function(i) { return i.productoId === id; });
      if (item) { item.cantidad++; saveCart(c); renderCart(); }
    });
  });

  cartItemsEl.querySelectorAll<HTMLButtonElement>(".btn-remove").forEach(function(btn) {
    btn.addEventListener("click", function() {
      const id = Number(btn.dataset.id);
      const c = getCart().filter(function(i) { return i.productoId !== id; });
      saveCart(c);
      renderCart();
    });
  });
};

btnClear.addEventListener("click", function() {
  if (confirm("¿Vaciar el carrito?")) { clearCart(); renderCart(); }
});

btnCheckout.addEventListener("click", function() {
  formaPagoSel.value = "";
  const cart = getCart();
  const total = cart.reduce(function(s, i) { return s + i.precio * i.cantidad; }, 0);
  orderSummaryMod.innerHTML = cart.map(function(i) {
    return '<div style="display:flex;justify-content:space-between;padding:0.2rem 0;">' +
      '<span>' + i.nombre + ' x' + i.cantidad + '</span>' +
      '<span>$' + (i.precio * i.cantidad).toFixed(2) + '</span>' +
    '</div>';
  }).join("") +
  '<div style="font-weight:700;border-top:1px solid #eee;margin-top:0.5rem;padding-top:0.5rem;display:flex;justify-content:space-between;">' +
    '<span>Total</span><span>$' + total.toFixed(2) + '</span></div>';
  modal.classList.add("show");
});

btnCancelModal.addEventListener("click", function() { modal.classList.remove("show"); });

btnConfirm.addEventListener("click", function() {
  const formaPago = formaPagoSel.value;
  if (!formaPago) { alert("Seleccioná una forma de pago."); return; }

  const user = getLoggedUser();
  const cart = getCart();
  const total = cart.reduce(function(s, i) { return s + i.precio * i.cantidad; }, 0);

  const pedidosKey = "pedidos_usuario";
  const existing: object[] = JSON.parse(localStorage.getItem(pedidosKey) ?? "[]");
  const nuevoPedido = {
    id: Date.now(),
    fecha: new Date().toISOString().split("T")[0],
    estado: "PENDIENTE",
    formaPago: formaPago,
    total: total,
    usuarioDto: user ? { id: user.id, nombre: user.nombre, apellido: user.apellido, mail: user.mail } : null,
    detalles: cart.map(function(i) {
      return {
        productoId: i.productoId,
        nombre: i.nombre,
        cantidad: i.cantidad,
        precioUnitario: i.precio,
        subtotal: i.precio * i.cantidad,
      };
    }),
  };
  existing.push(nuevoPedido);
  localStorage.setItem(pedidosKey, JSON.stringify(existing));

  clearCart();
  modal.classList.remove("show");
  alert("Pedido confirmado! Podés verlo en Mis Pedidos.");
  window.location.href = "../../client/orders/orders.html";
});

renderCart();
