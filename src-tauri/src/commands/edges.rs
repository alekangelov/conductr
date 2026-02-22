use diesel::prelude::*;
use tauri::State;

use super::models::{Edge, CreateEdgeInput, NewEdge};
use super::state::DbState;
use crate::schema::edges;

#[tauri::command]
#[specta::specta]
pub fn create_edge(input: CreateEdgeInput, state: State<DbState>) -> Result<Edge, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;

    diesel::insert_into(edges::table)
        .values(NewEdge {
            team_id: input.team_id,
            source_agent_id: input.source_agent_id,
            target_agent_id: input.target_agent_id,
            label: &input.label.unwrap_or_default(),
            source_handle: &input.source_handle.unwrap_or_default(),
            target_handle: &input.target_handle.unwrap_or_default(),
        })
        .returning(Edge::as_returning())
        .get_result(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn list_edges(team_id: i32, state: State<DbState>) -> Result<Vec<Edge>, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    edges::table
        .filter(edges::team_id.eq(team_id))
        .select(Edge::as_select())
        .order(edges::created_at.asc())
        .load(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn delete_edge(id: i32, state: State<DbState>) -> Result<(), String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    diesel::delete(edges::table.filter(edges::id.eq(id)))
        .execute(&mut *conn)
        .map(|_| ())
        .map_err(|e| e.to_string())
}
