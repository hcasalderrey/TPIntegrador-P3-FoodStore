import { logout, checkAuhtUser, getLoggedUser } from "../../../utils/auth";
import { getCart } from "../../../utils/localStorage";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../admin/home/home.html",
  "USUARIO"
);

document.getElementById("logoutBtn")?.addEventListener("click", logout);

const ordersContainer = document.getElementById("ordersContainer") as HTMLDivElement;
const cartCountEl     = document.getElementById("cartCount") as HTMLSpanElement;
const filterBar       = document.getElementById("filterBar") as HTMLDivElement;

interface DetallePedido {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario?: number;
  subtotal: number;
}
interface UsuarioDto { id: number; nombre: string; apellido: string; mail: string; }
interface Pedido {
  id: number;
  fecha: string;
  estado: string;
  formaPago?: string;
  total: number;
  usuarioDto?: UsuarioDto;
  detalles?: DetallePedido[];
}

cartCountEl.textContent = String(getCart().reduce((s, i) => s + i.cantidad, 0));

const estadoBadge = (estado: string): string => {
  const map: Record<string, string> = {
    PENDIENTE: "badge-yellow",
    CONFIRMADO: "badge-blue",
    EN_PREPARACION: "badge-orange",
    TERMINADO: "badge-green",
    ENTREGADO: "badge-green",
    CANCELADO: "badge-red",
  };
  return `<span class="badge ${map[estado] ?? 'badge-gray'}">${estado.replace("_", " ")}</span>`;
};

let allPedidos: Pedido[] = [];
let selectedEstado = "";

const render = (lista: Pedido[]) => {
  if (!lista.length) {
    ordersContainer.innerHTML = `<div class="empty-state"><span>📋</span>No tenés pedidos${selectedEstado ? ' con este estado' : ''}.</div>`;
    return;
  }

  // Sort by date desc
  const sorted = [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha));

  ordersContainer.innerHTML = sorted.map((p, idx) => {
    const detalleHtml = p.detalles?.length
      ? p.detalles.map(d => `
          <div class="detail-item">
            <span>${d.nombre ?? 'Producto'} × ${d.cantidad}</span>
            <span>$${(d.subtotal ?? 0).toFixed(2)}</span>
          </div>`
        ).join("")
      : `<p style="color:#aaa;font-size:0.85rem">Sin detalle disponible</p>`;

    return `
      <div class="order-card" data-idx="${idx}">
        <div class="order-header">
          <div>
            <p class="order-id">Pedido #${p.id}</p>
            <p class="order-date">📅 ${p.fecha}</p>
          </div>
          <div style="display:flex;align-items:center;gap:1rem;">
            ${estadoBadge(p.estado)}
            <span class="order-total">$${(p.total ?? 0).toFixed(2)}</span>
          </div>
        </div>
        <div class="order-detail" id="detail-${idx}">
          <p style="font-size:0.85rem;color:#777;margin-bottom:0.5rem;">
            Forma de pago: <strong>${p.formaPago ?? '-'}</strong>
          </p>
          ${detalleHtml}
          <div style="display:flex;justify-content:flex-end;margin-top:0.5rem;font-weight:700;font-size:0.9rem;">
            Total: $${(p.total ?? 0).toFixed(2)}
          </div>
        </div>
        <p style="font-size:0.75rem;color:#bbb;margin-top:0.4rem;text-align:right;">
          Clic para ${p.detalles ? 'ver/ocultar detalle' : 'ver detalle'}
        </p>
      </div>
    `;
  }).join("");

  ordersContainer.querySelectorAll<HTMLElement>(".order-card").forEach(card => {
    card.addEventListener("click", () => {
      const idx = card.dataset.idx;
      const detail = document.getElementById(`detail-${idx}`);
      detail?.classList.toggle("show");
    });
  });
};

const applyFilter = () => {
  const lista = selectedEstado
    ? allPedidos.filter(p => p.estado === selectedEstado)
    : allPedidos;
  render(lista);
};

filterBar.querySelectorAll<HTMLButtonElement>("button").forEach(btn => {
  btn.addEventListener("click", () => {
    filterBar.querySelectorAll("button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedEstado = btn.dataset.estado ?? "";
    applyFilter();
  });
});

const init = async () => {
  const user = getLoggedUser();

  // Combine: pedidos from JSON file (all) + pedidos from localStorage (user-created)
  const pedidosLS: Pedido[] = JSON.parse(localStorage.getItem("pedidos_usuario") ?? "[]");

  try {
    const res = await fetch("/data/pedidos.json");
    const pedidosJSON: Pedido[] = await res.json();

    // Filter JSON pedidos that belong to this user
    const misPedidosJSON = user
      ? pedidosJSON.filter(p => p.usuarioDto?.id === user.id)
      : [];

    // LS pedidos that belong to this user
    const misPedidosLS = user
      ? pedidosLS.filter(p => p.usuarioDto?.id === user.id)
      : pedidosLS;

    allPedidos = [...misPedidosJSON, ...misPedidosLS];
    render(allPedidos);
  } catch {
    // Fallback: only localStorage pedidos
    allPedidos = user
      ? pedidosLS.filter(p => p.usuarioDto?.id === user.id)
      : pedidosLS;
    render(allPedidos);
  }
};

init();
