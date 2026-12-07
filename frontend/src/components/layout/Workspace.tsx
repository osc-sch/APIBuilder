import Overview from "../../pages/Overview";
import Settings from "../../pages/Settings";
import type { Project } from "../../types/project";

interface WorkspaceProps {
  activeSection: string;
  project: Project | null;
  error: string;
  initializing: boolean;
  initError: string;
  onInitialize: () => Promise<void>;
}

const Workspace = ({
  activeSection,
  project,
  error,
  initializing,
  initError,
  onInitialize,
}: WorkspaceProps) => {
  const renderSection = () => {
    switch (activeSection) {
      case "overview":
        return (
          <Overview
            project={project}
            error={error}
            initializing={initializing}
            initError={initError}
            onInitialize={onInitialize}
          />
        );

      case "settings":
        if (!project?.is_initialized) {
          return (
            <p className="text-slate-400">
              Primero debés inicializar el proyecto
            </p>
          );
        }

        return <Settings />;

      case "database":
        return <h2>Base de datos</h2>;

      case "models":
        return <h2>Modelos</h2>;

      case "routes":
        return <h2>Rutas</h2>;

      case "controllers":
        return <h2>Controladores</h2>;

      case "middlewares":
        return <h2>Middlewares</h2>;

      case "files":
        return <h2>Archivos</h2>;

      default:
        return <h2>Sección no encontrada</h2>;
    }
  };
  return (
    <main className="flex-1 min-w-0 min-h-0 overflow-hidden">
      {renderSection()}
    </main>
  );
};

export default Workspace;
