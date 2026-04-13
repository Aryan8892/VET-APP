import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Syringe, Filter } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import AppointmentCard from '@/components/shared/AppointmentCard';

const tabs = ['All', 'Completed', 'Upcoming', 'Vaccinations'];

export default function History() {
  const [activeTab, setActiveTab] = useState('All');

  const { data: appointments = [] } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => base44.entities.Appointment.list('-date', 50),
  });

  const { data: pets = [] } = useQuery({
    queryKey: ['pets'],
    queryFn: () => base44.entities.Pet.list(),
  });

  const filtered = appointments.filter(a => {
    if (activeTab === 'Completed') return a.status === 'completed';
    if (activeTab === 'Upcoming') return a.status !== 'completed' && a.status !== 'rejected';
    if (activeTab === 'Vaccinations') return a.service === 'vaccination';
    return true;
  });

  // Build vaccination timeline from all pets
  const allVaccinations = pets.flatMap(p =>
    (p.vaccinations || []).map(v => ({ ...v, petName: p.name, petSpecies: p.species }))
  ).sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">History</h1>
        <p className="text-muted-foreground text-sm mt-1">Your complete pet care history</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab ? 'bg-primary text-white shadow-md' : 'bg-card border border-border text-muted-foreground hover:border-primary/40'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Appointments */}
      {activeTab !== 'Vaccinations' && (
        <>
          <p className="text-sm text-muted-foreground">{filtered.length} appointment{filtered.length !== 1 ? 's' : ''}</p>
          {filtered.length === 0 ? (
            <div className="bg-card border-2 border-dashed border-border rounded-3xl py-16 flex flex-col items-center gap-3 text-center">
              <span className="text-5xl">📋</span>
              <p className="font-semibold text-foreground">No appointments found</p>
              <p className="text-muted-foreground text-sm">Your appointment history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((apt, i) => (
                <motion.div key={apt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <AppointmentCard appointment={apt} role="owner" />
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Vaccination timeline */}
      {activeTab === 'Vaccinations' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{allVaccinations.length} vaccination record{allVaccinations.length !== 1 ? 's' : ''}</p>
          {allVaccinations.length === 0 ? (
            <div className="bg-card border-2 border-dashed border-border rounded-3xl py-16 flex flex-col items-center gap-3 text-center">
              <span className="text-5xl">💉</span>
              <p className="font-semibold text-foreground">No vaccination records</p>
              <p className="text-muted-foreground text-sm">Vaccination history will appear here</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />
              <div className="space-y-4">
                {allVaccinations.map((v, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="relative flex gap-4 ml-2">
                    <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center flex-shrink-0 z-10 border-2 border-card">
                      <Syringe className="w-3.5 h-3.5 text-secondary-foreground" />
                    </div>
                    <div className="flex-1 bg-card border border-border rounded-2xl p-4 card-shadow">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-foreground text-sm">{v.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {v.petName} · {v.date}
                            {v.vet ? ` · ${v.vet}` : ''}
                          </p>
                        </div>
                        {v.next_due && (
                          <div className="text-right flex-shrink-0">
                            <p className="text-xs text-muted-foreground">Next due</p>
                            <p className="text-xs font-bold text-accent">{v.next_due}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}