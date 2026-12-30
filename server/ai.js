import Anthropic from "@anthropic-ai/sdk";

/**
 * Shared by every AI route: who may use it, how Claude is called, and what
 * the user sees when something goes wrong. Nothing here stores or logs what
 * people write.
 */

// The checker scores real applications, so it gets the stronger model. The
// thinking modes get the low-cost one, so that a chat costs very little.
const checkModel = () => process.env.CHECK_MODEL || "claude-opus-5-6";
const thinkModel = () => process.env.THINK_MODEL || "claude-haiku-5-5";

// If the first model declines a request, the API retries it on another one.
// Haiku models have no such second model and must not be sent this.
const FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default"
};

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

export function assertAccess(request) {
  const codes = (process.env.TESTER_CODES || "")
    .split(",")
    .map((code) => code.trim().toLowerCase())
    .filter(Boolean);

  if (!codes.length || !process.env.ANTHROPIC_API_KEY) {
    throw new UserError(503, "not_configured", "The AI is not switched on yet.");
  }

  const given = decode(request.headers.get("x-tester-code") || "").trim().toLowerCase();
  if (!codes.includes(given)) {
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

let client;

export function streamClaude({ task, system, messages, effort, maxTokens, format, signal }) {
  client ??= new Anthropic();
  const model = task === "check" ? checkModel() : thinkModel();
  return client.beta.messages.stream(
    {
      ...(!model.includes("haiku") && FALLBACK),
      model,
      max_tokens: maxTokens,
      system,
      messages,
      output_config: { effort, ...(format && { format }) }
    },
    { signal }
  );
}

export const declined = () =>
  new UserError(422, "declined", "The AI declined to answer that. Try wording it differently.");

export function toUserError(error) {
  if (error instanceof UserError) return error;

  // Name and status only: messages can repeat what the person wrote
  console.error("AI request failed:", error?.name, error?.status ?? "");

  if (error instanceof Anthropic.RateLimitError) {
    return new UserError(429, "busy", "The AI is busy. Please try again in a minute.");
  }
  if (
    error instanceof Anthropic.AuthenticationError ||
    error instanceof Anthropic.PermissionDeniedError
  ) {
    return new UserError(503, "not_configured", "The AI key is not working.");
  }
  return new UserError(502, "ai_failed", "The AI could not answer. Please try again.");
}

export function errorResponse(error) {
  const { status, code, message } = toUserError(error);
  return Response.json({ error: { code, message } }, { status });
}
