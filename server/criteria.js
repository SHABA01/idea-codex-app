/**
 * The Tony Elumelu Foundation's published criteria and weights:
 * https://www.tonyelumelufoundation.org/faq-tef-entrepreneurship-programme-selection-process
 * (read 30 December 2026). What assessors look for is in our own words.
 */
export const criteria = [
  {
    id: "feasibility",
    label: "Feasibility",
    weight: 20,
    asks:
      "Are the product's features and benefits clear? Does it solve a problem in a new way or reach an untapped market? Will people pay for it? Can it create up to 10 jobs? Is it linked to a UN Sustainable Development Goal?"
  },
  {
    id: "market",
    label: "Market opportunity",
    weight: 25,
    asks:
      "Is the target customer defined, and the market big enough? Is there a price, a path to income, a workable marketing plan, and a clear position against named competitors? Are regulations understood?"
  },
  {
    id: "finance",
    label: "Financial understanding",
    weight: 10,
    asks:
      "Is the forecast realistic? Does the revenue logic hold? Do the costs cover what this type of business really spends? Is the break-even point sound? Is it clear what the money is for?"
  },
  {
    id: "scalability",
    label: "Scalability",
    weight: 30,
    asks:
      "Can it be repeated beyond the first community, then nationally and in other African countries? Are cultural, legal and supply barriers addressed? Can revenue grow faster than costs? Does the applicant want to scale?"
  },
  {
    id: "leadership",
    label: "Leadership and entrepreneurial skills",
    weight: 15,
    asks:
      "Has the applicant led people or managed resources before, with examples? Do they know their industry's challenges? Are they honest about skill gaps? Are the milestones ambitious but realistic?"
  }
];

export function overallScore(scores) {
  const total = criteria.reduce((sum, c) => sum + scores[c.id] * c.weight, 0);
  return Math.round(total / 100);
}
