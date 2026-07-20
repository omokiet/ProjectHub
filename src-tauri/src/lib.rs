mod commands;
mod db;
mod models;

use tauri::Manager;
use std::sync::Mutex;
use commands::{
    create_task, get_tasks, update_task, delete_task, 
    create_project, get_projects, update_project, delete_project,
    create_milestone, get_milestones, delete_milestone,
    get_dashboard_stats,
    create_note, get_notes, update_note, delete_note,
    create_attachment, get_attachments, delete_attachment,
    create_comment, get_comments, delete_comment,
    export_database,
    AppState
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let conn = db::init_db(app.handle()).expect("Failed to initialize database");
            app.manage(AppState {
                db: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            create_task, get_tasks, update_task, delete_task,
            create_project, get_projects, update_project, delete_project,
            create_milestone, get_milestones, delete_milestone,
            get_dashboard_stats,
            create_note, get_notes, update_note, delete_note,
            create_attachment, get_attachments, delete_attachment,
            create_comment, get_comments, delete_comment,
            export_database
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
