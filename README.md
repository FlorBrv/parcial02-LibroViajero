# LibroViajero - Segundo Parcial

LibroViajero es una aplicación web que busca fomentar la circulación y reutilización de libros físicos entre diferentes lectores.

La idea del proyecto es que cada persona pueda registrar un ejemplar y dejarlo en un espacio público para que alguien más lo encuentre. Cada ejemplar(libro físico) cuenta con un código único que permite registrar su hallazgo y, una vez finalizada la lectura, volver a liberarlo en una nueva ubicación.

A diferencia de una biblioteca tradicional, los libros no tienen una fecha de devolución ni deben regresar a su dueño original, sino que pueden seguir circulando de lector en lector.

## Datos de la alumna

- **Alumna:** Florencia Bravo
- **Materia:** Aplicaciones Híbridas
- **Docente:** Jonathan Emanuel Cruz
- **Comisión:** DWN4AV
- **Carrera:** Diseño y Programación Web
- **Institución:** Escuela Da Vinci
- **Año:** 2026

## Tecnologías utilizadas

### Backend

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- bcrypt
- jsonwebtoken
- cors
- dotenv

### Frontend

- React
- Vite
- React Router DOM
- Context API
- Hooks
- JWT Decode
- CSS

El proyecto está dividido en dos carpetas: `backend`, donde se encuentra la API REST desarrollada en el primer parcial y ampliada para esta entrega, y `frontend`, donde se encuentra la aplicación desarrollada con React.

## Funcionalidades

### Visitantes

- Acceder a la página de inicio.
- Consultar el catálogo de libros.
- Buscar libros por título, autor o género.
- Ver el detalle de cada libro.
- Registrarse e iniciar sesión.

### Usuarios registrados

- Consultar los ejemplares de cada libro, su estado y ubicación.
- Registrar nuevos libros y ejemplares.
- Editar, retirar o eliminar sus propios ejemplares según su estado.
- Registrar el hallazgo de un ejemplar mediante su código.
- Consultar los libros que están leyendo.
- Liberar un ejemplar en una nueva ubicación.
- Consultar y editar su perfil.

### Administradores

- Gestionar usuarios y sus roles.
- Crear, editar y eliminar libros.
- Consultar y gestionar los ejemplares registrados en la plataforma.

## Funcionamiento de los ejemplares

Al registrar un ejemplar, el sistema genera automáticamente un código único con el formato `LV-XXXXXXXX`. Este código debe colocarse dentro del libro físico para que la persona que lo encuentre pueda registrar su hallazgo.

El código no se muestra en el catálogo ni está disponible para otros usuarios, salvo el propietario, el lector actual y el administrador.

Los ejemplares pueden tener tres estados:

- **Disponible:** se encuentra en un espacio público y puede ser encontrado por otro lector.
- **En lectura:** un usuario registró su hallazgo y actualmente tiene el ejemplar.
- **Retirado:** el ejemplar ya no se encuentra en circulación.

Cuando un usuario termina de leer un libro, puede liberarlo indicando una nueva ubicación para que otra persona lo encuentre.

## Seguridad y autenticación

Para el registro de usuarios se utiliza bcrypt, que permite almacenar las contraseñas de forma segura mediante hash.

La autenticación se realiza mediante JWT. Se utilizan middlewares en el backend para verificar el token, los roles y los permisos de cada usuario.

En el frontend se utiliza Context API para manejar la sesión del usuario y React Router para controlar el acceso a las rutas públicas y privadas.

## Endpoints de la API

### Autenticación

| POST | `/api/auth/register` | Registrar un usuario |
| POST | `/api/auth/login` | Iniciar sesión |

### Usuarios

| GET | `/api/usuarios/me` | Consultar perfil propio |
| PUT | `/api/usuarios/me` | Actualizar perfil propio |
| GET | `/api/usuarios` | Listar usuarios |
| GET | `/api/usuarios/:id` | Consultar un usuario |
| POST | `/api/usuarios` | Crear un usuario |
| PUT | `/api/usuarios/:id` | Editar un usuario |
| DELETE | `/api/usuarios/:id` | Eliminar un usuario |

### Libros

| GET | `/api/libros` | Listar y filtrar libros |
| GET | `/api/libros/:id` | Consultar un libro |
| GET | `/api/libros/:id/ejemplares` | Consultar ejemplares de un libro |
| POST | `/api/libros` | Registrar un libro |
| PUT | `/api/libros/:id` | Editar un libro |
| DELETE | `/api/libros/:id` | Eliminar un libro |

### Ejemplares

| GET | `/api/ejemplares` | Listar y filtrar ejemplares |
| GET | `/api/ejemplares/:id` | Consultar un ejemplar |
| GET | `/api/ejemplares/mios` | Consultar ejemplares propios |
| GET | `/api/ejemplares/mis-lecturas` | Consultar ejemplares en lectura |
| POST | `/api/ejemplares` | Registrar un ejemplar |
| POST | `/api/ejemplares/hallazgo` | Registrar un hallazgo |
| POST | `/api/ejemplares/:id/liberar` | Liberar un ejemplar |
| PATCH | `/api/ejemplares/:id/retirar` | Retirar un ejemplar |
| PUT | `/api/ejemplares/:id` | Editar un ejemplar |
| DELETE | `/api/ejemplares/:id` | Eliminar un ejemplar |

## Instalación y ejecución

-Backend

PORT=3000
MONGODB_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>.mongodb.net/libroviajero
SECRET_KEY=clave_secreta_


-Frotnend

VITE_API_URL=http://localhost:3000



Servidor disponible en  http://localhost:3000.

La aplicación React quedará disponible en http://localhost:5173.