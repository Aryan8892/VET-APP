import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

// Pages
import RoleSelection from './pages/RoleSelection';
import OwnerDashboard from './pages/owner/Dashboard';
import Pets from './pages/owner/Pets';
import PetProfile from './pages/owner/PetProfile';
import BookAppointment from './pages/owner/BookAppointment';
import Clinics from './pages/owner/Clinics';
import History from './pages/owner/History';
import Profile from './pages/owner/Profile';
import ClinicDashboard from './pages/clinic/Dashboard';
import ClinicSetup from './pages/clinic/ClinicSetup';
import ClinicProfile from './pages/clinic/ClinicProfile';
import ClinicAppointments from './pages/clinic/Appointments';
import PatientRecords from './pages/clinic/PatientRecords';

// Layout
import Layout from './components/layout/Layout';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl paw-gradient flex items-center justify-center animate-pulse-soft shadow-lg">
            <span className="text-2xl">🐾</span>
          </div>
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    else if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }

  return (
    <Routes>
      <Route path="/" element={<RoleSelection />} />

      {/* Owner routes */}
      <Route element={<Layout role="owner" />}>
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
        <Route path="/owner/pets" element={<Pets />} />
        <Route path="/owner/pets/:id" element={<PetProfile />} />
        <Route path="/owner/book" element={<BookAppointment />} />
        <Route path="/owner/clinics" element={<Clinics />} />
        <Route path="/owner/history" element={<History />} />
        <Route path="/owner/profile" element={<Profile />} />
      </Route>

      {/* Clinic setup (no layout) */}
      <Route path="/clinic/setup" element={<ClinicSetup />} />

      {/* Clinic routes */}
      <Route element={<Layout role="clinic" />}>
        <Route path="/clinic/dashboard" element={<ClinicDashboard />} />
        <Route path="/clinic/appointments" element={<ClinicAppointments />} />
        <Route path="/clinic/records" element={<PatientRecords />} />
        <Route path="/clinic/profile" element={<ClinicProfile />} />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;