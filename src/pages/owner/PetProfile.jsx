import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Syringe, FileText, Calendar, Plus, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

const speciesEmoji = { dog: '🐶', cat: '🐱', bird: '🐦', rabbit: '🐰', other: '🐾' };

export default function PetProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: pets = [] } = useQuery({ queryKey: ['pets'], queryFn: () => base44.entities.Pet.list() });
  const pet = pets.find(p => p.id === id);

  const { data: appointments = [] } = useQuery({
    queryKey: ['appointments'],
    queryFn: () => base44.entities.Appointment.list('-date', 20),
  });
  const petApts = appointments.filter(a => a.pet_id === id);

  if (!pet) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <span className="text-6xl">🐾</span>
        <p className="mt-4 text-muted-foreground">Pet not found</p>
        <Button onClick={() => navigate('/owner/pets')} className="mt-4 rounded-xl">Go Back</Button>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back */}
      <button onClick={() => navigate('/owner/pets')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Pets
      </button>

      {/* Hero card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-3xl p-6 card-shadow">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-3xl bg-paw-blue-light flex items-center justify-center text-4xl flex-shrink-0">
            {speciesEmoji[pet.species] || '🐾'}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{pet.name}</h1>
              {pet.gender && <span className="text-lg">{pet.gender === 'male' ? '♂️' : '♀️'}</span>}
            </div>
            <p className="text-muted-foreground mt-1 capitalize">{pet.breed || pet.species}</p>
            <div className="flex gap-3 mt-3 flex-wrap">
              {pet.age && <InfoChip label="Age" value={`${pet.age} years`} />}
              {pet.weight && <InfoChip label="Weight" value={`${pet.weight} kg`} />}
              <InfoChip label="Species" value={pet.species} />
            </div>
          </div>
        </div>
        <div className="mt-5 pt-5 border-t border-border flex gap-3">
          <Button onClick={() => navigate('/owner/book')} className="flex-1 rounded-xl bg-primary text-white hover:bg-primary/90 gap-2">
            <Calendar className="w-4 h-4" /> Book Appointment
          </Button>
          <Button variant="outline" className="rounded-xl gap-2">
            <Edit className="w-4 h-4" /> Edit
          </Button>
        </div>
      </motion.div>

      {/* Vaccinations */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card border border-border rounded-3xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-paw-green-light flex items-center justify-center">
              <Syringe className="w-4 h-4 text-secondary-foreground" />
            </div>
            <h2 className="font-bold text-foreground">Vaccination Records</h2>
          </div>
          <Button size="sm" variant="outline" className="rounded-lg gap-1.5 text-xs">
            <Plus className="w-3 h-3" /> Add
          </Button>
        </div>
        {pet.vaccinations?.length > 0 ? (
          <div className="space-y-3">
            {pet.vaccinations.map((v, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-paw-green-light/50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-secondary/40 flex items-center justify-center text-sm font-bold text-secondary-foreground">{i + 1}</div>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-foreground">{v.name}</p>
                  <p className="text-xs text-muted-foreground">Given: {v.date} {v.vet ? `· ${v.vet}` : ''}</p>
                </div>
                {v.next_due && <div className="text-right"><p className="text-xs text-muted-foreground">Next due</p><p className="text-xs font-semibold text-accent">{v.next_due}</p></div>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm text-center py-4">No vaccination records yet</p>
        )}
      </motion.div>

      {/* Medical history */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-card border border-border rounded-3xl p-6 card-shadow">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-paw-orange-light flex items-center justify-center">
            <FileText className="w-4 h-4 text-accent" />
          </div>
          <h2 className="font-bold text-foreground">Medical History</h2>
        </div>
        {pet.medical_notes ? (
          <p className="text-sm text-muted-foreground leading-relaxed bg-muted rounded-xl p-4">{pet.medical_notes}</p>
        ) : (
          <p className="text-muted-foreground text-sm text-center py-4">No medical notes on record</p>
        )}
      </motion.div>

      {/* Appointment history */}
      {petApts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-card border border-border rounded-3xl p-6 card-shadow">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-paw-blue-light flex items-center justify-center">
              <Calendar className="w-4 h-4 text-primary" />
            </div>
            <h2 className="font-bold text-foreground">Appointment History</h2>
          </div>
          <div className="space-y-2">
            {petApts.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                <div>
                  <p className="text-sm font-medium text-foreground capitalize">{a.service}</p>
                  <p className="text-xs text-muted-foreground">{a.date} · {a.clinic_name}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${a.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function InfoChip({ label, value }) {
  return (
    <div className="bg-muted rounded-lg px-3 py-1.5">
      <span className="text-xs text-muted-foreground">{label}: </span>
      <span className="text-xs font-semibold text-foreground capitalize">{value}</span>
    </div>
  );
}