import type { ServerProfile } from "../types/profile";

export const getProfiles = async (): Promise<ServerProfile[]> =>{
    const response = await fetch("/api/profiles")
    if(!response.ok){
        throw new Error("No se pudieron obtener los perfiles")
    }

    const data: ServerProfile[] = await response.json()

    return data
}

export const getProfile = async (profileId:string): Promise<ServerProfile> =>{
    const response = await fetch(`/api/profiles/${profileId}`)

    if(!response.ok){
        throw new Error("No se pudo obtener el perfil")
    }

    const data:ServerProfile = await response.json()

    return data
}