import { logout, getLoggedUser, checkAuhtUser } from "../../../utils/auth";

checkAuhtUser(
  "../../auth/login/login.html",
  "../../client/home/home.html",
  "ADMIN"
);

interface Producto { id: number; disponible: boolean; }
interface Categoria { id: number; }
interface Pedido { id: number; estado: string; }

const init = async () => {
  const user = getLoggedUser();
  if (user) {
    const title = document.querySelector(".page-title") as HTMLElement;
    if (title) title.textContent = "Bienvenido, " + user.nombre + " 👋";
  }

  try {
    const [resProd, resCat, resPed] = await Promise.all([
      fetch("/data/productos.json"),
      fetch("/data/categorias.json"),
      fetch("/data/pedidos.json"),
    ]);
    const productos: Producto[] = await resProd.json();
    const categorias: Categoria[] = await resCat.json();
    const pedidos: Pedido[] = await resPed.json();

    const activos = productos.filter(function(p) { return p.disponible; });
    const pendientes = pedidos.filter(function(p) { return p.estado === "PENDIENTE"; });

    (document.getElementById("totalProductos") as HTMLElement).textContent = String(activos.length);
    (document.getElementById("totalCategorias") as HTMLElement).textContent = String(categorias.length);
    (document.getElementById("totalPedidos") as HTMLElement).textContent = String(pedidos.length);
    (document.getElementById("pedidosPendientes") as HTMLElement).textContent = String(pendientes.length);
  } catch (e) {
    console.error("Error cargando datos:", e);
  }
};

document.getElementById("logoutBtn")?.addEventListener("click", logout);

init();
