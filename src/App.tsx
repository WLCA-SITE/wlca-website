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
import Portal from "./pages/Portal";
import PortalOnboarding from "./pages/PortalOnboarding";
import PortalProfile from "./pages/PortalProfile";
import PortalSettings from "./pages/PortalSettings";
import PortalInquiries from "./pages/PortalInquiries";
import PortalCalendar from "./pages/PortalCalendar";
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
          <Route path="/portal" element={<Portal />} />
          <Route path="/portal/onboarding" element={<PortalOnboarding />} />
          <Route path="/portal/profile" element={<PortalProfile />} />
          <Route path="/portal/settings" element={<PortalSettings />} />
          <Route path="/portal/inquiries" element={<PortalInquiries />} />
          <Route path="/portal/calendar" element={<PortalCalendar />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
