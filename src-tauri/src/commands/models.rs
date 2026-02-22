use diesel::prelude::*;
use serde::{Deserialize, Serialize};
use specta::Type;

use crate::schema::{agents, conversations, edges, messages, settings, teams};

// ── Settings ──────────────────────────────────────────────────────────────────

#[derive(Queryable, Selectable, Serialize, Type, Debug)]
#[diesel(table_name = settings)]
pub struct Setting {
    pub key: String,
    pub value: String,
}

// ── Teams ─────────────────────────────────────────────────────────────────────

#[derive(Queryable, Selectable, Serialize, Type, Debug)]
#[diesel(table_name = teams)]
pub struct Team {
    pub id: i32,
    pub name: String,
    pub created_at: String,
}

#[derive(Insertable)]
#[diesel(table_name = teams)]
pub struct NewTeam<'a> {
    pub name: &'a str,
}

// ── Agents ────────────────────────────────────────────────────────────────────

#[derive(Queryable, Selectable, Serialize, Type, Debug)]
#[diesel(table_name = agents)]
pub struct Agent {
    pub id: i32,
    pub team_id: i32,
    pub name: String,
    pub role: String,
    pub x: i32,
    pub y: i32,
    pub model: String,
    pub provider: String,
    pub personality: String,
    pub soul: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Insertable)]
#[diesel(table_name = agents)]
pub struct NewAgent<'a> {
    pub team_id: i32,
    pub name: &'a str,
    pub role: &'a str,
    pub x: i32,
    pub y: i32,
    pub model: &'a str,
    pub provider: &'a str,
    pub personality: &'a str,
    pub soul: &'a str,
}

#[derive(Deserialize, Type)]
pub struct CreateAgentInput {
    pub team_id: i32,
    pub name: String,
    pub role: String,
    pub x: i32,
    pub y: i32,
    pub model: String,
    pub provider: String,
    pub personality: Option<String>,
    pub soul: Option<String>,
}

// ── Edges ─────────────────────────────────────────────────────────────────────

#[derive(Queryable, Selectable, Serialize, Type, Debug)]
#[diesel(table_name = edges)]
pub struct Edge {
    pub id: i32,
    pub team_id: i32,
    pub source_agent_id: i32,
    pub target_agent_id: i32,
    pub label: String,
    pub source_handle: String,
    pub target_handle: String,
    pub created_at: String,
}

#[derive(Insertable)]
#[diesel(table_name = edges)]
pub struct NewEdge<'a> {
    pub team_id: i32,
    pub source_agent_id: i32,
    pub target_agent_id: i32,
    pub label: &'a str,
    pub source_handle: &'a str,
    pub target_handle: &'a str,
}

#[derive(Deserialize, Type)]
pub struct CreateEdgeInput {
    pub team_id: i32,
    pub source_agent_id: i32,
    pub target_agent_id: i32,
    pub label: Option<String>,
    pub source_handle: Option<String>,
    pub target_handle: Option<String>,
}

// ── Conversations ─────────────────────────────────────────────────────────────

#[derive(Queryable, Selectable, Serialize, Type, Debug)]
#[diesel(table_name = conversations)]
pub struct Conversation {
    pub id: String,
    pub team_id: i32,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Insertable)]
#[diesel(table_name = conversations)]
pub struct NewConversation<'a> {
    pub id: &'a str,
    pub team_id: i32,
}

// ── Messages ──────────────────────────────────────────────────────────────────

#[derive(Queryable, Selectable, Serialize, Type, Debug)]
#[diesel(table_name = messages)]
pub struct Message {
    pub id: String,
    pub conversation_id: String,
    pub sender: Option<i32>,
    pub content: String,
    pub created_at: String,
}

#[derive(Insertable)]
#[diesel(table_name = messages)]
pub struct NewMessage<'a> {
    pub id: &'a str,
    pub conversation_id: &'a str,
    pub sender: Option<i32>,
    pub content: &'a str,
}
