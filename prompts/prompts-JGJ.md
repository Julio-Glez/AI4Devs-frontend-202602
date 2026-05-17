# Prompt: Implementar página Kanban de posición (`position`)

Implementa la página frontend `position` en este repositorio siguiendo los pasos a continuación. **Antes de escribir cualquier código, inspecciona la estructura del proyecto** según se indica en el paso 1.

---

## Contexto

La página `position` permite visualizar y gestionar los candidatos de una posición específica mediante un tablero kanban. Cada columna representa una fase del proceso de entrevistas y cada tarjeta representa un candidato. El usuario puede mover candidatos entre fases arrastrando las tarjetas.

Se asume que la estructura global de la página (menú superior, footer, layout base) ya existe. Solo debes crear o modificar el contenido interno de la página.

---

## Paso 1 — Inspeccionar la estructura del proyecto antes de tocar código

Lee los archivos clave del frontend antes de implementar nada. Como mínimo inspecciona:

- `frontend/src/App.tsx` (o `App.js`) para entender el framework, sistema de rutas y rutas existentes.
- La carpeta `frontend/src/` para identificar dónde viven las páginas o views, los componentes reutilizables, los servicios/cliente HTTP, los estilos y las convenciones de nombres y carpetas.
- Si existe `frontend/package.json`, revísalo para conocer las dependencias instaladas, incluyendo si ya hay alguna librería de drag and drop (por ejemplo `react-beautiful-dnd`, `@dnd-kit/core`, `react-dnd`, etc.).
- Cualquier archivo de tipos globales o interfaces compartidas para respetar los patrones existentes.

Con lo que encuentres, determina:

- El framework en uso (React, Next.js, etc.) y si el proyecto usa TypeScript o JavaScript.
- Cómo se definen las rutas y qué ruta debe tener la página de posición (por ejemplo `/positions/:id`).
- Cómo se obtiene el `positionId` desde la URL (hook de router, params, query string).
- Cómo se hace navegación programática para volver al listado (por ejemplo `/positions`).
- El cliente HTTP existente (axios, fetch, servicio centralizado) y dónde están los servicios de API.
- Los estilos en uso (CSS modules, Tailwind, styled-components, Bootstrap, etc.) y el estilo visual del proyecto.
- Qué componentes reutilizables existen que puedas aprovechar (botones, loaders, cards, etc.).

No inventes ningún patrón: úsate de lo que encuentres en el código existente.

---

## Paso 2 — Revisar el contrato real de los endpoints en el backend

Antes de implementar la carga de datos, revisa el código backend para confirmar exactamente qué devuelven los endpoints. En particular:

- Para `GET /positions/:id/candidates`: verifica si la respuesta incluye `id`, `applicationId` u otro identificador del candidato o de su aplicación, además de `fullName`, `currentInterviewStep` y `averageScore`. El ejemplo de respuesta no muestra identificador, pero `PUT /candidates/:id/stage` lo necesita. Busca en los controladores, servicios o el archivo `backend/api-spec.yaml`.
- Si el endpoint no devuelve el identificador necesario, **no inventes el contrato**: documenta exactamente qué encontraste y qué cambio mínimo se necesita en el backend (campo a añadir en la respuesta del controlador/servicio), y realiza ese cambio solo si es estrictamente necesario y de mínimo impacto.

---

## Paso 3 — Implementar la carga de datos

Crea o amplía la capa de servicios existente con las siguientes llamadas, respetando el cliente HTTP y las convenciones del proyecto:

1. `GET /positions/:id/interviewFlow` — devuelve `positionName` y `interviewFlow.interviewSteps` (array con `id`, `name`, `orderIndex`).
2. `GET /positions/:id/candidates` — devuelve array de candidatos con al menos `fullName`, `currentInterviewStep` y `averageScore`.
3. `PUT /candidates/:id/stage` — body: `{ applicationId: string, currentInterviewStep: string }`.

En el componente de la página:

- Llama a los dos `GET` en paralelo al montar el componente.
- Ordena las columnas por `orderIndex`.
- Agrupa los candidatos por su `currentInterviewStep` (nombre de la fase).
- Gestiona estados de carga, error y sin datos.

---

## Paso 4 — Implementar la UI Kanban

Crea la página con la siguiente estructura visual, respetando el sistema de estilos del proyecto:

- **Header**: flecha `←` a la izquierda del título que navega de vuelta al listado de posiciones (`/positions`). El título muestra el nombre de la posición (por ejemplo `Senior Backend Engineer Position`).
- **Tablero**: fondo gris claro. Columnas en disposición horizontal con encabezado que muestra el nombre de la fase.
- **Tarjetas**: fondo blanco con:
  - Nombre completo del candidato.
  - Representación visual de `averageScore`: puntos o estrellas de color verde o similar. Usa una representación con un máximo de 5 puntos/estrellas rellenados según la puntuación (por ejemplo si `averageScore` es 4, muestra 4 puntos verdes y 1 vacío).
- **Responsividad**:
  - Escritorio: columnas en horizontal tipo kanban, con scroll horizontal si hay muchas columnas.
  - Móvil: columnas apiladas verticalmente, cada una ocupando el 100% del ancho. Sin overflow roto.

---

## Paso 5 — Implementar drag and drop

- Si el proyecto ya tiene instalada una librería de drag and drop (detéctala en `package.json`), úsala.
- Si no existe ninguna, instala `@dnd-kit/core` junto con `@dnd-kit/sortable` y `@dnd-kit/utilities`, que son ligeras y compatibles con React moderno.
- Implementa drag and drop entre columnas de forma que al soltar una tarjeta en otra columna:
  1. Se actualice el estado local de forma optimista (la tarjeta se mueve visualmente de inmediato).
  2. Se llame a `PUT /candidates/:id/stage` con el identificador correcto del candidato/aplicación y el `id` del `interviewStep` de destino (como string).
  3. Si la llamada falla, se revierte el movimiento al estado anterior y se muestra un mensaje de error visible al usuario.
- Asegúrate de que el drag and drop funcione tanto en escritorio (ratón) como en móvil (touch) si la librería elegida lo soporta.

---

## Paso 6 — Registrar la ruta

Añade la nueva ruta en el sistema de rutas existente del proyecto (el archivo donde están las rutas, detectado en el paso 1). La ruta debe ser `/positions/:id` o equivalente según el patrón del proyecto. No elimines ni modifiques las rutas existentes.

---

## Paso 7 — Buenas prácticas

- Si el proyecto usa TypeScript, define los tipos/interfaces para los DTOs de los endpoints (`InterviewStep`, `Candidate`, `InterviewFlow`, `UpdateStageBody`, etc.).
- Separa la lógica de llamadas a API en la capa de servicios existente, no en el componente.
- Reutiliza componentes existentes antes de crear nuevos.
- No introduzcas cambios globales de estilos ni de configuración que afecten a otras páginas.
- No modifiques el backend salvo lo estrictamente necesario para que el contrato de datos sea correcto (identificadores faltantes detectados en el paso 2).

---

## Paso 8 — Validar

Después de implementar:

- Ejecuta los tests existentes: `npm test` en `frontend/` y `backend/` si aplica.
- Si el proyecto tiene lint o build (`npm run build`, `npm run lint`), ejecútalos y corrige los errores.
- Si creas tests nuevos para la página `position`, cubre como mínimo:
  - Render del título de la posición.
  - Render dinámico de columnas según `interviewSteps`.
  - Render de candidatos en la columna correcta según su fase.
  - Llamada al endpoint `PUT /candidates/:id/stage` al soltar una tarjeta en otra columna.
  - Manejo de error y reversión cuando el `PUT` falla.

---

## Paso 9 — Entrega final

Al terminar, proporciona:

1. Lista completa de archivos creados y modificados con una línea de descripción por archivo.
2. Resumen de la implementación: decisiones tomadas (librería de DnD elegida, estructura de carpetas, patrón de estilos, etc.) y por qué.
3. Confirmación de qué validaciones se ejecutaron y su resultado.
4. Si el endpoint `GET /positions/:id/candidates` no devuelve el identificador necesario para el `PUT`, explica exactamente qué encontraste en el backend y qué cambio mínimo se realizó o se recomienda.

---

## Endpoints de referencia

### GET /positions/:id/interviewFlow

```json
{
  "positionName": "Senior backend engineer",
  "interviewFlow": {
    "id": 1,
    "description": "Standard development interview process",
    "interviewSteps": [
      { "id": 1, "interviewFlowId": 1, "interviewTypeId": 1, "name": "Initial Screening", "orderIndex": 1 },
      { "id": 2, "interviewFlowId": 1, "interviewTypeId": 2, "name": "Technical Interview", "orderIndex": 2 },
      { "id": 3, "interviewFlowId": 1, "interviewTypeId": 3, "name": "Manager Interview", "orderIndex": 3 }
    ]
  }
}
```

### GET /positions/:id/candidates

```json
[
  { "fullName": "Jane Smith", "currentInterviewStep": "Technical Interview", "averageScore": 4 },
  { "fullName": "Carlos García", "currentInterviewStep": "Initial Screening", "averageScore": 0 },
  { "fullName": "John Doe", "currentInterviewStep": "Manager Interview", "averageScore": 5 }
]
```

> **Atención**: confirma en el backend si este endpoint incluye también `id` o `applicationId`. El `PUT` los necesita.

### PUT /candidates/:id/stage

Body:
```json
{ "applicationId": "1", "currentInterviewStep": "3" }
```

Respuesta:
```json
{
  "message": "Candidate stage updated successfully",
  "data": {
    "id": 1,
    "positionId": 1,
    "candidateId": 1,
    "applicationDate": "2024-06-04T13:34:58.304Z",
    "currentInterviewStep": 3,
    "notes": null,
    "interviews": []
  }
}
```
