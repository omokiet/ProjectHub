use serde::{Deserialize, Serialize};

// --- TASKS ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Task {
    pub id: i64,
    pub project_id: Option<i64>,
    pub parent_task_id: Option<i64>,
    pub milestone_id: Option<i64>,
    pub title: String,
    pub description: Option<String>,
    pub status: String,
    pub priority: String,
    pub deadline: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateTaskPayload {
    pub title: String,
    pub description: Option<String>,
    pub status: Option<String>,
    pub priority: Option<String>,
    pub deadline: Option<String>,
    pub parent_task_id: Option<i64>,
    pub project_id: Option<i64>,
    pub milestone_id: Option<i64>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateTaskPayload {
    pub title: Option<String>,
    pub description: Option<String>,
    pub status: Option<String>,
    pub priority: Option<String>,
    pub deadline: Option<String>,
    pub parent_task_id: Option<i64>,
    pub project_id: Option<i64>,
    pub milestone_id: Option<i64>,
}

// --- PROJECTS ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Project {
    pub id: i64,
    pub name: String,
    pub goal: Option<String>,
    pub deadline: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateProjectPayload {
    pub name: String,
    pub goal: Option<String>,
    pub deadline: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateProjectPayload {
    pub name: Option<String>,
    pub goal: Option<String>,
    pub deadline: Option<String>,
}

// --- MILESTONES ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Milestone {
    pub id: i64,
    pub project_id: i64,
    pub title: String,
    pub due_date: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CreateMilestonePayload {
    pub project_id: i64,
    pub title: String,
    pub due_date: Option<String>,
}

// --- DASHBOARD ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProjectProgress {
    pub project_id: i64,
    pub project_name: String,
    pub total_tasks: i64,
    pub done_tasks: i64,
    pub progress_percent: f64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DashboardStats {
    pub total_tasks: i64,
    pub todo_tasks: i64,
    pub in_progress_tasks: i64,
    pub done_tasks: i64,
    pub projects_progress: Vec<ProjectProgress>,
}

// --- NOTES ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Note {
    pub id: i64,
    pub project_id: i64,
    pub title: String,
    pub content_md: Option<String>,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateNotePayload {
    pub project_id: i64,
    pub title: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateNotePayload {
    pub title: Option<String>,
    pub content_md: Option<String>,
}

// --- ATTACHMENTS ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Attachment {
    pub id: i64,
    pub task_id: i64,
    pub file_path: String,
    pub file_name: String,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateAttachmentPayload {
    pub task_id: i64,
    pub file_path: String,
    pub file_name: String,
}

// --- COMMENTS ---
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Comment {
    pub id: i64,
    pub task_id: i64,
    pub content: String,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct CreateCommentPayload {
    pub task_id: i64,
    pub content: String,
}

