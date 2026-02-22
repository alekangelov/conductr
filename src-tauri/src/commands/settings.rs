use diesel::prelude::*;
use serde::Serialize;
use specta::Type;
use tauri::State;

use super::state::DbState;
use crate::{
    schema::settings,
    settings::{ProviderKind, Settings, ANTHROPIC_MODELS, OPENAI_MODELS},
};

#[tauri::command]
#[specta::specta]
pub fn get_setting(key: String, state: State<DbState>) -> Result<Option<String>, String> {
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

#[derive(Debug, Serialize, Type)]
pub struct ModelInfo {
    pub name: String,
    pub provider: ProviderKind,
}

#[tauri::command]
#[specta::specta]
pub async fn get_models(state: State<'_, DbState>) -> Result<Vec<ModelInfo>, String> {
    let mut conn = state.0.lock().map_err(|e| e.to_string())?;

    let value = settings::table
        .filter(settings::key.eq(&"app-settings"))
        .select(settings::value)
        .first::<String>(&mut *conn)
        .optional()
        .map_err(|e| "".to_string());
    let Ok(settings) =
        serde_json::from_str::<Settings>(&value.unwrap_or_default().unwrap_or_default())
    else {
        return Ok(vec![]);
    };

    let providers = settings.providers;

    let mut models = Vec::new();

    if providers.openai.enabled {
        for &model in OPENAI_MODELS {
            models.push(ModelInfo {
                name: model.to_string(),
                provider: ProviderKind::OpenAI,
            });
        }
    }

    if providers.anthropic.enabled {
        for &model in ANTHROPIC_MODELS {
            models.push(ModelInfo {
                name: model.to_string(),
                provider: ProviderKind::Anthropic,
            });
        }
    }

    if providers.ollama.enabled {
        for model in providers.ollama.models {
            models.push(ModelInfo {
                name: model.name,
                provider: ProviderKind::Ollama,
            });
        }
    }

    Ok(models)
}
