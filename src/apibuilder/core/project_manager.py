from pathlib import Path
from apibuilder.schemas.project import ProjectConfig,ProjectStack

from apibuilder.profiles.registry import get_profile


class ProjectManager:

    def __init__(self,directory: Path | None = None):
        self.directory = directory or Path.cwd()

        self.config_directory = self.directory / ".apibuilder"
        self.config_file = self.config_directory / "project.json"

    def get_project_info(self):
        return{
            "name": self.directory.name,
            "path": str(self.directory),
            "is_node_project": (
                self.directory / "package.json"
            ).is_file(),
            "is_initialized": self.is_initialized()
        }

    def is_initialized(self):
        return self.config_file.is_file()

    def initialize_project(self):
        config = ProjectConfig(name=self.directory.name)

        self.config_directory.mkdir(parents=True,exist_ok=True)

        with self.config_file.open("x",encoding="utf-8") as file:
            file.write(config.model_dump_json(indent=4))

        return config

    def load_project(self):
        content = self.config_file.read_text(encoding="utf-8")

        return ProjectConfig.model_validate_json(content)

    def save_project(self,config:ProjectConfig):
        temp_file = self.config_file.with_suffix(".tmp")

        temp_file.write_text(config.model_dump_json(indent=4),encoding="utf-8")

        temp_file.replace(self.config_file)

        return config

    def update_stack(self,stack:ProjectStack):

        config = self.load_project()

        profile = get_profile(stack.profile_id)

        if profile is None:
            raise ValueError("El perfil seleccionado no existe")

        database = next(
            (
                db for db in profile["databases"]
                if db["id"] == stack.database_engine
            ),
            None
        )

        if database is None:
            raise ValueError(
            "El motor de base de datos no es compatible con el perfil"
        )

        required_dependencies = (
            profile["required_dependencies"]
            + database["dependencies"]
        )

        config.profile_id = stack.profile_id
        config.database_engine = stack.database_engine
        config.additional_dependencies = [
            dependency 
            for dependency in stack.additional_dependencies
            if dependency not in required_dependencies
        ]

        return self.save_project(config)