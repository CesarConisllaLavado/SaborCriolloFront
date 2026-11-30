# Sabor Criollo — Frontend (Angular)

Interfaz web en Angular para la gestión de pedidos del restaurante **Sabor Criollo**, optimizada para tabletas y computadores durante el servicio diario e integrada con la API REST del backend Spring Boot.

## Requisitos

- Node.js 20+ (probado con Node 24) y npm 10+
- Backend de Sabor Criollo ejecutándose en `https://lenguajes-de-programaci-n.onrender.com` (o en local en `http://localhost:8080`)

## Instalación y ejecución

```bash
cd frontend
npm install
npm start
```

La aplicación quedará disponible en `http://localhost:4200`.

### Alternativa de desarrollo sin modificar CORS en el backend

El proyecto incluye `proxy.conf.json` para redirigir `/api` hacia `https://lenguajes-de-programaci-n.onrender.com`. Si deseas usarlo sin configurar CORS en Spring Boot:

1. Cambia `apiUrl` en `src/environments/environment.development.ts` a `'/api'`.
2. Ejecuta:
   ```bash
   npx ng serve --proxy-config proxy.conf.json
   ```

## Configuración de la URL de la API

La URL base está centralizada en:
- `src/environments/environment.ts` (producción)
- `src/environments/environment.development.ts` (desarrollo)

Por defecto apunta a:
```ts
apiUrl: 'https://lenguajes-de-programaci-n.onrender.com/api'
```

## Configuración mínima de CORS en el backend

El backend actual no incluye configuración de CORS ni Spring Security activo. Si consumes `https://lenguajes-de-programaci-n.onrender.com/api` directamente desde `http://localhost:4200` (o desde tu dominio de producción), agrega una clase de configuración mínima en el backend Spring Boot (sin debilitar reglas de negocio):

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PATCH", "OPTIONS")
                .allowedHeaders("Content-Type");
    }
}
```

## Usuarios de demostración

Cargados por `DataSeeder` / `sql/seed.sql` (contraseña para todos: `123456`):

| Usuario | Rol | Uso principal en el flujo |
|---|---|---|
| `mesero1`, `mesero2` | `MESERO` | Abrir pedidos en mesas libres, agregar productos y marcar como servido |
| `cocinero1` | `COCINERO` | Avanzar pedidos en cocina (`RECIBIDO` → `EN_PREPARACION` → `LISTO`) |
| `cajero1` | `CAJERO` | Registrar cobros de pedidos en estado `SERVIDO` |
| `admin` | `ADMINISTRADOR` | Gestionar catálogo de productos, inventario y consultar reportes |

### Flujo recomendado de prueba

1. Inicia sesión con `mesero1` / `123456`.
2. En **Mesas**, selecciona una mesa libre y confirma **Abrir pedido**.
3. En el detalle del pedido, agrega productos disponibles (opcionalmente con observaciones como `sin ají`).
4. Cierra sesión e inicia con `cocinero1` / `123456`. En **Cocina**, avanza el pedido a **En preparación** y luego a **Listo**.
5. Marca el pedido como **Servido** (desde Cocina o desde el detalle del pedido como mesero).
6. Inicia sesión con `cajero1` / `123456`. En **Caja**, selecciona el pedido servido, elige método de pago (`EFECTIVO`, `TARJETA` o `YAPE_PLIN`) y registra el cobro.
7. Inicia sesión con `admin` / `123456` para revisar **Catálogo**, **Inventario** (alertas de stock mínimo y reposición) y **Reportes** de ventas por rango de fechas.

## Módulos implementados

- **Login** (`POST /api/auth/login`)
- **Mesas** (`GET /api/mesas`, `POST /api/pedidos`)
- **Pedidos y Detalle** (`GET /api/pedidos`, `GET /api/pedidos/{id}`, `POST /api/pedidos/{id}/detalles`, `PATCH /api/pedidos/{id}/estado`)
- **Cocina** (`POST /api/pedidos/{id}/avanzar`, `PATCH /api/pedidos/{id}/estado`, con actualización periódica cada 15 s y botón manual)
- **Caja** (`GET /api/pedidos?estado=SERVIDO`, `POST /api/pedidos/{id}/pago`)
- **Catálogo** (`GET /api/productos`, `POST /api/productos`, `PATCH /api/productos/{id}/disponibilidad`)
- **Inventario** (`GET /api/insumos`, `POST /api/insumos/{id}/reposicion`)
- **Reportes** (`GET /api/reportes/ventas?desde=AAAA-MM-DD&hasta=AAAA-MM-DD`)

## Discrepancias y limitaciones detectadas respecto a los documentos

1. **Archivo `capitulo 1.txt` vacío**: El archivo `capitulo 1.txt` presente en la carpeta padre tiene 0 bytes; el contexto del Capítulo I se tomó de las referencias incluidas en `Avance2_Capitulo2_SaborCriollo (1)_VTJARZ.pdf`.
2. **Sin endpoint de categorías (`GET /api/categorias`)**: `POST /api/productos` requiere `idCategoria`, pero el backend no expone un listado de categorías. El frontend ofrece las 4 categorías sembradas por defecto (`1: Entradas`, `2: Platos de fondo`, `3: Postres`, `4: Bebidas`).
3. **Sin endpoints de clientes (`Cliente`)**: `PedidoCreateRequest` admite `idCliente` opcional, pero no existe ningún endpoint para listar, buscar o crear clientes.
4. **Sin endpoints de recetas (`RecetaItem`)**: Las recetas existen en la base de datos y el backend valida/descuenta stock internamente, pero no hay endpoints para consultarlas o editarlas desde la interfaz.
5. **Autenticación sin token y roles acoplados a entidades**: `POST /api/auth/login` devuelve `{ idUsuario, nombreCompleto, rol }` sin JWT ni cookies de sesión. Además, `POST /api/pedidos` exige un `idMesero` perteneciente a la subclase `Mesero`, `POST /api/pedidos/{id}/avanzar` exige un `idCocinero`, y `POST /api/pedidos/{id}/pago` exige un `idCajero`; por ello el frontend restringe dichas acciones al rol correspondiente.
6. **Sin notificaciones en tiempo real**: El backend no implementa WebSockets ni SSE, por lo que la vista de Cocina utiliza sondeo periódico cada 15 segundos y actualización manual.
7. **`GET /api/mesas` sin referencia al pedido activo**: El endpoint devuelve únicamente `idMesa`, `numero`, `capacidad` y `estado`, por lo que el frontend cruza esta información con `GET /api/pedidos` para enlazar cada mesa ocupada con su pedido activo.
