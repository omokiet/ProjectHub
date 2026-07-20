import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";

export interface Comment {
  id: number;
  task_id: number;
  content: string;
  created_at: string;
}

export function useComments(taskId: number) {
  return useQuery({
    queryKey: ["comments", taskId],
    queryFn: async () => {
      return await invoke<Comment[]>("get_comments", { taskId });
    },
    enabled: !!taskId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { task_id: number, content: string }) => {
      return await invoke<Comment>("create_comment", { payload });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["comments", variables.task_id] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await invoke("delete_comment", { id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments"] });
    },
  });
}
