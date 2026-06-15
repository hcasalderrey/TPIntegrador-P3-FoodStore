# Food Store — Sistema de Gestión de Pedidos de Comida

**Trabajo Práctico Integrador — Programación 3**
**Tecnicatura Universitaria en Programación — UTN**
**Alumno:** Casalderrey, Hernán

---

## Video Demostración

 ** https://youtu.be/3s1YXyj8REo **

> Grabación de 10 a 15 minutos mostrando el flujo completo del sistema (cliente + administrador).

---

## Documentación PDF

 ** https://github.com/hcasalderrey/TPIntegrador-P3-FoodStore/blob/main/TPI-P3-Hernan%20Casalderrey.pdf **

---

##  Descripción del Proyecto

Food Store es una aplicación web full stack de ecommerce orientada a la venta de productos de un negocio de comidas. Cuenta con dos perfiles de usuario:

- **ADMIN**: Panel de administración con gestión de categorías, productos y pedidos.
- **USUARIO**: Catálogo de productos, carrito de compras y seguimiento de pedidos propios.

El sistema está compuesto por:
- **Frontend SPA**: TypeScript + Vite + HTML5 + CSS3
- **Backend de consola**: Java 23 + JPA/Hibernate + H2 (modo archivo)

---

##  Tecnologías

| Capa | Tecnologías |
|---|---|
| Frontend | TypeScript, Vite, HTML5, CSS3 |
| Backend | Java 23, JPA/Hibernate 6, H2 (archivo), Lombok, Gradle |
| Autenticación | localStorage (fines educativos) |

---

##  Estructura del Repositorio

```
TPIntegradorV2/
├── CASALDERREY_HERNAN_TP_TypeScript/   # Frontend (Vite + TypeScript)
└── plantilla-foodstore-jpa/             # Backend (Java + JPA + H2)
```

---

## Instalación y Ejecución

### Frontend

**Requisitos:** Node.js 18+

```bash
cd CASALDERREY_HERNAN_TP_TypeScript
pnpm install
pnpm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

Para build de producción:
```bash
pnpm run build
```

### Backend

**Requisitos:** Java 17+ (compatible con Java 21), Gradle

```bash
cd plantilla-foodstore-jpa
./gradlew run
```

En Windows:
```bash
cd plantilla-foodstore-jpa
gradlew.bat run
```

La base de datos H2 se crea automáticamente en `./data/jpa_db.mv.db` al primer arranque.

---

## Credenciales de Prueba (Frontend)

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@admin.com | 123456 |
| Cliente | cliente@food.com | cliente123 |

---

##  Estructura del Frontend

```
CASALDERREY_HERNAN_TP_TypeScript/
├── index.html                      # Redirección a login
├── vite.config.ts                  # Configuración multi-página
├── public/
│   └── data/                       # Datos estáticos JSON
│       ├── usuarios.json
│       ├── categorias.json
│       ├── productos.json
│       └── pedidos.json
└── src/
    ├── types/                      # Interfaces TypeScript
    │   ├── IUser.ts
    │   └── Rol.ts
    ├── utils/                      # Utilidades
    │   ├── auth.ts                 # Verificación de sesión y rol
    │   ├── localStorage.ts         # Persistencia del carrito y usuario
    │   └── navigate.ts             # Navegación
    └── pages/
        ├── auth/
        │   ├── login/              # Login con validación por JSON
        │   └── registro/           # Registro (deshabilitado en fase 1)
        ├── store/
        │   ├── productDetail/      # Detalle de producto + agregar al carrito
        │   └── cart/               # Carrito + checkout con FormaPago
        ├── client/
        │   ├── home/               # Catálogo con filtros y búsqueda
        │   └── orders/             # Mis pedidos
        └── admin/
            ├── home/               # Dashboard con estadísticas
            ├── categories/         # Gestión de categorías
            ├── products/           # Gestión de productos
            └── orders/             # Gestión de pedidos (todos)
```

---

##  Estructura del Backend

```
plantilla-foodstore-jpa/src/main/java/com/tp/jpa/
├── model/
│   ├── Base.java                   # Clase abstracta (@MappedSuperclass)
│   ├── Calculable.java             # Interfaz calcularTotal()
│   ├── Categoria.java
│   ├── Producto.java
│   ├── Usuario.java
│   ├── Pedido.java
│   ├── DetallePedido.java
│   └── enums/
│       ├── Rol.java                # ADMIN, USUARIO
│       ├── EstadoPedido.java       # PENDIENTE, CONFIRMADO, TERMINADO, CANCELADO
│       └── FormaPago.java          # TARJETA, TRANSFERENCIA, EFECTIVO
├── util/
│   └── JPAUtil.java                # Singleton EntityManagerFactory
├── repository/
│   ├── BaseRepository.java         # CRUD genérico
│   ├── CategoriaRepository.java
│   ├── ProductoRepository.java     # buscarPorCategoria()
│   ├── UsuarioRepository.java      # buscarPorMail()
│   └── PedidoRepository.java       # buscarPorUsuario() + buscarPorEstado()
└── Main.java                       # Menú de consola completo
```

---

##  Menú de Consola (Backend)

```
=== FOOD STORE ===
1. Gestionar Categorías   → Alta, Modificar, Baja lógica, Listado
2. Gestionar Productos    → Alta (con categoría), Modificar, Baja, Listado
3. Gestionar Usuarios     → Alta (mail único), Modificar, Baja, Buscar por mail
4. Gestionar Pedidos      → Alta atómica con stock, Cambiar estado, Baja, Listados
5. Reportes               → Por categoría, por usuario, por estado, total facturado
0. Salir
```

---

##  Nota de Seguridad

Este proyecto **NO implementa seguridad real**. La autenticación basada en `localStorage` es únicamente con fines educativos. En producción se deben utilizar JWT y validación server-side.

---

##  Bibliografía

- [Documentación oficial de Vite](https://vitejs.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [JPA/Hibernate ORM Documentation](https://hibernate.org/orm/documentation/)
- [H2 Database Engine](https://h2database.com/html/main.html)
- [Lombok Project](https://projectlombok.org/)
- [MDN Web Docs — Web APIs](https://developer.mozilla.org/en-US/)
