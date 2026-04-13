import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Syringe, Calendar, Plus, X, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const speciesEmoji = { dog: '🐶', cat: '🐱', bird: '🐦', rabbit: '🐰', other: '🐾' };

export default function PatientRecords() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedPet, setSelectedPet] = useState(null);
  const [addingNote, setAddingNote] = useState(false);
  const [noteText, setNoteText] = useState('');

  const { data: pets = [] } = useQuery({
    queryKey: ['pets'],
    queryFn: () => base44.entities.Pet.list('-created_date', 50),
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ['all-appointments'],
    queryFn: () => base44.entities.Appointment.list('-date', 100),
  });

  const updatePet = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Pet.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['pets']); setAddingNote(false); setNoteText(''); },
  });

  const filtered = pets.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.breed?.toLowerCase().includes(search.toLowerCase()) ||
    p.species?.toLowerCase().includes(search.toLowerCase())
  );

  const petApts = selectedPet ? appointments.filter(a => a.pet_id === selectedPet.id) : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Patient Records</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage patient medical records</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Pet list */}
        <div className="lg:col-span-2 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 rounded-xl text-sm" />
          </div>
          <p className="text-xs text-muted-foreground">{filtered.length} patient{filtered.length !== 1 ? 's' : ''}</p>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filtered.map((pet, i) => (
              <motion.button key={pet.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => setSelectedPet(pet)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl border-2 text-left transition-all ${selectedPet?.id === pet.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/30 card-shadow'}`}>
                <div className="w-10 h-10 rounded-xl bg-paw-blue-light flex items-center justify-center text-xl flex-shrink-0">
                  {speciesEmoji[pet.species] || '🐾'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">{pet.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{pet.breed || pet.species}{pet.age ? `, ${pet.age}y` : ''}</p>
                </div>
              </motion.button>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <span className="text-3xl block mb-2">🐾</span>
                <p className="text-sm">No patients found</p>
              </div>
            )}
          </div>
        </div>

        {/* Pet detail */}
        <div className="lg:col-span-3">
          {!selectedPet ? (
            <div className="bg-card border-2 border-dashed border-border rounded-3xl h-96 flex flex-col items-center justify-center gap-3 text-center">
              <span className="text-5xl">🩺</span>
              <p className="font-semibold text-foreground">Select a patient</p>
              <p className="text-muted-foreground text-sm">Click on a patient to view their records</p>
            </div>
          ) : (
            <motion.div key={selectedPet.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              {/* Pet header */}
              <div className="bg-card border border-border rounded-3xl p-5 card-shadow">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-paw-blue-light flex items-center justify-center text-2xl flex-shrink-0">
                    {speciesEmoji[selectedPet.species] || '🐾'}
                  </div>
                  <div>
                    <h2 className="font-bold text-xl text-foreground">{selectedPet.name}</h2>
                    <p className="text-muted-foreground text-sm capitalize">{selectedPet.breed || selectedPet.species}{selectedPet.age ? ` · ${selectedPet.age} years` : ''}{selectedPet.weight ? ` · ${selectedPet.weight}kg` : ''}</p>
                  </div>
                </div>
              </div>

              {/* Medical notes */}
              <div className="bg-card border border-border rounded-2xl p-5 card-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <h3 className="font-bold text-foreground text-sm">Medical Notes</h3>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setAddingNote(!addingNote)} className="rounded-lg gap-1 text-xs">
                    <Plus className="w-3 h-3" /> Add Note
                  </Button>
                </div>
                <AnimatePresence>
                  {addingNote && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-3 overflow-hidden">
                      <textarea value={noteText} onChange={e => setNoteText(e.target.value)}
                        placeholder="Add prescription, diagnosis, or notes..."
                        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-ring" />
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline" onClick={() => { setAddingNote(false); setNoteText(''); }} className="rounded-lg flex-1 text-xs">Cancel</Button>
                        <Button size="sm" onClick={() => {
                          const newNotes = selectedPet.medical_notes ? `${selectedPet.medical_notes}\n\n[${new Date().toLocaleDateString()}] ${noteText}` : `[${new Date().toLocaleDateString()}] ${noteText}`;
                          updatePet.mutate({ id: selectedPet.id, data: { medical_notes: newNotes } });
                          setSelectedPet({ ...selectedPet, medical_notes: newNotes });
                        }} className="rounded-lg flex-1 bg-primary text-white text-xs gap-1">
                          <Save className="w-3 h-3" /> Save
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                {selectedPet.medical_notes ? (
                  <p className="text-sm text-muted-foreground bg-muted rounded-xl p-3 whitespace-pre-line leading-relaxed">{selectedPet.medical_notes}</p>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-3">No medical notes on record</p>
                )}
              </div>

              {/* Vaccinations */}
              <div className="bg-card border border-border rounded-2xl p-5 card-shadow">
                <div className="flex items-center gap-2 mb-3">
                  <Syringe className="w-4 h-4 text-secondary-foreground" />
                  <h3 className="font-bold text-foreground text-sm">Vaccination Records</h3>
                </div>
                {selectedPet.vaccinations?.length > 0 ? (
                  <div className="space-y-2">
                    {selectedPet.vaccinations.map((v, i) => (
                      <div key={i} className="flex items-center gap-3 p-2.5 bg-paw-green-light/40 rounded-xl text-sm">
                        <Syringe className="w-3.5 h-3.5 text-secondary-foreground flex-shrink-0" />
                        <div className="flex-1">
                          <span className="font-semibold text-foreground">{v.name}</span>
                          <span className="text-muted-foreground"> · {v.date}</span>
                        </div>
                        {v.next_due && <span className="text-xs text-accent font-medium">Due: {v.next_due}</span>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-3">No vaccination records</p>
                )}
              </div>

              {/* Appointment history */}
              {petApts.length > 0 && (
                <div className="bg-card border border-border rounded-2xl p-5 card-shadow">
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="w-4 h-4 text-primary" />
                    <h3 className="font-bold text-foreground text-sm">Visit History</h3>
                  </div>
                  <div className="space-y-2">
                    {petApts.map(a => (
                      <div key={a.id} className="flex items-center justify-between p-2.5 bg-muted rounded-xl text-sm">
                        <div>
                          <p className="font-medium text-foreground capitalize">{a.service}</p>
                          <p className="text-xs text-muted-foreground">{a.date} · {a.time}</p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${a.status === 'completed' ? 'bg-green-100 text-green-700' : a.status === 'accepted' ? 'bg-paw-blue-light text-primary' : 'bg-yellow-100 text-yellow-700'}`}>
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}