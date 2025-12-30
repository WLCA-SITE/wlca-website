import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import WhoWeAre from "./pages/WhoWeAre";
import TeamMemberPage from "./pages/TeamMemberPage";
import Services from "./pages/Services";
import CaseStudies from "./pages/CaseStudies";
import CaseStudyDetail from "./pages/CaseStudyDetail";
import Contact from "./pages/Contact";
import Rewards from "./pages/Rewards";
import Careers from "./pages/Careers";
import Support from "./pages/Support";
import Auth from "./pages/Auth";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import CheckoutCancel from "./pages/CheckoutCancel";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import AgentLogin from "./pages/AgentLogin";
import Portal from "./pages/Portal";
import PortalOnboarding from "./pages/PortalOnboarding";
import PortalProfile from "./pages/PortalProfile";
import PortalSettings from "./pages/PortalSettings";
import PortalInquiries from "./pages/PortalInquiries";
import PortalCalendar from "./pages/PortalCalendar";
import ClientDashboard from "./pages/client/ClientDashboard";
import CampaignDetail from "./pages/client/CampaignDetail";
import Billing from "./pages/client/Billing";
import AlaCarte from "./pages/client/AlaCarte";
import Settings from "./pages/client/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/who-we-are" element={<WhoWeAre />} />
          <Route path="/team/:slug" element={<TeamMemberPage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/case-studies/:slug" element={<CaseStudyDetail />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/support" element={<Support />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/checkout/success" element={<CheckoutSuccess />} />
          <Route path="/checkout/cancel" element={<CheckoutCancel />} />
          <Route path="/agent-login" element={<AgentLogin />} />
          <Route
            path="/portal"
            element={
              <ProtectedRoute requireRole={["agent", "admin", "super_admin"]}>
                <Portal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/onboarding"
            element={
              <ProtectedRoute requireRole={["agent", "admin", "super_admin"]}>
                <PortalOnboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/profile"
            element={
              <ProtectedRoute requireRole={["agent", "admin", "super_admin"]}>
                <PortalProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/settings"
            element={
              <ProtectedRoute requireRole={["agent", "admin", "super_admin"]}>
                <PortalSettings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/inquiries"
            element={
              <ProtectedRoute requireRole={["agent", "admin", "super_admin"]}>
                <PortalInquiries />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portal/calendar"
            element={
              <ProtectedRoute requireRole={["agent", "admin", "super_admin"]}>
                <PortalCalendar />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute requireRole={["partner"]}>
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/campaigns/:id"
            element={
              <ProtectedRoute requireRole={["partner"]}>
                <CampaignDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/billing"
            element={
              <ProtectedRoute requireRole={["partner"]}>
                <Billing />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/ala-carte"
            element={
              <ProtectedRoute requireRole={["partner"]}>
                <AlaCarte />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/settings"
            element={
              <ProtectedRoute requireRole={["partner"]}>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
