use diesel::prelude::*;
use tauri::State;
use uuid::Uuid;

use crate::schema::messages;
use super::models::{Message, NewMessage};
use super::state::DbState;

#[tauri::command]
#[specta::specta]
pub fn add_message(
    conversation_id: String,
    sender: Option<i32>,
    content: String,
    state: State<DbState>,
) -> Result<Message, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    let id = Uuid::new_v4().to_string();
    diesel::insert_into(messages::table)
        .values(NewMessage {
            id: &id,
            conversation_id: &conversation_id,
            sender,
            content: &content,
        })
        .returning(Message::as_returning())
        .get_result(&mut *conn)
        .map_err(|e| e.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn list_messages(
    conversation_id: String,
    state: State<DbState>,
) -> Result<Vec<Message>, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;
    messages::table
        .filter(messages::conversation_id.eq(&conversation_id))
        .select(Message::as_select())
        .order(messages::created_at.asc())
        .load(&mut *conn)
        .map_err(|e| e.to_string())
}
