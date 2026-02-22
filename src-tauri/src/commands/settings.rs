use diesel::prelude::*;
use tauri::State;

use super::state::DbState;
use crate::schema::settings;

#[tauri::command]
#[specta::specta]
pub fn get_setting(key: String, state: State<DbState>) -> Result<Option<String>, String> {
    println!("Getting setting for key: {}", key);
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    settings::table
        .filter(settings::key.eq(&key))
        .select(settings::value)
        .first::<String>(&mut *conn)
        .optional()
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn set_setting(key: String, value: String, state: State<DbState>) -> Result<(), String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    diesel::insert_into(settings::table)
        .values((settings::key.eq(&key), settings::value.eq(&value)))
        .on_conflict(settings::key)
        .do_update()
        .set(settings::value.eq(&value))
        .execute(&mut *conn)
        .map(|_| ())
        .map_err(|e| e.to_string())
}
