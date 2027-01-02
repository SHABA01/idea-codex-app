// src/App.jsx
import React, { Suspense, useEffect } from "react";
import { BrowserRouter as Router, Navigate, Routes, Route, useLocation } from "react-router-dom";

import LandingPage from "./pages/LandingPage";

import { LoaderProvider } from "./contexts/LoaderContext";
import { loadPage, loadPagesEarly } from "./utils/loadPage";

// import ProcessLoader from "./components/loaders/ProcessLoader";
// import SplashRouteWrapper from "./routes/SplashRouteWrapper";

// Each page loads when it is opened, so a phone on slow data gets only what it needs
const AuthPage = loadPage(() => import("./pages/AuthPage"));
const ChoiceModal = loadPage(() => import("./pages/ChoiceModal"));
const StudioPage = loadPage(() => import("./pages/Studio"));
const Gallery = loadPage(() => import("./pages/Gallery"));
const Recommended = loadPage(() => import("./pages/Recommended"));
const Trending = loadPage(() => import("./pages/Trending"));
const Templates = loadPage(() => import("./pages/Templates"));
const Extensions = loadPage(() => import("./pages/Extensions"));
const AITools = loadPage(() => import("./pages/AITools"));
const Dashboard = loadPage(() => import("./pages/dashboard/Dashboard"));
const Community = loadPage(() => import("./pages/Community"));
const Collab = loadPage(() => import("./pages/Collaborations"));
const Profile = loadPage(() => import("./pages/Profile"));
const Settings = loadPage(() => import("./pages/Settings"));
const PageNotFound = loadPage(() => import("./pages/PageNotFound"));
const AppLayout = loadPage(() => import("./layouts/AppLayout"));

// The checker used to be its own page. Testers still have links to it, with their code after the #
const OldCheckPage = () => (
  <Navigate replace to={{ pathname: "/studio", search: "?mode=grant-reviewer", hash: useLocation().hash }} />
);

const App = () => {
  useEffect(loadPagesEarly, []);

  return (
    <LoaderProvider>
      <Router>

        <Suspense fallback={null}>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth/:mode" element={<AuthPage />} />
          <Route path="/choice" element={<ChoiceModal />} />

          <Route path="/check" element={<OldCheckPage />} />

          {/* Internal app pages */}
          <Route element={<AppLayout />}>
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/market/gallery" element={<Gallery />} />
            <Route path="/market/recommended" element={<Recommended />} />
            <Route path="/market/trending" element={<Trending />} />
            <Route path="/tools/templates" element={<Templates />} />
            <Route path="/tools/extensions" element={<Extensions />} />
            <Route path="/tools/ai_tools" element={<AITools />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/community" element={<Community />} />
            <Route path="/collab" element={<Collab />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<PageNotFound />} />
        </Routes>
        </Suspense>

        {/* <ProcessLoader /> */}
      </Router>
    </LoaderProvider>
  );
};

export default App;
