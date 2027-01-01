// src/App.jsx
import React, { lazy, Suspense } from "react";
import { BrowserRouter as Router, Navigate, Routes, Route, useLocation } from "react-router-dom";

import LandingPage from "./pages/LandingPage";

import { LoaderProvider } from "./contexts/LoaderContext";
import { AppAccessProvider } from "./contexts/AppAccessContext";

// import ProcessLoader from "./components/loaders/ProcessLoader";
// import SplashRouteWrapper from "./routes/SplashRouteWrapper";

// Each page loads when it is opened, so a phone on slow data gets only what it needs
const AuthPage = lazy(() => import("./pages/AuthPage"));
const ChoiceModal = lazy(() => import("./pages/ChoiceModal"));
const StudioPage = lazy(() => import("./pages/Studio"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Recommended = lazy(() => import("./pages/Recommended"));
const Trending = lazy(() => import("./pages/Trending"));
const Templates = lazy(() => import("./pages/Templates"));
const Extensions = lazy(() => import("./pages/Extensions"));
const AITools = lazy(() => import("./pages/AITools"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const Community = lazy(() => import("./pages/Community"));
const Collab = lazy(() => import("./pages/Collaborations"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const PageNotFound = lazy(() => import("./pages/PageNotFound"));
const AppLayout = lazy(() => import("./layouts/AppLayout"));

// The checker used to be its own page. Testers still have links to it, with their code after the #
const OldCheckPage = () => (
  <Navigate replace to={{ pathname: "/studio", search: "?mode=grant-reviewer", hash: useLocation().hash }} />
);

const App = () => {
  return (
    <LoaderProvider>
      <AppAccessProvider>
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
      </AppAccessProvider>
    </LoaderProvider>
  );
};

export default App;
