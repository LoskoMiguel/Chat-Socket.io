# Chat Socket Remaster

Aplicación de chat en tiempo real construida con Node.js, Express, Socket.IO y PostgreSQL. Permite registrar usuarios, crear salas privadas y compartir mensajes entre los participantes conectados.

## Características
- Autenticación mediante JWT y almacenamiento de contraseñas con bcrypt.
- Gestión de salas (`rooms`) y miembros (`room_members`) en PostgreSQL.
- Comunicación en tiempo real con Socket.IO y actualización instantánea de mensajes.
- Interfaces HTML sencillas servidas desde la carpeta `public/`.

## Requisitos previos
- Node.js 18 o superior.
- PostgreSQL 14+ con acceso a la base de datos utilizada por la aplicación.
- npm (incluido con Node.js).

## Configuración
1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Crea un archivo `.env` en la raíz del proyecto con al menos las siguientes variables:
   ```bash
   PORT=3000
   DATABASE_URL=postgres://usuario:password@host:puerto/base_de_datos
   JWT_SECRET=un_token_secreto_seguro
   ```
   Ajusta `PORT` si necesitas que el servidor escuche en un puerto diferente.
3. Asegúrate de que tu base de datos contiene las tablas esperadas (`users`, `rooms`, `room_members`). Puedes revisar los modelos en `src/routes` y `db/db.js` para conocer los campos requeridos.

## Ejecución en desarrollo
Inicia el servidor con recarga automática usando nodemon:
```bash
npm run dev
```
El servidor HTTP y Socket.IO quedará disponible en `http://localhost:3000`.

## Rutas principales
- `POST /auth/register` – Registro de usuarios.
- `POST /auth/login` – Inicio de sesión y emisión de token JWT.
- `POST /rooms/create_room` – Crea una sala nueva (requiere token).
- `POST /rooms/join_room` – Une al usuario autenticado a una sala existente.
- `GET /dashboard/` – Obtiene la información del usuario autenticado.

Las páginas HTML (`public/*.html`) consumen estas rutas y gestionan la comunicación websocket.

## Scripts disponibles
- `npm run dev` – Inicia el servidor con nodemon.
- `npm test` – Placeholder de pruebas (personalízalo según tus necesidades).

## Estructura del proyecto
```
.
├── public/           # Vistas HTML y lógica de cliente
├── src/
│   ├── config/       # Configuración de Socket.IO
│   ├── routes/       # Rutas REST (auth, dashboard, rooms)
│   └── sockets/      # Eventos de websocket
├── db/               # Configuración de conexión a PostgreSQL
├── server.js         # Punto de entrada principal
└── README.md
```

## Contribución
1. Haz un fork del repositorio.
2. Crea una rama descriptiva (`git checkout -b feature/nueva-funcionalidad`).
3. Realiza tus cambios y añade pruebas si aplica.
4. Abre un pull request describiendo la mejora.

## Licencia
Este proyecto se distribuye bajo la licencia ISC incluida en `package.json`.
