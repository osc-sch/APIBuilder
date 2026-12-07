import { useEffect, useState } from "react";
import Siderbar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Workspace from "./components/layout/Workspace";
import StatusBar from "./components/layout/StatusBar";
import type { Project } from "./types/project";
import { getProject, initializeProject } from "./services/project.services";

const App = () => {
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState("");

  const [initializing, setInitializing] = useState(false);

  const [initEror, setInitEror] = useState("");

  const [activeSection, setActiveSection] = useState("overview");

  const handleInitialize = async () => {
    setInitializing(true);
    setInitEror("");

    try {
      await initializeProject();
      const data = await getProject();
      setProject(data);
    } catch (err) {
      setInitEror(err instanceof Error ? err.message : "Error desconocidp");
    } finally {
      setInitializing(false);
    }
  };

  useEffect(() => {
    const loadProject = async () => {
      try {
        const data = await getProject();
        setProject(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error Desconocido");
      }
    };

    loadProject();
  }, []);

  return (
    <div className="flex flex-col h-dvh overflow-hidden">
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <Siderbar active={activeSection} onSelect={setActiveSection} />

        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          <Header projectName={project?.name ?? "Cargando.."} />

          <Workspace
            activeSection={activeSection}
            project={project}
            error={error}
            initializing={initializing}
            initError={initEror}
            onInitialize={handleInitialize}
          />
        </div>
      </div>
      <StatusBar project={project} error={error} />
    </div>
  );
};

export default App;
