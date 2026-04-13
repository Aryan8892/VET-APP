import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PetCard from '@/components/owner/PetCard';

export default function Pets() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', species: '', breed: '', age: '', weight: '', gender: '' });

  const { data: pets = [] } = useQuery({
    queryKey: ['pets'],
    queryFn: () => base44.entities.Pet.list('-created_date', 20),
  });

  const createMut = useMutation({
    mutationFn: (data) => base44.entities.Pet.create(data),
    onSuccess: () => { qc.invalidateQueries(['pets']); setShowForm(false); setForm({ name: '', species: '', breed: '', age: '', weight: '', gender: '' }); },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMut.mutate({ ...form, age: form.age ? Number(form.age) : undefined, weight: form.weight ? Number(form.weight) : undefined });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Pets</h1>
          <p className="text-muted-foreground text-sm mt-1">{pets.length} pet{pets.length !== 1 ? 's' : ''} registered</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="rounded-xl bg-primary hover:bg-primary/90 text-white gap-2">
          <Plus className="w-4 h-4" /> Add Pet
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-card border border-border rounded-3xl p-6 card-shadow overflow-hidden"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg text-foreground">Add New Pet</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-muted"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pet Name *</Label>
                <Input placeholder="e.g. Buddy" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required className="rounded-xl border-input" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Species *</Label>
                <Select value={form.species} onValueChange={v => setForm({ ...form, species: v })}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select species" /></SelectTrigger>
                  <SelectContent>
                    {['dog', 'cat', 'bird', 'rabbit', 'other'].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Breed</Label>
                <Input placeholder="e.g. Golden Retriever" value={form.breed} onChange={e => setForm({ ...form, breed: e.target.value })} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Gender</Label>
                <Select value={form.gender} onValueChange={v => setForm({ ...form, gender: v })}>
                  <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male ♂️</SelectItem>
                    <SelectItem value="female">Female ♀️</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Age (years)</Label>
                <Input type="number" placeholder="e.g. 3" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Weight (kg)</Label>
                <Input type="number" placeholder="e.g. 12.5" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} className="rounded-xl" />
              </div>
              <div className="sm:col-span-2 flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl flex-1">Cancel</Button>
                <Button type="submit" disabled={createMut.isPending} className="rounded-xl flex-1 bg-primary hover:bg-primary/90 text-white gap-2">
                  <Save className="w-4 h-4" /> {createMut.isPending ? 'Saving...' : 'Save Pet'}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {pets.length === 0 && !showForm ? (
        <div className="bg-card border-2 border-dashed border-border rounded-3xl py-16 flex flex-col items-center gap-4 text-center">
          <span className="text-6xl">🐾</span>
          <div>
            <p className="font-bold text-xl text-foreground">No pets yet</p>
            <p className="text-muted-foreground mt-1">Add your first furry friend to get started!</p>
          </div>
          <Button onClick={() => setShowForm(true)} className="mt-2 rounded-xl bg-primary text-white hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-1.5" /> Add Your First Pet
          </Button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {pets.map((pet, i) => (
            <motion.div key={pet.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <PetCard pet={pet} onClick={() => navigate(`/owner/pets/${pet.id}`)} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}