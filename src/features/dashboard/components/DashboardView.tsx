import { useDashboardStats } from "../../projects/hooks/useProjects";
import { CheckCircle, CircleDashed, RocketLaunch } from "@phosphor-icons/react";
import { useI18n } from "../../../lib/i18n";

export function DashboardView() {
  const { t } = useI18n();
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return <div className="animate-pulse bg-black/5 h-[60vh] rounded-[2rem]"></div>;
  }

  if (!stats) return null;

  return (
    <div className="flex flex-col gap-12 animate-in fade-in duration-700 ease-fluid">
      
      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title={t("todo")} 
          value={stats.todo_tasks} 
          icon={<CircleDashed weight="bold" className="text-secondary" />} 
        />
        <MetricCard 
          title={t("inProgress")} 
          value={stats.in_progress_tasks} 
          icon={<RocketLaunch weight="bold" className="text-blue-500" />} 
        />
        <MetricCard 
          title={t("done")} 
          value={stats.done_tasks} 
          icon={<CheckCircle weight="fill" className="text-emerald-500" />} 
        />
      </div>

      {/* Projects Progress Section */}
      <div className="flex flex-col gap-6">
        <h2 className="text-xl font-bold tracking-tight text-primary px-2">{t("projectProgress")}</h2>
        
        {stats.projects_progress.length === 0 ? (
          <div className="bezel-outer">
            <div className="bezel-inner p-12 text-center text-secondary font-medium">
              {t("noProjects")}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {stats.projects_progress.map(project => (
              <div key={project.project_id} className="bezel-outer group hover:scale-[1.01] transition-transform duration-700 ease-fluid cursor-pointer">
                <div className="bezel-inner p-6 flex flex-col gap-6">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-bold text-lg text-primary truncate">
                      {project.project_name}
                    </h3>
                    <span className="text-xs font-bold uppercase tracking-widest text-secondary px-3 py-1 bg-black/5 rounded-full">
                      {project.done_tasks} / {project.total_tasks}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">{t("completion")}</span>
                      <span className="font-bold text-primary">{Math.round(project.progress_percent)}%</span>
                    </div>
                    {/* Custom progress bar */}
                    <div className="h-2 w-full bg-black/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-1000 ease-fluid"
                        style={{ width: `${project.progress_percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="bezel-outer">
      <div className="bezel-inner p-6 flex flex-col gap-4 items-start">
        <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
          {icon}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-4xl font-bold tracking-tighter text-primary">{value}</span>
          <span className="text-xs font-bold uppercase tracking-widest text-secondary">{title}</span>
        </div>
      </div>
    </div>
  );
}
