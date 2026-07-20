import { useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { Plus, DotsThree } from "@phosphor-icons/react";
import { useI18n } from "../../../lib/i18n";
import { Task, TaskStatus } from "../types";
import { useTasks, useUpdateTask, useCreateTask } from "../hooks/useTasks";
import { cn } from "../../../lib/utils";

export function KanbanBoard({ onOpenTask }: { onOpenTask: (task: Task) => void }) {
  const { t } = useI18n();
  const { data: tasks = [], isLoading } = useTasks();
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [addingToCol, setAddingToCol] = useState<TaskStatus | null>(null);

  const columns = [
    { id: "TODO" as TaskStatus, title: t("todo") },
    { id: "IN_PROGRESS" as TaskStatus, title: t("inProgress") },
    { id: "DONE" as TaskStatus, title: t("done") },
  ];

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const taskId = parseInt(result.draggableId);
    const newStatus = result.destination.droppableId as TaskStatus;

    const task = tasks.find(t => t.id === taskId);
    if (task && task.status !== newStatus) {
      updateTask.mutate({ id: taskId, payload: { status: newStatus } });
    }
  };

  const handleCreateTask = (e: React.FormEvent, status: TaskStatus) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || createTask.isPending) return;
    
    createTask.mutate({ title: newTaskTitle, status }, {
      onSuccess: () => {
        setNewTaskTitle("");
        setAddingToCol(null);
      }
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <div className="animate-pulse bg-black/10 w-12 h-12 rounded-full"></div>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {columns.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.id);

          return (
            <div key={col.id} className="flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <h2 className="text-sm font-bold uppercase tracking-widest text-primary">
                    {col.title}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-black/5 text-xs font-semibold text-secondary">
                    {columnTasks.length}
                  </span>
                </div>
                <button
                  onClick={() => setAddingToCol(col.id)}
                  className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors duration-700 ease-fluid"
                >
                  <Plus weight="bold" className="text-secondary" />
                </button>
              </div>

              {addingToCol === col.id && (
                <form 
                  onSubmit={(e) => handleCreateTask(e, col.id)}
                  className="bezel-outer group"
                >
                  <div className="bezel-inner p-4 flex flex-col gap-3">
                    <input
                      autoFocus
                      type="text"
                      placeholder={t("titlePlaceholder")}
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="w-full bg-transparent text-primary placeholder:text-black/30 focus:outline-none font-medium"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setAddingToCol(null)}
                        className="text-xs text-secondary hover:text-primary transition-colors font-medium px-2 py-1"
                      >
                        {t("cancel")}
                      </button>
                      <button
                        type="submit"
                        disabled={createTask.isPending}
                        className="text-xs bg-primary text-white rounded-full px-4 py-1.5 hover:scale-[0.98] transition-transform duration-700 ease-fluid font-medium disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
                      >
                        {t("create")}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <Droppable droppableId={col.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      "flex flex-col gap-4 min-h-[200px] rounded-[2rem] transition-colors duration-700 ease-fluid p-2 -mx-2",
                      snapshot.isDraggingOver && "bg-black/[0.02]"
                    )}
                  >
                    {columnTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={cn(
                              "bezel-outer group transition-transform duration-700 ease-fluid",
                              snapshot.isDragging && "scale-105 rotate-2"
                            )}
                          >
                            <div 
                              className="bezel-inner p-5 cursor-grab active:cursor-grabbing flex flex-col gap-3"
                              onClick={() => onOpenTask(task)}
                            >
                              <div className="flex justify-between items-start gap-4">
                                <h3 className="font-semibold text-primary leading-snug">
                                  {task.title}
                                </h3>
                                <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-fluid text-secondary hover:text-primary">
                                  <DotsThree weight="bold" size={20} />
                                </button>
                              </div>
                              {task.description && (
                                <p className="text-sm text-secondary line-clamp-2">
                                  {task.description}
                                </p>
                              )}
                              <div className="flex items-center justify-between mt-2">
                                <span className={cn(
                                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                                  task.priority === "HIGH" ? "bg-rose-100 text-rose-700" :
                                  task.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                                  "bg-slate-100 text-slate-500"
                                )}>
                                  {task.priority}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}
