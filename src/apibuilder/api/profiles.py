from fastapi import APIRouter,HTTPException

from apibuilder.profiles.registry import get_profiles,get_profile

router = APIRouter(prefix="/api/profiles",tags=["Profiles"])

@router.get("")
def list_profiles():
    return get_profiles()

@router.get("/{profile_id}")
def retrieve_profile(profile_id:str):
    profile = get_profile(profile_id)

    if profile is None:
        raise HTTPException(status_code=404,detail="El perfil no existe")

    return profile 