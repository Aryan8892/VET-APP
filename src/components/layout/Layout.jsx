import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import ChatBot from '@/components/chat/ChatBot';
import NotificationsPanel from '@/components/shared/NotificationPanel';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard, PawPrint, Calendar, Search,
  History, LogOut, Menu, X, Bell, ChevronRight,
  ClipboardList, ArrowLeft, User, Bot
} from
  'lucide-react';

const ownerNav = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/owner/dashboard' },
  { icon: PawPrint, label: 'My Pets', path: '/owner/pets' },
  { icon: Calendar, label: 'Book Appointment', path: '/owner/book' },
  { icon: Search, label: 'Find Clinics', path: '/owner/clinics' },
  { icon: History, label: 'History', path: '/owner/history' }];


const clinicNav = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/clinic/dashboard' },
  { icon: Calendar, label: 'Appointments', path: '/clinic/appointments' },
  { icon: ClipboardList, label: 'Patient Records', path: '/clinic/records' },
  { icon: User, label: 'Clinic Profile', path: '/clinic/profile' }];


export default function Layout({ role = 'owner' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const nav = role === 'owner' ? ownerNav : clinicNav;

  const isActive = (path) => location.pathname === path;
  const homePaths = ['/owner/dashboard', '/clinic/dashboard'];
  const canGoBack = !homePaths.includes(location.pathname);

  // Fetch appointments for notification badge + panel
  const { data: appointments = [] } = useQuery({
    queryKey: ['layout-appointments'],
    queryFn: () => base44.entities.Appointment.list('-updated_date', 50)
  });

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-card border-r border-border fixed inset-y-0 left-0 z-30">
        <SidebarContent nav={nav} isActive={isActive} navigate={navigate} role={role} />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen &&
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      }

      {/* Mobile sidebar */}
      <aside className={`fixed inset-y-0 left-0 w-72 bg-card z-50 transform transition-transform duration-300 lg:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="ml-64 px-5 py-4 flex justify-end">
          <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg hover:bg-muted">
            <X className="w-5 h-5" />
          </button>
        </div>
        <SidebarContent nav={nav} isActive={isActive} navigate={(p) => { navigate(p); setSidebarOpen(false); }} role={role} />
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-card/80 backdrop-blur-md border-b border-border px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <span className="text-2xl">🐾</span>
              <span className="font-bold text-primary text-lg">PawCare</span>
            </div>
          </div>
          <div className="flex items-center gap-2 relative">
            {/* AI Chatbot trigger in header */}
            <button
              onClick={() => setChatOpen((v) => !v)}
              className="relative p-2 rounded-xl hover:bg-muted transition-colors"
              title="AI Assistant">

              <Bot className="w-5 h-5 text-primary" />
            </button>
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2 rounded-xl hover:bg-muted transition-colors">

              <Bell className="w-5 h-5 text-muted-foreground" />
              {pendingCount > 0 &&
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-accent text-white text-[9px] font-bold flex items-center justify-center">
                  {pendingCount}
                </span>
              }
            </button>
            <NotificationsPanel
              open={notifOpen}
              onClose={() => setNotifOpen(false)}
              appointments={appointments} />

            <button
              onClick={() => navigate(role === 'owner' ? '/owner/profile' : '/clinic/profile')}
              className="w-9 h-9 rounded-xl paw-gradient flex items-center justify-center text-white font-semibold text-sm hover:opacity-90 transition-opacity">

              {role === 'owner' ? 'P' : 'V'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          {/* Back button inside content area */}
          {canGoBack &&
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 group transition-colors">

              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              Back
            </button>
          }
          <Outlet />
        </main>
      </div>
      <ChatBot role={role} externalOpen={chatOpen} onExternalClose={() => setChatOpen(false)} />
    </div>);

}

function SidebarContent({ nav, isActive, navigate, role }) {
  return (
    <div className="flex flex-col h-full p-5 gap-2 overflow-y-auto">
      {/* Logo */}
      <div className="px-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl paw-gradient flex items-center justify-center shadow-md">
          <span className="text-xl">🐾</span>
        </div>
        <div>
          <div className="font-bold text-xl text-foreground">PawCare</div>
          <div className="text-xs text-muted-foreground capitalize">{role === 'owner' ? 'Pet Owner' : 'Vet Clinic'}</div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1">
        {nav.map(({ icon: Icon, label, path }) =>
          <button
            key={path}
            onClick={() => navigate(path)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
          isActive(path) ?
          'bg-primary text-primary-foreground shadow-md' :
          'text-muted-foreground hover:bg-muted hover:text-foreground'}`
            }>

            <Icon className="w-4.5 h-4.5 flex-shrink-0" size={18} />
            <span>{label}</span>
            {isActive(path) && <ChevronRight className="w-4 h-4 ml-auto opacity-70" />}
          </button>
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-border pt-4 mt-4 space-y-1">
        {role === 'owner' &&
          <button
            onClick={() => navigate('/owner/profile')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all">

            <User size={18} />
            <span>My Profile</span>
          </button>
        }
        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all">

          <LogOut size={18} />
          <span>Switch Role</span>
        </button>
      </div>
    </div>);

}