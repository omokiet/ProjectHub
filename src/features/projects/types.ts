export interface Project {
  id: number;
  name: string;
  goal: string | null;
  deadline: string | null;
  created_at: string;
}

export interface ProjectProgress {
  project_id: number;
  project_name: string;
  total_tasks: number;
  done_tasks: number;
  progress_percent: number;
}

export interface DashboardStats {
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  done_tasks: number;
  projects_progress: ProjectProgress[];
}
