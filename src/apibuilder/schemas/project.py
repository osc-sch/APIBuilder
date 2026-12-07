import re
from pydantic import BaseModel, Field, field_validator
from typing import Literal

class ProjectConfig(BaseModel):
    schema_version: Literal[1] = 1
    name : str
    framework: Literal["express"] = "express"
    orm: Literal["sequelize"] = "sequelize"
    language: Literal["javascript"] = "javascript"
    port: int = Field(default=3000,ge=1,le=65535)
    profile_id:str | None = None
    database_engine:str | None = None
    database: dict | None = None
    additional_dependencies:list[str] = Field(default_factory=list)
    models: list[dict] = Field(default_factory=list)
    routes: list[dict] = Field(default_factory=list)
    controllers: list[dict] = Field(default_factory=list)
    middlewares: list[dict] = Field(default_factory=list)

class ProjectStack(BaseModel):
    profile_id:str
    database_engine: str
    additional_dependencies: list[str] = Field(default_factory=list)

    @field_validator("additional_dependencies")
    @classmethod
    def validate_dependencies(cls,dependencies:list[str]):

        pattern = r"(?:@[a-z0-9][a-z0-9._-]*/)?[a-z0-9][a-z0-9._-]*"

        for dependency in dependencies:

            if not re.fullmatch(pattern,dependency):
                raise ValueError(f"Nombre de dependencia invalido: {dependency}")

        return list(dict.fromkeys(dependencies))    