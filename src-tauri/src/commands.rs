use std::sync::Mutex;
use std::fs;
use tauri::State;
use rusqlite::{Connection, params};
use crate::models::*;

pub struct AppState {
    pub db: Mutex<Connection>,
}

// --- TASK COMMANDS ---
#[tauri::command]
pub fn create_task(state: State<'_, AppState>, payload: CreateTaskPayload) -> Result<Task, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    
    let status = payload.status.unwrap_or_else(|| "TODO".to_string());
    let priority = payload.priority.unwrap_or_else(|| "MEDIUM".to_string());

    conn.execute(
        "INSERT INTO TASKS (title, description, status, priority, deadline, parent_task_id, project_id, milestone_id) 
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![
            payload.title,
            payload.description,
            status,
            priority,
            payload.deadline,
            payload.parent_task_id,
            payload.project_id,
            payload.milestone_id
        ],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let mut stmt = conn.prepare("SELECT * FROM TASKS WHERE id = ?1").map_err(|e| e.to_string())?;
    let task = stmt.query_row([id], row_to_task).map_err(|e| e.to_string())?;

    Ok(task)
}

#[tauri::command]
pub fn get_tasks(state: State<'_, AppState>) -> Result<Vec<Task>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM TASKS ORDER BY created_at DESC").map_err(|e| e.to_string())?;
    let task_iter = stmt.query_map([], row_to_task).map_err(|e| e.to_string())?;

    let mut tasks = Vec::new();
    for task in task_iter {
        tasks.push(task.map_err(|e| e.to_string())?);
    }
    Ok(tasks)
}

#[tauri::command]
pub fn update_task(state: State<'_, AppState>, id: i64, payload: UpdateTaskPayload) -> Result<Task, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    if let Some(new_parent_id) = payload.parent_task_id {
        if new_parent_id == id { return Err("A task cannot be its own parent".to_string()); }
        let mut current_parent = Some(new_parent_id);
        while let Some(pid) = current_parent {
            if pid == id { return Err("Circular dependency detected".to_string()); }
            let mut stmt = conn.prepare("SELECT parent_task_id FROM TASKS WHERE id = ?1").map_err(|e| e.to_string())?;
            current_parent = stmt.query_row([pid], |row| row.get::<_, Option<i64>>(0)).unwrap_or(None);
        }
    }

    let mut set_clauses = Vec::new();
    let mut params: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();
    let mut param_index = 1;

    if let Some(title) = payload.title {
        set_clauses.push(format!("title = ?{}", param_index));
        params.push(Box::new(title)); param_index += 1;
    }
    if let Some(description) = payload.description {
        set_clauses.push(format!("description = ?{}", param_index));
        params.push(Box::new(description)); param_index += 1;
    }
    if let Some(status) = payload.status {
        set_clauses.push(format!("status = ?{}", param_index));
        params.push(Box::new(status)); param_index += 1;
    }
    if let Some(priority) = payload.priority {
        set_clauses.push(format!("priority = ?{}", param_index));
        params.push(Box::new(priority)); param_index += 1;
    }
    if let Some(deadline) = payload.deadline {
        set_clauses.push(format!("deadline = ?{}", param_index));
        params.push(Box::new(deadline)); param_index += 1;
    }
    if let Some(parent_task_id) = payload.parent_task_id {
        set_clauses.push(format!("parent_task_id = ?{}", param_index));
        params.push(Box::new(parent_task_id)); param_index += 1;
    }
    if let Some(project_id) = payload.project_id {
        set_clauses.push(format!("project_id = ?{}", param_index));
        params.push(Box::new(project_id)); param_index += 1;
    }
    if let Some(milestone_id) = payload.milestone_id {
        set_clauses.push(format!("milestone_id = ?{}", param_index));
        params.push(Box::new(milestone_id)); param_index += 1;
    }

    if set_clauses.is_empty() {
        let mut stmt = conn.prepare("SELECT * FROM TASKS WHERE id = ?1").map_err(|e| e.to_string())?;
        return stmt.query_row([id], row_to_task).map_err(|e| e.to_string());
    }

    set_clauses.push(format!("updated_at = CURRENT_TIMESTAMP"));
    let query = format!("UPDATE TASKS SET {} WHERE id = ?{}", set_clauses.join(", "), param_index);
    params.push(Box::new(id));

    let param_refs: Vec<&dyn rusqlite::ToSql> = params.iter().map(|b| b.as_ref()).collect();
    conn.execute(&query, param_refs.as_slice()).map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare("SELECT * FROM TASKS WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_task).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_task(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM TASKS WHERE id = ?1", [id]).map_err(|e| e.to_string())?;
    Ok(())
}

// --- PROJECT COMMANDS ---
#[tauri::command]
pub fn create_project(state: State<'_, AppState>, payload: CreateProjectPayload) -> Result<Project, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO PROJECTS (name, goal, deadline) VALUES (?1, ?2, ?3)",
        params![payload.name, payload.goal, payload.deadline],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let mut stmt = conn.prepare("SELECT * FROM PROJECTS WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_project).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_projects(state: State<'_, AppState>) -> Result<Vec<Project>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM PROJECTS ORDER BY created_at DESC").map_err(|e| e.to_string())?;
    let mut projects = Vec::new();
    for row in stmt.query_map([], row_to_project).map_err(|e| e.to_string())? {
        projects.push(row.map_err(|e| e.to_string())?);
    }
    Ok(projects)
}

#[tauri::command]
pub fn update_project(state: State<'_, AppState>, id: i64, payload: UpdateProjectPayload) -> Result<Project, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut set_clauses = Vec::new();
    let mut params: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();
    let mut param_index = 1;

    if let Some(name) = payload.name {
        set_clauses.push(format!("name = ?{}", param_index));
        params.push(Box::new(name)); param_index += 1;
    }
    if let Some(goal) = payload.goal {
        set_clauses.push(format!("goal = ?{}", param_index));
        params.push(Box::new(goal)); param_index += 1;
    }
    if let Some(deadline) = payload.deadline {
        set_clauses.push(format!("deadline = ?{}", param_index));
        params.push(Box::new(deadline)); param_index += 1;
    }

    if !set_clauses.is_empty() {
        let query = format!("UPDATE PROJECTS SET {} WHERE id = ?{}", set_clauses.join(", "), param_index);
        params.push(Box::new(id));
        let param_refs: Vec<&dyn rusqlite::ToSql> = params.iter().map(|b| b.as_ref()).collect();
        conn.execute(&query, param_refs.as_slice()).map_err(|e| e.to_string())?;
    }

    let mut stmt = conn.prepare("SELECT * FROM PROJECTS WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_project).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_project(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM PROJECTS WHERE id = ?1", [id]).map_err(|e| e.to_string())?;
    Ok(())
}

// --- MILESTONE COMMANDS ---
#[tauri::command]
pub fn create_milestone(state: State<'_, AppState>, payload: CreateMilestonePayload) -> Result<Milestone, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO MILESTONES (project_id, title, due_date) VALUES (?1, ?2, ?3)",
        params![payload.project_id, payload.title, payload.due_date],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let mut stmt = conn.prepare("SELECT * FROM MILESTONES WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_milestone).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_milestones(state: State<'_, AppState>, project_id: i64) -> Result<Vec<Milestone>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM MILESTONES WHERE project_id = ?1 ORDER BY due_date ASC").map_err(|e| e.to_string())?;
    let mut milestones = Vec::new();
    for row in stmt.query_map([project_id], row_to_milestone).map_err(|e| e.to_string())? {
        milestones.push(row.map_err(|e| e.to_string())?);
    }
    Ok(milestones)
}

#[tauri::command]
pub fn delete_milestone(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM MILESTONES WHERE id = ?1", [id]).map_err(|e| e.to_string())?;
    Ok(())
}

// --- DASHBOARD COMMAND ---
#[tauri::command]
pub fn get_dashboard_stats(state: State<'_, AppState>) -> Result<DashboardStats, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut total_tasks = 0;
    let mut todo_tasks = 0;
    let mut in_progress_tasks = 0;
    let mut done_tasks = 0;

    let mut stmt_tasks = conn.prepare("SELECT status, COUNT(*) FROM TASKS GROUP BY status").map_err(|e| e.to_string())?;
    let mut rows = stmt_tasks.query([]).map_err(|e| e.to_string())?;
    
    while let Some(row) = rows.next().map_err(|e| e.to_string())? {
        let status: String = row.get(0).map_err(|e| e.to_string())?;
        let count: i64 = row.get(1).map_err(|e| e.to_string())?;
        total_tasks += count;
        match status.as_str() {
            "TODO" => todo_tasks += count,
            "IN_PROGRESS" => in_progress_tasks += count,
            "DONE" => done_tasks += count,
            _ => {}
        }
    }

    let mut stmt_projects = conn.prepare(
        "SELECT 
            p.id, 
            p.name, 
            COUNT(t.id) as total_tasks,
            SUM(CASE WHEN t.status = 'DONE' THEN 1 ELSE 0 END) as done_tasks
         FROM PROJECTS p
         LEFT JOIN TASKS t ON p.id = t.project_id
         GROUP BY p.id"
    ).map_err(|e| e.to_string())?;

    let mut projects_progress = Vec::new();
    let mut p_rows = stmt_projects.query([]).map_err(|e| e.to_string())?;
    
    while let Some(row) = p_rows.next().map_err(|e| e.to_string())? {
        let project_id: i64 = row.get(0).unwrap_or(0);
        let project_name: String = row.get(1).unwrap_or("".to_string());
        let t_tasks: i64 = row.get(2).unwrap_or(0);
        let d_tasks: i64 = row.get(3).unwrap_or(0);
        
        let progress_percent = if t_tasks > 0 {
            (d_tasks as f64 / t_tasks as f64) * 100.0
        } else {
            0.0
        };

        projects_progress.push(ProjectProgress {
            project_id,
            project_name,
            total_tasks: t_tasks,
            done_tasks: d_tasks,
            progress_percent,
        });
    }

    Ok(DashboardStats {
        total_tasks,
        todo_tasks,
        in_progress_tasks,
        done_tasks,
        projects_progress,
    })
}

// --- NOTES COMMANDS ---
#[tauri::command]
pub fn create_note(state: State<'_, AppState>, payload: CreateNotePayload) -> Result<Note, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO NOTES (project_id, title) VALUES (?1, ?2)",
        params![payload.project_id, payload.title],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let mut stmt = conn.prepare("SELECT * FROM NOTES WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_note).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_notes(state: State<'_, AppState>, project_id: i64) -> Result<Vec<Note>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM NOTES WHERE project_id = ?1 ORDER BY updated_at DESC").map_err(|e| e.to_string())?;
    let mut notes = Vec::new();
    for row in stmt.query_map([project_id], row_to_note).map_err(|e| e.to_string())? {
        notes.push(row.map_err(|e| e.to_string())?);
    }
    Ok(notes)
}

#[tauri::command]
pub fn update_note(state: State<'_, AppState>, id: i64, payload: UpdateNotePayload) -> Result<Note, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut set_clauses = Vec::new();
    let mut params: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();
    let mut param_index = 1;

    if let Some(title) = payload.title {
        set_clauses.push(format!("title = ?{}", param_index));
        params.push(Box::new(title)); param_index += 1;
    }
    if let Some(content) = payload.content_md {
        set_clauses.push(format!("content_md = ?{}", param_index));
        params.push(Box::new(content)); param_index += 1;
    }

    if !set_clauses.is_empty() {
        set_clauses.push(format!("updated_at = CURRENT_TIMESTAMP"));
        let query = format!("UPDATE NOTES SET {} WHERE id = ?{}", set_clauses.join(", "), param_index);
        params.push(Box::new(id));
        let param_refs: Vec<&dyn rusqlite::ToSql> = params.iter().map(|b| b.as_ref()).collect();
        conn.execute(&query, param_refs.as_slice()).map_err(|e| e.to_string())?;
    }

    let mut stmt = conn.prepare("SELECT * FROM NOTES WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_note).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_note(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM NOTES WHERE id = ?1", [id]).map_err(|e| e.to_string())?;
    Ok(())
}

// --- ATTACHMENT COMMANDS ---
#[tauri::command]
pub fn create_attachment(state: State<'_, AppState>, payload: CreateAttachmentPayload) -> Result<Attachment, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO ATTACHMENTS (task_id, file_path, file_name) VALUES (?1, ?2, ?3)",
        params![payload.task_id, payload.file_path, payload.file_name],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let mut stmt = conn.prepare("SELECT * FROM ATTACHMENTS WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_attachment).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_attachments(state: State<'_, AppState>, task_id: i64) -> Result<Vec<Attachment>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM ATTACHMENTS WHERE task_id = ?1 ORDER BY created_at DESC").map_err(|e| e.to_string())?;
    let mut attachments = Vec::new();
    for row in stmt.query_map([task_id], row_to_attachment).map_err(|e| e.to_string())? {
        attachments.push(row.map_err(|e| e.to_string())?);
    }
    Ok(attachments)
}

#[tauri::command]
pub fn delete_attachment(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM ATTACHMENTS WHERE id = ?1", [id]).map_err(|e| e.to_string())?;
    Ok(())
}

// --- COMMENTS COMMANDS ---
#[tauri::command]
pub fn create_comment(state: State<'_, AppState>, payload: CreateCommentPayload) -> Result<Comment, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO COMMENTS (task_id, content) VALUES (?1, ?2)",
        params![payload.task_id, payload.content],
    ).map_err(|e| e.to_string())?;

    let id = conn.last_insert_rowid();
    let mut stmt = conn.prepare("SELECT * FROM COMMENTS WHERE id = ?1").map_err(|e| e.to_string())?;
    stmt.query_row([id], row_to_comment).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_comments(state: State<'_, AppState>, task_id: i64) -> Result<Vec<Comment>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT * FROM COMMENTS WHERE task_id = ?1 ORDER BY created_at ASC").map_err(|e| e.to_string())?;
    let mut comments = Vec::new();
    for row in stmt.query_map([task_id], row_to_comment).map_err(|e| e.to_string())? {
        comments.push(row.map_err(|e| e.to_string())?);
    }
    Ok(comments)
}

#[tauri::command]
pub fn delete_comment(state: State<'_, AppState>, id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM COMMENTS WHERE id = ?1", [id]).map_err(|e| e.to_string())?;
    Ok(())
}

// --- EXPORT COMMAND ---
#[tauri::command]
pub fn export_database(state: State<'_, AppState>, file_path: String) -> Result<(), String> {
    use serde_json::json;
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    // Export Projects
    let mut stmt = conn.prepare("SELECT * FROM PROJECTS").map_err(|e| e.to_string())?;
    let projects: Vec<Project> = stmt.query_map([], row_to_project).map_err(|e| e.to_string())?.filter_map(Result::ok).collect();

    // Export Tasks
    let mut stmt = conn.prepare("SELECT * FROM TASKS").map_err(|e| e.to_string())?;
    let tasks: Vec<Task> = stmt.query_map([], row_to_task).map_err(|e| e.to_string())?.filter_map(Result::ok).collect();

    // Export Notes
    let mut stmt = conn.prepare("SELECT * FROM NOTES").map_err(|e| e.to_string())?;
    let notes: Vec<Note> = stmt.query_map([], row_to_note).map_err(|e| e.to_string())?.filter_map(Result::ok).collect();

    let export_data = json!({
        "projects": projects,
        "tasks": tasks,
        "notes": notes,
        "exported_at": chrono::Utc::now().to_rfc3339()
    });

    let json_string = serde_json::to_string_pretty(&export_data).map_err(|e| e.to_string())?;
    fs::write(file_path, json_string).map_err(|e| format!("Failed to write file: {}", e))?;

    Ok(())
}

// --- ROW MAPPERS ---
fn row_to_task(row: &rusqlite::Row) -> rusqlite::Result<Task> {
    Ok(Task {
        id: row.get("id")?,
        project_id: row.get("project_id")?,
        parent_task_id: row.get("parent_task_id")?,
        milestone_id: row.get("milestone_id")?,
        title: row.get("title")?,
        description: row.get("description")?,
        status: row.get("status")?,
        priority: row.get("priority")?,
        deadline: row.get("deadline")?,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
    })
}

fn row_to_project(row: &rusqlite::Row) -> rusqlite::Result<Project> {
    Ok(Project {
        id: row.get("id")?,
        name: row.get("name")?,
        goal: row.get("goal")?,
        deadline: row.get("deadline")?,
        created_at: row.get("created_at")?,
    })
}

fn row_to_milestone(row: &rusqlite::Row) -> rusqlite::Result<Milestone> {
    Ok(Milestone {
        id: row.get("id")?,
        project_id: row.get("project_id")?,
        title: row.get("title")?,
        due_date: row.get("due_date")?,
    })
}

fn row_to_note(row: &rusqlite::Row) -> rusqlite::Result<Note> {
    Ok(Note {
        id: row.get("id")?,
        project_id: row.get("project_id")?,
        title: row.get("title")?,
        content_md: row.get("content_md")?,
        updated_at: row.get("updated_at")?,
    })
}

fn row_to_attachment(row: &rusqlite::Row) -> rusqlite::Result<Attachment> {
    Ok(Attachment {
        id: row.get("id")?,
        task_id: row.get("task_id")?,
        file_path: row.get("file_path")?,
        file_name: row.get("file_name")?,
        created_at: row.get("created_at")?,
    })
}

fn row_to_comment(row: &rusqlite::Row) -> rusqlite::Result<Comment> {
    Ok(Comment {
        id: row.get("id")?,
        task_id: row.get("task_id")?,
        content: row.get("content")?,
        created_at: row.get("created_at")?,
    })
}
