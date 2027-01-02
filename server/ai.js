/**
 * Shared by every AI route: who may use it, how the AI is called, and what
 * the user sees when something goes wrong. Nothing here stores or logs what
 * people write.
 *
 * The AI is an open model run by Cloudflare Workers AI. Its free plan gives a
 * daily allowance and then stops until 00:00 UTC, so it can't run up a bill.
 */

const DEFAULT_MODEL = "@cf/openai/gpt-oss-120b";

const baseUrl = () =>
  process.env.AI_BASE_URL ||
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/v1`;

export class UserError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Browsers send the code URL-encoded, because headers can't hold every character
const decode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
};

export const givenCode = (request) =>
  decode(request.headers.get("x-tester-code") || "").trim().toLowerCase();

export function assertAccess(request) {
  // The owner's code opens the AI too
  const codes = `${process.env.TESTER_CODES || ""},${process.env.OWNER_CODE || ""}`
    .split(",")
    .map((code) => code.trim().toLowerCase())
    .filter(Boolean);

  if (!codes.length || !process.env.CLOUDFLARE_API_TOKEN || !process.env.CLOUDFLARE_ACCOUNT_ID) {
    throw new UserError(503, "not_configured", "The AI is not switched on yet.");
  }

  if (!codes.includes(givenCode(request))) {
    throw new UserError(401, "bad_code", "That tester code is not valid.");
  }
}

export async function readJson(request) {
  try {
    const body = await request.json();
    if (body && typeof body === "object") return body;
  } catch {
    // falls through
  }
  throw new UserError(400, "bad_request", "The request could not be read.");
}

async function failure(response) {
  const body = await response.json().catch(() => null);
  const code = body?.errors?.[0]?.code;
  // Codes and status only: messages can repeat what the person wrote
  console.error("AI request failed:", response.status, code ?? "");

  if (code === 3036) {
    return new UserError(
      429,
      "daily_limit",
      "Today's free AI allowance is used up. It starts again at 1 a.m. Nigerian time."
    );
  }
  if (response.status === 429) {
    return new UserError(429, "busy", "The AI is busy. Please try again in a minute.");
  }
  if (response.status === 401 || response.status === 403) {
    return new UserError(503, "not_configured", "The AI key is not working.");
  }
  return new UserError(502, "ai_failed", "The AI could not answer. Please try again.");
}

async function callAI({ system, messages, maxTokens, extras, signal, stream }) {
  const post = (options) =>
    fetch(`${baseUrl()}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || DEFAULT_MODEL,
        messages: [{ role: "system", content: system }, ...messages],
        max_tokens: maxTokens,
        stream,
        ...options
      }),
      signal
    });

  let response = await post(extras);
  // Not every model accepts the optional settings, so try once without them
  if (response.status === 400) response = await post();
  if (!response.ok) throw await failure(response);
  return response;
}

/** One complete JSON answer that follows `schema`. The caller must still check it. */
export async function askForJson({ system, messages, schema, maxTokens, effort, temperature, signal }) {
  const response = await callAI({
    system: `${system}\n\nAnswer with one JSON object and nothing else. It must follow this JSON Schema:\n${JSON.stringify(schema)}`,
    messages,
    maxTokens,
    extras: {
      reasoning_effort: effort,
      temperature,
      response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } }
    },
    signal,
    stream: false
  });
  const content = (await response.json()).choices?.[0]?.message?.content;
  if (content && typeof content === "object") return content;
  try {
    return JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
  } catch {
    return null;
  }
}

/** Yields the words of an answer as they arrive, without the model's private reasoning. */
export async function* streamText({ system, messages, maxTokens, effort, signal }) {
  const response = await callAI({
    system,
    messages,
    maxTokens,
    extras: { reasoning_effort: effort },
    signal,
    stream: true
  });

  let buffer = "";
  for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
    buffer += chunk;
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      const data = line.startsWith("data:") && line.slice(5).trim();
      if (!data) continue;
      if (data === "[DONE]") return;
      const text = JSON.parse(data).choices?.[0]?.delta?.content;
      if (text) yield text;
    }
  }
}

export function toUserError(error) {
  if (error instanceof UserError) return error;
  console.error("AI request failed:", error?.name);
  return new UserError(502, "ai_failed", "The AI could not answer. Please try again.");
}

export function errorResponse(error) {
  const { status, code, message } = toUserError(error);
  return Response.json({ error: { code, message } }, { status });
}
