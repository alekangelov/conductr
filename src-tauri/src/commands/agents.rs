use diesel::prelude::*;
use tauri::State;

use super::models::{Agent, CreateAgentInput, NewAgent};
use super::state::DbState;
use crate::schema::agents;

#[tauri::command]
#[specta::specta]
pub fn create_agent(input: CreateAgentInput, state: State<DbState>) -> Result<Agent, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    let personality = input.personality.unwrap_or_else(|| "{}".to_string());
    let soul = input.soul.unwrap_or_default();

    diesel::insert_into(agents::table)
        .values(NewAgent {
            team_id: input.team_id,
            name: &input.name,
            role: &input.role,
            x: input.x,
            y: input.y,
            model: &input.model,
            provider: &input.provider,
            personality: &personality,
            soul: &soul,
        })
        .returning(Agent::as_returning())
        .get_result(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn list_agents(team_id: i32, state: State<DbState>) -> Result<Vec<Agent>, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    agents::table
        .filter(agents::team_id.eq(team_id))
        .select(Agent::as_select())
        .order(agents::x.asc())
        .load(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn delete_agent(id: i32, state: State<DbState>) -> Result<(), String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    diesel::delete(agents::table.filter(agents::id.eq(id)))
        .execute(&mut *conn)
        .map(|_| ())
        .map_err(|e| e.to_string())
}
