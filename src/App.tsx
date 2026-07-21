import { useState } from "react";
import { KanbanBoard } from "./features/tasks/components/KanbanBoard";
import { ListView } from "./features/tasks/components/ListView";
import { CalendarView } from "./features/tasks/components/CalendarView";
import { TaskModal } from "./features/tasks/components/TaskModal";
import { DashboardView } from "./features/dashboard/components/DashboardView";
import { ProjectList } from "./features/projects/components/ProjectList";
import { ProjectDetails } from "./features/projects/components/ProjectDetails";
import { SettingsView } from "./features/settings/components/SettingsView";
import {
  Kanban,
  ListBullets,
  CalendarBlank,
  ChartPieSlice,
  FolderOpen,
  CheckSquareOffset,
  Gear,
} from "@phosphor-icons/react";
import { Task } from "./features/tasks/types";
import { Project } from "./features/projects/types";
import { useI18n } from "./lib/i18n";
import { cn, transitionView } from "./lib/utils";
import { HelpCenterModal } from "./features/guide/components/HelpCenterModal";
import { useAppTour } from "./features/guide/hooks/useAppTour";
import { Question } from "@phosphor-icons/react";
import "./App.css";

type TabMode = "DASHBOARD" | "PROJECTS" | "TASKS" | "SETTINGS";
type TaskViewMode = "KANBAN" | "LIST" | "CALENDAR";

function App() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabMode>("DASHBOARD");
  const [taskView, setTaskView] = useState<TaskViewMode>("KANBAN");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const { startTour } = useAppTour((tab: TabMode) =>
    transitionView(() => {
      setActiveTab(tab);
      setSelectedProject(null);
    }),
  );

  const handleTabChange = (tab: TabMode) => {
    transitionView(() => {
      setActiveTab(tab);
      setSelectedProject(null);
    });
  };

  return (
    <div className="min-h-[100dvh] bg-bg-root flex flex-col md:flex-row w-full font-sans">
      {/* Sidebar Navigation */}
      <nav className="w-full md:w-64 shrink-0 bg-white border-r border-black/5 flex flex-col justify-between p-6 overflow-y-auto">
        <div className="flex flex-col gap-12">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
              <CheckSquareOffset weight="bold" />
            </div>
            <span className="font-bold text-xl tracking-tight text-primary">{t("appName")}</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="px-2 text-[10px] font-bold uppercase tracking-widest text-secondary mb-2">
              {t("menu")}
            </span>
            {[
              { id: "DASHBOARD", label: t("dashboard"), icon: ChartPieSlice },
              { id: "PROJECTS", label: t("projects"), icon: FolderOpen },
              { id: "TASKS", label: t("tasks"), icon: CheckSquareOffset },
              { id: "SETTINGS", label: t("settings"), icon: Gear },
            ].map((tab) => (
              <button
                key={tab.id}
                id={`menu-${tab.id}`}
                onClick={() => handleTabChange(tab.id as TabMode)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-700 ease-fluid text-sm",
                  activeTab === tab.id
                    ? "bg-black/5 text-primary"
                    : "text-secondary hover:text-primary hover:bg-black/[0.02]",
                )}
              >
                <tab.icon weight={activeTab === tab.id ? "fill" : "regular"} size={20} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center overflow-y-auto">
        <div className="w-full max-w-7xl px-6 py-8 md:px-12 md:py-16 flex flex-col gap-12">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700 ease-fluid">
            <div className="flex flex-col gap-4">
              <h1 className="text-4xl md:text-5xl font-bold tracking-tighter leading-none text-primary">
                {activeTab === "DASHBOARD" && t("overview")}
                {activeTab === "PROJECTS" && t("projects")}
                {activeTab === "TASKS" && t("allTasks")}
                {activeTab === "SETTINGS" && t("settings")}
              </h1>
            </div>

            {/* Task View Toggle - Only show when TASKS tab is active */}
            {activeTab === "TASKS" && (
              <div
                id="task-view-toggles"
                className="flex items-center gap-1 p-1 rounded-full bg-black/5 w-max"
              >
                {[
                  { id: "KANBAN", icon: Kanban, label: t("board") },
                  { id: "LIST", icon: ListBullets, label: t("list") },
                  { id: "CALENDAR", icon: CalendarBlank, label: t("calendar") },
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => transitionView(() => setTaskView(v.id as TaskViewMode))}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-700 ease-fluid",
                      taskView === v.id
                        ? "bg-white shadow-sm text-primary"
                        : "text-secondary hover:text-primary",
                    )}
                  >
                    <v.icon weight={taskView === v.id ? "bold" : "regular"} />
                    {v.label}
                  </button>
                ))}
              </div>
            )}
          </header>

          {/* Dynamic Content Area */}
          <section className="flex-1 w-full">
            {activeTab === "DASHBOARD" && <DashboardView />}
            {activeTab === "PROJECTS" &&
              (selectedProject ? (
                <ProjectDetails
                  project={selectedProject}
                  onBack={() => transitionView(() => setSelectedProject(null))}
                />
              ) : (
                <ProjectList onOpenProject={(p) => transitionView(() => setSelectedProject(p))} />
              ))}
            {activeTab === "TASKS" && (
              <>
                {taskView === "KANBAN" && (
                  <KanbanBoard onOpenTask={(t) => transitionView(() => setSelectedTask(t))} />
                )}
                {taskView === "LIST" && (
                  <ListView onOpenTask={(t) => transitionView(() => setSelectedTask(t))} />
                )}
                {taskView === "CALENDAR" && (
                  <CalendarView onOpenTask={(t) => transitionView(() => setSelectedTask(t))} />
                )}
              </>
            )}
            {activeTab === "SETTINGS" && <SettingsView />}
          </section>
        </div>
      </main>

      <button
        onClick={() => setIsHelpOpen(true)}
        className="fixed bottom-6 right-6 p-4 bg-primary text-white rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 z-40"
        title={t("help")}
      >
        <Question size={24} weight="bold" />
      </button>

      {isHelpOpen && (
        <HelpCenterModal onClose={() => setIsHelpOpen(false)} onStartTour={startTour} />
      )}

      <TaskModal task={selectedTask} onClose={() => transitionView(() => setSelectedTask(null))} />
    </div>
  );
}

export default App;
