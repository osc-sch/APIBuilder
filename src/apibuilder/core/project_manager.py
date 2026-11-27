from pathlib import Path

class ProjectManager:

    def __init__(self):
        self.directory = Path.cwd()

    def get_project_info(self):
        return{
            "name": self.directory.name,
            "path": str(self.directory),
            "is_node_project": (
                self.directory / "package.json"
            ).is_file()
        }