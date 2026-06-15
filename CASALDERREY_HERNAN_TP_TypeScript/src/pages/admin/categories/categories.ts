import { logout } from "../../../utils/auth";
import { checkAuhtUser } from "../../../utils/auth";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../client/home/home.html",
  "ADMIN"
);

interface Producto { id: number; categoria_id?: number; }
interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
}

document.getElementById("logoutBtn")?.addEventListener("click", logout);

const tableBody = document.getElementById("tableBody") as HTMLTableSectionElement;
const searchInput = document.getElementById("searchInput") as HTMLInputElement;

let categorias: Categoria[] = [];
let productos: Producto[] = [];

const contarProductosPorCategoria = (catId: number): number =>
  productos.filter((p: any) => p.categoria?.id === catId || p.categoriaId === catId).length;

const renderTable = (lista: Categoria[]) => {
  if (!lista.length) {
    tableBody.innerHTML = `<tr><td colspan="4" class="empty-state"><span>🗂️</span>No hay categorías.</td></tr>`;
    return;
  }
  tableBody.innerHTML = lista.map((c, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${c.nombre}</strong></td>
      <td>${c.descripcion ?? '-'}</td>
      <td><span class="badge badge-blue">${contarProductosPorCategoria(c.id)} productos</span></td>
    </tr>
  `).join("");
};

const init = async () => {
  try {
    const [resCat, resProd] = await Promise.all([
      fetch("/data/categorias.json"),
      fetch("/data/productos.json"),
    ]);
    categorias = await resCat.json();
    productos = await resProd.json();
    renderTable(categorias);
  } catch (e) {
    tableBody.innerHTML = `<tr><td colspan="4" class="empty-state"><span>❌</span>Error al cargar datos.</td></tr>`;
  }
};

searchInput.addEventListener("input", () => {
  const q = searchInput.value.toLowerCase();
  const filtrada = categorias.filter(c =>
    c.nombre.toLowerCase().includes(q) ||
    (c.descripcion ?? "").toLowerCase().includes(q)
  );
  renderTable(filtrada);
});

init();
