import IdeaBuilderTool from "./idea-builder/IdeaBuilderTool";
import ProblemValidatorTool from "./problem-validator/ProblemValidatorTool";
import SolutionMapperTool from "./solution-mapper/SolutionMapperTool";
import ValuePropositionTool from "./value-proposition/ValuePropositionTool";
import TargetAudienceTool from "./target-audience/TargetAudienceTool";
import MarketSnapshotTool from "./market-snapshot/MarketSnapshotTool";
import CompetitorBreakdownTool from "./competitor-breakdown/CompetitorBreakdownTool";
import SWOTTool from "./swot/SWOTTool";
import AssumptionTestTool from "./assumption-test/AssumptionTestTool";
import RiskRegisterTool from "./risk-register/RiskRegisterTool";
import FeaturePrioritizerTool from "./feature-prioritizer/FeaturePrioritizerTool";
import MVPScopeTool from "./mvp-scope/MVPScopeTool";
import RoadmapTool from "./roadmap/RoadmapTool";
import UserFlowTool from "./user-flow/UserFlowTool";
import MonetizationTool from "./monetization/MonetizationTool";
import PitchOutlineTool from "./pitch-outline/PitchOutlineTool";
import OnePagerTool from "./one-pager/OnePagerTool";
import ExecutiveSummaryTool from "./executive-summary/ExecutiveSummaryTool";
import ExportTool from "./export/ExportTool";
import DashboardSummaryTool from "./dashboard-summary/DashboardSummaryTool";

const toolRegistry = [
  {
    id: "idea-builder",
    name: "Idea Builder",
    icon: "fa-solid fa-lightbulb",
    Component: IdeaBuilderTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "problem-validator",
    name: "Problem Validator",
    icon: "fa-solid fa-circle-question",
    Component: ProblemValidatorTool,
    runtimeStatus: "BETA"
  },

  {
    id: "solution-mapper",
    name: "Solution Mapper",
    icon: "fa-solid fa-diagram-project",
    Component: SolutionMapperTool,
    runtimeStatus: "BETA"
  },

  {
    id: "value-proposition",
    name: "Value Proposition",
    icon: "fa-solid fa-gem",
    Component: ValuePropositionTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "target-audience",
    name: "Target Audience",
    icon: "fa-solid fa-bullseye",
    Component: TargetAudienceTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "market-snapshot",
    name: "Market Snapshot",
    icon: "fa-solid fa-chart-line",
    Component: MarketSnapshotTool,
    runtimeStatus: "EXPERIMENTAL"
  },

  {
    id: "competitor-breakdown",
    name: "Competitor Breakdown",
    icon: "fa-solid fa-chess",
    Component: CompetitorBreakdownTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "swot",
    name: "SWOT Generator",
    icon: "fa-solid fa-table-cells",
    Component: SWOTTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "assumption-test",
    name: "Assumption Test",
    icon: "fa-solid fa-flask",
    Component: AssumptionTestTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "risk-register",
    name: "Risk Register",
    icon: "fa-solid fa-triangle-exclamation",
    Component: RiskRegisterTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "feature-prioritizer",
    name: "Feature Prioritizer",
    icon: "fa-solid fa-list-check",
    Component: FeaturePrioritizerTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "mvp-scope",
    name: "MVP Scope",
    icon: "fa-solid fa-box-open",
    Component: MVPScopeTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "roadmap",
    name: "Roadmap",
    icon: "fa-solid fa-route",
    Component: RoadmapTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "user-flow",
    name: "User Flow",
    icon: "fa-solid fa-arrows-turn-right",
    Component: UserFlowTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "monetization",
    name: "Monetization",
    icon: "fa-solid fa-coins",
    Component: MonetizationTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "pitch-outline",
    name: "Pitch Outline",
    icon: "fa-solid fa-person-chalkboard",
    Component: PitchOutlineTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "one-pager",
    name: "One Pager",
    icon: "fa-solid fa-file-lines",
    Component: OnePagerTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "executive-summary",
    name: "Executive Summary",
    icon: "fa-solid fa-briefcase",
    Component: ExecutiveSummaryTool,
    runtimeStatus: "STABLE"
  },

  {
    id: "export",
    name: "Export",
    icon: "fa-solid fa-file-export",
    Component: ExportTool,
    insertable: false, // downloads files, so it adds nothing to the canvas
    runtimeStatus: "STABLE"
  },

  {
    id: "dashboard-summary",
    name: "Dashboard Summary",
    icon: "fa-solid fa-gauge-high",
    Component: DashboardSummaryTool,
    runtimeStatus: "STABLE"
  }
];

export default toolRegistry;