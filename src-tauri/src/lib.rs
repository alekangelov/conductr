pub mod commands;
pub mod db;
pub mod schema;
pub mod settings;

use commands::state::DbState;
use std::sync::Mutex;
use tauri::Manager;

fn builder() -> tauri_specta::Builder<tauri::Wry> {
    tauri_specta::Builder::<tauri::Wry>::new().commands(tauri_specta::collect_commands![
        commands::settings::get_models,
        commands::settings::get_setting,
        commands::settings::set_setting,
        commands::teams::create_team,
        commands::teams::list_teams,
        commands::teams::delete_team,
        commands::agents::create_agent,
        commands::agents::list_agents,
        commands::agents::delete_agent,
        commands::edges::create_edge,
        commands::edges::list_edges,
        commands::edges::delete_edge,
        commands::conversations::create_conversation,
        commands::conversations::list_conversations,
        commands::messages::add_message,
        commands::messages::list_messages,
    ])
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(debug_assertions)]
    builder()
        .export(
            specta_typescript::Typescript::default(),
            "../packages/bindings/src/index.ts",
        )
        .expect("Failed to export TypeScript bindings");

    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let app_data_dir = app
                .path()
                .app_data_dir()
                .expect("Failed to resolve app data directory");

            std::fs::create_dir_all(&app_data_dir).expect("Failed to create app data directory");

            let db_path = app_data_dir.join("conductr.db");
            let db_path_str = db_path.to_string_lossy().to_string();
            let passphrase = db::derive_key(&db_path_str);

            let conn = db::establish_connection(&db_path_str, &passphrase);
            app.manage(DbState(Mutex::new(conn)));

            Ok(())
        })
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(builder().invoke_handler())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
