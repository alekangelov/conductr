#!/bin/bash
set -e

OLLAMA_HOST="${OLLAMA_HOST:-http://ollama:11434}"

# Models to pull - edit this list to change defaults
MODELS="llama3.2 deepseek-r1:8b qwen3.5:cloud qwen3-coder-next x/z-image-turbo"

echo "Waiting for Ollama to be ready at $OLLAMA_HOST..."
until OLLAMA_HOST="$OLLAMA_HOST" ollama list > /dev/null 2>&1; do
sleep 2
done
echo "Ollama is ready."

for model in $MODELS; do
if ollama list 2>/dev/null | grep -q "^${model}"; then
    echo "Model '$model' already pulled, skipping."
else
    echo "Pulling model: $model"
    OLLAMA_HOST="$OLLAMA_HOST" ollama pull "$model"
fi
done

echo "Ollama initialization complete. Pulled models:"
OLLAMA_HOST="$OLLAMA_HOST" ollama list