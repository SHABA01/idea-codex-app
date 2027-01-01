/**
 * The Tony Elumelu Foundation publishes two tables, and does not say which one
 * it will use in 2027. `criteria` is the one on its FAQ page. `checklist` is
 * the one it gave the firms that reviewed the 2025 and 2026 applications.
 * What assessors look for is in our own words.
 */
export default {
  id: "tony-elumelu",
  name: "Tony Elumelu Foundation",
  sources: [
    {
      id: "faq",
      title: "Selection criteria and weights",
      url: "https://www.tonyelumelufoundation.org/faq-tef-entrepreneurship-programme-selection-process",
      readOn: "2027-01-01",
      section: { from: "criterion: feasibility", to: "each application is screened" },
      sha256: "1585c6400b83f3e37cd32090d97b24e4293dc64a1c440fe38722bb2533aaa151"
    },
    {
      id: "review-2026",
      title: "Brief for the firms that reviewed 2026 applications",
      url: "https://www.tonyelumelufoundation.org/wp-content/uploads/dlm_uploads/2025/10/2026-TEF-APPLICATION-REVIEW-RFP.pdf",
      readOn: "2027-01-01",
      sha256: "51118fa9c032cd01e4128c5317707ae50de834b605e9f890dee84126d7cc1d99"
    }
  ],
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
- 0 to 30: incoherent, or the topic is not covered.`,
  checklist: {
    source: "review-2026",
    title: "The 2026 reviewers' yes or no questions",
    groups: [
      {
        label: "Elevator pitch",
        weight: 20,
        questions: [
          { id: "offer_clear", text: "Is the product or service clearly defined?" },
          { id: "commitment", text: "Do passion and commitment show?" }
        ]
      },
      {
        label: "Problem solved",
        weight: 30,
        questions: [
          { id: "meets_need", text: "Is it clear how this meets a real demand?" },
          { id: "practical", text: "Is the business practical?" },
          { id: "will_pay", text: "Will people pay for it?" },
          { id: "jobs", text: "Can it create jobs or wealth?" }
        ]
      },
      {
        label: "Wow us",
        weight: 20,
        questions: [
          { id: "original", text: "Is the idea shown to be unique, original and new?" },
          { id: "target_market", text: "Is the target market defined?" }
        ]
      },
      {
        label: "Leadership and entrepreneurial skills",
        weight: 30,
        questions: [
          { id: "mobilised", text: "Are there details of bringing people and resources together?" },
          { id: "experience", text: "Are experience and technical skill stated?" },
          { id: "lessons", text: "Are lessons from past experience explained?" }
        ]
      }
    ]
  }
};
