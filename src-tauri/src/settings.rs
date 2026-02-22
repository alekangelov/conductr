use serde::{Deserialize, Serialize};
use specta::Type;

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct GenericProvider {
    #[serde(rename = "apiKey")]
    pub api_key: String,
    pub enabled: bool,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct OllamaModel {
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct OllamaProvider {
    #[serde(rename = "baseUrl")]
    pub base_url: String,
    pub models: Vec<OllamaModel>,
    pub enabled: bool,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct Providers {
    pub ollama: OllamaProvider,
    pub openai: GenericProvider,
    pub anthropic: GenericProvider,
}

#[derive(Debug, Serialize, Deserialize, Type)]
pub struct Settings {
    pub providers: Providers,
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
