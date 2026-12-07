from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from apibuilder.api.project import router as project_router
from apibuilder.api.profiles import router as profiles_router

app = FastAPI(title="APIBuilder")

WEB_DIR = Path(__file__).resolve().parent / "web"

app.include_router(project_router)
app.include_router(profiles_router)

app.mount(
    "/",
    StaticFiles(directory=WEB_DIR,html=True),
    name="frontend"
)