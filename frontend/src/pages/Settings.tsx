import { useEffect, useState } from "react";

import { Server, Package, Plus, Trash2, Save } from "lucide-react";

import type { ServerProfile } from "../types/profile";
import type { ProjectStack } from "../types/project";

import { getProfiles } from "../services/profile.services";
import {
  getProjectConfig,
  updataProjectStack,
} from "../services/project.services";

const Settings = () => {
  const [profiles, setProfiles] = useState<ServerProfile[]>([]);

  const [profileId, setProfileId] = useState("");
  const [databaseEngine, setDatabaseEngine] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [additionalDependencies, setAdditionalDependencies] = useState<
    string[]
  >([]);

  const [customDependency, setCustomDependency] = useState("");

  const [dependencyError, setDependencyError] = useState("");

  const [savedStack, setSavedStack] = useState<ProjectStack | null>(null);

  const [saving, setSaving] = useState(false);

  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [profilesData, configData] = await Promise.all([
          getProfiles(),
          getProjectConfig(),
        ]);

        setProfiles(profilesData);
        setProfileId(configData.profile_id ?? "");

        setDatabaseEngine(configData.database_engine ?? "");

        setAdditionalDependencies(configData.additional_dependencies);
        if (configData.profile_id && configData.database_engine) {
          setSavedStack({
            profile_id: configData.profile_id,
            database_engine: configData.database_engine,
            additional_dependencies: configData.additional_dependencies,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const selectedProfile = profiles.find((profile) => profile.id === profileId);

  const selectedDatabase = selectedProfile?.databases.find(
    (database) => database.id === databaseEngine,
  );

  const requiredDependencies = [
    ...(selectedProfile?.required_dependencies ?? []),
    ...(selectedDatabase?.dependencies ?? []),
  ];

  const optionalDependencies = selectedProfile?.optional_dependencies ?? [];

  const customDependencies = additionalDependencies.filter(
    (dependency) =>
      !optionalDependencies.includes(dependency) &&
      !requiredDependencies.includes(dependency),
  );

  const allDependencies = [
    ...new Set([...requiredDependencies, ...additionalDependencies]),
  ];

  const hasChanges =
    savedStack === null ||
    profileId !== savedStack.profile_id ||
    databaseEngine !== savedStack.database_engine ||
    JSON.stringify([...additionalDependencies].sort()) !==
      JSON.stringify([...savedStack.additional_dependencies].sort());

  const toggleDependency = (dependency: string) => {
    setAdditionalDependencies((previous) => {
      if (previous.includes(dependency)) {
        return previous.filter((item) => item !== dependency);
      }
      return [...previous, dependency];
    });
  };

  const handleSave = async () => {
    if (!selectedProfile || !selectedDatabase || saving) {
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      const stack: ProjectStack = {
        profile_id: profileId,
        database_engine: databaseEngine,
        additional_dependencies: additionalDependencies,
      };

      const data = await updataProjectStack(stack);

      setProfileId(data.profile_id ?? "");

      setDatabaseEngine(data.database_engine ?? "");

      setAdditionalDependencies(data.additional_dependencies);

      if (data.profile_id && data.database_engine) {
        setSavedStack({
          profile_id: data.profile_id,
          database_engine: data.database_engine,
          additional_dependencies: data.additional_dependencies,
        });
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setSaving(false);
    }
  };

  const addCustomDependency = () => {
    setDependencyError("");

    const dependency = customDependency.trim();

    const pattern = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;

    if (!pattern.test(dependency)) {
      setDependencyError("El nombre del paquete no es válido");

      return;
    }

    if (allDependencies.includes(dependency)) {
      setDependencyError("La dependencia ya está seleccionada");

      return;
    }

    if (optionalDependencies.includes(dependency)) {
      setDependencyError(
        "Seleccioná este paquete desde las dependencias opcionales",
      );

      return;
    }

    setAdditionalDependencies((previous) => [...previous, dependency]);

    setCustomDependency("");
  };

  const removeDependency = (dependency: string) => {
    setAdditionalDependencies((previous) =>
      previous.filter((item) => item !== dependency),
    );
  };

  const handleProfileChange = (id: string) => {
    setProfileId(id);
    setDatabaseEngine("");
  };

  if (loading) {
    return <p className="text-slate-400">Cargando configuración...</p>;
  }

  if (error) {
    return <p className="text-red-400">{error}</p>;
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-6">
        <div className="px-6 py-4">
          <h2 className="text-3xl font-bold">Configuración del proyecto</h2>

          <p className="text-slate-400 mt-2">
            Administrá las tecnologías de tu servidor.
          </p>
        </div>
        <div className="bg-[#191e26] rounded-lg p-6 space-y-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Server size={20} />
            Perfil del proyecto
          </h3>

          <div className="flex flex-col gap-2">
            <label>Tipo de servidor</label>

            <select
              value={profileId}
              onChange={(e) => handleProfileChange(e.target.value)}
              className="bg-[#101318] border border-slate-700 rounded-md p-3"
            >
              <option value="">Seleccionar perfil</option>

              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name}
                </option>
              ))}
            </select>
          </div>

          {selectedProfile && (
            <div className="space-y-4">
              <p className="text-slate-400 text-sm">
                {selectedProfile.description}
              </p>

              <div className="flex flex-col gap-2">
                <label>Motor de base de datos</label>

                <select
                  value={databaseEngine}
                  onChange={(e) => setDatabaseEngine(e.target.value)}
                  className="bg-[#101318] border border-slate-700 rounded-md p-3"
                >
                  <option value="">Seleccionar motor</option>

                  {selectedProfile.databases.map((database) => (
                    <option key={database.id} value={database.id}>
                      {database.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <p>Entorno: {selectedProfile.runtime}</p>

                <p>Lenguaje: {selectedProfile.language}</p>

                <p>Framework: {selectedProfile.framework}</p>

                <p>ORM: {selectedProfile.orm}</p>

                <p>Módulos: {selectedProfile.module_system}</p>
              </div>
            </div>
          )}
        </div>

        {selectedProfile && (
          <div className="bg-[#191e26] rounded-lg p-6 space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Package size={20} />
              Dependencias obligatorias
            </h3>

            {requiredDependencies.map((dependency) => (
              <label key={dependency} className="flex items-center gap-3">
                <input type="checkbox" checked disabled />

                {dependency}
              </label>
            ))}

            <p className="text-slate-400 text-sm">
              Estas dependencias son necesarias para el perfil seleccionado.
            </p>
          </div>
        )}

        {selectedProfile && (
          <div className="bg-[#191e26] rounded-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold">Dependencias opcionales</h3>

            <p className="text-slate-400 text-sm">
              Seleccioná las librerías que necesitás.
            </p>

            <div className="grid grid-cols-2 gap-4">
              {optionalDependencies.map((dependency) => (
                <label
                  key={dependency}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={additionalDependencies.includes(dependency)}
                    onChange={() => toggleDependency(dependency)}
                  />

                  {dependency}
                </label>
              ))}
            </div>
          </div>
        )}

        {selectedProfile && (
          <div className="bg-[#191e26] rounded-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold">
              Dependencias personalizadas
            </h3>

            <p className="text-slate-400 text-sm">
              Agregá otros paquetes de npm.
            </p>

            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Ej. axios"
                value={customDependency}
                onChange={(e) => {
                  setCustomDependency(e.target.value);
                  setDependencyError("");
                }}
                className="flex-1 bg-[#101318] border
                  border-slate-700 rounded-md p-3"
              />

              <button
                type="button"
                onClick={addCustomDependency}
                disabled={!customDependency.trim()}
                className="flex items-center gap-2
                  bg-blue-600 hover:bg-blue-700
                  px-4 rounded-md cursor-pointer
                  disabled:opacity-50"
              >
                <Plus size={18} />
                Agregar
              </button>
            </div>

            {dependencyError && (
              <p className="text-red-400 text-sm">{dependencyError}</p>
            )}

            {customDependencies.map((dependency) => (
              <div
                key={dependency}
                className="flex items-center justify-between
                  bg-[#101318] rounded-md p-3"
              >
                <div className="flex items-center gap-3">
                  <Package size={18} />

                  {dependency}
                </div>

                <button
                  type="button"
                  onClick={() => removeDependency(dependency)}
                  className="text-red-400 hover:text-red-300
                      cursor-pointer"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            {customDependencies.length === 0 && (
              <p className="text-slate-500 text-sm">
                No hay dependencias personalizadas.
              </p>
            )}
          </div>
        )}

        {selectedProfile && selectedDatabase && (
          <div className="bg-[#191e26] rounded-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold">Resumen de dependencias</h3>

            <p className="text-slate-400">
              Total de paquetes: {allDependencies.length}
            </p>

            <div className="bg-[#101318] rounded-md p-4">
              <code className="text-green-400 break-all">
                npm install {allDependencies.join(" ")}
              </code>
            </div>
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-slate-700 bg-[#191e26] px-6 py-4 space-y-3">
        {saveError && <p className="text-red-400 text-sm">{saveError}</p>}

        <div className="flex items-center justify-between">
          <p
            className={
              hasChanges ? "text-yellow-400 text-sm" : "text-green-400 text-sm"
            }
          >
            {hasChanges ? "Cambios sin guardar" : "Configuración guardada"}
          </p>

          <button
            type="button"
            onClick={handleSave}
            disabled={
              saving || !hasChanges || !selectedProfile || !selectedDatabase
            }
            className="flex items-center gap-2
            bg-blue-600 hover:bg-blue-700
            px-4 py-3 rounded-md cursor-pointer
            disabled:opacity-50
            disabled:cursor-not-allowed"
          >
            <Save size={18} />

            {saving ? "Guardando..." : "Guardar configuración"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
