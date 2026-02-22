use serde::{Deserialize, Serialize};
use specta::Type;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct GenericProvider {
    api_key: String,
    enabled: bool,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct OllamaProvider {
    link: String,
    models: Vec<String>,
    enabled: bool,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct Providers {
    ollama: OllamaProvider,
    openai: GenericProvider,
    anthropic: GenericProvider,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct Settings {
    providers: Providers,
}

pub const OPENAI_MODELS: &[&str] = &[
    // GPT-5
    "gpt-5.2",
    "gpt-5-mini",
    "gpt-5-nano",
];

pub const ANTHROPIC_MODELS: &[&str] = &[
    // Claude 2
    "claude-4.5-haiku",
    "claude-4.5-sonnet",
    "claude-4.5-opus",
    "claude-4.6-haiku",
    "claude-4.6-sonnet",
    "claude-4.6-opus",
];

#[derive(Debug, Serialize, Type)]
pub enum ProviderKind {
    OpenAI,
    Anthropic,
    Ollama,
}

#[derive(Debug, Serialize, Type)]
pub struct ModelInfo {
    pub name: String,
    pub provider: ProviderKind,
}

#[tauri::command]
#[specta::specta]
pub async fn get_models(app_handle: AppHandle) -> Vec<ModelInfo> {
    let Ok(store) = app_handle.store("app-settings.json") else {
        return vec![];
    };

    let Some(value) = store.get("providers") else {
        return vec![];
    };

    let Ok(providers) = serde_json::from_value::<Providers>(value) else {
        return vec![];
    };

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
                name: model,
                provider: ProviderKind::Ollama,
            });
        }
    }

    models
}
