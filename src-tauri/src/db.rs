use rusqlite::{Connection, Result};
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

pub fn init_db(app: &AppHandle) -> Result<Connection> {
    let app_data_dir = app.path().app_data_dir().expect("Failed to get app data dir");
    
    if !app_data_dir.exists() {
        fs::create_dir_all(&app_data_dir).expect("Failed to create app data dir");
    }

    let db_path: PathBuf = app_data_dir.join("app.db");
    let conn = Connection::open(db_path)?;

    // Enable foreign key constraints (required for ON DELETE CASCADE)
    conn.execute_batch("PRAGMA foreign_keys = ON;")?;

    // Drop and recreate TASKS for Phase 1 to ensure schema is updated with ON DELETE CASCADE
    // In a real app we'd use proper migrations, but here we're still in early dev
    conn.execute_batch(
        "
        CREATE TABLE IF NOT EXISTS PROJECTS (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            goal TEXT,
            deadline TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS TASKS (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER,
            parent_task_id INTEGER,
            milestone_id INTEGER,
            title TEXT NOT NULL,
            description TEXT,
            status TEXT,
            priority TEXT,
            deadline TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(project_id) REFERENCES PROJECTS(id) ON DELETE CASCADE,
            FOREIGN KEY(parent_task_id) REFERENCES TASKS(id) ON DELETE CASCADE,
            FOREIGN KEY(milestone_id) REFERENCES MILESTONES(id) ON DELETE SET NULL
        );
        CREATE TABLE IF NOT EXISTS MILESTONES (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER,
            title TEXT NOT NULL,
            due_date TEXT,
            FOREIGN KEY(project_id) REFERENCES PROJECTS(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS NOTES (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER,
            title TEXT NOT NULL,
            content_md TEXT,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(project_id) REFERENCES PROJECTS(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS COMMENTS (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER,
            content TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(task_id) REFERENCES TASKS(id) ON DELETE CASCADE
        );
        CREATE TABLE IF NOT EXISTS ATTACHMENTS (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER,
            file_path TEXT NOT NULL,
            file_name TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(task_id) REFERENCES TASKS(id) ON DELETE CASCADE
        );
        "
    )?;

    Ok(conn)
}

#[cfg(test)]
mod tests {
    use super::*;
    use rusqlite::Connection;

    fn setup_in_memory_db() -> Connection {
        let conn = Connection::open_in_memory().unwrap();
        conn.execute_batch("PRAGMA foreign_keys = ON;").unwrap();
        // Mimic init schema
        conn.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS PROJECTS (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS TASKS (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id INTEGER,
                title TEXT NOT NULL,
                FOREIGN KEY(project_id) REFERENCES PROJECTS(id) ON DELETE CASCADE
            );
            "
        ).unwrap();
        conn
    }

    #[test]
    fn test_foreign_key_cascade_delete() {
        let conn = setup_in_memory_db();
        
        // Insert Project
        conn.execute("INSERT INTO PROJECTS (name) VALUES ('Test Project')", []).unwrap();
        let project_id = conn.last_insert_rowid();

        // Insert Task
        conn.execute("INSERT INTO TASKS (project_id, title) VALUES (?1, 'Test Task')", [project_id]).unwrap();
        
        // Verify task exists
        let task_count: i64 = conn.query_row("SELECT COUNT(*) FROM TASKS", [], |row| row.get(0)).unwrap();
        assert_eq!(task_count, 1);

        // Delete Project
        conn.execute("DELETE FROM PROJECTS WHERE id = ?1", [project_id]).unwrap();

        // Verify task was cascaded deleted (Foreign key constraint works)
        let task_count_after: i64 = conn.query_row("SELECT COUNT(*) FROM TASKS", [], |row| row.get(0)).unwrap();
        assert_eq!(task_count_after, 0);
    }
}

