import type { Project, ProjectConfig,ProjectStack } from "../types/project";

export const getProject = async (): Promise<Project> =>{
    const response = await fetch("/api/project");

    if(!response.ok){
        throw new Error("No se pudo obtener el proyecto")
    }

    const data: Project = await response.json()

    return data
}

export const getProjectConfig = async ():Promise<ProjectConfig> =>{
    const response = await fetch("/api/project/config")

    if(!response.ok){
        throw new Error("No se pudo obtener la configuracion del proyecto")
    }

    const data : ProjectConfig = await response.json()

    return data
}

export const initializeProject = async (): Promise<void> =>{
    const response = await fetch("/api/project/init",{method:"POST"})

    if (!response.ok){
        throw new Error("No se pudo inicializar el proyecto")
    }
}

export const updataProjectStack = async (stack:ProjectStack): Promise<ProjectConfig> =>{
    const response = await fetch("/api/project/config/stack",{
        method:"PUT",
        headers:{"Content-Type": "application/json"},
        body: JSON.stringify(stack)
    })

    if(!response.ok){
        throw new Error("No se pudo actualizar el proyecto")
    }
    
    const data: ProjectConfig = await response.json()
    
    return data

}