import { Circle, Folder, Database } from "lucide-react";
import type { Project } from "../../types/project";

interface StatusBarProps {
  project: Project | null;
  error: string;
}

const StatusBar = ({ project, error }: StatusBarProps) => {
  return (
    <footer className="flex items-center justify-between px-4 py-2 bg-[#191e26] border-t border-slate-800 text-xs text-slate-400 shrink-0">
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <Circle
            size={8}
            className={
              error
                ? "fill-red-400 text-red-400"
                : project
                  ? "fill-green-400 text-green-400"
                  : "fill-yellow-400 text-400"
            }
          />
          {error
            ? "Error de Conexión"
            : project
              ? "Motor disponible"
              : "Conectando..."}
        </div>
        <div className="flex items-center gap-2">
          <Folder size={14} />
          {project?.is_node_project
            ? "Node.js detectado"
            : project
              ? "Node.js no detectado"
              : "Detectando proyecto"}
        </div>
      </div>
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <Database size={14} />
          Express · Sequelize
        </div>
        <span>v0.1.0</span>
      </div>
    </footer>
  );
};

export default StatusBar;
