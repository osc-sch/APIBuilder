import { useEffect, useState } from "react";

interface Project {
  name: string;
  path: string;
  is_node_project: boolean;
}

const App = () => {
  const [project, setProject] = useState<Project | null>(null);
  const [error, setError] = useState("");

  const getProject = async () => {
    try {
      const response = await fetch("/api/project");

      if (!response.ok) {
        throw new Error("No se pudo obtener el proyecto");
      }

      const data = await response.json();

      setProject(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    }
  };

  useEffect(() => {
    getProject();
  }, []);

  return (
    <div>
      <h1>APIBuilder</h1>

      {error ? (
        <p>{error}</p>
      ) : project ? (
        <div>
          <h2>{project.name}</h2>
          <p>Ruta: {project.path}</p>
          <p>
            Proyecto Node.js:
            {project.is_node_project ? " Si" : " No"}
          </p>
        </div>
      ) : (
        <p>Cargando proyecto</p>
      )}
    </div>
  );
};

export default App;
