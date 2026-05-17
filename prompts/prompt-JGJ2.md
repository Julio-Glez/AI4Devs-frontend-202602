# Prompt: Conectar `Positions` a la base de datos y mejorar su UX

Implementa los cambios necesarios para que la página `Positions` deje de usar datos mock, se conecte al backend real y el botón "Ver proceso" navegue al tablero kanban ya implementado. **Antes de tocar código, inspecciona los archivos indicados en el paso 1.**

---

## Contexto

La página `Positions` (`frontend/src/components/Positions.tsx`) actualmente muestra una lista hardcodeada de tres posiciones. El backend no expone un endpoint para listar posiciones, por lo que habrá que crearlo. Una vez disponible, hay que conectar el frontend a él y mejorar la experiencia de usuario de la página.

La página kanban de posición (`/positions/:id`) ya existe y está implementada. Solo necesita que el botón "Ver proceso" la invoque con el ID real de cada posición.

---

## Paso 1 — Inspeccionar antes de tocar código

Lee los siguientes archivos antes de implementar nada:

- `frontend/src/components/Positions.tsx` — estructura actual, campos mock, componentes Bootstrap usados.
- `frontend/src/App.js` — sistema de rutas, confirmar que `/positions/:id` ya existe.
- `frontend/src/services/positionService.js` — capa de servicios existente donde añadir la nueva llamada.
- `backend/src/routes/positionRoutes.ts` — rutas actuales del recurso `position`.
- `backend/src/presentation/controllers/positionController.ts` — controladores existentes.
- `backend/src/application/services/positionService.ts` — servicios existentes.
- `backend/prisma/schema.prisma` — modelo `Position` para saber exactamente qué campos devolver.

Con lo que encuentres, confirma:
- Qué campos tiene el modelo `Position` (hay campos como `title`, `status`, `location`, `applicationDeadline`, `employmentType`, `salaryMin`, `salaryMax`, `description`, y relaciones con `Company`).
- Que no existe ningún endpoint `GET /positions` ni `GET /position` para listar todas las posiciones (solo existen `/:id/candidates` y `/:id/interviewflow`).
- La convención de nombrado y estructura que siguen los archivos backend existentes.

---

## Paso 2 — Crear el endpoint `GET /position` en el backend

Añade el endpoint mínimo necesario para listar posiciones. Sigue el patrón de los controladores y servicios existentes.

### Servicio (`positionService.ts`)

Añade la función `getAllPositionsService` que consulte la tabla `Position` incluyendo la relación `Company` (para obtener el nombre de la empresa). Devuelve un array con los siguientes campos por posición:

```ts
{
  id: number
  title: string
  status: string           // valor tal como está en BD: "Draft", "Open", "Closed", etc.
  location: string
  applicationDeadline: string | null   // ISO date string
  employmentType: string | null
  companyName: string      // obtenido de la relación company.name
}
```

### Controlador (`positionController.ts`)

Añade `getAllPositionsController` que llame al servicio y devuelva el array con `res.status(200).json(positions)`.

### Ruta (`positionRoutes.ts`)

Registra `router.get('/', getAllPositionsController)` **antes** de las rutas con parámetro `/:id` para evitar conflictos.

No elimines ni modifiques las rutas existentes.

---

## Paso 3 — Añadir la llamada en el servicio frontend

En `frontend/src/services/positionService.js`, añade la función:

```js
export async function getAllPositions() {
  const res = await fetch(`${API_BASE}/position`);
  if (!res.ok) throw new Error('Failed to fetch positions');
  return res.json();
}
```

Respeta el cliente HTTP (`fetch`) y la constante `API_BASE` ya definidos en ese archivo.

---

## Paso 4 — Reemplazar los datos mock y mejorar la UX en `Positions.tsx`

Sustituye completamente los datos hardcodeados por datos reales. Aplica las siguientes mejoras de UX:

### Carga de datos

- Llama a `getAllPositions()` al montar el componente.
- Muestra un spinner (`<Spinner>` de React Bootstrap) mientras carga.
- Muestra un `<Alert variant="danger">` si la llamada falla.
- Muestra un mensaje de "No hay posiciones disponibles" si el array está vacío.

### Tarjetas de posición

Cada tarjeta debe mostrar:
- **Título** de la posición (campo `title`).
- **Badge de estado** con color semántico:
  - `Open` / `Abierto` → verde (`bg-success`)
  - `Draft` / `Borrador` → gris (`bg-secondary`)
  - `Closed` / `Cerrado` → rojo (`bg-danger`)
  - `Filled` / `Contratado` → azul (`bg-primary`)
- **Empresa** (`companyName`).
- **Localización** (`location`).
- **Fecha límite** (`applicationDeadline`) formateada como `DD/MM/YYYY`; si es `null`, mostrar "Sin fecha límite".
- **Tipo de contrato** (`employmentType`) si está disponible; si es `null`, omitirlo.
- Botón **"Ver proceso"** que navega a `/positions/:id` usando `useNavigate` de React Router.

### Filtros funcionales

Conecta los filtros existentes a los datos reales:
- **Búsqueda por título**: filtra las tarjetas en tiempo real (sin llamada adicional al backend).
- **Filtro por estado**: filtra por el campo `status`.
- Elimina el filtro por fecha y el filtro por manager del HTML (no existen en el modelo real), o sustitúyelos por filtros útiles como **localización** o **tipo de contrato** si hay suficientes valores distintos en los datos.

### Responsividad

- En escritorio: rejilla de 3 columnas (comportamiento actual con Bootstrap `Col md={4}`).
- En móvil: columna única (`Col xs={12}`).

---

## Paso 5 — Conectar el botón "Ver proceso"

En la tarjeta de cada posición, el botón "Ver proceso" debe navegar a `/positions/:id` usando `useNavigate`:

```tsx
const navigate = useNavigate();
// ...
<Button variant="primary" onClick={() => navigate(`/positions/${position.id}`)}>
  Ver proceso
</Button>
```

No uses `<Link>` directamente (el diseño usa `<Button>`).

---

## Paso 6 — Buenas prácticas

- Si `Positions.tsx` usa TypeScript, define la interfaz `Position` con los campos reales devueltos por el endpoint.
- No introduzcas cambios globales de estilos que afecten a otras páginas.
- Reutiliza los componentes de React Bootstrap ya presentes (`Card`, `Button`, `Badge`, `Spinner`, `Alert`, `Container`, `Row`, `Col`, `Form`).
- No modifiques el componente `PositionKanban` ni las rutas existentes.

---

## Paso 7 — Validar

Después de implementar:

1. Arranca el backend (`npm run dev` en `backend/`) y el frontend (`npm start` en `frontend/`).
2. Verifica en el navegador que:
   - La página `/positions` carga posiciones reales desde la base de datos.
   - Los filtros de título y estado funcionan.
   - El botón "Ver proceso" navega a `/positions/:id` con el ID correcto.
   - La página kanban se carga correctamente desde ese enlace.
3. Ejecuta los tests existentes: `npm test` en `frontend/`.
4. Si creas tests nuevos para `Positions`, cubre al menos:
   - Render del spinner durante la carga.
   - Render de las tarjetas con datos reales (mockeando el servicio).
   - Render del mensaje de error cuando la llamada falla.
   - Render del mensaje de "sin posiciones" cuando el array está vacío.
   - Que el botón "Ver proceso" navega a la ruta correcta.

---

## Paso 8 — Entrega final

Al terminar, proporciona:

1. Lista completa de archivos creados y modificados con una línea de descripción.
2. Fragmento de la respuesta real del nuevo endpoint `GET /position` (o un ejemplo con datos de seed si la BD está poblada).
3. Confirmación de validaciones ejecutadas y su resultado.

---

## Referencia: campos del modelo `Position` en Prisma

```
id                Int
companyId         Int          → company.name
interviewFlowId   Int
title             String
description       String
status            String       ("Draft" por defecto)
isVisible         Boolean
location          String
jobDescription    String
requirements      String?
responsibilities  String?
salaryMin         Float?
salaryMax         Float?
employmentType    String?
benefits          String?
applicationDeadline DateTime?
contactInfo       String?
```

> Los campos opcionales que no sean `title`, `status`, `location`, `applicationDeadline`, `employmentType` y `companyName` **no** necesitan aparecer en las tarjetas. El endpoint solo debe devolver los campos necesarios para la UI.
