import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { AgentLauncherPage } from "./pages/agent-launcher-page";
import { AuthPage, ForgotPasswordPage, ResetPasswordPage } from "./pages/auth-page";
import { LandingPage } from "./pages/landing-page";
import { MediaStudioPage } from "./pages/media-studio-page";
import { PricingPage } from "./pages/pricing-page";
import { AppShell } from "./components/app-shell";
import { SettingsPage } from "./pages/settings-page";
import { NoticesPage } from "./pages/notices-page";
import { AdminNoticesPage } from "./pages/admin-notices-page";
import { AdminAnalyticsPage } from "./pages/admin-analytics-page";
import { AdminCodesPage } from "./pages/admin-codes-page";

const AgentPage = lazy(async () => ({
  default: (await import("./pages/agent-page")).AgentPage,
}));

export function App() {
  return (
    <Suspense
      fallback={
        <div
          className="aim-launcher route-state fullscreen"
          style={{
            background:
              "radial-gradient(ellipse at 80% 20%, rgba(125, 84, 218, 0.22), transparent 36%), linear-gradient(135deg, #080b20 0%, #11132f 55%, #0a1026 100%)",
            color: "#f8f7ff",
          }}
        >
          <span className="route-loader" />
          <strong>Загружаем помощника…</strong>
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="/sign-up" element={<AuthPage mode="sign-up" />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/app" element={<LandingPage />} />
        <Route path="/app/new" element={<AgentLauncherPage />} />
        <Route path="/app/chats/:chatId" element={<AgentPage />} />
        <Route path="/app/photo" element={<MediaStudioPage mode="photo" />} />
        <Route path="/app/image" element={<MediaStudioPage mode="image" />} />
        <Route path="/app/voice" element={<MediaStudioPage mode="voice" />} />
        <Route path="/app/settings" element={<AppShell />}>
          <Route index element={<SettingsPage />} />
        </Route>
        <Route path="/app/notices" element={<AppShell />}>
          <Route index element={<NoticesPage />} />
        </Route>
        <Route path="/app/admin/notices" element={<AppShell />}>
          <Route index element={<AdminNoticesPage />} />
        </Route>
        <Route path="/app/admin/analytics" element={<AppShell />}>
          <Route index element={<AdminAnalyticsPage />} />
        </Route>
        <Route path="/app/admin/codes" element={<AppShell />}>
          <Route index element={<AdminCodesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
