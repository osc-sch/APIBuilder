import re
import hashlib

from pathlib import Path
from tempfile import TemporaryDirectory
from io import StringIO

from dotenv import dotenv_values, set_key, unset_key

from apibuilder.schemas.environment import EnvironmentVariable, EnvironmentUpdate, EnvironmentSnapshot

class EnvironmentConflictError(ValueError):
    pass

class EnvironmentManager:
    def __init__(self,directory:Path|None = None):
        self.directory = directory or Path.cwd()
        self.env_file = self.directory / ".env"
        self.example_file = self.directory / ".env.example"
        self.gitignore_file = self.directory / ".gitignore"

    def get_variables(self):
        return self.get_snapshot().variables

    def format_value(self,value:str):
        if re.fullmatch(r"[A-Za-z0-9_./:@%+,=\\-]*", value):
            return value

        if "'" not in value and "\\" not in value:
            return f"{value}"

        if '"' not in value and "\\" not in value:
            return f'"{value}"'

        raise ValueError("El formato del valor todavia no es compatible")

    def update_variables(self, update:EnvironmentUpdate):
        original_content = self.read_env_content()

        concurrent_revision = self.get_revision(original_content)

        if concurrent_revision != update.revision:
            raise EnvironmentConflictError("El archivo .env fue modificado externamente")

        self.ensure_gitignore()

        new_variables = {
            variable.key:variable.value
            for variable in update.variables
        }

        with TemporaryDirectory(
            dir=self.directory,
            prefix=".apibuilder-env-"
        ) as temp_dir:
            temp_file = Path(temp_dir) / ".env"

            temp_file.write_bytes(
                original_content
                if original_content is not None
                else b""
            )

            current_variables = dotenv_values(
                temp_file,
                interpolate=False
            )

            # Elimina Variables

            for key in current_variables:
                if key not in new_variables:
                    unset_key(temp_file,key)

            # Crear o actualizar variables

            for key, value in new_variables.items():
                if key not in current_variables or current_variables[key] != value:
                    set_key(
                        temp_file,
                        key,
                        self.format_value(value),
                        quote_mode="never"
                    )

            # Comprobar el resultado

            result = dotenv_values(
                temp_file,
                interpolate=False
            )

            if dict(result) != new_variables:
                raise ValueError("Np se pudierin guardar correctamente las variables")

            # Comprobar cambios externos
            
            current_content = (
                self.env_file.read_bytes()
                if self.env_file.exists()
                else None
            )

            if current_content != original_content or self.env_file.is_symlink():
                raise ValueError("El archivo .en fue modificado externamente")

            #reemplaza el  archivo original
            temp_file.chmod(0o600)
            temp_file.replace(self.env_file)

        self.generate_env_example()

        return self.get_snapshot()

    def ensure_gitignore(self):

        if self.gitignore_file.is_symlink():
            raise ValueError("No se admiten enlaces simbólicos")

        rules = [
            "/.env",
            "/.apibuilder-env-*/"
        ]

        content = (
            self.gitignore_file.read_text(encoding="utf-8")
            if self.gitignore_file.exists()
            else ""
        )

        lines = content.splitlines()

        if lines[-len(rules):] == rules:
            return

        with self.gitignore_file.open("a", encoding="utf-8") as file:

            if content and not content.endswith("\n"):
                file.write("\n")

            file.write("\n# APIBuilder - Variables de entorno\n")

            for rule in rules:
                file.write(f"{rule}\n")

    def generate_env_example(self):

        if self.example_file.is_symlink():
            raise ValueError("No se admiten enlaces simbólicos")

        marker = "# Generado por APIBuilder"

        if self.example_file.exists():

            current_content = self.example_file.read_text(
                encoding="utf-8"
            )

            if not current_content.startswith(marker + "\n"):
                return False

        variables = self.get_variables()

        lines = [marker, ""]

        for variable in variables:

            if not re.fullmatch(
                r"[A-Za-z_][A-Za-z0-9_]*",
                variable.key
            ):
                raise ValueError("Nombre de variable no compatible")

            lines.append(f"{variable.key}=")

        content = "\n".join(lines) + "\n"

        self.example_file.write_text(
            content,
            encoding="utf-8"
        )

        return True

    def read_env_content(self) -> bytes | None:
        if self.env_file.is_symlink():
            raise ValueError("No se admiten enlaces simbólicos")

        try:
            return self.env_file.read_bytes()
        except FileNotFoundError:
            return None

    def get_revision(self,content: bytes|None) -> str:
        data = (
            b"\x00"
            if content is None
            else b"\x01" + content
        )

        return hashlib.sha256(data).hexdigest()

    def get_snapshot(self) -> EnvironmentSnapshot:
        content = self.read_env_content()
        revision = self.get_revision(content)

        variables = (
            dotenv_values(
                stream=StringIO(content.decode("utf-8")),
                interpolate=False
            )
            if content is not None
            else {}
        )

        return EnvironmentSnapshot(
            revision = revision,
            variables = [
                EnvironmentVariable(
                    key=key,
                    value=value
                )
                for key,value in variables.items()
            ]
        )
