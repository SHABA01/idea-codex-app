/**
 * The Tony Elumelu Foundation's published criteria and weights:
 * https://www.tonyelumelufoundation.org/faq-tef-entrepreneurship-programme-selection-process
 * (read 30 December 2026). What assessors look for is in our own words.
 */
export default {
  id: "tony-elumelu",
  assesses: "early-stage business grant applications in Africa",
  criteria: [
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
  ],
  scoreMeanings: `- 90 to 100: game-changing, with a sound revenue model, sound marketing and proven leadership.
- 80 to 89: strong and innovative, with small gaps.
- 70 to 79: a solid ordinary business with everything in place, or an innovative one with gaps.
- 60 to 69: an ordinary business with one important part missing.
- 50 to 59: serious information gaps or weak knowledge of the industry.
- 31 to 49: generic, without enough information to justify investment.
- 0 to 30: incoherent, or the topic is not covered.`
};
