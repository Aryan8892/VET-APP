import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Calendar, Search, ArrowRight, Bell, Syringe, PawPrint, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import PetCard from '@/components/owner/PetCard';
import AppointmentCard from '@/components/shared/AppointmentCard';

const TIP_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=600&q=80&fit=crop', title: 'Regular Check-ups', desc: 'Annual wellness exams keep your pet healthy.' },
  { url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=600&q=80&fit=crop', title: 'Daily Exercise', desc: 'Active pets are happy pets. Walk daily!' },
  { url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80&fit=crop', title: 'Balanced Diet', desc: 'Feed the right nutrients for every stage.' },
];

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => { });
  }, []);

  const { data: pets = [] } = useQuery({
    queryKey: ['pets'],
    queryFn: () => base44.entities.Pet.list('-created_date', 10),
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => base44.entities.Appointment.list('-date', 10),
  });

  const upcoming = appointments.filter(a => a.status !== 'completed' && a.status !== 'rejected');
  const hasVaccinesDue = pets.length > 0;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">

      {/* Hero Welcome Banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden min-h-[180px] flex items-end">
        <img
          src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=1200&q=80&fit=crop"
          alt="Pets banner"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative z-10 p-6 md:p-8 flex-1">
          <p className="text-white/70 text-sm mb-1 font-medium">Welcome back 👋</p>
          <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight">
            {user?.full_name?.split(' ')[0] || 'Pet Lover'}'s<br />Pet Dashboard
          </h1>
          <p className="text-white/60 text-sm mt-2">Because every pet deserves a healthy life 🐾</p>
          <Button onClick={() => navigate('/owner/book')} className="mt-4 bg-white text-primary hover:bg-white/90 rounded-xl font-semibold text-sm gap-2">
            <Calendar className="w-4 h-4" /> Book Appointment
          </Button>
        </div>
        {/* Stat bubble */}
        <div className="relative z-10 hidden md:flex flex-col items-center gap-1 p-6 text-white">
          <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3 text-center">
            <p className="text-2xl font-bold">{pets.length}</p>
            <p className="text-xs text-white/70">My Pets</p>
          </div>
        </div>
      </motion.div>

      {/* Vaccine reminder banner */}
      {hasVaccinesDue && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-accent/15 to-amber-50 border border-accent/30 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center flex-shrink-0">
            <Syringe className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-foreground text-sm">💉 Vaccination Reminder</p>
            <p className="text-muted-foreground text-xs mt-0.5">Your pet's vaccine is due soon! Book an appointment today.</p>
          </div>
          <Button size="sm" onClick={() => navigate('/owner/book')} className="bg-accent hover:bg-accent/90 text-white rounded-xl flex-shrink-0 text-xs">
            Book Now
          </Button>
        </motion.div>
      )}

      {/* Quick actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickAction img="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&q=80&fit=crop" label="Add Pet" sublabel="Register a new pet" onClick={() => navigate('/owner/pets')} />
          <QuickAction img="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=300&q=80&fit=crop" label="Book Appointment" sublabel="Schedule a visit" onClick={() => navigate('/owner/book')} />
          <QuickAction img="https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=300&q=80&fit=crop" label="Find Clinics" sublabel="Nearby vets" onClick={() => navigate('/owner/clinics')} />
          <QuickAction img="https://images.unsplash.com/photo-1548681528-6a5c45b66b42?w=300&q=80&fit=crop" label="View History" sublabel="Past appointments" onClick={() => navigate('/owner/history')} />
        </div>
      </motion.div>

      {/* My Pets */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">My Pets</h2>
          <button onClick={() => navigate('/owner/pets')} className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {pets.length === 0 ? (
          <EmptyPets onClick={() => navigate('/owner/pets')} />
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {pets.slice(0, 4).map(pet => <PetCard key={pet.id} pet={pet} onClick={() => navigate(`/owner/pets/${pet.id}`)} />)}
          </div>
        )}
      </motion.div>

      {/* Upcoming Appointments */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Upcoming Appointments</h2>
          <button onClick={() => navigate('/owner/history')} className="text-primary text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {upcoming.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-2xl py-10 flex flex-col items-center gap-3 text-center">
            <img src="https://images.unsplash.com/photo-1534361960057-19f4434a337d?w=200&q=80&fit=crop&crop=faces" alt="No appointments" className="w-20 h-20 rounded-full object-cover opacity-60" />
            <p className="font-semibold text-foreground">No upcoming appointments</p>
            <p className="text-muted-foreground text-sm">Book an appointment for your pet</p>
            <Button onClick={() => navigate('/owner/book')} className="mt-1 rounded-xl bg-primary text-white hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-1.5" /> Book Now
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map(apt => <AppointmentCard key={apt.id} appointment={apt} role="owner" />)}
          </div>
        )}
      </motion.div>

      {/* Care Tips */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <h2 className="text-lg font-bold text-foreground mb-4">🌟 Pet Care Tips</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {TIP_IMAGES.map((tip, i) => (
            <div key={i} className="relative rounded-2xl overflow-hidden group cursor-pointer card-shadow">
              <img src={tip.url} alt={tip.title} className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white font-semibold text-sm">{tip.title}</p>
                <p className="text-white/70 text-xs mt-0.5">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

    </div>
  );
}

function QuickAction({ img, label, sublabel, onClick }) {
  return (
    <motion.button whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} onClick={onClick}
      className="relative rounded-2xl overflow-hidden group card-shadow text-left">
      <img src={img} alt={label} className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-400" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p className="text-white font-bold text-sm leading-tight">{label}</p>
        <p className="text-white/65 text-xs">{sublabel}</p>
      </div>
    </motion.button>
  );
}

function EmptyPets({ onClick }) {
  return (
    <div className="bg-card border-2 border-dashed border-border rounded-2xl py-10 flex flex-col items-center gap-3 text-center">
      <img src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&q=80&fit=crop&crop=faces" alt="Add pet" className="w-20 h-20 rounded-full object-cover opacity-60" />
      <p className="font-semibold text-foreground">No pets yet</p>
      <p className="text-muted-foreground text-sm">Add your first furry friend to get started!</p>
      <Button onClick={onClick} className="mt-1 rounded-xl bg-primary text-white hover:bg-primary/90">
        <Plus className="w-4 h-4 mr-1.5" /> Add Your First Pet
      </Button>
    </div>
  );
}