import { Routes, Route, Navigate } from "react-router-dom";

import { AppShell } from "@/components/app/app-shell";
import { ProtectedRoute } from "@/components/app/protected-route";

import LoginPage from "@/pages/login";
import ForgotPage from "@/pages/forgot";
import ResetPasswordPage from "@/pages/reset-password";
import VerifyEmailPage from "@/pages/verify-email";
import HomePage from "@/pages/home";
import CompaniesPage from "@/pages/companies";
import CompanyDetailPage from "@/pages/company-detail";
import FilingsPage from "@/pages/filings";
import SearchPage from "@/pages/search";
import CalendarPage from "@/pages/calendar";
import ActivityPage from "@/pages/activity";
import FinancialsPage from "@/pages/financials";
import WatchlistsPage from "@/pages/watchlists";
import ExportsPage from "@/pages/exports";
import AlertsPage from "@/pages/alerts";
import ResearchPage from "@/pages/research";
import SettingsPage from "@/pages/settings";
import PlansPage from "@/pages/plans";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot" element={<ForgotPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<HomePage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:cik" element={<CompanyDetailPage />} />
          <Route path="/filings" element={<FilingsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/financials" element={<FinancialsPage />} />
          <Route path="/watchlists" element={<WatchlistsPage />} />
          <Route path="/exports" element={<ExportsPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/research" element={<ResearchPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/plans" element={<PlansPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}
