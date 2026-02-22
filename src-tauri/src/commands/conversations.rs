use diesel::prelude::*;
use tauri::State;
use uuid::Uuid;

use crate::schema::conversations;
use super::models::{Conversation, NewConversation};
use super::state::DbState;

#[tauri::command]
#[specta::specta]
pub fn create_conversation(team_id: i32, state: State<DbState>) -> Result<Conversation, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    diesel::insert_into(conversations::table)
        .values(NewConversation { id: &id, team_id })
        .returning(Conversation::as_returning())
        .get_result(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn list_conversations(team_id: i32, state: State<DbState>) -> Result<Vec<Conversation>, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    conversations::table
        .filter(conversations::team_id.eq(team_id))
        .select(Conversation::as_select())
        .order(conversations::created_at.desc())
        .load(&mut *conn)
        .map_err(|e| e.to_string())
}
