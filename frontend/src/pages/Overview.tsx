import { FolderPlus, CheckCircle } from "lucide-react";
import type { Project } from "../types/project";

interface OverviewProps {
  project: Project | null;
  error: string;
  initializing: boolean;
  initError: string;
  onInitialize: () => Promise<void>;
}

const Overview = ({
  project,
  error,
  initializing,
  initError,
  onInitialize,
}: OverviewProps) => {
  if (error) {
    return <p className="text-red-400">{error}</p>;
  }

  if (!project) {
    return <p>Cargando proyecto...</p>;
  }

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Vista general</h2>

      <div className="bg-[#191e26] rounded-lg p-6">
        <h3 className="text-xl font-semibold">{project.name}</h3>

        <p className="text-slate-400 break-all mt-2">Ruta: {project.path}</p>

        <p className="mt-2">
          Proyecto Node.js:
          {project.is_node_project ? " Sí" : " No"}
        </p>
      </div>

      {!project.is_initialized ? (
        <div
          className="bg-[#191e26] rounded-lg p-8 mt-6
                    flex flex-col items-center gap-4"
        >
          <FolderPlus size={42} className="text-blue-400" />

          <h3 className="text-xl font-semibold">Inicializar proyecto</h3>

          <p className="text-slate-400 text-center">
            Prepará tu proyecto para comenzar a construir tu backend
            visualmente.
          </p>

          <button
            onClick={onInitialize}
            disabled={initializing}
            className="bg-blue-600 hover:bg-blue-700
                        px-5 py-2 rounded-md cursor-pointer
                        disabled:opacity-50"
          >
            {initializing ? "Inicializando..." : "Inicializar proyecto"}
          </button>

          {initError && <p className="text-red-400">{initError}</p>}
        </div>
      ) : (
        <div
          className="bg-[#191e26] rounded-lg p-6 mt-6
                    flex items-center gap-3"
        >
          <CheckCircle className="text-green-400" />

          <span>Proyecto inicializado correctamente</span>
        </div>
      )}
    </div>
  );
};

export default Overview;
