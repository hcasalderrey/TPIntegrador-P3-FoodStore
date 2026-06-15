import type { IUser } from "../types/IUser";

export const saveUser = (user: IUser): void => {
  localStorage.setItem("userData", JSON.stringify(user));
};

export const getUSer = (): string | null => {
  return localStorage.getItem("userData");
};

export const removeUser = (): void => {
  localStorage.removeItem("userData");
};

export const getCurrentUser = (): IUser | null => {
  const data = localStorage.getItem("userData");
  return data ? JSON.parse(data) : null;
};

export interface CartItem {
  productoId: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
}

export const getCart = (): CartItem[] => {
  const data = localStorage.getItem("cart");
  return data ? JSON.parse(data) : [];
};

export const saveCart = (cart: CartItem[]): void => {
  localStorage.setItem("cart", JSON.stringify(cart));
};

export const clearCart = (): void => {
  localStorage.removeItem("cart");
};
