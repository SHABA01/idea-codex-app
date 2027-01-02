/**
 * The Studio's forms: where a person writes down what they have decided. The
 * page, the AI routes and the export all read them from here.
 *
 * Field types: text (the default), choice, and list (items with fields of their own).
 */
const text = (id, label, hint) => ({ id, label, hint });
const choice = (id, label, options) => ({ id, label, options });
const list = (id, label, one, fields) => ({ id, label, one, fields });

const LEVELS = ["Low", "Medium", "High"];

export const forms = [
  {
    id: "idea",
    name: "Idea",
    icon: "fa-solid fa-lightbulb",
    hint: "The problem, your answer to it, and what makes it different",
    sections: [
      { title: "In short", fields: [text("name", "Name of the idea"), text("oneLine", "The idea in one sentence")] },
      {
        title: "The problem",
        fields: [
          text("problem", "What problem does it solve?"),
          text("pain", "How often does it happen, and how bad is it?"),
          text("alternatives", "What do people do about it today?"),
          text("proof", "How do you know it is real?", "People you asked, what you saw, what it cost them")
        ]
      },
      {
        title: "Your answer",
        fields: [
          text("solution", "How does your idea solve it?"),
          text("outcome", "What does the customer get in the end?"),
          text("difference", "What makes it different?"),
          text("limits", "What can it not do, or what does it cost you to do it this way?")
        ]
      }
    ]
  },
  {
    id: "customer",
    name: "Customer",
    icon: "fa-solid fa-bullseye",
    hint: "Who buys first, why they buy, and how it goes",
    sections: [
      {
        title: "Who they are",
        fields: [
          text("who", "Who is your first customer?", "One kind of person, in one place"),
          text("others", "Who else could buy later?"),
          text("job", "What are they trying to get done?"),
          text("frustration", "What frustrates them today?"),
          text("trigger", "What makes them decide to buy?")
        ]
      },
      {
        title: "How it goes",
        fields: [
          text("finds", "How do they find you?"),
          text("steps", "What do they do, step by step?"),
          text("stuck", "Where could they get stuck or give up?"),
          text("success", "How does it end when it goes well?")
        ]
      }
    ]
  },
  {
    id: "market",
    name: "Market",
    icon: "fa-solid fa-chart-line",
    hint: "Why now, and who you are up against",
    sections: [
      {
        title: "The market",
        fields: [
          text("size", "What do you know about the market?", "How many could buy, where they are, how they live"),
          choice("stage", "How old is this market?", ["New", "Growing", "Settled", "Shrinking"]),
          text("demand", "What is making more people want this?"),
          text("whyNow", "Why is now a good time, or a bad one?")
        ]
      },
      {
        title: "Competitors",
        fields: [
          list("competitors", "Competitors", "competitor", [
            text("name", "Who are they?"),
            choice("type", "What kind?", ["Does the same thing", "Does something close", "What people do instead"]),
            text("customers", "Who do they serve?"),
            text("strengths", "What do they do well?"),
            text("weaknesses", "Where do they fall short?"),
            text("difference", "How will you be different?")
          ])
        ]
      }
    ]
  },
  {
    id: "risks",
    name: "Risks",
    icon: "fa-solid fa-triangle-exclamation",
    hint: "What must be true, and what could go wrong",
    sections: [
      {
        title: "What must be true",
        fields: [
          list("assumptions", "Things you are assuming", "assumption", [
            text("assumption", "What must be true for this to work?"),
            choice("risk", "How bad is it if you are wrong?", ["Low", "Medium", "High", "It ends the idea"]),
            text("test", "How will you find out?")
          ])
        ]
      },
      {
        title: "What could go wrong",
        fields: [
          text("marketRisks", "With customers or the market"),
          text("executionRisks", "With building or running it"),
          text("legalRisks", "With the law, permits or rules"),
          text("plan", "What will you do about the biggest one?")
        ]
      },
      {
        title: "Where you stand",
        fields: [
          text("strengths", "Your strengths"),
          text("weaknesses", "Your weaknesses"),
          text("opportunities", "What could help you"),
          text("threats", "What could hurt you")
        ]
      }
    ]
  },
  {
    id: "plan",
    name: "Plan",
    icon: "fa-solid fa-route",
    hint: "The first version, what comes next, and how you will know it works",
    sections: [
      {
        title: "First version",
        fields: [
          text("core", "What one problem does the first version solve?"),
          list("features", "What goes in it", "part", [
            text("name", "What is it?"),
            text("detail", "Details"),
            choice("help", "How much does it help?", LEVELS),
            choice("effort", "How much work is it?", LEVELS)
          ]),
          text("leaveOut", "What will you leave out for now?"),
          text("proves", "What will it prove?")
        ]
      },
      {
        title: "Steps",
        fields: [
          text("now", "What happens first?"),
          text("next", "What comes after that?"),
          text("later", "And later?"),
          text("needs", "What does it depend on?", "People, permits, money, suppliers"),
          text("success", "How will you know it is working?")
        ]
      }
    ]
  },
  {
    id: "money",
    name: "Money",
    icon: "fa-solid fa-coins",
    hint: "How it earns, what you charge, and when people pay",
    sections: [
      {
        title: "How it earns",
        fields: [
          text("model", "What is the main way it earns?"),
          text("others", "Any other ways?"),
          text("price", "What will you charge, and how did you decide?"),
          text("when", "When does the customer pay?"),
          text("risks", "What could stop the money coming in?")
        ]
      }
    ]
  },
  {
    id: "pitch",
    name: "Pitch",
    icon: "fa-solid fa-person-chalkboard",
    hint: "Your story in the order you would tell it",
    sections: [
      {
        title: "Your story",
        fields: [
          text("opening", "How do you open?"),
          text("problem", "The problem"),
          text("solution", "Your answer"),
          text("market", "Who it is for, and how many there are"),
          text("difference", "Why you and not someone else"),
          text("progress", "What you have done so far"),
          text("model", "How it makes money"),
          text("risks", "The biggest risk, and your answer to it"),
          text("ask", "What you are asking for, and what happens next")
        ]
      }
    ]
  }
];

export const findForm = (id) => forms.find((form) => form.id === id);

export const fieldsOf = (form) => form.sections.flatMap((section) => section.fields);

const clean = (value) => (typeof value === "string" ? value.trim() : "");

const hasText = (field, item) => field.fields.some((f) => !f.options && clean(item[f.id]));

/** What was filled in, without blank fields and unfinished list items. */
export function filledIn(form, data) {
  const result = {};
  for (const field of fieldsOf(form)) {
    const value = data?.[field.id];
    if (!field.fields) {
      if (clean(value)) result[field.id] = value;
    } else {
      const items = (Array.isArray(value) ? value : []).filter((item) => hasText(field, item));
      if (items.length) result[field.id] = items;
    }
  }
  return result;
}

/** A plan's most useful and least costly parts come first. */
const worth = ({ help, effort }) => LEVELS.indexOf(help || "Medium") - LEVELS.indexOf(effort || "Medium");

/** The form as Markdown, for the chat, the AI and the export. */
export function formText(form, data) {
  const filled = filledIn(form, data);
  return fieldsOf(form)
    .filter((field) => filled[field.id])
    .flatMap((field) => {
      if (!field.fields) return [`**${field.label}**`, filled[field.id].trim()];
      const items = field.id === "features" ? [...filled.features].sort((a, b) => worth(b) - worth(a)) : filled[field.id];
      return items.flatMap((item, index) => {
        const [first, ...rest] = field.fields;
        return [
          `**${index + 1}. ${clean(item[first.id]) || "No name yet"}**`,
          ...rest.filter((f) => clean(item[f.id])).map((f) => `${f.label} ${clean(item[f.id])}`)
        ];
      });
    })
    .join("\n\n");
}

/** Adds `more` to what is there. Nothing already written is replaced. */
export function addTo(form, data, more) {
  const result = { ...data };
  for (const field of fieldsOf(form)) {
    const extra = more[field.id];
    if (!extra?.length) continue;
    const have = result[field.id];
    if (field.fields) {
      const same = (a, b) => field.fields.every((f) => clean(a[f.id]) === clean(b[f.id]));
      const kept = (have ?? []).filter((item) => hasText(field, item));
      result[field.id] = [...kept, ...extra.filter((item) => !kept.some((other) => same(item, other)))];
    } else if (!clean(have)) result[field.id] = extra;
    else if (!field.options && !have.includes(extra.trim())) result[field.id] = `${have.trimEnd()}\n${extra}`;
  }
  return result;
}

/* ---------- The 20 tools these forms replaced on 2 January 2027 ---------- */

const same = (form, ...ids) => Object.fromEntries(ids.map((id) => [id, `${form}.${id}`]));

// Which form and field each old field went to
const OLD_FIELDS = {
  "idea-builder": {
    ideaName: "idea.name", oneLiner: "idea.oneLine", problemDescription: "idea.problem", whoItAffects: "customer.who",
    currentAlternatives: "idea.alternatives", solutionDescription: "idea.solution", keyDifferentiator: "idea.difference",
    primaryValue: "idea.outcome", secondaryValue: "idea.outcome"
  },
  "problem-validator": {
    problemStatement: "idea.problem", affectedUsers: "customer.who", frequency: "idea.pain", severity: "idea.pain",
    currentAlternatives: "idea.alternatives", validationVerdict: "idea.proof"
  },
  "solution-mapper": {
    problemRecap: "idea.problem", coreSolution: "idea.solution", keyCapabilities: "idea.solution",
    constraints: "idea.limits", tradeoffs: "idea.limits"
  },
  "value-proposition": {
    customerProblem: "idea.problem", promisedOutcome: "idea.outcome", keyDifferentiator: "idea.difference",
    proofOrEvidence: "idea.proof", whyNow: "market.whyNow"
  },
  "target-audience": {
    primaryAudience: "customer.who", secondaryAudience: "customer.others", jobsToBeDone: "customer.job",
    painPoints: "customer.frustration", buyingTriggers: "customer.trigger"
  },
  "user-flow": {
    entryPoint: "customer.finds", coreSteps: "customer.steps", decisionPoints: "customer.steps",
    failurePaths: "customer.stuck", successEndState: "customer.success"
  },
  "market-snapshot": {
    targetCustomer: "customer.who", customerContext: "market.size", marketStage: "market.stage",
    demandDrivers: "market.demand", existingBehaviors: "idea.alternatives", whyNow: "market.whyNow"
  },
  "competitor-breakdown": { competitors: "market.competitors" },
  "assumption-test": { assumptions: "risks.assumptions" },
  "risk-register": {
    marketRisks: "risks.marketRisks", technicalRisks: "risks.executionRisks", executionRisks: "risks.executionRisks",
    legalOrComplianceRisks: "risks.legalRisks", mitigationPlan: "risks.plan"
  },
  swot: same("risks", "strengths", "weaknesses", "opportunities", "threats"),
  "mvp-scope": {
    coreProblem: "plan.core", mustHaveFeatures: "plan.features", excludedFeatures: "plan.leaveOut",
    successCriteria: "plan.success", assumptionsTested: "plan.proves"
  },
  "feature-prioritizer": { prioritizedFeatures: "plan.features", features: "plan.features" },
  roadmap: {
    phase1: "plan.now", phase2: "plan.next", phase3: "plan.later", dependencies: "plan.needs", successMilestones: "plan.success"
  },
  monetization: {
    primaryModel: "money.model", secondaryModels: "money.others", pricingLogic: "money.price",
    paymentTrigger: "money.when", risks: "money.risks"
  },
  "pitch-outline": {
    ...same("pitch", "opening", "problem", "solution", "market", "ask"), businessModel: "pitch.model"
  },
  "one-pager": {
    headline: "pitch.opening", problem: "pitch.problem", solution: "pitch.solution", targetMarket: "pitch.market",
    differentiation: "pitch.difference", tractionOrNextStep: "pitch.progress"
  },
  "executive-summary": {
    overview: "pitch.opening", problem: "pitch.problem", solution: "pitch.solution", market: "pitch.market",
    traction: "pitch.progress", businessModel: "pitch.model", risks: "pitch.risks", nextSteps: "pitch.ask"
  },
  "dashboard-summary": {
    idea: "pitch.opening", market: "pitch.market", traction: "pitch.progress", risks: "pitch.risks", nextSteps: "pitch.ask"
  }
};

const MAIN_FORM = {
  "idea-builder": "idea", "problem-validator": "idea", "solution-mapper": "idea", "value-proposition": "idea",
  "target-audience": "customer", "user-flow": "customer", "market-snapshot": "market", "competitor-breakdown": "market",
  "assumption-test": "risks", "risk-register": "risks", swot: "risks", "mvp-scope": "plan", "feature-prioritizer": "plan",
  roadmap: "plan", monetization: "money", "pitch-outline": "pitch", "one-pager": "pitch", "executive-summary": "pitch",
  "dashboard-summary": "pitch"
};

export const oldTools = Object.keys(MAIN_FORM);

export const currentTool = (id) => (Object.hasOwn(MAIN_FORM, id) ? MAIN_FORM[id] : id);

const STAGES = { emerging: "New", growing: "Growing", mature: "Settled", declining: "Shrinking" };
const KINDS = { direct: "Does the same thing", indirect: "Does something close", alternative: "What people do instead" };
const DANGER = { low: "Low", medium: "Medium", high: "High", critical: "It ends the idea" };
const level = (number) => LEVELS[number <= 3 ? 0 : number <= 7 ? 1 : 2];

const OLD_ITEMS = {
  "market.competitors": (c) => ({
    name: c.name, type: KINDS[c.type], customers: c.targetSegment, strengths: c.strengths, weaknesses: c.weaknesses,
    difference: c.differentiation
  }),
  "risks.assumptions": (a) => ({
    assumption: [a.assumption, a.category && a.category !== "market" && `(${a.category})`].filter(Boolean).join(" "),
    risk: DANGER[a.riskLevel], test: a.validationPlan
  }),
  "plan.features": (f) => ({
    name: f.name,
    detail: [f.description, f.reach && `Scores given before: reach ${f.reach}, impact ${f.impact}, confidence ${f.confidence}, effort ${f.effort}.`]
      .filter(Boolean).join(" "),
    help: level(f.impact), effort: level(f.effort)
  })
};

// Idea Builder saved its answers in groups, such as problem.description
const flat = (toolId, data) => {
  if (toolId !== "idea-builder" || !data.problem) return data;
  const { problem, solution, value, ...rest } = data;
  return {
    ...rest, ...value, problemDescription: problem.description, whoItAffects: problem.whoItAffects,
    currentAlternatives: problem.currentAlternatives, solutionDescription: solution?.description,
    keyDifferentiator: solution?.keyDifferentiator
  };
};

/** Moves what was written in an old tool into the new forms: { formId: data }. */
export function fromOldTool(toolId, data) {
  const fields = OLD_FIELDS[toolId];
  const result = {};
  for (const [key, value] of Object.entries(flat(toolId, data))) {
    if (!fields[key] || !value?.length) continue;
    const [formId, fieldId] = fields[key].split(".");
    const form = findForm(formId);
    const isList = Boolean(fieldsOf(form).find((field) => field.id === fieldId).fields);
    const items = Array.isArray(value) ? value.map(OLD_ITEMS[fields[key]]) : isList && [{ name: value }];
    const moved = items || (fields[key] === "market.stage" ? STAGES[value] : value);
    result[formId] = addTo(form, result[formId], { [fieldId]: moved });
  }
  return result;
}
