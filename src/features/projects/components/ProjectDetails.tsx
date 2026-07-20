import { useState } from "react";
import { Plus, ArrowLeft } from "@phosphor-icons/react";
import { Project } from "../types";
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from "../../knowledge/hooks/useKnowledge";
import ReactMarkdown from "react-markdown";
import { useI18n } from "../../../lib/i18n";
import { ask } from "@tauri-apps/plugin-dialog";

export function ProjectDetails({ project, onBack }: { project: Project, onBack: () => void }) {
  const { t } = useI18n();
  const { data: notes = [] } = useNotes(project.id);
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const [activeNoteId, setActiveNoteId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState("");

  const activeNote = notes.find(n => n.id === activeNoteId);

  const handleCreateNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteTitle.trim() && !createNote.isPending) {
      createNote.mutate({ project_id: project.id, title: newNoteTitle }, {
        onSuccess: (newNote) => {
          setActiveNoteId(newNote.id);
          setEditingContent("");
          setIsCreating(false);
          setNewNoteTitle("");
        }
      });
    }
  };

  const handleSaveNote = () => {
    if (activeNote) {
      updateNote.mutate({ id: activeNote.id, payload: { content_md: editingContent } });
      setIsPreview(true);
    }
  };

  const handleDeleteNote = async (id: number) => {
    const confirmed = await ask(t("deleteNoteConfirm"), { title: t("appName"), kind: "warning" });
    if (confirmed) {
      deleteNote.mutate(id, {
        onSuccess: () => {
          setActiveNoteId(null);
        }
      });
    }
  };

  const selectNote = (id: number) => {
    const note = notes.find(n => n.id === id);
    if (note) {
      setActiveNoteId(id);
      setEditingContent(note.content_md || "");
      setIsPreview(true);
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in slide-in-from-right-8 duration-700 ease-fluid w-full h-[80vh]">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
        >
          <ArrowLeft weight="bold" />
        </button>
        <div className="flex flex-col">
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">{t("projectDetails")}</span>
          <h2 className="text-3xl font-bold tracking-tight text-primary">{project.name}</h2>
        </div>
      </div>

      <div className="flex flex-1 gap-6 overflow-hidden">
        {/* Notes Sidebar */}
        <div className="w-64 flex flex-col gap-4 bezel-outer shrink-0">
          <div className="bezel-inner p-4 flex flex-col gap-2 h-full overflow-y-auto">
            <div className="flex items-center justify-between px-2 mb-2">
              <span className="font-bold text-sm tracking-widest uppercase text-secondary">{t("notes")}</span>
              <button onClick={() => setIsCreating(true)} className="text-primary hover:scale-110 transition-transform">
                <Plus weight="bold" />
              </button>
            </div>
            
            {isCreating && (
              <form onSubmit={handleCreateNoteSubmit} className="flex flex-col gap-2 p-3 bg-black/5 rounded-xl border border-black/10 animate-in fade-in zoom-in-95 duration-500 ease-fluid mb-2">
                <input 
                  autoFocus
                  value={newNoteTitle}
                  onChange={e => setNewNoteTitle(e.target.value)}
                  placeholder={t("enterNoteTitle")}
                  className="bg-transparent text-sm font-bold focus:outline-none text-primary"
                />
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setIsCreating(false)} className="text-[10px] uppercase font-bold text-secondary">{t("cancel")}</button>
                  <button type="submit" disabled={createNote.isPending} className="text-[10px] uppercase font-bold text-primary disabled:opacity-50 disabled:cursor-not-allowed">{t("create")}</button>
                </div>
              </form>
            )}

            {notes.map(note => (
              <button
                key={note.id}
                onClick={() => selectNote(note.id)}
                className={`text-left px-4 py-3 rounded-xl transition-colors font-semibold text-sm ${
                  activeNoteId === note.id ? "bg-primary text-white shadow-md" : "bg-black/5 hover:bg-black/10 text-primary"
                }`}
              >
                {note.title}
              </button>
            ))}
            
            {notes.length === 0 && (
              <p className="text-xs text-secondary text-center mt-4">{t("noNotes")}</p>
            )}
          </div>
        </div>

        {/* Note Editor */}
        <div className="flex-1 bezel-outer">
          <div className="bezel-inner p-8 flex flex-col gap-6 h-full">
            {activeNote ? (
              <>
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-primary">{activeNote.title}</h3>
                  <div className="flex gap-2">
                    {isPreview ? (
                      <button 
                        onClick={() => setIsPreview(false)}
                        className="px-4 py-2 rounded-full bg-black/5 text-sm font-semibold hover:bg-black/10 transition-colors"
                      >
                        {t("edit")}
                      </button>
                    ) : (
                      <button 
                        onClick={handleSaveNote}
                        className="px-6 py-2 rounded-full bg-primary text-white text-sm font-semibold hover:scale-[0.98] transition-transform shadow-lg shadow-black/10"
                      >
                        {t("save")}
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeleteNote(activeNote.id)}
                      className="px-4 py-2 rounded-full text-rose-600 bg-rose-50 hover:bg-rose-100 text-sm font-semibold transition-colors"
                    >
                      {t("delete")}
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {isPreview ? (
                    <div className="prose prose-zinc max-w-none">
                      <ReactMarkdown>{editingContent || t("noContent")}</ReactMarkdown>
                    </div>
                  ) : (
                    <textarea 
                      value={editingContent}
                      onChange={e => setEditingContent(e.target.value)}
                      className="w-full h-full p-4 bg-black/5 rounded-xl resize-none focus:outline-none focus:bg-black/10 transition-colors font-mono text-sm"
                      placeholder={t("writeMarkdown")}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-secondary font-medium">
                {t("selectNote")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
