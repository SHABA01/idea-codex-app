// src/pages/dashboard/dashboardConfig.js

export const dashboardConfig = [
  /* ================= OVERVIEW ================= */

  {
    section: "overview",
    title: "Overview",
    widgets: [
      {
        id: "stats",
        title: "Stats",
        component: "stats"
      },
      {
        id: "activity",
        title: "Activity",
        component: "activity"
      }
    ]
  },

  /* ================= CREATION ================= */

  {
    section: "creation",
    title: "Creation",
    widgets: [
      {
        id: "ideastudio",
        title: "Idea Studio",
        component: "ideastudio"
      }
    ]
  },

  /* ================= PERFORMANCE ================= */

  {
    section: "performance",
    title: "Performance",
    widgets: [
      {
        id: "performance",
        title: "Performance Trends",
        component: "performance"
      },
      {
        id: "earnings",
        title: "Earnings",
        component: "earnings"
      }
    ]
  },

  /* ================= COLLABORATION ================= */

  {
    section: "collaboration",
    title: "Collaboration",
    widgets: [
      {
        id: "collaborations",
        title: "Collaborations",
        component: "collaborations"
      }
    ]
  },

  /* ================= INSIGHTS ================= */

  {
    section: "insights",
    title: "Insights",
    widgets: [
      {
        id: "insights",
        title: "AI Insights",
        component: "insights"
      }
    ]
  }
];
