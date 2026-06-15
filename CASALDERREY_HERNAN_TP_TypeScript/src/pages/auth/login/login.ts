import type { IUser } from "../../../types/IUser";
import { saveUser } from "../../../utils/localStorage";
import { navigate } from "../../../utils/navigate";

const form = document.getElementById("form") as HTMLFormElement;
const inputEmail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;
const errorMsg = document.getElementById("error-msg") as HTMLParagraphElement;

form.addEventListener("submit", async function(e: SubmitEvent) {
  e.preventDefault();
  errorMsg.classList.add("hidden");

  const valueMail = inputEmail.value.trim();
  const valuePassword = inputPassword.value.trim();

  try {
    const response = await fetch("/data/usuarios.json");
    const users: IUser[] = await response.json();

    const userFound = users.find(function(u) {
      return u.mail === valueMail && u.password === valuePassword;
    });

    if (userFound) {
      saveUser({ ...userFound, loggedIn: true });
      if (userFound.rol === "ADMIN") {
        navigate("../../admin/home/home.html");
      } else {
        navigate("../../client/home/home.html");
      }
    } else {
      errorMsg.classList.remove("hidden");
    }
  } catch (err) {
    console.error("Error al cargar usuarios:", err);
    errorMsg.textContent = "Error al conectar. Intente nuevamente.";
    errorMsg.classList.remove("hidden");
  }
});
