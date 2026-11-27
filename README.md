# APIBuilder

**Herramienta visual para el desarrollo de servidores backend.**

APIBuilder es una herramienta de desarrollo local inspirada en la experiencia de uso de Marimo. Su objetivo es permitir diseñar, configurar y generar aplicaciones backend desde una interfaz gráfica en el navegador, sin depender de un servicio externo.

El primer generador estará orientado a Node.js, Express, Sequelize y SQLite. En el futuro se contempla incorporar Mongoose y otros generadores.

> Estado: versión inicial 0.1.0, en desarrollo. La infraestructura local funciona; el editor visual y la generación de código todavía no están implementados.

## Funcionalidades actuales

- Paquete Python instalable y comando de terminal `apibuilder`.
- Servidor HTTP local basado en FastAPI y Uvicorn.
- Apertura automática del navegador al iniciar la herramienta.
- Detección del directorio de trabajo y del archivo `package.json`.
- Interfaz React con TypeScript, compilada mediante Vite y servida desde FastAPI.
- Comunicación entre la interfaz y el motor Python mediante HTTP.
- Distribución local mediante un paquete wheel (`.whl`).
- Ejecución comprobada en un proyecto Node.js independiente del código fuente de APIBuilder.

## Arquitectura

APIBuilder y los futuros backends generados son aplicaciones independientes. Python se utiliza para el motor de la herramienta; Node.js será la tecnología de los primeros servidores generados.

```mermaid
flowchart TD
    CLI[CLI - Typer] --> Server[FastAPI + Uvicorn]
    Server --> Web[React + TypeScript]
    Web -->|GET /api/project| Server
    Server --> PM[ProjectManager]
    PM --> FS[Directorio de trabajo local]
```

### Tecnologías

| Tecnología | Responsabilidad | Estado |
| --- | --- | --- |
| Python 3.12 | Motor de APIBuilder | Implementado |
| uv | Entorno, dependencias y empaquetado | Implementado |
| Typer | Interfaz de línea de comandos | Implementado |
| FastAPI | API interna y archivos estáticos | Implementado |
| Uvicorn | Servidor HTTP local | Implementado |
| React + TypeScript | Interfaz web | Integración inicial |
| Vite | Desarrollo y compilación del frontend | Implementado |
| Jinja2 | Plantillas de generación de código | Dependencia instalada; pendiente de uso |
| Node.js + Express | Primer backend de destino | Planificado |
| Sequelize + SQLite | Primera integración de persistencia | Planificada |
| Mongoose | Integración con MongoDB | Futura |

## Estructura del repositorio

```text
apibuilder/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
├── src/
│   └── apibuilder/
│       ├── core/
│       │   ├── __init__.py
│       │   └── project_manager.py
│       ├── web/
│       │   ├── assets/
│       │   └── index.html
│       ├── __init__.py
│       ├── cli.py
│       └── server.py
├── .gitignore
├── .python-version
├── pyproject.toml
├── uv.lock
└── README.md
```

- `cli.py`: punto de entrada, inicia el servidor y abre el navegador.
- `server.py`: expone la API interna y sirve el frontend compilado.
- `core/project_manager.py`: obtiene información del directorio de trabajo.
- `frontend/`: código fuente de la interfaz React.
- `src/apibuilder/web/`: archivos compilados por Vite; no se editan manualmente.
- `pyproject.toml`: configuración del paquete y definición del comando `apibuilder`.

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

- Interfaz: <http://localhost:8765/>
- Información del proyecto: <http://localhost:8765/api/project>
- Documentación de la API interna: <http://localhost:8765/docs>

Para detener el servidor, presionar `Ctrl + C` en la terminal.

Por ahora, después de modificar React, hay que volver a ejecutar `npm run build` desde `frontend/` para actualizar la interfaz servida por FastAPI. El modo de desarrollo con proxy y recarga automática está pendiente.

## API interna

### `GET /api/project`

Devuelve información del directorio desde el cual se inicia APIBuilder.

Ejemplo de respuesta en un proyecto Node.js de prueba:

```json
{
  "name": "proyecto-prueba",
  "path": "C:\\Proyectos\\proyecto-prueba",
  "is_node_project": true
}
```

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `name` | `string` | Nombre del directorio de trabajo. |
| `path` | `string` | Ruta del directorio de trabajo. |
| `is_node_project` | `boolean` | Indica si existe un archivo `package.json` en ese directorio. |

La detección no comprueba aún si Express está instalado ni si el contenido de `package.json` es válido.

## Empaquetado y prueba en otro proyecto

Desde la raíz de APIBuilder, con el frontend ya compilado:

```powershell
uv build
```

Para la versión inicial, el archivo wheel esperado es `dist/apibuilder-0.1.0-py3-none-any.whl`. Si cambia la versión del paquete, se debe ajustar el nombre en los comandos siguientes.

Se puede comprobar que el wheel incluye el frontend:

```powershell
uv run python -m zipfile -l dist/apibuilder-0.1.0-py3-none-any.whl
```

Crear un proyecto de prueba al lado del repositorio `apibuilder/`:

```powershell
cd ..
mkdir proyecto-prueba
cd proyecto-prueba
npm init -y
uv init --bare --python 3.12
uv add --dev "../apibuilder/dist/apibuilder-0.1.0-py3-none-any.whl"
uv run apibuilder
```

La interfaz debe mostrar el nombre `proyecto-prueba` y confirmar que se detectó un proyecto Node.js. Esta instalación es local: no requiere que APIBuilder esté publicado en PyPI.

## Hoja de ruta

### Fase 1 — Infraestructura inicial

- [x] Crear el paquete Python y su CLI.
- [x] Iniciar un servidor local y abrir el navegador.
- [x] Detectar el proyecto del usuario.
- [x] Integrar React y FastAPI.
- [x] Empaquetar la herramienta y probarla en otro proyecto.

### Fase 2 — Editor visual y generación

- [ ] Configurar un flujo de desarrollo con recarga automática.
- [ ] Diseñar la interfaz principal y la navegación.
- [ ] Definir el modelo interno del proyecto y su persistencia.
- [ ] Configurar bases de datos.
- [ ] Crear el constructor visual de modelos Sequelize.
- [ ] Crear el constructor de rutas y controladores Express.
- [ ] Generar código mediante plantillas Jinja2.
- [ ] Incorporar validaciones, middlewares y autenticación.
- [ ] Ejecutar y probar los backends generados.
- [ ] Proteger el código personalizado frente a regeneraciones.

### Evolución futura

- [ ] Integrar MongoDB mediante Mongoose.
- [ ] Incorporar otros frameworks de destino, como FastAPI.
- [ ] Mejorar los mecanismos de distribución e instalación.

## Limitaciones actuales

APIBuilder todavía no genera servidores Express, no administra modelos ni bases de datos y no importa automáticamente backends existentes. La detección del proyecto se limita al directorio de trabajo actual. La apertura del navegador utiliza una espera fija provisional.

El objetivo es que los futuros proyectos generados puedan funcionar sin APIBuilder instalado. Antes de implementar operaciones que modifiquen archivos o ejecuten procesos, se deberán incorporar controles de acceso local, validación de rutas y mecanismos seguros de escritura.

