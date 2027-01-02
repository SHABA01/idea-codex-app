// Items marked comingSoon have no real page yet, so the menu leaves them out.
// Remove the mark when the page is ready.
const sidebarConfig = [
  /* ================= CORE ================= */

  {
    id: "dashboard",
    label: "Dashboard",
    icon: "fa-solid fa-chart-line",
    path: "/dashboard"
  },

  {
    id: "studio",
    label: "Idea Studio",
    icon: "fa-solid fa-pen-nib",
    path: "/studio"
  },

  {
    id: "workspace",
    comingSoon: true,
    label: "Workspace",
    icon: "fa-solid fa-briefcase",
    path: "/workspace"
  },

  {
    id: "community",
    comingSoon: true,
    label: "Community",
    icon: "fa-solid fa-users",
    path: "/community"
  },

  {
    id: "collaborations",
    comingSoon: true,
    label: "Collaborations",
    icon: "fa-solid fa-user-group",
    path: "/collab"
  },

  {
    id: "profile",
    comingSoon: true,
    label: "Profile",
    icon: "fa-solid fa-id-badge",
    path: "/profile"
  },

  {
    id: "app-builder",
    comingSoon: true,
    label: "App Builder",
    icon: "fa-solid fa-cubes",
    path: "/app-builder"
  },

  {
    id: "settings",
    comingSoon: true,
    label: "Settings",
    icon: "fa-solid fa-gear",
    path: "/settings"
  },

  {
    id: "support",
    comingSoon: true,
    label: "Support",
    icon: "fa-solid fa-headset",
    path: "/support"
  },

  /* ================= MARKETPLACE ================= */

  {
    section: "marketplace",
    comingSoon: true,
    title: "Marketplace",
    dropdown: true,
    children: [
      {
        id: "market-gallery",
        label: "Gallery",
        icon: "fa-solid fa-store",
        path: "/market/gallery"
      },
      {
        id: "market-for-you",
        label: "For You",
        icon: "fa-solid fa-wand-magic-sparkles",
        path: "/market/recommended"
      },
      {
        id: "market-trending",
        label: "Trending",
        icon: "fa-solid fa-fire",
        path: "/market/trending"
      }
    ]
  },

  /* ================= TOOLS HUB ================= */

  {
    section: "tools",
    comingSoon: true,
    title: "Tools Hub",
    dropdown: true,
    children: [
      {
        id: "tools-templates",
        label: "Templates",
        icon: "fa-solid fa-layer-group",
        path: "/tools/templates"
      },
      {
        id: "tools-extensions",
        label: "Extensions",
        icon: "fa-solid fa-puzzle-piece",
        path: "/tools/extensions"
      },
      {
        id: "tools-ai",
        label: "AI Tools",
        icon: "fa-solid fa-robot",
        path: "/tools/ai_tools"
      }
    ]
  },

  /* ================= MENTORS ================= */

  {
    section: "mentors",
    comingSoon: true,
    title: "Mentors",
    dropdown: true,
    children: [
      {
        id: "mentor-ai",
        label: "AI",
        icon: "fa-solid fa-brain",
        path: "/mentors/ai"
      },
      {
        id: "mentor-human",
        label: "Human",
        icon: "fa-solid fa-chalkboard-user",
        path: "/mentors/human"
      }
    ]
  }
];

export default sidebarConfig;
