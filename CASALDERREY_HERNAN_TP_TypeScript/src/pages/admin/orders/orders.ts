import { logout } from "../../../utils/auth";
import { checkAuhtUser } from "../../../utils/auth";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../client/home/home.html",
  "ADMIN"
);

interface DetallePedido { productoId: number; nombre: string; cantidad: number; precioUnitario: number; subtotal: number; }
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

document.getElementById("logoutBtn")?.addEventListener("click", logout);

const tableBody   = document.getElementById("tableBody") as HTMLTableSectionElement;
const searchInput = document.getElementById("searchInput") as HTMLInputElement;
const filterEst   = document.getElementById("filterEstado") as HTMLSelectElement;

let pedidos: Pedido[] = [];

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

const render = (lista: Pedido[]) => {
  if (!lista.length) {
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-state"><span>🛒</span>No hay pedidos.</td></tr>`;
    return;
  }

  tableBody.innerHTML = lista.map(p => {
    const usuario = p.usuarioDto
      ? `${p.usuarioDto.nombre} ${p.usuarioDto.apellido}`
      : "N/A";

    const detalleHtml = p.detalles?.length
      ? `<ul class="detalle-list">${p.detalles.map(d =>
          `<li>• ${d.nombre ?? 'Producto'} x${d.cantidad} — $${(d.subtotal ?? 0).toFixed(2)}</li>`
        ).join("")}</ul>`
      : "<p style='color:#aaa;font-size:0.85rem'>Sin detalle disponible</p>";

    return `
      <tr class="clickable" data-id="${p.id}">
        <td>#${p.id}</td>
        <td>${p.fecha}</td>
        <td>${usuario}</td>
        <td>${estadoBadge(p.estado)}</td>
        <td>${p.formaPago ?? '-'}</td>
        <td><strong>$${(p.total ?? 0).toFixed(2)}</strong></td>
      </tr>
      <tr class="detail-row" id="detail-${p.id}">
        <td colspan="6">
          <strong>Detalle del pedido #${p.id}</strong>
          ${detalleHtml}
        </td>
      </tr>
    `;
  }).join("");

  // Toggle detail rows on click
  tableBody.querySelectorAll("tr.clickable").forEach(row => {
    row.addEventListener("click", () => {
      const id = (row as HTMLElement).dataset.id;
      const detail = document.getElementById(`detail-${id}`);
      detail?.classList.toggle("show");
    });
  });
};

const applyFilters = () => {
  const q   = searchInput.value.toLowerCase();
  const est = filterEst.value;
  const lista = pedidos.filter(p => {
    const nombre = p.usuarioDto
      ? `${p.usuarioDto.nombre} ${p.usuarioDto.apellido}`.toLowerCase()
      : "";
    return (!q || nombre.includes(q)) && (!est || p.estado === est);
  });
  render(lista);
};

const init = async () => {
  try {
    const res = await fetch("/data/pedidos.json");
    pedidos = await res.json();
    render(pedidos);
  } catch {
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-state"><span>❌</span>Error al cargar pedidos.</td></tr>`;
  }
};

searchInput.addEventListener("input", applyFilters);
filterEst.addEventListener("change", applyFilters);

init();
