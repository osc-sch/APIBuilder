from pydantic import BaseModel,Field,field_validator

class EnvironmentVariable(BaseModel):
    key:str
    value:str | None

class EnvironmentVariableInput(BaseModel):
    key: str = Field(
        pattern=r"^[A-Za-z_][A-Za-z0-9_]*$"
    )

    value: str

    @field_validator("value")
    @classmethod
    def validate_value(cls,value:str):
        if "\n" in value or "\r" in value or "\0" in value:
            raise ValueError("El valor contiene caracteres no permitidos")
        return value

class EnvironmentUpdate(BaseModel):
    revision:str
    variables: list[EnvironmentVariableInput]

    @field_validator("variables")
    @classmethod
    def validate_variables(cls,variables):
        keys = [
            variable.key
            for variable in variables
        ]

        if len(keys) != len(set(keys)):
            raise ValueError("Existen variables duplicadas")

        return variables

class EnvironmentSnapshot(BaseModel):
    revision:str
    variables:list[EnvironmentVariable]