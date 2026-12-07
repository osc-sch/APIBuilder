import {
  Code2,
  LayoutDashboard,
  Settings,
  Database,
  Boxes,
  Route,
  Braces,
  Shield,
  FolderOpen,
} from "lucide-react";

const items = [
  { id: "overview", label: "Vista general", icon: LayoutDashboard },
  { id: "settings", label: "Configuración", icon: Settings },
  { id: "database", label: "Base de datos", icon: Database },
  { id: "models", label: "Modelos", icon: Boxes },
  { id: "routes", label: "Rutas", icon: Route },
  { id: "controllers", label: "Controladores", icon: Braces },
  { id: "middlewares", label: "Middlewares", icon: Shield },
  { id: "files", label: "Archivos", icon: FolderOpen },
];

interface SidebarProps {
  active: string;
  onSelect: (section: string) => void;
}

const Siderbar = ({ active, onSelect }: SidebarProps) => {
  return (
    <aside className="w-64 shrink-0 bg-[#191e26] border-r border-slate-800 shrink-0 h-full overflow-y-auto">
      <div className="flex items-center gap-3 p-5 border-b border-slate-800">
        <Code2 className="text-blue-400" size={26} />
        <h1 className="text-xl font-bold">APIBuilder</h1>
      </div>

      <nav className="p-3">
        <p className="px-3 py-3 text-xs text-slate-500 font-semibold">
          WORKSPACE
        </p>

        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex items-center gap-3 w-full px-3 py-3
                rounded-md text-sm cursor-pointer transition-colors ${
                  active === id
                    ? "bg-blue-500/15 text-blue-400"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Siderbar;
