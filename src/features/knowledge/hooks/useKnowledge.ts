import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { Note, Attachment } from "../types";

export function useNotes(projectId: number) {
  return useQuery({
    queryKey: ["notes", projectId],
    queryFn: async () => {
      return await invoke<Note[]>("get_notes", { projectId });
    },
    enabled: !!projectId,
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number, payload: Partial<Note> }) => {
      return await invoke<Note>("update_note", { id, payload });
    },
    onSuccess: () => {
      // Invalidate all notes queries just in case, or we can find specific project
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { project_id: number, title: string }) => {
      return await invoke<Note>("create_note", { payload });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["notes", variables.project_id] });
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await invoke("delete_note", { id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });
}

// ATTACHMENTS
export function useAttachments(taskId: number) {
  return useQuery({
    queryKey: ["attachments", taskId],
    queryFn: async () => {
      return await invoke<Attachment[]>("get_attachments", { taskId });
    },
    enabled: !!taskId,
  });
}

export function useCreateAttachment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { task_id: number, file_path: string, file_name: string }) => {
      return await invoke<Attachment>("create_attachment", { payload });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["attachments", variables.task_id] });
    },
  });
}

export function useDeleteAttachment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await invoke("delete_attachment", { id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attachments"] });
    },
  });
}
