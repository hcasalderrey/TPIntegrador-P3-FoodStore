import { navigate } from "../../../utils/navigate";

const form = document.getElementById("form") as HTMLFormElement;

form.addEventListener("submit", function(e: SubmitEvent) {
  e.preventDefault();
  // El registro no está habilitado en esta versión.
  // Los usuarios se gestionan desde el backend (JPA) o el archivo usuarios.json.
  alert("El registro de nuevos usuarios está deshabilitado. Contacte al administrador.");
  navigate("../login/login.html");
});
