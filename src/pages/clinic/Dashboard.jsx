import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Bell, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AppointmentCard from '@/components/shared/AppointmentCard';

const CLINIC_TIPS = [
  { url: 'https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=500&q=80&fit=crop', title: 'Preventive Care', desc: 'Early detection saves lives.' },
  { url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&q=80&fit=crop', title: 'Modern Equipment', desc: 'Precision diagnostics for pets.' },
  { url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=500&q=80&fit=crop', title: 'Compassionate Care', desc: 'Happy pets, happy owners.' }];


export default function ClinicDashboard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const today = new Date().toISOString().split('T')[0];

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me()
  });

  const { data: clinics = [] } = useQuery({
    queryKey: ['my-clinic'],
    queryFn: () => base44.entities.Clinic.filter({ owner_email: user?.email }),
    enabled: !!user?.email
  });
  const myClinic = clinics[0];

  const { data: rawAppointments = [] } = useQuery({
    queryKey: ['all-appointments'],
    queryFn: () => base44.entities.Appointment.list('-date', 50),
    enabled: !!myClinic,
  });

  // Only show this clinic's own appointments
  const appointments = myClinic ? rawAppointments.filter(a => a.clinic_name === myClinic.name) : [];

  const todaysApts = appointments.filter((a) => a.date === today);
  const pendingApts = appointments.filter((a) => a.status === 'pending');
  const totalPets = new Set(appointments.map((a) => a.pet_id)).size;

  const updateMut = useMutation({
    mutationFn: ({ id, status, referred_to }) => base44.entities.Appointment.update(id, { status, ...(referred_to ? { referred_to } : {}) }),
    onSuccess: () => qc.invalidateQueries(['all-appointments'])
  });

  return (
    <div className="space-y-8 max-w-4xl mx-auto">

      {/* Hero Banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden min-h-[180px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1200&q=80&fit=crop"
          alt="Clinic banner"
          className="absolute inset-0 w-full h-full object-cover" />

        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
        <div className="relative z-10 p-6 md:p-8 flex-1">
          <p className="text-white/70 text-sm mb-1 font-medium">Welcome back, Doctor 👋</p>
          <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight">{myClinic?.name || 'Your Clinic'}</h1>
          <p className="text-white/60 text-sm mt-2">{myClinic?.city ? `${myClinic.city} · ` : ''}Here's your overview for today</p>
          <Button onClick={() => navigate('/clinic/appointments')} className="mt-4 bg-white text-primary hover:bg-white/90 rounded-xl font-semibold text-sm gap-2">
            <Calendar className="w-4 h-4" /> View Appointments
          </Button>
        </div>
        <div className="relative z-10 hidden md:flex flex-col gap-2 p-6">
          <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
            <p className="text-2xl font-bold text-white">{todaysApts.length}</p>
            <p className="text-xs text-white/70">Today</p>
          </div>
        </div>
      </motion.div>

      {/* Notification banner */}
      {pendingApts.length > 0 &&
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary/10 to-blue-50 border border-primary/20 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-foreground text-sm">🔔 New Bookings Pending</p>
            <p className="text-muted-foreground text-xs mt-0.5">You have <strong>{pendingApts.length}</strong> appointment{pendingApts.length > 1 ? 's' : ''} waiting for your confirmation.</p>
          </div>
          <Button onClick={() => navigate('/clinic/appointments')} size="sm" className="bg-primary text-white hover:bg-primary/90 rounded-xl flex-shrink-0 text-xs">Review</Button>
        </motion.div>
      }

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-4">
        <DoodleStatCard emoji="📅" label="Today's Appointments" value={todaysApts.length} color="blue" />
        <DoodleStatCard emoji="⏳" label="Pending Approval" value={pendingApts.length} color="orange" />
        <DoodleStatCard emoji="🐾" label="Total Patients" value={totalPets} color="green" />
      </motion.div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { emoji: '📋', label: 'All Appointments', action: () => navigate('/clinic/appointments') },
            { emoji: '🗂️', label: 'Patient Records', action: () => navigate('/clinic/records') },
            { emoji: '🏥', label: 'Clinic Profile', action: () => navigate('/clinic/profile') },
            { emoji: '⚙️', label: 'Edit Setup', action: () => navigate('/clinic/setup') },
          ].map(({ emoji, label, action }) => (
            <button key={label} onClick={action}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-card border border-border hover:border-primary/40 hover:bg-paw-blue-light/20 transition-all text-center card-shadow group">
              <span className="text-2xl group-hover:scale-110 transition-transform">{emoji}</span>
              <span className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Today's schedule */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Today's Schedule</h2>
          <button onClick={() => navigate('/clinic/appointments')} className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {todaysApts.length === 0 ?
          <div className="relative rounded-2xl overflow-hidden h-36">
            <img src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80&fit=crop" alt="Free day" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1">
              <p className="text-white font-bold text-lg">No appointments today 🎉</p>
              <p className="text-white/70 text-sm">Enjoy your free day, Doctor!</p>
            </div>
          </div> :

          <div className="space-y-3">
            {todaysApts.map((apt) =>
              <AppointmentCard key={apt.id} appointment={apt} role="clinic"
                onAccept={(a) => updateMut.mutate({ id: a.id, status: 'accepted' })}
                onReject={(a) => updateMut.mutate({ id: a.id, status: 'rejected' })}
                onReschedule={(a) => updateMut.mutate({ id: a.id, status: 'rescheduled' })}
                onRefer={(a, clinic) => updateMut.mutate({ id: a.id, status: 'referred', referred_to: clinic })} />

            )}
          </div>
        }
      </motion.div>

      {/* Pending approvals */}
      {pendingApts.length > 0 &&
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-lg font-bold text-foreground mb-4">Pending Approval</h2>
          <div className="space-y-3">
            {pendingApts.slice(0, 3).map((apt) =>
              <AppointmentCard key={apt.id} appointment={apt} role="clinic"
                onAccept={(a) => updateMut.mutate({ id: a.id, status: 'accepted' })}
                onReject={(a) => updateMut.mutate({ id: a.id, status: 'rejected' })}
                onReschedule={(a) => updateMut.mutate({ id: a.id, status: 'rescheduled' })}
                onRefer={(a, clinic) => updateMut.mutate({ id: a.id, status: 'referred', referred_to: clinic })} />

            )}
          </div>
        </motion.div>
      }

      {/* Clinic tips */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <h2 className="text-lg font-bold text-foreground mb-4">🩺 Clinical Excellence</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {CLINIC_TIPS.map((tip, i) =>
            <div key={i} className="relative rounded-2xl overflow-hidden group cursor-pointer card-shadow">
              <img src={tip.url} alt={tip.title} className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white font-semibold text-sm">{tip.title}</p>
                <p className="text-white/70 text-xs mt-0.5">{tip.desc}</p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>);

}

function DoodleStatCard({ emoji, label, value, color }) {
  const colors = {
    blue: 'from-paw-blue-light to-blue-50 border-blue-200',
    orange: 'from-paw-orange-light to-orange-50 border-orange-200',
    green: 'from-paw-green-light to-green-50 border-green-200',
  };
  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${colors[color]} p-4 card-shadow relative overflow-hidden`}>
      <div className="absolute -right-2 -top-2 text-5xl opacity-10 pointer-events-none select-none">{emoji}</div>
      <p className="text-3xl font-bold text-foreground leading-none">{value}</p>
      <p className="text-xs text-muted-foreground mt-1.5 font-medium leading-tight">{label}</p>
      <div className="text-xl mt-2">{emoji}</div>
    </div>
  );
}