import { Task } from "../types";
import { useTasks } from "../hooks/useTasks";
import { format } from "date-fns";
import { useI18n } from "../../../lib/i18n";

export function ListView({ onOpenTask }: { onOpenTask: (task: Task) => void }) {
  const { t } = useI18n();
  const { data: tasks = [], isLoading } = useTasks();

  if (isLoading) {
    return <div className="animate-pulse bg-black/5 h-64 rounded-[2rem]"></div>;
  }

  return (
    <div className="bezel-outer">
      <div className="bezel-inner overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-black/5">
              <th className="p-4 text-xs font-bold uppercase tracking-widest text-secondary">{t("title")}</th>
              <th className="p-4 text-xs font-bold uppercase tracking-widest text-secondary">{t("status")}</th>
              <th className="p-4 text-xs font-bold uppercase tracking-widest text-secondary">{t("priority")}</th>
              <th className="p-4 text-xs font-bold uppercase tracking-widest text-secondary">{t("deadline")}</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr 
                key={task.id} 
                onClick={() => onOpenTask(task)}
                className="border-b border-black/5 hover:bg-black/[0.02] cursor-pointer transition-colors duration-700 ease-fluid"
              >
                <td className="p-4 font-semibold text-primary">{task.title}</td>
                <td className="p-4">
                  <span className="px-2 py-1 rounded bg-black/5 text-[10px] font-bold tracking-widest uppercase">
                    {task.status}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-[10px] font-bold tracking-widest uppercase ${
                    task.priority === "HIGH" ? "bg-rose-100 text-rose-700" :
                    task.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                    "bg-slate-100 text-slate-500"
                  }`}>
                    {task.priority}
                  </span>
                </td>
                <td className="p-4 text-sm text-secondary">
                  {task.deadline ? format(new Date(task.deadline), "MMM dd, yyyy") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
