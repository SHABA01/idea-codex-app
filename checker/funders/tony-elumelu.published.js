import { getPage, plainText } from "../page.js";

/**
 * How to read the Tony Elumelu Foundation's criteria page, and what it said
 * when it was last read by a person. Change `criteria` and `scoreBands` here
 * only together with tony-elumelu.js.
 */

const SITE = "https://www.tonyelumelufoundation.org";
const PAGE = `${SITE}/faq-tef-entrepreneurship-programme-selection-process`;

// Papers the foundation has offered to the firms that review applications
const KNOWN_DOCUMENTS = [
  "2026-tef-application-review-rfp",
  "tef-2027-third-party-consultant-rfp",
  "rfp-third-party-monitoring-and-impact-evaluation-2025"
];

const between = (text, from, to) => {
  const start = text.indexOf(from);
  const end = text.indexOf(to, start);
  return start < 0 || end < 0 ? "" : text.slice(start, end);
};

const bullets = (text) =>
  text
    .split("•")
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean);

export default {
  criteria: [
    {
      label: "Feasibility",
      weight: 20,
      questions: [
        "Has this entrepreneur defined the features and benefits of his/her product/service?",
        "Is this business solving a problem in a new way that could lead to improved efficiencies, benefits to customers, etc.?",
        "Is this business tapping into a new market that no one else has been able to reach or solving a problem no one else has addressed?",
        "Is this business practical - will people be willing to pay for this product or service?",
        "Does this business have the capacity to create jobs for up to 10 people?",
        "Has this entrepreneur aligned their business to at least one Sustainable Development Goal?"
      ]
    },
    {
      label: "Market Opportunity",
      weight: 25,
      questions: [
        "Has this entrepreneur defined the target market or market segments for his/her product/service?",
        "Is the market for this product/service sizeable enough to justify investment in this business?",
        "Has this entrepreneur set price?",
        "Has this entrepreneur sufficiently described how his/her business will generate income, and earn profits?",
        "Has this entrepreneur provided a workable marketing or advertising strategy for his/her product/service?",
        "Has this entrepreneur positioned his/her product/service favorably against competitors?"
      ]
    },
    {
      label: "Financial Understanding",
      weight: 10,
      questions: [
        "Is the financial forecast for this business realistic/based on reasonable assumptions?",
        "Does the logic for making money (revenue) in this business add up?",
        "Based on the type of business identified, does the current expense reflect all the possible operating costs associated with running this business?",
        "Does the break-even revenue/volume reflect the time value of the invested cash/cash to be invested, given the price of the product involved?"
      ]
    },
    {
      label: "Scalability",
      weight: 30,
      questions: [
        "Can this business model/idea be replicated outside this entrepreneur's immediate community/current market?",
        "Will this business be able to surmount cultural barriers to enable it to expand to other geographies within Africa?",
        "Will this business be able to surmount legal/regulatory barriers to enable it to expand to other geographies within Africa?",
        "Will this business have adequate access to raw materials (if applicable) or critical skills if it decides to expand beyond its current market?",
        "Will this business be able to multiply its revenue (increase production, service lines, etc.) while keeping expenses as low as possible?",
        "Are there opportunities for this business to use automation (technology) to improve margins and reduce operational costs?",
        "Has this entrepreneur demonstrated a desire to scale his/her capability?"
      ]
    },
    {
      label: "Leadership & Entrepreneurial Skills",
      weight: 15,
      questions: [
        "Has this entrepreneur demonstrated the ability to influence, lead or motivate people in any capacity?",
        "Has this entrepreneur demonstrated ability to manage resources (time, money, materials)?",
        "Is this entrepreneur's desired impact in line with the TEF's goal of increasing jobs, building businesses and creating wealth across Africa?",
        "Do the outlined business challenges show a true understanding of the industry this entrepreneur is operating in?",
        "Has this entrepreneur honestly identified his/her skill gaps as areas to learn about?",
        "Are the current and next milestones demonstrative of a desire for accelerated but realistic progress of his/her business?"
      ]
    }
  ],

  scoreBands:
    "Score Band: 90-100 Ranking Very High Scoring standard • Business or idea is a game changing one, very innovative, and meets the 3 criteria below: • Sound and well-articulated revenue model • Sound and well-articulated marketing model (target market, competition, product differentiation) • Clearly demonstrated leadership skills and experience of applicant Score Band: 80-89 Ranking High Scoring standard • Business or idea is a game changing one, very innovative, and meets the 3 criteria below: Score Band: 70-79 Ranking Medium High Scoring standard • Business is a regular entrepreneurship (teaching, tutoring, farming, sales, fashion design, etc.) that has a well-articulated revenue model and marketing model, and in which the leadership/entrepreneurship skills of applicants are clearly demonstrated (meets all 3 criteria) OR • Business is a game-changing one that has not articulated a sound revenue model, sound marketing model or demonstrated the applicant's leadership & entrepreneurship abilities (missing 2 of the 3 criteria) Score Band: 60-69 Ranking MEDIUM LOW BAND 1 Scoring standard • Business is a regular entrepreneurship (similar to 70-79% bracket), but has either not articulated a sound revenue model or marketing model, or demonstrated the applicant's leadership & entrepreneurship abilities (missing 1 of the 3 criteria) • Business is a game-changing one that has not articulated a sound revenue model, a sound marketing model or demonstrated the applicant's leadership & entrepreneurship abilities (missing all of the 3 criteria) Score Band: 50-59 Ranking MEDIUM LOW BAND 2 Scoring standard • Business is a regular entrepreneurship, but application had severe information gaps or displayed poor familiarity of applicant with industry Score Band: 31-49 Ranking LOW Scoring standard • Generic business with insufficient information to justify the need for investment or applicant's familiarity with the industry. Score Band: 0-30 Ranking VERY LOW Scoring standard • Applicant was incoherent - it was difficult to understand what the business idea was about • Applicant left key information fields blank",

  /**
   * The page as visitors see it, and the copy the website keeps behind it.
   * Null when the foundation has taken the page down.
   */
  async read() {
    const slug = PAGE.split("/").at(-1);
    const [copy] = await getPage(`${SITE}/wp-json/wp/v2/pages?slug=${slug}&_fields=content,modified_gmt`, "json");
    if (!copy) return null;
    const page = await getPage(PAGE);
    const copies = [plainText(page), plainText(copy.content.rendered)];
    copies.editedAt = `${copy.modified_gmt}Z`;
    return copies;
  },

  parse(text) {
    const table = between(text, "Criterion:", "All entrepreneur applications are scored");
    const scoreBands = between(text, "Score Band:", "Each application is screened").trim();
    const criteria = table
      .split("Criterion:")
      .slice(1)
      .map((part) => {
        const [, label, weight, questions] =
          part.match(/^([^•]+)•.*?\bWeight\s*(\d+)\s*%\s*What this means to us(.*)$/) ?? [];
        return label && { label: label.trim(), weight: Number(weight), questions: bullets(questions) };
      });
    return criteria.length && criteria.every(Boolean) && scoreBands ? { criteria, scoreBands } : null;
  },

  async findNewDocuments() {
    const page = await getPage(`${SITE}/get-involved`);
    const names = [...page.matchAll(/\/downloads\/([a-z0-9_-]+)/gi)].map((match) => match[1].toLowerCase());
    return [...new Set(names)].filter(
      (name) => /review|consultant|selection|criteria|evaluation/.test(name) && !KNOWN_DOCUMENTS.includes(name)
    );
  }
};
