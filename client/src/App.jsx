import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PageLoader from "./components/PageLoader.jsx";
import { useAuth } from "./context/auth.js";
import Homepage from "./pages/Homepage.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import Breathe from "./pages/Breathe.jsx";
import Crisis from "./pages/Crisis.jsx";
import FAQ from "./pages/FAQ.jsx";
import Blogs from "./pages/Blogs.jsx";
import BlogDetail from "./pages/BlogDetail.jsx";
import MentalHealthDirectory from "./pages/MentalHealthDirectory.jsx";
import CenterDetail from "./pages/CenterDetail.jsx";
import Resources from "./pages/Resources.jsx";
import Notifications from "./pages/Notifications.jsx";
import SelfCheck from "./pages/SelfCheck.jsx";
import Sessions from "./pages/Sessions.jsx";
import ProgramDetail, { ProgramList } from "./pages/Programs.jsx";
import Forum from "./pages/Forum.jsx";
import Journal from "./pages/Journal.jsx";
import SafetyPlan from "./pages/SafetyPlan.jsx";
import Profile from "./pages/Profile.jsx";
import NotFound from "./pages/NotFound.jsx";

// Chart-heavy and admin-only pages load on demand.
const Insights = lazy(() => import("./pages/Insights.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement.jsx"));
const Moderation = lazy(() => import("./pages/admin/Moderation.jsx"));
const Analytics = lazy(() => import("./pages/admin/Analytics.jsx"));
const ManageCenters = lazy(() => import("./pages/admin/ManageCenters.jsx"));
const ManageBlogs = lazy(() => import("./pages/admin/ManageBlogs.jsx"));
const ManageResources = lazy(() => import("./pages/admin/ManageResources.jsx"));
const AuditLog = lazy(() => import("./pages/admin/AuditLog.jsx"));

function Landing() {
  const { user, status } = useAuth();
  if (status === "loading") return <PageLoader />;
  return user ? <Home /> : <Homepage />;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          {/* Public */}
          <Route index element={<Landing />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="crisis" element={<Crisis />} />
          <Route path="breathe" element={<Breathe />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="blogs" element={<Blogs />} />
          <Route path="blogs/:id" element={<BlogDetail />} />
          <Route path="directory" element={<MentalHealthDirectory />} />
          <Route path="directory/:id" element={<CenterDetail />} />
          <Route path="resources" element={<Resources />} />
          {/* Old links */}
          <Route path="cardprofile/:id" element={<Navigate to="/directory" replace />} />
          <Route path="streaks" element={<Navigate to="/insights" replace />} />
          <Route path="admin/dashboard" element={<Navigate to="/admin" replace />} />

          {/* Any logged-in user */}
          <Route element={<ProtectedRoute />}>
            <Route path="insights" element={<Insights />} />
            <Route path="journal" element={<Journal />} />
            <Route path="forum" element={<Forum />} />
            <Route path="safety-plan" element={<SafetyPlan />} />
            <Route path="profile" element={<Profile />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="self-check" element={<SelfCheck />} />
            <Route path="sessions" element={<Sessions />} />
            <Route path="programs" element={<ProgramList />} />
            <Route path="programs/:id" element={<ProgramDetail />} />
          </Route>

          {/* Writers */}
          <Route element={<ProtectedRoute roles={["admin", "counselor"]} />}>
            <Route path="manage/blogs" element={<ManageBlogs />} />
          </Route>

          {/* Admins */}
          <Route path="admin" element={<ProtectedRoute roles={["admin"]} />}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="moderation" element={<Moderation />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="centers" element={<ManageCenters />} />
            <Route path="resources" element={<ManageResources />} />
            <Route path="audit" element={<AuditLog />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
