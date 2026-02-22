use diesel::prelude::*;
use tauri::State;

use crate::schema::teams;
use super::models::{NewTeam, Team};
use super::state::DbState;

#[tauri::command]
#[specta::specta]
pub fn create_team(name: String, state: State<DbState>) -> Result<Team, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    diesel::insert_into(teams::table)
        .values(NewTeam { name: &name })
        .returning(Team::as_returning())
        .get_result(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn list_teams(state: State<DbState>) -> Result<Vec<Team>, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    teams::table
        .select(Team::as_select())
        .order(teams::created_at.asc())
        .load(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn delete_team(id: i32, state: State<DbState>) -> Result<(), String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    diesel::delete(teams::table.filter(teams::id.eq(id)))
        .execute(&mut *conn)
        .map(|_| ())
        .map_err(|e| e.to_string())
}
