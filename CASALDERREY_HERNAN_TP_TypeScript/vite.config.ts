import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    emptyOutDir: false,
    rollupOptions: {
      input: {
        index:              resolve(__dirname, "index.html"),
        login:              resolve(__dirname, "src/pages/auth/login/login.html"),
        registro:           resolve(__dirname, "src/pages/auth/registro/registro.html"),
        adminHome:          resolve(__dirname, "src/pages/admin/home/home.html"),
        adminCategories:    resolve(__dirname, "src/pages/admin/categories/categories.html"),
        adminProducts:      resolve(__dirname, "src/pages/admin/products/products.html"),
        adminOrders:        resolve(__dirname, "src/pages/admin/orders/orders.html"),
        clientHome:         resolve(__dirname, "src/pages/client/home/home.html"),
        clientOrders:       resolve(__dirname, "src/pages/client/orders/orders.html"),
        storeProductDetail: resolve(__dirname, "src/pages/store/productDetail/productDetail.html"),
        storeCart:          resolve(__dirname, "src/pages/store/cart/cart.html"),
      },
    },
  },
  base: "./",
});
