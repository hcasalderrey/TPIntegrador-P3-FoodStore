import type { IUser } from "./types/IUser";
import { getUSer } from "./utils/localStorage";
import { navigate } from "./utils/navigate";

export const guard = (): void => {
  const pathname = window.location.pathname;
  const rawUser = getUSer();

  if (!rawUser) {
    navigate("./src/pages/auth/login/login.html");
    return;
  }

  const user: IUser = JSON.parse(rawUser);

  if (pathname.includes("/admin/") && user.rol !== "ADMIN") {
    navigate("./src/pages/client/home/home.html");
    return;
  }

  if (pathname.includes("/client/") && user.rol !== "USUARIO") {
    navigate("./src/pages/admin/home/home.html");
    return;
  }
};
