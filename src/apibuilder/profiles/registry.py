from apibuilder.profiles.express_sequelize import EXPRESS_SEQUELIZE

PROFILES = {
    EXPRESS_SEQUELIZE["id"]:EXPRESS_SEQUELIZE
}

def get_profiles():
    return list(PROFILES.values())

def get_profile(profile_id:str):
    return PROFILES.get(profile_id)