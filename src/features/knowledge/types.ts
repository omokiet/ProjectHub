export interface Note {
  id: number;
  project_id: number;
  title: string;
  content_md: string | null;
  updated_at: string;
}

export interface Attachment {
  id: number;
  task_id: number;
  file_path: string;
  file_name: string;
  created_at: string;
}
