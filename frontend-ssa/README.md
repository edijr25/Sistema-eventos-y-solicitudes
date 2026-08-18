# Frontend – Gestión SSA (multi-tenant)

Stack: React + Vite + Tailwind CSS + Axios + React Router.

## Instalación

```bash
npm create vite@latest frontend-ssa -- --template react
cd frontend-ssa
npm install axios react-router-dom
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Copiá los archivos de `src/` de este proyecto sobre el `src/` generado por Vite,
y agregá en `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Variables de entorno

Crear `.env`:

```
VITE_API_BASE_URL=http://localhost:4000/api
```

## Estructura

```
src/
  api/
    axiosClient.js     # instancia Axios + interceptores JWT
    auth.api.js         # POST /auth/login, GET /auth/me
    sucesos.api.js       # CRUD de reportes_sucesos
  context/
    AuthContext.jsx      # estado global de sesión (user, token, login, logout)
  routes/
    ProtectedRoute.jsx   # guard de rutas autenticadas
  components/layout/
    Sidebar.jsx
    AppLayout.jsx
  features/sucesos/
    SucesosList.jsx       # tabla + fetch
    SucesoFormModal.jsx    # formulario POST
    SucesoBadges.jsx        # badges de tipo/gravedad
  pages/
    LoginPage.jsx
    DashboardPage.jsx
    SucesosPage.jsx
    SolicitudesPage.jsx
  App.jsx                # router raíz
```

## Puntos clave de la integración multi-tenant

- **El frontend nunca envía `empresa_id`** en los requests. El backend lo
  infiere del JWT decodificado en cada endpoint, así se evita que un
  usuario manipule el payload para ver datos de otra empresa.
- El interceptor de request en `axiosClient.js` agrega el header
  `Authorization: Bearer <token>` automáticamente; ningún componente
  necesita ocuparse de esto.
- El interceptor de response detecta `401` (token vencido/inválido) y
  fuerza logout + redirección a `/login`.
- `SolicitudesPage` y `DashboardPage` quedaron como placeholders con la
  misma estructura que `SucesosList` — replicá el patrón
  servicio-en-`/api` + componente de lista para conectarlos.

## Siguientes pasos sugeridos

1. Agregar paginación/filtros a `getSucesos` (`?tipo=&nivel_gravedad=&estado=`).
2. Implementar `SolicitudesList` con acciones aprobar/rechazar (`PATCH /solicitudes/:id`).
3. Si el rol del usuario debe restringir vistas (ej: solo supervisores
   aprueban), usar `<ProtectedRoute allowedRoles={['supervisor','admin']} />`.
