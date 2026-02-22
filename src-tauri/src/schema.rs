// @generated automatically by Diesel CLI.
// Manually maintained to match migrations/00000000000000_initial/up.sql

diesel::table! {
    settings (key) {
        key -> Text,
        value -> Text,
    }
}

diesel::table! {
    teams (id) {
        id -> Integer,
        name -> Text,
        created_at -> Text,
    }
}

diesel::table! {
    agents (id) {
        id -> Integer,
        team_id -> Integer,
        name -> Text,
        role -> Text,
        x -> Integer,
        y -> Integer,
        model -> Text,
        provider -> Text,
        personality -> Text,
        soul -> Text,
        created_at -> Text,
        updated_at -> Text,
    }
}

diesel::table! {
    edges (id) {
        id -> Integer,
        team_id -> Integer,
        source_agent_id -> Integer,
        target_agent_id -> Integer,
        label -> Text,
        source_handle -> Text,
        target_handle -> Text,
        created_at -> Text,
    }
}

diesel::table! {
    conversations (id) {
        id -> Text,
        team_id -> Integer,
        created_at -> Text,
        updated_at -> Text,
    }
}

diesel::table! {
    messages (id) {
        id -> Text,
        conversation_id -> Text,
        sender -> Nullable<Integer>,
        content -> Text,
        created_at -> Text,
    }
}

diesel::joinable!(agents -> teams (team_id));
diesel::joinable!(edges -> teams (team_id));
diesel::joinable!(conversations -> teams (team_id));
diesel::joinable!(messages -> conversations (conversation_id));

diesel::allow_tables_to_appear_in_same_query!(settings, teams, agents, edges, conversations, messages,);
