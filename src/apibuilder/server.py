from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from apibuilder.core.project_manager import ProjectManager

app = FastAPI(title="APIBuilder")

project = ProjectManager()

WEB_DIR = Path(__file__).resolve().parent / "web"

@app.get("/api/project")
def get_project():
    return project.get_project_info()

app.mount(
    "/",
    StaticFiles(directory=WEB_DIR,html=True),
    name="frontend"
)