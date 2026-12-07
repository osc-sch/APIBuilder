from fastapi import APIRouter,HTTPException,Response
from pydantic import ValidationError

from apibuilder.core.project_manager import ProjectManager
from apibuilder.schemas.project import ProjectConfig,ProjectStack

from apibuilder.core.environment_manager import EnvironmentManager,EnvironmentConflictError
from apibuilder.schemas.environment import EnvironmentVariable, EnvironmentUpdate,EnvironmentSnapshot

router = APIRouter(prefix="/api/project",tags=["Project"])

project = ProjectManager()

@router.get("")
def get_project():
    return project.get_project_info()

@router.post("/init",status_code=201)
def initialize_project() -> ProjectConfig:
    try:
        return project.initialize_project()
    except FileExistsError:
        raise HTTPException(status_code=409,detail="El Proyecto ya esta iniciado")

@router.get("/config")
def get_config() -> ProjectConfig:
    try:
        return project.load_project()
    except FileNotFoundError:
        raise HTTPException(status_code=404,detail="El Proyecto no está inicializado")

    except ValidationError:
        raise HTTPException(status_code=500,detail="La configuración del Proyecto no es Válida")

@router.put("/config/stack")
def update_stack(stack:ProjectStack) -> ProjectConfig:
    try:
        return project.update_stack(stack)
    except FileNotFoundError:
        raise HTTPException(status_code=404,detail="El proyecto no esta inicializado")
    except ValidationError:
        raise HTTPException(status_code=500,detail="La configuracion del proyecto no es válida")
    except ValueError as err : 
        raise HTTPException(status_code=422,detail=str(err))

@router.get("/env")
def get_environment(response:Response) -> EnvironmentSnapshot:
    if not project.is_initialized():
        raise HTTPException(status_code=404,detail="El proyecto no está inicializado")

    environment = EnvironmentManager(project.directory)

    response.headers["Cache-Control"] = "no-store"

    return environment.get_snapshot()

@router.put("/env")
def update_environment(
    update: EnvironmentUpdate,
    response : Response
) -> EnvironmentSnapshot:
    if not project.is_initialized():
        raise HTTPException(
            status_code=404,
            detail="El proyecto no está inicializado"
        )

    environment = EnvironmentManager(project.directory)

    response.headers["Cache-Control"] = "no-store"

    try:
        return environment.update_variables(update)
    except EnvironmentConflictError as err:
        raise HTTPException(status_code=409,detail=str(err))
    except ValueError as err:
        raise HTTPException(status_code=422,detail=str(err))
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="No se pudo escribir el archivo .env"
        )