import { assertAccess, declined, errorResponse, readJson, streamClaude, toUserError, UserError } from "./ai.js";
import { modePrompt } from "./modes.js";

const MAX_MESSAGES = 20;
const MAX_CHARS = 30000;

function readMessages(value) {
  const messages = (Array.isArray(value) ? value : [])
    .filter(
      (m) =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .map(({ role, content }) => ({ role, content }))
    .slice(-MAX_MESSAGES);

  // A conversation has to start with the user
  while (messages.length && messages[0].role !== "user") messages.shift();

  if (messages.at(-1)?.role !== "user") {
    throw new UserError(400, "bad_request", "Type a message first.");
  }
  return messages;
}

export async function handleThink(request) {
  try {
    assertAccess(request);
    const body = await readJson(request);
    const system = modePrompt(body.mode);
    if (!system) throw new UserError(400, "bad_request", "Unknown thinking mode.");

    const messages = readMessages(body.messages);
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const size = notes.length + messages.reduce((n, m) => n + m.content.length, 0);
    if (size > MAX_CHARS) {
      throw new UserError(400, "too_long", "This conversation is too long. Clear this mode's chat and start again.");
    }
    if (notes) {
      messages[0] = {
        role: "user",
        content: `<notes>\n${notes}\n</notes>\n\n${messages[0].content}`
      };
    }

    // Stops the AI, and its cost, when the reader presses stop or leaves
    const stop = new AbortController();
    request.signal?.addEventListener("abort", () => stop.abort());

    const stream = streamClaude({
      task: "think",
      system,
      messages,
      effort: "low",
      maxTokens: 4000,
      signal: stop.signal
    });
    const events = stream[Symbol.asyncIterator]();

    // Read up to the first words before answering, so that a failure to start
    // reaches the browser as an error and not as an empty reply
    const nextText = async () => {
      for (;;) {
        const { value, done } = await events.next();
        if (done) return null;
        if (value.type === "content_block_delta" && value.delta.type === "text_delta") {
          return value.delta.text;
        }
        if (value.type === "message_delta" && value.delta.stop_reason === "refusal") {
          throw declined();
        }
      }
    };

    let pending = await nextText();
    if (pending === null) throw new Error("Empty answer");

    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        async pull(controller) {
          try {
            const chunk = pending ?? (await nextText());
            pending = null;
            if (chunk === null) controller.close();
            else controller.enqueue(encoder.encode(chunk));
          } catch (error) {
            controller.error(toUserError(error));
          }
        },
        cancel() {
          stop.abort();
        }
      }),
      { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
