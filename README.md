# stock-control

Sistema de control de inventario: API REST con Servlets Java (Tomcat) y front-end en React.
SENA, Análisis y Desarrollo de Software, evidencia GA8-220501096-AA1-EV02 (Módulos integrados).

## Estructura

| Carpeta | Proyecto en Eclipse | Contenido |
|---|---|---|
| `login-service/` | `AA5EV01LoginService` | Servicio de autenticación (Servlets, JSON/texto, datos en memoria) |
| `productos-api/` | `StockControlAPI` | API REST de productos (`/api/productos`, datos en memoria) |
| `backend/` | `GestionProductos` | Servlets, JSP, Hibernate 5.6, MySQL y pruebas JUnit |
| `frontend/` | (no aplica) | Interfaz en React con Vite |
| `database/` | (no aplica) | Script SQL de la base `stock_control` |

Aplicación móvil del proyecto: [stock-control-android](https://github.com/stevensz2/stock-control-android)

## Requisitos

- Java 8, Apache Tomcat 9 (usa `javax.servlet`; no Tomcat 10+)
- Eclipse IDE for Enterprise Java
- MySQL (para `backend/`)
- Node.js LTS (para `frontend/`)

## Cómo ejecutar

1. **Base de datos:** en MySQL ejecuta el script `database/script_base_datos.sql`. Crea la base `stock_control`.
2. **Contraseña:** en `backend/` abre `hibernate.cfg.xml` y reemplaza el marcador `connection.password` por la contraseña de tu MySQL local. No la subas al repositorio.
3. **Servidor:** en Eclipse importa `login-service/`, `productos-api/` y `backend/` (File → Import → Existing Projects into Workspace) y agrégalos a Tomcat 9 (puerto 8080).
4. **Front-end:**
```
cd frontend
npm install
npm run dev
```
Abre http://localhost:5173

## URLs locales

- Login: http://localhost:8080/AA5EV01LoginService/
- API de productos: http://localhost:8080/StockControlAPI/api/productos
- GestionProductos: http://localhost:8080/GestionProductos/ProductoServlet
- Front-end: http://localhost:5173

## API de productos

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/productos` | Lista todos los productos |
| GET | `/api/productos/{id}` | Consulta un producto por id |
| POST | `/api/productos` | Crea un producto |
| PUT | `/api/productos/{id}` | Actualiza un producto |
| DELETE | `/api/productos/{id}` | Elimina un producto |

Parámetros para crear y actualizar: `nombre`, `descripcion`, `precio`, `cantidad`.

## API de login

| Método | Ruta | Descripción |
|---|---|---|
| POST | `<pendiente>` | Registro de usuario |
| POST | `<pendiente>` | Inicio de sesión |

Los datos de `login-service` y `productos-api` se guardan en memoria: se pierden al reiniciar Tomcat. Solo `backend/` guarda en MySQL.

## Pruebas unitarias

`backend/src/test/java/com/gestionproductos/dao/ProductoDAOTest.java` (JUnit 5) con 7 casos sobre el DAO: guardar producto válido, buscar por código existente e inexistente, rechazo de código duplicado, actualizar stock, listar y eliminar.

Para ejecutarlas: clic derecho sobre `ProductoDAOTest` → Run As → JUnit Test.

## Usuario de prueba

`admin` / `admin123`

## Autor

Steven Diaz Morales, Tecnólogo en Análisis y Desarrollo de Software (SENA).
