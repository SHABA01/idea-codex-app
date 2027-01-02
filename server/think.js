import { currentMode } from "../shared/modes.js";
import { assertAccess, errorResponse, readJson, streamText, toUserError, UserError } from "./ai.js";
import { currentFunder } from "./criteria.js";
import { isJudge, modePrompt, modeReminder } from "./modes.js";
import { recordUsage } from "./usage.js";

const MAX_MESSAGES = 20;
const MAX_CHARS = 40000;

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
    const system = modePrompt(body.mode, isJudge(body.mode) && (await currentFunder(request)));
    if (!system) throw new UserError(400, "bad_request", "Unknown thinking mode.");

    const messages = readMessages(body.messages);
    const background = ["notes", "findings", "application"]
      .filter((name) => typeof body[name] === "string" && body[name].trim())
      .map((name) => `<${name}>\n${body[name].trim()}\n</${name}>\n\n`)
      .join("");
    const size = background.length + messages.reduce((n, m) => n + m.content.length, 0);
    if (size > MAX_CHARS) {
      throw new UserError(400, "too_long", "This conversation is too long. Clear this mode's chat and start again.");
    }
    const newest = messages.at(-1).content;
    messages[0] = { role: "user", content: background + messages[0].content };
    messages.at(-1).content += modeReminder(body.mode, newest, background.includes("<findings>"));

    // Stops the AI, and its cost, when the reader presses stop or leaves
    const stop = new AbortController();
    request.signal?.addEventListener("abort", () => stop.abort());

    const words = streamText({
      system,
      messages,
      effort: "low",
      maxTokens: 4000,
      signal: stop.signal
    });

    // Read up to the first words before answering, so that a failure to start
    // reaches the browser as an error and not as an empty reply
    let next = await words.next();
    if (next.done) throw new Error("Empty answer");

    const saved = recordUsage(request, { kind: "chat", item: currentMode(body.mode) });

    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        async pull(controller) {
          try {
            const { value, done } = next ?? (await words.next());
            next = null;
            if (done) {
              await saved;
              controller.close();
            } else controller.enqueue(encoder.encode(value));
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
