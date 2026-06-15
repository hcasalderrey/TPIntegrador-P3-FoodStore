import { logout } from "../../../utils/auth";
import { checkAuhtUser } from "../../../utils/auth";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../client/home/home.html",
  "ADMIN"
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

const tableBody       = document.getElementById("tableBody") as HTMLTableSectionElement;
const searchInput     = document.getElementById("searchInput") as HTMLInputElement;
const filterCategoria = document.getElementById("filterCategoria") as HTMLSelectElement;
const filterDisp      = document.getElementById("filterDisponible") as HTMLSelectElement;

let productos: Producto[] = [];

const render = (lista: Producto[]) => {
  if (!lista.length) {
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-state"><span>📦</span>No se encontraron productos.</td></tr>`;
    return;
  }
  tableBody.innerHTML = lista.map(p => `
    <tr>
      <td>
        <img src="${p.imagen ?? 'https://placehold.co/60x60?text=No+img'}"
             alt="${p.nombre}" style="width:52px;height:52px;object-fit:cover;border-radius:8px;">
      </td>
      <td>
        <strong>${p.nombre}</strong>
        ${p.descripcion ? `<br><small style="color:#888">${p.descripcion.slice(0,50)}${p.descripcion.length>50?'…':''}</small>` : ''}
      </td>
      <td>${p.categoria?.nombre ?? '-'}</td>
      <td><strong>$${p.precio.toFixed(2)}</strong></td>
      <td>
        <span class="badge ${p.stock > 5 ? 'badge-green' : p.stock > 0 ? 'badge-yellow' : 'badge-red'}">
          ${p.stock} unid.
        </span>
      </td>
      <td>
        <span class="badge ${p.disponible ? 'badge-green' : 'badge-gray'}">
          ${p.disponible ? 'Disponible' : 'No disponible'}
        </span>
      </td>
    </tr>
  `).join("");
};

const applyFilters = () => {
  const q    = searchInput.value.toLowerCase();
  const cat  = filterCategoria.value;
  const disp = filterDisp.value;

  const lista = productos.filter(p => {
    const matchQ    = p.nombre.toLowerCase().includes(q) || (p.descripcion ?? "").toLowerCase().includes(q);
    const matchCat  = !cat || String(p.categoria?.id) === cat;
    const matchDisp = disp === "" || String(p.disponible) === disp;
    return matchQ && matchCat && matchDisp;
  });
  render(lista);
};

const init = async () => {
  try {
    const res = await fetch("/data/productos.json");
    productos = await res.json();

    // Build category filter
    const categorias = [...new Map(
      productos.filter(p => p.categoria).map(p => [p.categoria!.id, p.categoria!])
    ).values()];
    categorias.forEach(c => {
      const opt = document.createElement("option");
      opt.value = String(c.id);
      opt.textContent = c.nombre;
      filterCategoria.appendChild(opt);
    });

    render(productos);
  } catch {
    tableBody.innerHTML = `<tr><td colspan="6" class="empty-state"><span>❌</span>Error al cargar productos.</td></tr>`;
  }
};

searchInput.addEventListener("input", applyFilters);
filterCategoria.addEventListener("change", applyFilters);
filterDisp.addEventListener("change", applyFilters);

init();
