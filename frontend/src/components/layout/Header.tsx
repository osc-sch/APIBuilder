import { Save, Code2, Play } from "lucide-react";

interface HeaderProps {
  projectName: string;
}

const Header = ({ projectName }: HeaderProps) => {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-[#191e26] border-b border-slate-800 shrink-0">
      <div>
        <h2 className="font-semibold">{projectName}</h2>
        <p className="text-xs text-slate-400">Proyecto actual</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          disabled
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-md disabled:opacity-50"
        >
          <Save size={16} /> Guardar
        </button>

        <button
          disabled
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-md disabled:opacity-50"
        >
          <Code2 size={16} /> Generar
        </button>

        <button
          disabled
          className="flex items-center gap-2 px-4 py-2 bg-green-700 rounded-md disabled:opacity-50"
        >
          <Play size={16} /> Ejecutar
        </button>
      </div>
    </header>
  );
};

export default Header;
