import type { IUser } from "../types/IUser";
import type { Rol } from "../types/Rol";
import { getUSer, removeUser } from "./localStorage";
import { navigate } from "./navigate";

export const checkAuhtUser = (
  redireccion1: string,
  redireccion2: string,
  rol: Rol
): void => {
  const raw = getUSer();
  if (!raw) {
    navigate(redireccion1);
    return;
  }
  const user: IUser = JSON.parse(raw);
  if (user.rol !== rol) {
    navigate(redireccion2);
  }
};

export const logout = (): void => {
  removeUser();
  navigate("../../../../src/pages/auth/login/login.html");
};

export const getLoggedUser = (): IUser | null => {
  const raw = getUSer();
  return raw ? JSON.parse(raw) : null;
};
