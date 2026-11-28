# Parking assistant

Optional AI assistant, a separate service next to the API. It answers operator questions about parking requests and can propose status changes. It never changes data: the app applies a proposal through the normal API after the user confirms.

## How it works

```
app -> POST /chat -> agent loop -> LlmProvider (Ollama)
                         |
                         +-> MCP client -> MCP server (read-only tools over the REST API, RAG search)
```

- `src/llm`: `LlmProvider` type (`chat`, `embed`) and the Ollama implementation (`/api/chat` with tool calling, `/api/embed`). Provider is chosen in `src/llm/index.ts`.
- `src/mcp`: MCP server exposing the tools below, an in-process MCP client for the agent, and a stdio entry for other MCP clients.
- `src/agent`: tool loop with an iteration limit, skills and system prompt, output validation with one repair retry.
- `src/rag`: chunker, embedding index builder and cosine retriever over `rag/data/*.md`.
- `skills/`, `prompts/system.md`: instructions loaded into the system prompt.

### Tools

| Tool                    | Purpose                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `list_requests`         | Filter by status, truck type, time window                                             |
| `get_request`           | One request by id                                                                     |
| `list_parking_spots`    | Spots with availability for a window and zone                                         |
| `find_unusual_requests` | Long stays, computed in code                                                          |
| `requests_for_tonight`  | Windows overlapping 18:00-06:00 local, computed in code                               |
| `propose_status_update` | Validates a change with the shared transition rules; returns a proposal, never writes |
| `search_knowledge`      | RAG search over the rules in `rag/data`                                               |

Knowledge docs are also exposed as MCP resources (`knowledge://<name>`).

### Guardrails

- No write tool exists; the API client type has only read methods.
- `requests` in the response come from tool results, validated by schema; ids the model invents are dropped.
- A `suggestion` is accepted only if it came from `propose_status_update` and is still a valid transition.
- Tool output is wrapped in `<tool_data>` and the system prompt treats it as untrusted data.
- Malformed model output gets one repair retry, then a 502.

## Setup

Requires Node 22.9 or newer (`--env-file-if-exists`).

1. Install [Ollama](https://ollama.com) and start it.
2. `ollama pull llama3.1:8b` (any tool-capable model; set `OLLAMA_MODEL`) and `ollama pull nomic-embed-text`.
3. Optional: `cp apps/assistant/.env.example apps/assistant/.env`.
4. Start the API (`npm run dev:api`), then build the knowledge index: `npm run assistant:index`.
5. `npm run dev:assistant` serves http://127.0.0.1:8787.

Without Ollama the service still starts: `GET /health` reports `ollama: "down"` and `POST /chat` answers 503 with a readable message. Without an index, `search_knowledge` says the index is not built.

### Configuration

| Variable                           | Default                                   |
| ---------------------------------- | ----------------------------------------- |
| `OLLAMA_BASE_URL`                  | `http://localhost:11434`                  |
| `OLLAMA_MODEL`                     | `llama3.1:8b`                             |
| `OLLAMA_EMBED_MODEL`               | `nomic-embed-text`                        |
| `API_BASE_URL`                     | `http://localhost:7071/api`               |
| `HOST`, `PORT`                     | `127.0.0.1`, `8787`                       |
| `ALLOWED_ORIGINS`                  | `http://localhost:8081` (comma separated) |
| `LLM_TIMEOUT_MS`, `API_TIMEOUT_MS` | `60000`, `10000`                          |
| `MAX_AGENT_ITERATIONS`             | `6`                                       |
| `UNUSUAL_MIN_HOURS`                | `48`                                      |
| `RAG_TOP_K`                        | `3`                                       |

## HTTP contract

Types live in `@truck-parking/shared` (`AssistantChatRequest`, `AssistantChatResponse`, `AssistantSuggestion`, `AssistantHealth`).

- `POST /chat` with `{ messages: { role: 'user' | 'assistant'; content: string }[] }` (1-20 messages, 1000 characters each, last from the user) returns `{ message, requests, suggestion? }`.
- `GET /health` returns `{ status, ollama, model, modelAvailable, apiReachable }`; `modelAvailable` is false when the configured model is not pulled.
- `messages` are supplied by the client, so `assistant` entries in the history are untrusted input; they are bounded (20 messages, 1000 characters each) and the assistant has no write tool, so they cannot cause changes.
- `LLM_TIMEOUT_MS` applies to each model call and one chat can make several (up to `MAX_AGENT_ITERATIONS`). Clients should use a long timeout for `/chat` (for example 120 s) and show a loading state.
- A model without tool support or one that is not pulled gives 503 with a message naming the model.
- Errors use `{ code, message, details? }`: 400 `VALIDATION_ERROR`, 503 `ASSISTANT_UNAVAILABLE`, 502 `ASSISTANT_BAD_RESPONSE`, 500 `INTERNAL_ERROR`.

## MCP usage

`.mcp.json` registers the stdio server for MCP clients that read it. It runs `dist/src/mcp/stdio.js` relative to this folder, so run `npm run build` first and start the client with `apps/assistant` as the working directory. Or: `npm run assistant:mcp` from the repo root. The server needs the REST API running for the data tools.

## Tests

`npm test` uses a scripted fake `LlmProvider` and a fake API; no Ollama is needed. Behaviour with a real model (tool-call quality, JSON adherence) is not covered by automated tests.
