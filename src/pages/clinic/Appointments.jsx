import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AppointmentCard from '@/components/shared/AppointmentCard';

const statuses = ['All', 'Pending', 'Accepted', 'Completed', 'Rejected'];

export default function ClinicAppointments() {
  const qc = useQueryClient();
  const [activeStatus, setActiveStatus] = useState('All');
  const [search, setSearch] = useState('');

  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });

  const { data: myClinic = [] } = useQuery({
    queryKey: ['my-clinic'],
    queryFn: () => base44.entities.Clinic.filter({ owner_email: user?.email }),
    enabled: !!user?.email,
  });

  const clinicName = myClinic[0]?.name;

  const { data: allAppointments = [] } = useQuery({
    queryKey: ['all-appointments'],
    queryFn: () => base44.entities.Appointment.list('-date', 100),
    enabled: !!clinicName,
  });

  // Only show appointments booked at this clinic
  const appointments = allAppointments.filter(a => a.clinic_name === clinicName);

  const updateMut = useMutation({
    mutationFn: ({ id, status, referred_to }) => base44.entities.Appointment.update(id, { status, ...(referred_to ? { referred_to } : {}) }),
    onSuccess: () => qc.invalidateQueries(['all-appointments']),
  });

  const filtered = appointments.filter(a => {
    const matchStatus = activeStatus === 'All' || a.status === activeStatus.toLowerCase();
    const matchSearch = !search ||
      a.pet_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.owner_name?.toLowerCase().includes(search.toLowerCase()) ||
      a.service?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusCounts = {
    All: appointments.length,
    Pending: appointments.filter(a => a.status === 'pending').length,
    Accepted: appointments.filter(a => a.status === 'accepted').length,
    Completed: appointments.filter(a => a.status === 'completed').length,
    Rejected: appointments.filter(a => a.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage all appointment requests</p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground" />
        <Input placeholder="Search by pet, owner or service..." value={search} onChange={e => setSearch(e.target.value)} className="pl-11 rounded-2xl h-12 border-border" />
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {statuses.map(s => (
          <button key={s} onClick={() => setActiveStatus(s)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeStatus === s ? 'bg-primary text-white shadow-md' : 'bg-card border border-border text-muted-foreground hover:border-primary/40'}`}>
            {s}
            {statusCounts[s] > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${activeStatus === s ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground'}`}>
                {statusCounts[s]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-card border-2 border-dashed border-border rounded-3xl py-16 flex flex-col items-center gap-3 text-center">
            <span className="text-5xl">📋</span>
            <p className="font-semibold text-foreground">No appointments</p>
            <p className="text-muted-foreground text-sm">No {activeStatus.toLowerCase()} appointments found</p>
          </div>
        ) : (
          filtered.map((apt, i) => (
            <motion.div key={apt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <AppointmentCard
                appointment={apt}
                role="clinic"
                onAccept={(a) => updateMut.mutate({ id: a.id, status: 'accepted' })}
                onReject={(a) => updateMut.mutate({ id: a.id, status: 'rejected' })}
                onReschedule={(a) => updateMut.mutate({ id: a.id, status: 'rescheduled' })}
                onRefer={(a, clinic) => updateMut.mutate({ id: a.id, status: 'referred', referred_to: clinic })}
              />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}