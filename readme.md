# Conductr

> A company of AI agents that works for you — locally, privately, and fast.

Conductr lets you spin up a crew of AI agents with defined roles and give them a goal. A CEO agent plans, a CTO agents specs, a Dev agent executes. They share a single conversation, collaborate hierarchically, and report back to you — all running on your machine.

No cloud execution environment. No data leaving your device. Just a crew that gets things done.

---

## What it does

You make your team. Give them personalities, models and souls.
Give them a goal. Then watch them work together to achieve it.

- **Sam (CEO)** breaks down the goal into a plan and orchestrates the team
- **Jerry (CTO)** takes technical tasks and produces specs and architecture decisions  
- **Dev** executes — writes code, runs tools, produces output

Every agent shares the same conversation history. Sam always knows what Dev built. Jerry doesn't repeat questions. The crew is coherent because they all see everything.

---

## Why local-first

Cloud-based agent platforms need sandboxed execution environments — complex, expensive infrastructure just to let agents *do things*. Running locally means:

- Agents have real access to your file system, terminal, and tools
- Your API keys and data never leave your machine
- No execution sandbox to maintain or pay for
- Works with any model — Claude, GPT, DeepSeek, or local models via Ollama

---

## How it works

### Hierarchical orchestration

Delegation is handled via tool calls, not prompt hacking. When Sam decides a task needs Jerry, he emits a structured delegation:

```json
{
  "tool": "delegate",
  "to": "jerry",
  "task": "create a technical spec for a landing page"
}
```

The orchestrator intercepts this, runs Jerry with the full shared context, appends the result to the conversation, and returns control to Sam. Clean, explicit, auditable.

### Shared context

All agents read from and write to a single conversation per crew. No summarization, no context loss between handoffs. Every agent always has the full picture.

### Credit-weighted model system

Each model has a `credit_weight` that reflects its cost and capability:

| Model                | Weight |
| -------------------- | ------ |
| Haiku / Llama        | 1      |
| Sonnet / GPT-4o Mini | 5      |
| Opus / GPT-4o        | 20     |

Assign the right model to the right agent. Give Sam Opus for planning, Dev Haiku for repetitive execution tasks. You control the tradeoff.

---

## Tech stack

| Layer    | Technology                                 |
| -------- | ------------------------------------------ |
| Backend  | Rust (Axum, Tokio)                         |
| Frontend | React Router (Remix)                       |
| Local DB | SQLite                                     |
| Models   | Anthropic, OpenAI, Ollama (bring your own) |
| Desktop  | Tauri                                      |

---

## Status

🚧 Early development — core agent loop and orchestrator in progress.

---

## License

MIT