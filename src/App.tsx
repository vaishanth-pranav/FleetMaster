import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import AdminRoute from "@/components/auth/AdminRoute";

// Customer Pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import VehiclesPage from "./pages/customer/VehiclesPage";
import VehicleDetailsPage from "./pages/customer/VehicleDetailsPage";
import BookingPage from "./pages/customer/BookingPage";
import PaymentPage from "./pages/customer/PaymentPage";
import MyBookingsPage from "./pages/customer/MyBookingsPage";
import ProfilePage from "./pages/customer/ProfilePage";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import VehicleManagement from "./pages/admin/VehicleManagement";
import BookingManagement from "./pages/admin/BookingManagement";
import BranchManagement from "./pages/admin/BranchManagement";
import MaintenanceLogs from "./pages/admin/MaintenanceLogs";
import DamageReportsPage from "./pages/admin/DamageReportsPage";
import PaymentsOverview from "./pages/admin/PaymentsOverview";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Customer Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/vehicles" element={<VehiclesPage />} />
            <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/booking/:vehicleId" element={<BookingPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/my-bookings" element={<MyBookingsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/vehicles" element={<VehicleManagement />} />
              <Route path="/admin/bookings" element={<BookingManagement />} />
              <Route path="/admin/branches" element={<BranchManagement />} />
              <Route path="/admin/maintenance" element={<MaintenanceLogs />} />
              <Route path="/admin/damage-reports" element={<DamageReportsPage />} />
              <Route path="/admin/payments" element={<PaymentsOverview />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
