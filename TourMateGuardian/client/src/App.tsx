import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { LocationProvider } from "@/contexts/LocationContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { EmergencyButton } from "@/components/Emergency/EmergencyButton";

// Pages
import LoginPage from "@/pages/login";
import DashboardPage from "@/pages/dashboard";
import SafetyPage from "@/pages/safety";
import ExplorePage from "@/pages/explore";
import PlaceDetailsPage from "@/pages/place-details";
import BookingPage from "@/pages/booking";
import BookingHistoryPage from "@/pages/booking-history";
import ProfilePage from "@/pages/profile";
import IncidentsPage from "@/pages/incidents";
import NotFound from "@/pages/not-found";

// Protected Route wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <AuthProvider>
      <LocationProvider>
        <LanguageProvider>
          <Component />
          {/* Floating Emergency Button - available on all protected pages */}
          <EmergencyButton variant="floating" />
        </LanguageProvider>
      </LocationProvider>
    </AuthProvider>
  );
}

// Public Route wrapper (login only)
function PublicRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <LanguageProvider>
      <Component />
    </LanguageProvider>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/login" component={() => <PublicRoute component={LoginPage} />} />
      
      {/* Protected Routes */}
      <Route path="/" component={() => <ProtectedRoute component={DashboardPage} />} />
      <Route path="/dashboard" component={() => <ProtectedRoute component={DashboardPage} />} />
      <Route path="/safety" component={() => <ProtectedRoute component={SafetyPage} />} />
      <Route path="/explore" component={() => <ProtectedRoute component={ExplorePage} />} />
      <Route path="/place-details/:id" component={() => <ProtectedRoute component={PlaceDetailsPage} />} />
      <Route path="/booking" component={() => <ProtectedRoute component={BookingPage} />} />
      <Route path="/bookings" component={() => <ProtectedRoute component={BookingHistoryPage} />} />
      <Route path="/booking-history" component={() => <ProtectedRoute component={BookingHistoryPage} />} />
      <Route path="/profile" component={() => <ProtectedRoute component={ProfilePage} />} />
      <Route path="/incidents" component={() => <ProtectedRoute component={IncidentsPage} />} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
