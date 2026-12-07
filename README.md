# APIBuilder

**Herramienta visual para el desarrollo incremental de servidores backend.**

APIBuilder es una herramienta de desarrollo local inspirada en la experiencia de uso de Marimo. Permite configurar proyectos backend desde una interfaz gráfica en el navegador y busca automatizar las tareas repetitivas del desarrollo sin impedir que el programador edite el código manualmente.

El objetivo es construir servidores reales de manera progresiva, en lugar de diseñar toda la aplicación y generar el código únicamente al final. Los archivos producidos deberán ser comprensibles, editables desde cualquier IDE y ejecutables sin depender de APIBuilder.

El primer perfil está orientado a Node.js, Express, Sequelize y JavaScript con ES Modules. Contempla MySQL, PostgreSQL y SQLite. Se completará este perfil antes de incorporar Mongoose y otras tecnologías.

> **Estado al 6 de diciembre de 2026:** infraestructura local, configuración visual del proyecto y backend del administrador de variables de entorno implementados. Etapa 22.14: control de modificaciones externas del archivo `.env`. Pendiente: editor visual de variables de entorno. La generación y ejecución de servidores Express aún no están implementadas. La versión de paquete de referencia sigue siendo 0.1.0; este documento no implica un cambio de versión ni una nueva publicación.

## Funcionalidades actuales

### Infraestructura y entorno de desarrollo

- Paquete Python instalable con el comando de terminal `apibuilder`.
- Servidor HTTP local basado en FastAPI y Uvicorn, con apertura automática del navegador.
- Detección del directorio de trabajo, de `package.json` y del estado de inicialización del proyecto.
- Interfaz React con TypeScript, Vite, Tailwind CSS y Lucide React.
- Flujo de desarrollo con Vite y proxy de solicitudes `/api` hacia FastAPI.
- Distribución mediante un paquete wheel (`.whl`), comprobada en la versión inicial en un proyecto independiente.

### Configuración del proyecto

- Interfaz principal con Sidebar, Header, Workspace y StatusBar.
- Inicialización visual de proyectos y persistencia en `.apibuilder/project.json`.
- Catálogo de perfiles de servidores definido en Python y consumido dinámicamente desde React.
- Selección del perfil Express + Sequelize y de un motor compatible: MySQL, PostgreSQL o SQLite.
- Cálculo de las dependencias obligatorias según el perfil y el motor.
- Selección de dependencias opcionales y personalizadas, con validación de nombres y eliminación de duplicados.
- Guardado de la configuración tecnológica, recuperación de valores persistidos y detección de cambios pendientes en el formulario.
- Distribución de la interfaz con navegación fija, contenido interno desplazable y barra inferior de guardado visible en la página de configuración.

La selección de dependencias únicamente guarda la configuración deseada y muestra una vista previa del comando npm. **Todavía no instala paquetes ni crea el servidor Node.js.**

### Variables de entorno (backend)

- Lectura de `.env` con `python-dotenv`, sin sustituir referencias a otras variables.
- Creación, actualización y eliminación de variables mediante una API interna.
- Validación de nombres, valores y claves duplicadas con Pydantic.
- Escritura sobre una copia temporal y comprobación de los valores antes de reemplazar el archivo original.
- Conservación de las entradas que no cambian y de los comentarios independientes, con las limitaciones del formato y la librería.
- Incorporación de reglas de protección a `.gitignore` para `.env` y los directorios temporales utilizados durante el guardado.
- Generación de `.env.example` sin copiar los valores reales; los ejemplos manuales sin marcador de APIBuilder se conservan.
- Detección de modificaciones externas mediante revisiones SHA-256 y respuesta HTTP `409 Conflict` cuando la revisión enviada no coincide con el archivo actual.
- Cabecera `Cache-Control: no-store` en las respuestas exitosas de los endpoints de variables de entorno.

Estas funciones se encuentran en el motor Python y se prueban mediante Swagger. El editor visual correspondiente todavía está pendiente.

## Arquitectura

APIBuilder y los futuros backends generados son aplicaciones independientes. Python se utiliza para el motor de la herramienta; Node.js será la tecnología de los primeros servidores generados.

```mermaid
flowchart TD
    CLI[CLI - Typer] --> Server[FastAPI + Uvicorn]
    Server --> Web[React + TypeScript]
    Web -->|HTTP /api| Server
    Server --> ProjectAPI[API de proyectos]
    Server --> ProfilesAPI[API de perfiles]
    ProjectAPI --> PM[ProjectManager]
    ProfilesAPI --> Registry[Registro de perfiles]
    PM --> Registry
    Registry --> Profile[Express + Sequelize]
    PM --> Config[.apibuilder/project.json]
    ProjectAPI --> EM[EnvironmentManager]
    EM --> Env[.env]
    EM --> Example[.env.example]
    EM --> Ignore[.gitignore]
```

### Decisiones de diseño

- **Desarrollo incremental:** primero construir una estructura de servidor funcional y después incorporar nuevas funcionalidades.
- **Independencia:** el código generado no deberá necesitar APIBuilder para ejecutarse.
- **Separación de responsabilidades:** `ProjectManager` administra la configuración interna; `EnvironmentManager` administra las variables de entorno; el registro centraliza los perfiles disponibles.
- **Catálogo en el backend:** React obtiene las tecnologías y dependencias desde FastAPI, sin repetir la definición de los perfiles.
- **Persistencia local:** `project.json` almacena las decisiones del proyecto, mientras que `.env` almacena las variables y credenciales. No se duplican sus valores en el JSON.
- **Compatibilidad con edición manual:** se busca preservar el código personalizado y detectar conflictos antes de sobrescribir cambios.
- **Regiones de código administradas (diseño acordado, pendiente):** se utilizarán marcadores de inicio y fin para localizar fragmentos de JavaScript que APIBuilder pueda actualizar de forma controlada. Por ejemplo:

```javascript
// @apibuilder:imports:start
import express from "express";
// @apibuilder:imports:end

const app = express();

// @apibuilder:routes:start
// @apibuilder:routes:end
```

El futuro motor de regiones deberá detectar marcadores ausentes o duplicados y modificaciones manuales conflictivas. No se implementará un analizador sintáctico completo de JavaScript en la primera versión.

### Tecnologías

| Tecnología | Responsabilidad | Estado |
| --- | --- | --- |
| Python 3.12 | Motor de APIBuilder | Implementado |
| uv | Entorno, dependencias y empaquetado | Implementado |
| Typer | Interfaz de línea de comandos | Implementado |
| FastAPI + Uvicorn | API interna y servidor local | Implementado |
| Pydantic | Esquemas y validación de datos | Implementado |
| python-dotenv | Lectura y modificación de archivos `.env` | Implementado |
| hashlib / tempfile | Revisiones de contenido y escritura temporal | Implementado |
| React + TypeScript | Interfaz web | Implementado; en ampliación |
| Vite | Desarrollo y compilación del frontend | Implementado |
| Tailwind CSS + Lucide React | Estilos e iconos | Implementado |
| Jinja2 | Plantillas de generación de código | Dependencia instalada; pendiente de uso |
| Node.js + Express + Sequelize | Primer perfil de destino | Configurable; generación pendiente |
| MySQL, PostgreSQL y SQLite | Motores de destino | Seleccionables; conexión pendiente |
| Mongoose | Integración futura con MongoDB | Planificado |

## Estructura del repositorio

Árbol simplificado de los módulos principales (se omiten archivos auxiliares y artefactos compilados):

```text
apibuilder/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Workspace.tsx
│   │   │   └── StatusBar.tsx
│   │   ├── pages/
│   │   │   ├── Overview.tsx
│   │   │   └── Settings.tsx
│   │   ├── services/
│   │   │   ├── project.services.ts
│   │   │   └── profile.services.ts
│   │   ├── types/
│   │   │   ├── project.ts
│   │   │   └── profile.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
├── src/
│   └── apibuilder/
│       ├── api/
│       │   ├── project.py
│       │   └── profiles.py
│       ├── core/
│       │   ├── project_manager.py
│       │   └── environment_manager.py
│       ├── profiles/
│       │   ├── __init__.py
│       │   ├── express_sequelize.py
│       │   └── registry.py
│       ├── schemas/
│       │   ├── project.py
│       │   └── environment.py
│       ├── web/
│       ├── __init__.py
│       ├── cli.py
│       └── server.py
├── .gitignore
├── .python-version
├── pyproject.toml
├── uv.lock
└── README.md
```

- `cli.py`: punto de entrada; inicia el servidor y abre el navegador.
- `server.py`: registra los routers antes de montar el frontend compilado.
- `api/project.py`: endpoints de inicialización, configuración y variables de entorno.
- `api/profiles.py`: endpoints de consulta del catálogo de perfiles.
- `core/project_manager.py`: detección, inicialización, lectura y actualización de la configuración del proyecto.
- `core/environment_manager.py`: gestión de `.env`, revisiones, archivos temporales y archivos auxiliares.
- `profiles/`: definiciones de tecnologías, motores y dependencias, centralizadas en `registry.py`.
- `schemas/`: modelos Pydantic para el proyecto y las variables de entorno.
- `frontend/`: código fuente de la interfaz React; `Settings.tsx` gestiona la configuración tecnológica.
- `src/apibuilder/web/`: archivos compilados por Vite; no se editan manualmente.

## Sistema de perfiles

El catálogo define el perfil `express-sequelize` con las siguientes características:

| Propiedad | Valor |
| --- | --- |
| Entorno | Node.js |
| Lenguaje | JavaScript |
| Framework | Express |
| ORM | Sequelize |
| Sistema de módulos | ES Modules (`import` / `export`) |
| Dependencias base | `express`, `sequelize`, `dotenv` |

| Motor | Identificador | Dependencias adicionales obligatorias |
| --- | --- | --- |
| MySQL | `mysql` | `mysql2` |
| PostgreSQL | `postgres` | `pg`, `pg-hstore` |
| SQLite | `sqlite` | `sqlite3` |

El catálogo también ofrece `express-validator`, `cors`, `jsonwebtoken`, `bcrypt`, `cookie-parser`, `helmet`, `multer` y `morgan` como dependencias opcionales. El usuario puede agregar nombres de paquetes personalizados, incluidos paquetes con scope. Por ahora no se admiten versiones explícitas ni se comprueba la existencia del paquete en npm.

## Persistencia de proyectos

APIBuilder identifica el proyecto a partir del directorio de trabajo actual. Al inicializarlo crea `.apibuilder/project.json`, sin sobrescribir una configuración existente.

Ejemplo de configuración:

```json
{
  "schema_version": 1,
  "name": "proyecto_prueba",
  "framework": "express",
  "orm": "sequelize",
  "language": "javascript",
  "port": 3000,
  "profile_id": "express-sequelize",
  "database_engine": "mysql",
  "additional_dependencies": ["cors", "socket.io"],
  "database": null,
  "models": [],
  "routes": [],
  "controllers": [],
  "middlewares": []
}
```

En un proyecto recién inicializado, `profile_id` y `database_engine` pueden ser `null`. Las dependencias obligatorias se derivan del catálogo y no se duplican en `additional_dependencies`. Los campos para base de datos, modelos, rutas, controladores y middlewares están reservados para funcionalidades futuras. El nombre y el puerto aún no se editan desde el formulario actual.

La estructura que puede obtenerse hoy después de inicializar un proyecto y guardar sus variables de entorno es:

```text
proyecto_prueba/
├── .apibuilder/
│   └── project.json
├── .env
├── .env.example
└── .gitignore
```

`package.json`, `app.js` y `src/config/database.js` serán administrados por las próximas etapas de generación. Si alguno de esos archivos ya existe, todavía no se importa ni se modifica automáticamente.

## Desarrollo local

### Requisitos

- Python 3.12 y uv.
- Node.js y npm, en una versión compatible con las dependencias del frontend.
- Git (para clonar y contribuir al repositorio).

Desde la raíz del repositorio (donde está `pyproject.toml`):

```powershell
uv sync
cd frontend
npm ci
npm run build
cd ..
uv run apibuilder
```

La herramienta inicia un servidor local en el puerto `8765` y abre el navegador automáticamente.

- Interfaz compilada: <http://localhost:8765/>
- Información del proyecto: <http://localhost:8765/api/project>
- Catálogo de perfiles: <http://localhost:8765/api/profiles>
- Documentación interactiva: <http://localhost:8765/docs>

Para detener el servidor, presionar `Ctrl + C` en la terminal. Si se inicia desde el propio repositorio, ese repositorio será el directorio de trabajo detectado. Para probar escrituras, utilizar un proyecto separado.

### Modo de desarrollo con recarga del frontend

Se recomienda utilizar dos terminales y mantener un proyecto de prueba al lado del repositorio:

```text
entorno_de_desarrollo/
├── apibuilder/
└── proyecto_prueba/
```

**Terminal 1**, ubicada en `proyecto_prueba` (Windows / PowerShell):

```powershell
& "../apibuilder/.venv/Scripts/python.exe" -m uvicorn apibuilder.server:app --app-dir "../apibuilder/src" --host 127.0.0.1 --port 8765
```

El argumento `--app-dir` indica dónde localizar el código Python de APIBuilder sin cambiar el directorio de trabajo que detecta `ProjectManager`. Reiniciar este proceso cuando se modifique el backend.

**Terminal 2**, ubicada en la raíz de `apibuilder`:

```powershell
cd frontend
npm run dev
```

Abrir <http://localhost:5173/> (o el puerto informado por Vite). El proxy de Vite redirige las solicitudes `/api` hacia el motor Python en el puerto `8765`. Los cambios del frontend se reflejan sin ejecutar `npm run build` cada vez. Para probar la distribución integrada, volver a compilar el frontend.

Si se mueve el repositorio y deja de funcionar su instalación editable, se puede intentar repararla ejecutando `uv sync --reinstall-package apibuilder` desde la raíz del repositorio.

## API interna

| Método | Endpoint | Responsabilidad |
| --- | --- | --- |
| GET | `/api/project` | Obtener información del directorio y estado de inicialización. |
| POST | `/api/project/init` | Crear la configuración interna del proyecto. |
| GET | `/api/project/config` | Recuperar la configuración persistida. |
| PUT | `/api/project/config/stack` | Guardar perfil, motor y dependencias adicionales. |
| GET | `/api/profiles` | Listar los perfiles disponibles. |
| GET | `/api/profiles/{profile_id}` | Consultar un perfil específico. |
| GET | `/api/project/env` | Leer las variables y revisión actual del archivo `.env`. |
| PUT | `/api/project/env` | Actualizar el conjunto de variables si la revisión coincide. |

### Información del proyecto

`GET /api/project` devuelve, por ejemplo:

```json
{
  "name": "proyecto_prueba",
  "path": "C:\\Proyectos\\proyecto_prueba",
  "is_node_project": false,
  "is_initialized": true
}
```

`is_node_project` solo verifica la existencia de `package.json`; no comprueba su contenido ni si Express está instalado. `is_initialized` indica si existe `.apibuilder/project.json`.

### Configuración tecnológica

`PUT /api/project/config/stack` recibe:

```json
{
  "profile_id": "express-sequelize",
  "database_engine": "mysql",
  "additional_dependencies": ["cors", "socket.io"]
}
```

El motor valida la existencia del perfil y la compatibilidad del motor de base de datos, elimina duplicados y filtra las dependencias que ya son obligatorias. Devuelve la configuración actualizada. Las selecciones inválidas se rechazan con HTTP `422`.

### Variables de entorno

`GET /api/project/env` devuelve un objeto `EnvironmentSnapshot`:

```json
{
  "revision": "<hash SHA-256 de 64 caracteres>",
  "variables": [
    { "key": "PORT", "value": "3000" },
    { "key": "DB_HOST", "value": "localhost" },
    { "key": "DB_PASSWORD", "value": "" }
  ]
}
```

`PUT /api/project/env` recibe un objeto `EnvironmentUpdate` con la misma estructura. La revisión enviada debe ser la obtenida en el GET previo; no se debe calcular una nueva revisión en el cliente. En una actualización exitosa, devuelve un nuevo snapshot con la revisión del archivo guardado.

**Importante:** el PUT representa el conjunto completo de variables. Las variables que se omitan se eliminan. Un arreglo vacío elimina todas las entradas reconocidas, no necesariamente el archivo ni sus comentarios.

Reglas de escritura:

- Los nombres deben cumplir `^[A-Za-z_][A-Za-z0-9_]*$` y no pueden repetirse.
- Los valores son cadenas; se permite una cadena vacía, pero no `null` ni saltos de línea o caracteres nulos. Algunos formatos complejos aún no se admiten.
- Los valores `null` pueden aparecer al leer un archivo existente con variables sin asignación.
- La revisión SHA-256 se calcula a partir del contenido exacto del archivo, distinguiendo un archivo inexistente de uno vacío.
- Si el archivo cambia después de la lectura, la revisión anterior se rechaza con HTTP `409 Conflict`. El cliente deberá recuperar la versión actual y resolver el conflicto antes de volver a guardar.
- Se comprueba nuevamente el contenido antes de reemplazar el archivo original.
- `.env.example` se genera con los nombres y valores vacíos. El marcador `# Generado por APIBuilder` identifica los ejemplos que la herramienta puede actualizar.
- `.gitignore` incorpora `/.env` y `/.apibuilder-env-*/` antes de crear copias temporales.

Códigos relevantes: `200` para lectura o guardado exitoso, `404` para un proyecto no inicializado, `409` para conflictos de revisión, `422` para datos o formatos rechazados y `500` ante fallos de escritura capturados.

El hash permite detectar cambios; no cifra ni protege el contenido del archivo. Estos endpoints son locales y pueden devolver información sensible. No utilizar credenciales reales en ejemplos, capturas ni pruebas compartidas.

## Empaquetado y prueba en otro proyecto

Desde la raíz de APIBuilder, con el frontend actualizado:

```powershell
cd frontend
npm run build
cd ..
uv build
```

Para la versión inicial, el archivo wheel esperado es `dist/apibuilder-0.1.0-py3-none-any.whl`. Si cambia la versión del paquete, ajustar el nombre en los comandos siguientes.

Se puede comprobar que el wheel incluye el frontend:

```powershell
uv run python -m zipfile -l dist/apibuilder-0.1.0-py3-none-any.whl
```

Crear un proyecto de prueba nuevo al lado del repositorio:

```powershell
cd ..
mkdir proyecto-prueba
cd proyecto-prueba
npm init -y
uv init --bare --python 3.12
uv add --dev "../apibuilder/dist/apibuilder-0.1.0-py3-none-any.whl"
uv run apibuilder
```

La interfaz debe detectar el directorio `proyecto-prueba` y el archivo `package.json`. Esta instalación es local y no requiere una publicación en PyPI. El empaquetado se comprobó en la etapa inicial; queda pendiente volver a comprobar el wheel con las funcionalidades incorporadas en las etapas recientes.

## Hoja de ruta

### Fase 1 — Infraestructura inicial

- [x] Crear el paquete Python y su CLI.
- [x] Iniciar el servidor local y abrir el navegador.
- [x] Detectar el proyecto del usuario.
- [x] Integrar React y FastAPI.
- [x] Empaquetar la versión inicial y probarla en otro proyecto.
- [x] Configurar el flujo de desarrollo con Vite y proxy HTTP.
- [x] Diseñar la interfaz principal y la navegación.
- [x] Definir la configuración interna del proyecto y su persistencia.

### Fase 2 — Creación del servidor base

- [x] Etapa 20: catálogo de perfiles y API de consulta.
- [x] Etapa 21: selección visual de perfil, motor y dependencias; guardado de la configuración.
- [x] Ajustar la interfaz: Sidebar fijo, desplazamiento interno y barra inferior de guardado.
- [x] Etapa 22: lectura, validación y escritura de variables de entorno.
- [x] Etapa 22: endpoints GET y PUT, `.gitignore` y `.env.example`.
- [x] Etapa 22.14: control de modificaciones externas mediante revisiones SHA-256.
- [ ] Completar tipos y servicios HTTP de variables de entorno en React.
- [ ] Crear `Environment.tsx`, integrar la sección en Sidebar y Workspace y manejar conflictos HTTP 409.
- [ ] Agregar variables sugeridas según el perfil y motor seleccionado.
- [ ] Implementar el administrador de npm (inicialización e instalación de dependencias).
- [ ] Implementar el motor de regiones de código administradas.
- [ ] Generar `app.js`, configurar `package.json` con ES Modules y scripts `start` / `dev`.
- [ ] Generar `src/config/database.js` y permitir asignar variables o configurar la conexión manualmente.
- [ ] Probar la conexión real a la base de datos.
- [ ] Ejecutar y detener el servidor generado y visualizar sus logs.

### Fase 3 — Desarrollo visual del backend

- [ ] Constructor visual de modelos y relaciones Sequelize.
- [ ] Constructor de rutas y controladores Express.
- [ ] Validaciones, middlewares, autenticación y autorización.
- [ ] Pruebas de endpoints y mejora de la convivencia con código personalizado.

### Fase 4 — Evolución tecnológica

- [ ] Integrar MongoDB mediante Mongoose.
- [ ] Incorporar TypeScript, otros ORM y frameworks de destino.
- [ ] Mejorar mecanismos de distribución e instalación.

## Registro de avances

| Fecha | Etapa | Resultado |
| --- | --- | --- |
| Hasta el 3 de diciembre de 2026 | Infraestructura y redefinición del alcance | Proyecto local instalable; decisión de generar código incrementalmente y utilizar perfiles y marcadores. |
| 4–6 de diciembre de 2026 | 20 y 21 | Catálogo de perfiles, validaciones, persistencia del stack y configuración visual. |
| 6 de diciembre de 2026 | Ajustes de interfaz | Navegación fija, desplazamiento interno y barra de guardado visible. |
| 6 de diciembre de 2026 | 22.1–22.13 | Backend de variables de entorno, escritura temporal, endpoints y archivos auxiliares. |
| 6 de diciembre de 2026 | 22.14 | Revisión SHA-256 y rechazo de cambios sobre una versión desactualizada. |

Los avances se registran según las implementaciones y pruebas manuales realizadas durante el desarrollo. No se dispone de una verificación automatizada integral de la versión actual.

## Limitaciones y tareas técnicas pendientes

- No se generan aún servidores Express ni se ejecutan comandos npm desde APIBuilder. Tampoco se administran modelos, rutas o conexiones reales a bases de datos.
- El administrador de variables no tiene todavía una interfaz React. Los endpoints se prueban mediante Swagger con datos ficticios.
- La compatibilidad completa de escritura entre `python-dotenv` y `dotenv` de Node.js está pendiente; no se admiten todos los formatos de valores y pueden perderse comentarios en las líneas modificadas.
- La escritura temporal reduce el riesgo de corrupción, pero las operaciones sobre `.env`, `.env.example` y `.gitignore` no constituyen una transacción atómica conjunta. La comprobación de revisión tampoco elimina todas las carreras entre escritores simultáneos.
- `.gitignore` no protege archivos ya rastreados por Git ni borra secretos de commits anteriores. Si un secreto real fue publicado, debe revocarse o rotarse.
- Los endpoints sensibles deben permanecer en la máquina local. Quedan pendientes controles de acceso local, validación de rutas, protección frente a solicitudes de otros orígenes y tratamiento de valores sensibles en errores de validación.
- La generación de código mediante marcadores todavía es un diseño, no una funcionalidad implementada. La detección de proyectos existentes es limitada y no se realiza una importación completa.
- La apertura automática del navegador utiliza una espera fija provisional.

## Próxima sesión

Retomar desde el final de la etapa 22.14. El siguiente paso será preparar los tipos TypeScript para `EnvironmentVariable`, `EnvironmentSnapshot` y `EnvironmentUpdate`, junto con los servicios HTTP para GET y PUT de `/api/project/env`.

Después se construirá `Environment.tsx` siguiendo la distribución de `Settings.tsx`: encabezado fijo, contenido desplazable y barra de guardado inferior. El editor deberá permitir agregar, modificar y eliminar variables, conservar la revisión recibida y manejar los conflictos `409` sin sobrescribir automáticamente los cambios externos. Las variables sugeridas y su asignación a la configuración de base de datos se incorporarán posteriormente.
