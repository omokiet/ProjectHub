import { useState } from "react";
import { Plus, Trash, PencilSimple } from "@phosphor-icons/react";
import { useProjects, useCreateProject, useDeleteProject } from "../hooks/useProjects";
import { Project } from "../types";
import { useI18n } from "../../../lib/i18n";
import { parseSqliteDate } from "../../../lib/utils";
import { ask } from "@tauri-apps/plugin-dialog";

export function ProjectList({ onOpenProject }: { onOpenProject: (p: Project) => void }) {
  const { t } = useI18n();
  const { data: projects = [], isLoading } = useProjects();
  const createProject = useCreateProject();
  const deleteProject = useDeleteProject();

  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim() || createProject.isPending) return;
    createProject.mutate({ name: newProjectName }, {
      onSuccess: () => {
        setNewProjectName("");
        setIsCreating(false);
      }
    });
  };

  const handleDelete = async (id: number) => {
    const confirmed = await ask(t("deleteProjectConfirm"), { title: t("appName"), kind: "warning" });
    if (confirmed) {
      deleteProject.mutate(id);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse bg-black/5 h-[60vh] rounded-[2rem]"></div>;
  }

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700 ease-fluid">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight text-primary">{t("allProjects")}</h2>
        <button 
          onClick={() => setIsCreating(true)}
          className="group px-4 py-2 bg-primary text-white rounded-full flex items-center gap-2 hover:scale-[0.98] transition-transform duration-700 ease-fluid"
        >
          <span className="font-semibold text-xs">{t("newProject")}</span>
          <Plus weight="bold" />
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="bezel-outer">
          <div className="bezel-inner p-6 flex flex-col sm:flex-row gap-4 items-center">
            <input 
              autoFocus
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
              placeholder={t("enterProjectName")}
              className="flex-1 bg-transparent text-xl font-bold focus:outline-none text-primary"
            />
            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 rounded-full text-secondary hover:bg-black/5 transition-colors font-semibold text-sm"
              >
                {t("cancel")}
              </button>
              <button 
                type="submit"
                disabled={createProject.isPending}
                className="px-6 py-2 bg-primary text-white rounded-full hover:scale-[0.98] transition-transform font-semibold text-sm disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
              >
                {t("create")}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project.id} className="bezel-outer group cursor-pointer" onClick={() => onOpenProject(project)}>
            <div className="bezel-inner p-6 flex flex-col gap-6 h-full">
              <div className="flex justify-between items-start gap-4">
                <h3 className="font-bold text-xl text-primary leading-tight">{project.name}</h3>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-fluid">
                  <button className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:bg-black/5 hover:text-primary transition-colors">
                    <PencilSimple weight="bold" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:bg-rose-50 hover:text-rose-600 transition-colors"
                  >
                    <Trash weight="bold" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-secondary flex-1">
                {project.goal || t("noGoal")}
              </p>
              <div className="pt-4 border-t border-black/5 text-xs font-bold text-secondary tracking-widest uppercase flex justify-between">
                <span>{t("created")}</span>
                <span>{parseSqliteDate(project.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
