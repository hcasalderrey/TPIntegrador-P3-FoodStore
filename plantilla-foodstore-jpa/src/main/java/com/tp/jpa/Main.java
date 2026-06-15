package com.tp.jpa;

import com.tp.jpa.model.*;
import com.tp.jpa.model.enums.EstadoPedido;
import com.tp.jpa.model.enums.FormaPago;
import com.tp.jpa.model.enums.Rol;
import com.tp.jpa.repository.CategoriaRepository;
import com.tp.jpa.repository.PedidoRepository;
import com.tp.jpa.repository.ProductoRepository;
import com.tp.jpa.repository.UsuarioRepository;
import com.tp.jpa.util.JPAUtil;

import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.Scanner;

/**
 * Clase principal: menú de consola del sistema Food Store.
 * Orden de uso natural: Categorías → Productos → Usuarios → Pedidos.
 */
public class Main {

    private static final Scanner sc = new Scanner(System.in);

    private static final CategoriaRepository categoriaRepo = new CategoriaRepository();
    private static final ProductoRepository  productoRepo  = new ProductoRepository();
    private static final UsuarioRepository   usuarioRepo   = new UsuarioRepository();
    private static final PedidoRepository    pedidoRepo    = new PedidoRepository();

    // ─────────────────────────────────────────────────────────────────────────

    public static void main(String[] args) throws Exception {
        System.setOut(new PrintStream(System.out, true, StandardCharsets.UTF_8));
        System.setIn(new java.io.BufferedInputStream(System.in));
        boolean salir = false;
        while (!salir) {
            System.out.println();
            System.out.println("===== FOOD STORE - MENÚ PRINCIPAL =====");
            System.out.println("1. Gestionar Categorías");
            System.out.println("2. Gestionar Productos");
            System.out.println("3. Gestionar Usuarios");
            System.out.println("4. Gestionar Pedidos");
            System.out.println("5. Reportes");
            System.out.println("0. Salir");
            System.out.print("Opción: ");
            String op = sc.nextLine().trim();
            switch (op) {
                case "1": menuCategorias(); break;
                case "2": menuProductos();  break;
                case "3": menuUsuarios();   break;
                case "4": menuPedidos();    break;
                case "5": menuReportes();   break;
                case "0": salir = true;     break;
                default:  System.out.println("Opción inválida. Intente nuevamente.");
            }
        }
        JPAUtil.close();
        System.out.println("Aplicación finalizada.");
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  CATEGORÍAS
    // ══════════════════════════════════════════════════════════════════════════

    private static void menuCategorias() {
        boolean volver = false;
        while (!volver) {
            System.out.println();
            System.out.println("----- Categorías -----");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja lógica");
            System.out.println("4. Listado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");
            String op = sc.nextLine().trim();
            switch (op) {
                case "1": altaCategoria();      break;
                case "2": modificarCategoria(); break;
                case "3": bajaCategoria();      break;
                case "4": listarCategorias();   break;
                case "0": volver = true;        break;
                default:  System.out.println("Opción inválida.");
            }
        }
    }

    private static void altaCategoria() {
        System.out.println("\n-- Alta de Categoría --");
        System.out.print("Nombre (obligatorio): ");
        String nombre = sc.nextLine().trim();
        if (nombre.isEmpty()) {
            System.out.println("El nombre es obligatorio. Operación cancelada.");
            return;
        }
        System.out.print("Descripción (opcional, Enter para omitir): ");
        String desc = sc.nextLine().trim();

        Categoria cat = Categoria.builder()
                .nombre(nombre)
                .descripcion(desc.isEmpty() ? null : desc)
                .build();
        categoriaRepo.guardar(cat);
        System.out.println("Categoría guardada con ID: " + cat.getId());
    }

    private static void modificarCategoria() {
        List<Categoria> lista = categoriaRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay categorías registradas.");
            return;
        }
        System.out.println("\n-- Modificar Categoría --");
        imprimirCategorias(lista);
        System.out.print("ID a modificar: ");
        Long id = leerLong();
        if (id == null) return;

        Optional<Categoria> opt = categoriaRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Categoría no encontrada.");
            return;
        }
        Categoria cat = opt.get();
        System.out.printf("Nombre actual [%s] - nuevo (Enter para mantener): ", cat.getNombre());
        String nombre = sc.nextLine().trim();
        System.out.printf("Descripción actual [%s] - nueva (Enter para mantener): ",
                cat.getDescripcion() != null ? cat.getDescripcion() : "");
        String desc = sc.nextLine().trim();

        if (!nombre.isEmpty())  cat.setNombre(nombre);
        if (!desc.isEmpty())    cat.setDescripcion(desc);
        categoriaRepo.guardar(cat);
        System.out.println("Categoría actualizada.");
    }

    private static void bajaCategoria() {
        List<Categoria> lista = categoriaRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay categorías registradas.");
            return;
        }
        System.out.println("\n-- Baja de Categoría --");
        imprimirCategorias(lista);
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();
        if (id == null) return;
        System.out.print("¿Confirmar baja? (S/N): ");
        if (!sc.nextLine().trim().equalsIgnoreCase("S")) {
            System.out.println("Operación cancelada.");
            return;
        }
        boolean ok = categoriaRepo.eliminarLogico(id);
        System.out.println(ok ? "Categoría dada de baja." : "ID no encontrado.");
    }

    private static void listarCategorias() {
        List<Categoria> lista = categoriaRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay categorías activas.");
            return;
        }
        System.out.println("\n-- Listado de Categorías --");
        imprimirCategorias(lista);
    }

    private static void imprimirCategorias(List<Categoria> lista) {
        System.out.printf("%-5s %-20s %-40s%n", "ID", "Nombre", "Descripción");
        System.out.println("-".repeat(67));
        for (Categoria c : lista) {
            System.out.printf("%-5d %-20s %-40s%n",
                    c.getId(), c.getNombre(),
                    c.getDescripcion() != null ? c.getDescripcion() : "-");
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  PRODUCTOS
    // ══════════════════════════════════════════════════════════════════════════

    private static void menuProductos() {
        boolean volver = false;
        while (!volver) {
            System.out.println();
            System.out.println("----- Productos -----");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja lógica");
            System.out.println("4. Listado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");
            String op = sc.nextLine().trim();
            switch (op) {
                case "1": altaProducto();      break;
                case "2": modificarProducto(); break;
                case "3": bajaProducto();      break;
                case "4": listarProductos();   break;
                case "0": volver = true;       break;
                default:  System.out.println("Opción inválida.");
            }
        }
    }

    private static void altaProducto() {
        List<Categoria> categorias = categoriaRepo.listarActivos();
        if (categorias.isEmpty()) {
            System.out.println("Primero debe crear al menos una categoría.");
            return;
        }
        System.out.println("\n-- Alta de Producto --");

        System.out.print("Nombre: ");
        String nombre = sc.nextLine().trim();
        if (nombre.isEmpty()) {
            System.out.println("El nombre es obligatorio. Operación cancelada.");
            return;
        }

        System.out.print("Precio (mayor a 0): ");
        Double precio = leerDouble();
        if (precio == null || precio <= 0) {
            System.out.println("Precio inválido. Operación cancelada.");
            return;
        }

        System.out.print("Descripción (opcional): ");
        String desc = sc.nextLine().trim();

        System.out.print("Stock (0 o mayor): ");
        Integer stock = leerInt();
        if (stock == null || stock < 0) {
            System.out.println("Stock inválido. Operación cancelada.");
            return;
        }

        System.out.print("URL de imagen (opcional): ");
        String imagen = sc.nextLine().trim();

        System.out.print("¿Disponible? (S/N): ");
        boolean disponible = sc.nextLine().trim().equalsIgnoreCase("S");

        System.out.println("Categorías disponibles:");
        imprimirCategorias(categorias);
        System.out.print("ID de categoría: ");
        Long catId = leerLong();
        if (catId == null) return;
        Optional<Categoria> optCat = categoriaRepo.buscarPorId(catId);
        if (optCat.isEmpty() || optCat.get().isEliminado()) {
            System.out.println("Categoría no encontrada.");
            return;
        }

        Producto prod = Producto.builder()
                .nombre(nombre)
                .precio(precio)
                .descripcion(desc.isEmpty() ? null : desc)
                .stock(stock)
                .imagen(imagen.isEmpty() ? null : imagen)
                .disponible(disponible)
                .build();

        Categoria cat = optCat.get();
        cat.addProducto(prod);
        categoriaRepo.guardar(cat);
        System.out.println("Producto guardado correctamente.");
    }

    private static void modificarProducto() {
        List<Producto> lista = productoRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay productos registrados.");
            return;
        }
        System.out.println("\n-- Modificar Producto --");
        imprimirProductos(lista);
        System.out.print("ID a modificar: ");
        Long id = leerLong();
        if (id == null) return;

        Optional<Producto> opt = productoRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Producto no encontrado.");
            return;
        }
        Producto p = opt.get();

        System.out.printf("Nombre [%s] (Enter para mantener): ", p.getNombre());
        String nombre = sc.nextLine().trim();

        System.out.printf("Precio [%.2f] (Enter para mantener): ", p.getPrecio());
        String precioStr = sc.nextLine().trim();

        System.out.printf("Descripción [%s] (Enter para mantener): ",
                p.getDescripcion() != null ? p.getDescripcion() : "");
        String desc = sc.nextLine().trim();

        System.out.printf("Stock [%d] (Enter para mantener): ", p.getStock());
        String stockStr = sc.nextLine().trim();

        System.out.printf("Disponible [%s] (S/N, Enter para mantener): ",
                Boolean.TRUE.equals(p.getDisponible()) ? "S" : "N");
        String dispStr = sc.nextLine().trim();

        if (!nombre.isEmpty())    p.setNombre(nombre);
        if (!precioStr.isEmpty()) {
            try { p.setPrecio(Double.parseDouble(precioStr)); }
            catch (NumberFormatException e) { System.out.println("Precio inválido, se mantiene el anterior."); }
        }
        if (!desc.isEmpty())      p.setDescripcion(desc);
        if (!stockStr.isEmpty()) {
            try { p.setStock(Integer.parseInt(stockStr)); }
            catch (NumberFormatException e) { System.out.println("Stock inválido, se mantiene el anterior."); }
        }
        if (!dispStr.isEmpty())   p.setDisponible(dispStr.equalsIgnoreCase("S"));

        productoRepo.guardar(p);
        System.out.println("Producto actualizado.");
    }

    private static void bajaProducto() {
        List<Producto> lista = productoRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay productos registrados.");
            return;
        }
        System.out.println("\n-- Baja de Producto --");
        imprimirProductos(lista);
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();
        if (id == null) return;
        System.out.print("¿Confirmar baja? (S/N): ");
        if (!sc.nextLine().trim().equalsIgnoreCase("S")) {
            System.out.println("Operación cancelada.");
            return;
        }
        boolean ok = productoRepo.eliminarLogico(id);
        System.out.println(ok ? "Producto dado de baja." : "ID no encontrado.");
    }

    private static void listarProductos() {
        List<Producto> lista = productoRepo.listarActivos();
        if (lista.isEmpty()) {
            System.out.println("No hay productos activos.");
            return;
        }
        System.out.println("\n-- Listado de Productos --");
        imprimirProductos(lista);
    }

    private static void imprimirProductos(List<Producto> lista) {
        System.out.printf("%-5s %-22s %-8s %-6s %-10s%n",
                "ID", "Nombre", "Precio", "Stock", "Disponible");
        System.out.println("-".repeat(55));
        for (Producto p : lista) {
            System.out.printf("%-5d %-22s $%-7.2f %-6d %-10s%n",
                    p.getId(), p.getNombre(), p.getPrecio(), p.getStock(),
                    Boolean.TRUE.equals(p.getDisponible()) ? "Sí" : "No");
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  USUARIOS
    // ══════════════════════════════════════════════════════════════════════════

    private static void menuUsuarios() {
        boolean volver = false;
        while (!volver) {
            System.out.println();
            System.out.println("----- Usuarios -----");
            System.out.println("1. Alta");
            System.out.println("2. Modificar");
            System.out.println("3. Baja lógica");
            System.out.println("4. Listado");
            System.out.println("5. Buscar por mail");
            System.out.println("0. Volver");
            System.out.print("Opción: ");
            String op = sc.nextLine().trim();
            switch (op) {
                case "1": altaUsuario();          break;
                case "2": modificarUsuario();     break;
                case "3": bajaUsuario();          break;
                case "4": listarUsuarios();       break;
                case "5": buscarUsuarioPorMail(); break;
                case "0": volver = true;          break;
                default:  System.out.println("Opción inválida.");
            }
        }
    }

    private static void altaUsuario() {
        System.out.println("\n-- Alta de Usuario --");

        System.out.print("Nombre: ");
        String nombre = sc.nextLine().trim();
        if (nombre.isEmpty()) { System.out.println("Nombre obligatorio."); return; }

        System.out.print("Apellido: ");
        String apellido = sc.nextLine().trim();
        if (apellido.isEmpty()) { System.out.println("Apellido obligatorio."); return; }

        System.out.print("Mail: ");
        String mail = sc.nextLine().trim();
        if (mail.isEmpty()) { System.out.println("Mail obligatorio."); return; }
        if (usuarioRepo.buscarPorMail(mail).isPresent()) {
            System.out.println("Ya existe un usuario con ese mail.");
            return;
        }

        System.out.print("Celular (opcional): ");
        String celular = sc.nextLine().trim();

        System.out.print("Contraseña: ");
        String contrasena = sc.nextLine().trim();
        if (contrasena.isEmpty()) { System.out.println("Contraseña obligatoria."); return; }

        System.out.print("Rol (1=USUARIO, 2=ADMIN): ");
        String rolOp = sc.nextLine().trim();
        Rol rol = rolOp.equals("2") ? Rol.ADMIN : Rol.USUARIO;

        Usuario u = Usuario.builder()
                .nombre(nombre)
                .apellido(apellido)
                .mail(mail)
                .celular(celular.isEmpty() ? null : celular)
                .contraseña(contrasena)
                .rol(rol)
                .build();
        usuarioRepo.guardar(u);
        System.out.println("Usuario creado con ID: " + u.getId());
    }

    private static void modificarUsuario() {
        List<Usuario> lista = usuarioRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay usuarios registrados."); return; }
        System.out.println("\n-- Modificar Usuario --");
        imprimirUsuarios(lista);
        System.out.print("ID a modificar: ");
        Long id = leerLong();
        if (id == null) return;

        Optional<Usuario> opt = usuarioRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Usuario no encontrado.");
            return;
        }
        Usuario u = opt.get();

        System.out.printf("Nombre [%s] (Enter para mantener): ", u.getNombre());
        String nombre = sc.nextLine().trim();

        System.out.printf("Apellido [%s] (Enter para mantener): ", u.getApellido());
        String apellido = sc.nextLine().trim();

        System.out.printf("Celular [%s] (Enter para mantener): ",
                u.getCelular() != null ? u.getCelular() : "");
        String celular = sc.nextLine().trim();

        System.out.print("Contraseña (Enter para mantener): ");
        String contrasena = sc.nextLine().trim();

        System.out.printf("Rol actual [%s] (1=USUARIO, 2=ADMIN, Enter para mantener): ", u.getRol());
        String rolStr = sc.nextLine().trim();

        if (!nombre.isEmpty())     u.setNombre(nombre);
        if (!apellido.isEmpty())   u.setApellido(apellido);
        if (!celular.isEmpty())    u.setCelular(celular);
        if (!contrasena.isEmpty()) u.setContraseña(contrasena);
        if (rolStr.equals("1"))    u.setRol(Rol.USUARIO);
        if (rolStr.equals("2"))    u.setRol(Rol.ADMIN);

        usuarioRepo.guardar(u);
        System.out.println("Usuario actualizado.");
    }

    private static void bajaUsuario() {
        List<Usuario> lista = usuarioRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay usuarios registrados."); return; }
        System.out.println("\n-- Baja de Usuario --");
        imprimirUsuarios(lista);
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();
        if (id == null) return;
        System.out.print("¿Confirmar baja? (S/N): ");
        if (!sc.nextLine().trim().equalsIgnoreCase("S")) {
            System.out.println("Operación cancelada.");
            return;
        }
        boolean ok = usuarioRepo.eliminarLogico(id);
        System.out.println(ok ? "Usuario dado de baja." : "ID no encontrado.");
    }

    private static void listarUsuarios() {
        List<Usuario> lista = usuarioRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay usuarios activos."); return; }
        System.out.println("\n-- Listado de Usuarios --");
        imprimirUsuarios(lista);
    }

    private static void buscarUsuarioPorMail() {
        System.out.print("\nIngrese mail a buscar: ");
        String mail = sc.nextLine().trim();
        Optional<Usuario> opt = usuarioRepo.buscarPorMail(mail);
        if (opt.isEmpty()) {
            System.out.println("No se encontró usuario con ese mail.");
        } else {
            Usuario u = opt.get();
            System.out.printf("ID: %d | %s %s | %s | Rol: %s%n",
                    u.getId(), u.getNombre(), u.getApellido(), u.getMail(), u.getRol());
        }
    }

    private static void imprimirUsuarios(List<Usuario> lista) {
        System.out.printf("%-5s %-15s %-15s %-30s %-8s%n",
                "ID", "Nombre", "Apellido", "Mail", "Rol");
        System.out.println("-".repeat(75));
        for (Usuario u : lista) {
            System.out.printf("%-5d %-15s %-15s %-30s %-8s%n",
                    u.getId(), u.getNombre(), u.getApellido(), u.getMail(), u.getRol());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  PEDIDOS
    // ══════════════════════════════════════════════════════════════════════════

    private static void menuPedidos() {
        boolean volver = false;
        while (!volver) {
            System.out.println();
            System.out.println("----- Pedidos -----");
            System.out.println("1. Alta");
            System.out.println("2. Cambiar estado");
            System.out.println("3. Baja lógica");
            System.out.println("4. Listado");
            System.out.println("5. Pedidos por usuario");
            System.out.println("6. Pedidos por estado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");
            String op = sc.nextLine().trim();
            switch (op) {
                case "1": altaPedido();          break;
                case "2": cambiarEstadoPedido(); break;
                case "3": bajaPedido();          break;
                case "4": listarPedidos();       break;
                case "5": pedidosPorUsuario();   break;
                case "6": pedidosPorEstado();    break;
                case "0": volver = true;         break;
                default:  System.out.println("Opción inválida.");
            }
        }
    }

    private static void altaPedido() {
        List<Usuario> usuarios = usuarioRepo.listarActivos();
        if (usuarios.isEmpty()) {
            System.out.println("Primero debe registrar al menos un usuario.");
            return;
        }
        List<Producto> todosProductos = productoRepo.listarActivos();
        List<Producto> productosDisponibles = todosProductos.stream()
                .filter(p -> Boolean.TRUE.equals(p.getDisponible()) && p.getStock() > 0)
                .toList();
        if (productosDisponibles.isEmpty()) {
            System.out.println("No hay productos disponibles con stock.");
            return;
        }

        System.out.println("\n-- Alta de Pedido --");
        System.out.println("Usuarios disponibles:");
        imprimirUsuarios(usuarios);
        System.out.print("ID de usuario: ");
        Long usuarioId = leerLong();
        if (usuarioId == null) return;
        Optional<Usuario> optUsuario = usuarioRepo.buscarPorId(usuarioId);
        if (optUsuario.isEmpty() || optUsuario.get().isEliminado()) {
            System.out.println("Usuario no encontrado.");
            return;
        }
        Usuario usuario = optUsuario.get();

        System.out.println("Forma de pago:");
        System.out.println("  1. TARJETA");
        System.out.println("  2. TRANSFERENCIA");
        System.out.println("  3. EFECTIVO");
        System.out.print("Opción: ");
        String pagoOp = sc.nextLine().trim();
        FormaPago formaPago;
        switch (pagoOp) {
            case "1": formaPago = FormaPago.TARJETA;       break;
            case "2": formaPago = FormaPago.TRANSFERENCIA; break;
            case "3": formaPago = FormaPago.EFECTIVO;      break;
            default:
                System.out.println("Forma de pago inválida. Operación cancelada.");
                return;
        }

        Pedido pedido = Pedido.builder().formaPago(formaPago).build();

        boolean agregarMas = true;
        while (agregarMas) {
            System.out.println("\nProductos disponibles con stock:");
            imprimirProductos(productosDisponibles);
            System.out.print("ID de producto (0 para finalizar): ");
            Long prodId = leerLong();
            if (prodId == null || prodId == 0) break;

            Optional<Producto> optProd = productoRepo.buscarPorId(prodId);
            if (optProd.isEmpty() || optProd.get().isEliminado()
                    || !Boolean.TRUE.equals(optProd.get().getDisponible())) {
                System.out.println("Producto no válido.");
                continue;
            }
            Producto prod = optProd.get();
            if (prod.getStock() <= 0) {
                System.out.println("Sin stock disponible para ese producto.");
                continue;
            }

            System.out.printf("Cantidad (stock disponible: %d): ", prod.getStock());
            Integer cantidad = leerInt();
            if (cantidad == null || cantidad <= 0) {
                System.out.println("Cantidad inválida.");
                continue;
            }
            if (cantidad > prod.getStock()) {
                System.out.printf("La cantidad supera el stock disponible (%d).%n", prod.getStock());
                continue;
            }

            pedido.addDetallePedido(cantidad, prod);
            prod.setStock(prod.getStock() - cantidad);
            productoRepo.guardar(prod);
            System.out.printf("  + %d x %s (subtotal: $%.2f)%n",
                    cantidad, prod.getNombre(), prod.getPrecio() * cantidad);

            System.out.print("¿Agregar otro producto? (S/N): ");
            agregarMas = sc.nextLine().trim().equalsIgnoreCase("S");
        }

        if (pedido.getDetalles().isEmpty()) {
            System.out.println("El pedido no tiene productos. Operación cancelada.");
            return;
        }

        pedido.calcularTotal();
        usuario.addPedido(pedido);
        usuarioRepo.guardar(usuario);
        System.out.printf("%nPedido creado exitosamente. Total: $%.2f | Estado: %s%n",
                pedido.getTotal(), pedido.getEstado());
    }

    private static void cambiarEstadoPedido() {
        List<Pedido> lista = pedidoRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay pedidos registrados."); return; }
        System.out.println("\n-- Cambiar Estado de Pedido --");
        imprimirPedidos(lista);
        System.out.print("ID de pedido: ");
        Long id = leerLong();
        if (id == null) return;

        Optional<Pedido> opt = pedidoRepo.buscarPorId(id);
        if (opt.isEmpty() || opt.get().isEliminado()) {
            System.out.println("Pedido no encontrado.");
            return;
        }
        Pedido p = opt.get();
        System.out.printf("Estado actual: %s%n", p.getEstado());
        EstadoPedido[] estados = EstadoPedido.values();
        System.out.println("Nuevo estado:");
        for (int i = 0; i < estados.length; i++) {
            System.out.printf("  %d. %s%n", i + 1, estados[i]);
        }
        System.out.print("Opción: ");
        Integer op = leerInt();
        if (op == null || op < 1 || op > estados.length) {
            System.out.println("Opción inválida.");
            return;
        }
        p.setEstado(estados[op - 1]);
        pedidoRepo.guardar(p);
        System.out.println("Estado actualizado a: " + p.getEstado());
    }

    private static void bajaPedido() {
        List<Pedido> lista = pedidoRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay pedidos registrados."); return; }
        System.out.println("\n-- Baja de Pedido --");
        imprimirPedidos(lista);
        System.out.print("ID a dar de baja: ");
        Long id = leerLong();
        if (id == null) return;
        System.out.print("¿Confirmar baja? (S/N): ");
        if (!sc.nextLine().trim().equalsIgnoreCase("S")) {
            System.out.println("Operación cancelada.");
            return;
        }
        boolean ok = pedidoRepo.eliminarLogico(id);
        System.out.println(ok ? "Pedido dado de baja." : "ID no encontrado.");
    }

    private static void listarPedidos() {
        List<Pedido> lista = pedidoRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay pedidos activos."); return; }
        System.out.println("\n-- Listado de Pedidos --");
        imprimirPedidos(lista);
    }

    private static void pedidosPorUsuario() {
        List<Usuario> lista = usuarioRepo.listarActivos();
        if (lista.isEmpty()) { System.out.println("No hay usuarios registrados."); return; }
        System.out.println("\n-- Pedidos por Usuario --");
        imprimirUsuarios(lista);
        System.out.print("ID de usuario: ");
        Long id = leerLong();
        if (id == null) return;
        List<Pedido> pedidos = pedidoRepo.buscarPorUsuario(id);
        if (pedidos.isEmpty()) {
            System.out.println("El usuario no tiene pedidos activos.");
        } else {
            imprimirPedidos(pedidos);
        }
    }

    private static void pedidosPorEstado() {
        System.out.println("\n-- Pedidos por Estado --");
        EstadoPedido[] estados = EstadoPedido.values();
        for (int i = 0; i < estados.length; i++) {
            System.out.printf("  %d. %s%n", i + 1, estados[i]);
        }
        System.out.print("Opción: ");
        Integer op = leerInt();
        if (op == null || op < 1 || op > estados.length) {
            System.out.println("Opción inválida.");
            return;
        }
        EstadoPedido estado = estados[op - 1];
        List<Pedido> pedidos = pedidoRepo.buscarPorEstado(estado);
        System.out.printf("Pedidos con estado [%s]: %d resultado(s)%n", estado, pedidos.size());
        if (!pedidos.isEmpty()) imprimirPedidos(pedidos);
    }

    private static void imprimirPedidos(List<Pedido> lista) {
        System.out.printf("%-5s %-12s %-15s %-15s %-10s%n",
                "ID", "Fecha", "Estado", "Forma Pago", "Total");
        System.out.println("-".repeat(60));
        for (Pedido p : lista) {
            System.out.printf("%-5d %-12s %-15s %-15s $%-9.2f%n",
                    p.getId(), p.getFecha(), p.getEstado(), p.getFormaPago(), p.getTotal());
        }
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  REPORTES
    // ══════════════════════════════════════════════════════════════════════════

    private static void menuReportes() {
        boolean volver = false;
        while (!volver) {
            System.out.println();
            System.out.println("----- Reportes -----");
            System.out.println("1. Productos por categoría");
            System.out.println("2. Pedidos por usuario");
            System.out.println("3. Pedidos por estado");
            System.out.println("4. Total facturado");
            System.out.println("0. Volver");
            System.out.print("Opción: ");
            String op = sc.nextLine().trim();
            switch (op) {
                case "1": reporteProductosPorCategoria(); break;
                case "2": reportePedidosPorUsuario();     break;
                case "3": reportePedidosPorEstado();      break;
                case "4": reporteTotalFacturado();        break;
                case "0": volver = true;                  break;
                default:  System.out.println("Opción inválida.");
            }
        }
    }

    private static void reporteProductosPorCategoria() {
        List<Categoria> categorias = categoriaRepo.listarActivos();
        if (categorias.isEmpty()) { System.out.println("No hay categorías registradas."); return; }
        System.out.println("\n== Reporte: Productos por Categoría ==");
        for (Categoria cat : categorias) {
            List<Producto> productos = productoRepo.buscarPorCategoria(cat.getId());
            System.out.printf("%n[%s] - %d producto(s)%n", cat.getNombre(), productos.size());
            if (productos.isEmpty()) {
                System.out.println("  (sin productos activos)");
            } else {
                for (Producto p : productos) {
                    System.out.printf("  - %-22s | $%-8.2f | Stock: %-4d | Disponible: %s%n",
                            p.getNombre(), p.getPrecio(), p.getStock(),
                            Boolean.TRUE.equals(p.getDisponible()) ? "Sí" : "No");
                }
            }
        }
    }

    private static void reportePedidosPorUsuario() {
        List<Usuario> usuarios = usuarioRepo.listarActivos();
        if (usuarios.isEmpty()) { System.out.println("No hay usuarios registrados."); return; }
        System.out.println("\n== Reporte: Pedidos por Usuario ==");
        for (Usuario u : usuarios) {
            List<Pedido> pedidos = pedidoRepo.buscarPorUsuario(u.getId());
            System.out.printf("%n%s %s (%s) - %d pedido(s)%n",
                    u.getNombre(), u.getApellido(), u.getMail(), pedidos.size());
            for (Pedido p : pedidos) {
                System.out.printf("  Pedido #%d | %s | %-12s | $%.2f%n",
                        p.getId(), p.getFecha(), p.getEstado(), p.getTotal());
            }
        }
    }

    private static void reportePedidosPorEstado() {
        System.out.println("\n== Reporte: Pedidos por Estado ==");
        for (EstadoPedido estado : EstadoPedido.values()) {
            List<Pedido> pedidos = pedidoRepo.buscarPorEstado(estado);
            System.out.printf("%n[%s] - %d pedido(s)%n", estado, pedidos.size());
            for (Pedido p : pedidos) {
                System.out.printf("  Pedido #%d | %s | $%.2f%n",
                        p.getId(), p.getFecha(), p.getTotal());
            }
        }
    }

    private static void reporteTotalFacturado() {
        List<Pedido> terminados = pedidoRepo.buscarPorEstado(EstadoPedido.TERMINADO);
        double total = terminados.stream()
                .mapToDouble(p -> p.getTotal() != null ? p.getTotal() : 0.0)
                .sum();
        System.out.println("\n== Reporte: Total Facturado ==");
        System.out.printf("Pedidos en estado TERMINADO: %d%n", terminados.size());
        System.out.printf("Total facturado:             $%.2f%n", total);
    }

    // ══════════════════════════════════════════════════════════════════════════
    //  UTILIDADES DE LECTURA
    // ══════════════════════════════════════════════════════════════════════════

    private static Long leerLong() {
        try {
            return Long.parseLong(sc.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("Valor inválido.");
            return null;
        }
    }

    private static Integer leerInt() {
        try {
            return Integer.parseInt(sc.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("Valor inválido.");
            return null;
        }
    }

    private static Double leerDouble() {
        try {
            return Double.parseDouble(sc.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("Valor inválido.");
            return null;
        }
    }
}
