import { useState, useEffect } from "react";
import { X, Paperclip, FileText, Trash as TrashIcon, ArrowLeft, FloppyDisk } from "@phosphor-icons/react";
import { Task, TaskPriority, TaskStatus } from "../types";
import { useUpdateTask, useDeleteTask } from "../hooks/useTasks";
import { useProjects } from "../../projects/hooks/useProjects";
import { useAttachments, useCreateAttachment, useDeleteAttachment } from "../../knowledge/hooks/useKnowledge";
import { useComments, useCreateComment, useDeleteComment } from "../hooks/useComments";
import { useI18n } from "../../../lib/i18n";
import { open as openDialog, ask } from "@tauri-apps/plugin-dialog";
import { openPath } from "@tauri-apps/plugin-opener";

export function TaskModal({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const { t } = useI18n();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  
  const { data: projects = [] } = useProjects();
  const { data: attachments = [] } = useAttachments(task?.id || 0);
  const createAttachment = useCreateAttachment();
  const deleteAttachment = useDeleteAttachment();
  
  const { data: comments = [] } = useComments(task?.id || 0);
  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [projectId, setProjectId] = useState<number | "">("");
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setStatus(task.status);
      setPriority(task.priority);
      setDeadline(task.deadline ? task.deadline.split("T")[0] : "");
      setProjectId(task.project_id || "");
    }
  }, [task]);

  if (!task) return null;

  const handleSave = () => {
    updateTask.mutate({
      id: task.id,
      payload: {
        title,
        description: description || undefined,
        status,
        priority,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        project_id: projectId === "" ? null : Number(projectId),
      }
    });
  };

  const handleAddAttachment = async () => {
    if (!task) return;
    try {
      const file = await openDialog({ multiple: false });
      if (file && typeof file === 'string') {
        const pathStr = file;
        const name = pathStr.split(/[/\\]/).pop() || 'Unknown File';
        createAttachment.mutate({ task_id: task.id, file_path: pathStr, file_name: name });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenFile = async (path: string) => {
    try {
      await openPath(path);
    } catch (e) {
      alert(t("cannotOpenFile") + e);
    }
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !newComment.trim()) return;
    createComment.mutate({ task_id: task.id, content: newComment });
    setNewComment("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl bezel-outer animate-in fade-in zoom-in-95 duration-700 ease-fluid">
        <div className="bezel-inner bg-bg-card p-8 flex flex-col gap-8">
          
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={onClose}
              className="w-10 h-10 shrink-0 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors duration-700 ease-fluid text-secondary hover:text-primary"
            >
              <ArrowLeft weight="bold" />
            </button>
            <input 
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="text-3xl font-bold bg-transparent focus:outline-none w-full text-primary"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold tracking-widest uppercase text-secondary">{t("description")}</label>
                <textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder={t("addDescription")}
                  className="w-full bg-black/5 rounded-xl p-4 min-h-[120px] focus:outline-none focus:bg-black/10 transition-colors resize-none text-primary"
                />
              </div>

              {/* Attachments Area */}
              <div className="flex flex-col gap-4 mt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold tracking-widest uppercase text-secondary">{t("attachments")}</label>
                  <button type="button" onClick={handleAddAttachment} className="flex items-center gap-1 text-xs font-bold text-primary hover:text-blue-600 transition-colors">
                    <Paperclip size={14} />
                    {t("addFile")}
                  </button>
                </div>
                
                <div className="flex flex-col gap-2">
                  {attachments.map(att => (
                    <div key={att.id} className="flex items-center justify-between bg-black/5 p-3 rounded-lg group">
                      <button 
                        onClick={() => handleOpenFile(att.file_path)}
                        className="flex items-center gap-2 text-sm text-primary hover:underline truncate"
                      >
                        <FileText className="shrink-0" />
                        <span className="truncate">{att.file_name}</span>
                      </button>
                      <button 
                        onClick={async () => { 
                          if(await ask(t("removeAttachmentConfirm"), { title: t("appName"), kind: "warning" })) deleteAttachment.mutate(att.id) 
                        }}
                        className="text-secondary hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  {attachments.length === 0 && (
                    <span className="text-xs text-secondary italic">{t("noFiles")}</span>
                  )}
                </div>
              </div>

              {/* Comments Area */}
              <div className="flex flex-col gap-4 mt-4 pt-6 border-t border-black/5">
                <label className="text-xs font-bold tracking-widest uppercase text-secondary">{t("comments")}</label>
                
                <div className="flex flex-col gap-3">
                  {comments.map(c => (
                    <div key={c.id} className="flex flex-col gap-1 bg-black/5 p-4 rounded-xl group">
                      <div className="flex justify-between items-start">
                        <p className="text-sm text-primary whitespace-pre-wrap">{c.content}</p>
                        <button 
                          onClick={async () => { 
                            if(await ask(t("deleteCommentConfirm"), { title: t("appName"), kind: "warning" })) deleteComment.mutate(c.id) 
                          }}
                          className="text-secondary hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                      <span className="text-[10px] text-secondary font-bold uppercase tracking-widest">
                        {new Date(c.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {comments.length === 0 && (
                    <span className="text-xs text-secondary italic">{t("noComments")}</span>
                  )}
                </div>

                <form onSubmit={handlePostComment} className="flex gap-2 mt-2">
                  <input 
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder={t("writeComment")}
                    className="flex-1 bg-black/5 rounded-full px-4 py-2 focus:outline-none focus:bg-black/10 transition-colors text-sm"
                  />
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary text-white rounded-full text-sm font-semibold hover:scale-[0.98] transition-transform"
                  >
                    {t("post")}
                  </button>
                </form>
              </div>
            </div>
            
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold tracking-widest uppercase text-secondary">{t("project")}</label>
                <select 
                  value={projectId}
                  onChange={e => setProjectId(e.target.value ? Number(e.target.value) : "")}
                  className="w-full bg-black/5 rounded-lg p-3 text-sm focus:outline-none focus:bg-black/10"
                >
                  <option value="">{t("none")}</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold tracking-widest uppercase text-secondary">{t("status")}</label>
                <select 
                  value={status}
                  onChange={e => setStatus(e.target.value as TaskStatus)}
                  className="w-full bg-black/5 rounded-lg p-3 text-sm focus:outline-none focus:bg-black/10"
                >
                  <option value="TODO">{t("todo")}</option>
                  <option value="IN_PROGRESS">{t("inProgress")}</option>
                  <option value="DONE">{t("done")}</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold tracking-widest uppercase text-secondary">{t("priority")}</label>
                <select 
                  value={priority}
                  onChange={e => setPriority(e.target.value as TaskPriority)}
                  className="w-full bg-black/5 rounded-lg p-3 text-sm focus:outline-none focus:bg-black/10"
                >
                  <option value="LOW">{t("low")}</option>
                  <option value="MEDIUM">{t("medium")}</option>
                  <option value="HIGH">{t("high")}</option>
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold tracking-widest uppercase text-secondary">{t("deadline")}</label>
                <input 
                  type="date"
                  min="2000-01-01"
                  max="2099-12-31"
                  value={deadline}
                  onChange={e => {
                    const val = e.target.value;
                    if (val && val.split("-")[0].length > 4) return;
                    setDeadline(val);
                  }}
                  className="w-full bg-black/5 rounded-lg p-3 text-sm focus:outline-none focus:bg-black/10"
                />
              </div>

              <div className="flex-1"></div>
              
              <div className="flex flex-col gap-3 mt-8">
                <button 
                  type="button"
                  onClick={() => {
                    handleSave();
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-primary text-white rounded-xl hover:scale-[0.98] font-bold transition-transform duration-700 ease-fluid shadow-lg shadow-black/10"
                >
                  <FloppyDisk weight="bold" size={20} />
                  {t("save")}
                </button>
                <button 
                  type="button"
                  onClick={async () => {
                    if (await ask(t("deleteTaskConfirm"), { title: t("appName"), kind: "warning" })) {
                      deleteTask.mutate(task.id);
                      onClose();
                    }
                  }}
                  className="flex items-center justify-center gap-2 w-full py-3 text-rose-500 bg-rose-50 rounded-xl hover:bg-rose-100 font-bold transition-colors"
                >
                  <TrashIcon weight="bold" size={20} />
                  {t("deleteTask")}
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
