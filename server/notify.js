import { checkForUpdate } from "../checker/updates.js";
import funder from "../checker/funders/tony-elumelu.js";
import published from "../checker/funders/tony-elumelu.published.js";

const MESSAGES = {
  drastic: {
    subject: "Your approval is needed: big change to the criteria",
    intro: `The ${funder.name} has made a big change to its criteria. IdeaCodex still scores with the old ones until you approve. Answer in your IdeaCodex project on Claude.`
  },
  updated: {
    subject: "Criteria updated",
    intro: `The ${funder.name} changed its criteria. The change passed every check, so IdeaCodex now uses it. You do not need to do anything.`
  }
};

/**
 * Vercel runs this once a week. It emails the owner about a change, through
 * Resend's free plan. Anyone can open this address, so it reveals nothing and
 * takes no input, and the same news can't be sent twice in one day.
 */
export async function handleNotify() {
  const { RESEND_API_KEY, OWNER_EMAIL } = process.env;
  if (!RESEND_API_KEY || !OWNER_EMAIL) return new Response(null, { status: 204 });

  const { status, changes } = await checkForUpdate(funder, published);
  const message = MESSAGES[status];
  if (!message) return new Response(null, { status: 204 });

  const list = changes.map((change) => `- ${change}`).join("\n");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `criteria-${funder.id}-${status}-${new Date().toISOString().slice(0, 10)}`
    },
    body: JSON.stringify({
      from: "IdeaCodex <onboarding@resend.dev>",
      to: OWNER_EMAIL,
      subject: `IdeaCodex: ${message.subject}`,
      text: `${message.intro}\n\nWhat changed:\n${list}\n\nThe foundation's page: ${funder.sources[0].url}`
    })
  });
  if (!response.ok) console.error("Email not sent:", response.status);
  return new Response(null, { status: response.ok ? 204 : 502 });
}
