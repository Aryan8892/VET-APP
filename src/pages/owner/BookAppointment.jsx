import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, CheckCircle, Search, ChevronRight, MapPin, Phone, Star, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const services = [
  { value: 'vaccination', label: 'Vaccination', emoji: '💉' },
  { value: 'checkup', label: 'General Checkup', emoji: '🩺' },
  { value: 'grooming', label: 'Grooming', emoji: '✂️' },
  { value: 'dental', label: 'Dental Care', emoji: '🦷' },
  { value: 'surgery', label: 'Surgery', emoji: '🔬' },
  { value: 'other', label: 'Other', emoji: '📋' },
];

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];

const DONATION_AMOUNTS = [0, 1, 2, 5, 10];

export default function BookAppointment() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    pet_id: '', pet_name: '', clinic_id: '', clinic_name: '',
    service: '', date: '', time: '', notes: '', donation: 0,
  });
  const [clinicSearch, setClinicSearch] = useState('');
  const [booked, setBooked] = useState(false);
  const [bookingId, setBookingId] = useState('');

  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: pets = [] } = useQuery({ queryKey: ['pets'], queryFn: () => base44.entities.Pet.list() });
  const { data: clinics = [] } = useQuery({ queryKey: ['clinics'], queryFn: () => base44.entities.Clinic.list() });

  const filteredClinics = clinics.filter(c =>
    c.name?.toLowerCase().includes(clinicSearch.toLowerCase()) ||
    c.city?.toLowerCase().includes(clinicSearch.toLowerCase())
  );

  const selectedClinic = clinics.find(c => c.id === form.clinic_id);

  const generateBookingId = () => 'BK' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 100);

  const createMut = useMutation({
    mutationFn: (data) => {
      const bid = generateBookingId();
      setBookingId(bid);
      return base44.entities.Appointment.create({
        ...data,
        booking_id: bid,
        owner_email: user?.email,
        owner_name: user?.full_name,
        owner_phone: user?.phone || '',
      });
    },
    onSuccess: () => { qc.invalidateQueries(['appointments']); setBooked(true); },
  });

  if (booked) return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto text-center py-16 space-y-4">
      <div className="w-20 h-20 rounded-full bg-paw-green-light mx-auto flex items-center justify-center animate-float">
        <CheckCircle className="w-10 h-10 text-secondary-foreground" />
      </div>
      <h2 className="text-2xl font-bold text-foreground">Appointment Booked!</h2>
      <p className="text-muted-foreground">Your appointment at <strong>{form.clinic_name}</strong> has been submitted. The clinic will confirm shortly.</p>
      {form.donation > 0 && (
        <div className="bg-pink-50 border border-pink-200 rounded-2xl px-4 py-3 flex items-center gap-2 text-sm text-pink-700">
          <Heart className="w-4 h-4 fill-pink-400 text-pink-400" />
          Thank you for your <strong>${form.donation}</strong> donation! 🐾
        </div>
      )}
      <div className="bg-muted rounded-2xl p-4 text-left space-y-2 text-sm">
        <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-3 py-2 mb-3">
          <span className="text-primary font-mono font-bold text-base"># {bookingId}</span>
          <span className="text-xs text-muted-foreground">Booking ID</span>
        </div>
        <p><span className="text-muted-foreground">Pet:</span> <strong>{form.pet_name}</strong></p>
        <p><span className="text-muted-foreground">Service:</span> <strong className="capitalize">{form.service}</strong></p>
        <p><span className="text-muted-foreground">Date:</span> <strong>{form.date} at {form.time}</strong></p>
        <p><span className="text-muted-foreground">Clinic:</span> <strong>{form.clinic_name}</strong></p>
      </div>
      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={() => { setBooked(false); setStep(1); setForm({ pet_id: '', pet_name: '', clinic_id: '', clinic_name: '', service: '', date: '', time: '', notes: '', donation: 0 }); }} className="flex-1 rounded-xl">Book Another</Button>
        <Button onClick={() => navigate('/owner/dashboard')} className="flex-1 rounded-xl bg-primary text-white hover:bg-primary/90">Go Home</Button>
      </div>
    </motion.div>
  );

  const TOTAL_STEPS = 4;
  const stepLabels = ['Pet & Service', 'Choose Clinic', 'Date & Time', 'Confirm'];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Book Appointment</h1>
        <p className="text-muted-foreground text-sm mt-1">Schedule a visit for your pet</p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map(s => (
          <div key={s} className="flex items-center gap-1.5 flex-shrink-0">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${step >= s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
              {step > s ? <CheckCircle className="w-4 h-4" /> : s}
            </div>
            {s < TOTAL_STEPS && <div className={`h-0.5 w-8 rounded-full transition-all ${step > s ? 'bg-primary' : 'bg-border'}`} />}
          </div>
        ))}
        <span className="ml-2 text-xs text-muted-foreground flex-shrink-0">{stepLabels[step - 1]}</span>
      </div>

      {/* Step 1 – Pet & Service */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-3xl p-6 card-shadow space-y-5">
          <h2 className="font-bold text-lg">Select Pet & Service</h2>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Select Pet</Label>
            <Select value={form.pet_id} onValueChange={v => { const p = pets.find(x => x.id === v); setForm({ ...form, pet_id: v, pet_name: p?.name || '' }); }}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Choose your pet" /></SelectTrigger>
              <SelectContent>{pets.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.species})</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Service Type</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {services.map(s => (
                <button key={s.value} onClick={() => setForm({ ...form, service: s.value })}
                  className={`p-3 rounded-2xl border-2 text-left transition-all duration-200 ${form.service === s.value ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                  <span className="text-xl block mb-1">{s.emoji}</span>
                  <span className="text-xs font-semibold text-foreground">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
          <Button disabled={!form.pet_id || !form.service} onClick={() => setStep(2)} className="w-full rounded-xl bg-primary text-white hover:bg-primary/90 gap-2">
            Continue <ChevronRight className="w-4 h-4" />
          </Button>
        </motion.div>
      )}

      {/* Step 2 – Choose Clinic (notification-style list) */}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-3xl p-6 card-shadow space-y-4">
          <h2 className="font-bold text-lg">Choose a Clinic</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search clinics by name or city..." value={clinicSearch} onChange={e => setClinicSearch(e.target.value)} className="pl-9 rounded-xl" />
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
            {filteredClinics.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <span className="text-3xl block mb-2">🏥</span>
                <p className="text-sm">No clinics found</p>
              </div>
            ) : filteredClinics.map(c => {
              const isSelected = form.clinic_id === c.id;
              const servicePrice = c.service_pricing?.[form.service];
              return (
                <button key={c.id} onClick={() => setForm({ ...form, clinic_id: c.id, clinic_name: c.name })}
                  className={`w-full text-left rounded-2xl border-2 transition-all p-3 flex items-start gap-3 ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30 bg-background'}`}>
                  {/* Icon */}
                  <div className="w-11 h-11 rounded-xl bg-paw-blue-light flex items-center justify-center text-xl flex-shrink-0">🏥</div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-foreground truncate">{c.name}</p>
                      {isSelected && <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                      {c.city && <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="w-3 h-3" />{c.city}</span>}
                      {c.phone && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="w-3 h-3" />{c.phone}</span>}
                      {c.rating && <span className="flex items-center gap-1 text-xs text-amber-500 font-medium"><Star className="w-3 h-3 fill-amber-400" />{c.rating}</span>}
                    </div>
                    {c.opening_hours && <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><Clock className="w-3 h-3" />{c.opening_hours}</p>}
                    {/* Service pricing highlight */}
                    {servicePrice && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 bg-paw-green-light text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                        <span className="capitalize">{form.service}</span>
                        <span className="bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{servicePrice}</span>
                      </div>
                    )}
                    {/* Services tags */}
                    {c.services?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {c.services.slice(0, 4).map(s => (
                          <span key={s} className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${s === form.service ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>{s}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1 rounded-xl">Back</Button>
            <Button disabled={!form.clinic_id} onClick={() => setStep(3)} className="flex-1 rounded-xl bg-primary text-white hover:bg-primary/90 gap-2">
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {/* Step 3 – Date & Time */}
      {step === 3 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-3xl p-6 card-shadow space-y-5">
          <h2 className="font-bold text-lg">Date & Time</h2>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</Label>
            <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} min={new Date().toISOString().split('T')[0]} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Time Slot</Label>
            <div className="grid grid-cols-4 gap-2">
              {timeSlots.map(t => (
                <button key={t} onClick={() => setForm({ ...form, time: t })}
                  className={`p-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${form.time === t ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/40 text-foreground'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notes (optional)</Label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Any specific concerns or information..." className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm resize-none h-20 focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>

          {/* Donation */}
          <div className="bg-pink-50 border border-pink-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-500" />
              <p className="text-sm font-semibold text-pink-700">Optional: Support Animal Welfare 🐾</p>
            </div>
            <p className="text-xs text-pink-600">Add a small donation to support animal rescue programs. Completely optional!</p>
            <div className="flex flex-wrap gap-2">
              {DONATION_AMOUNTS.map(amt => (
                <button key={amt} onClick={() => setForm({ ...form, donation: amt })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all ${form.donation === amt ? 'border-pink-400 bg-pink-400 text-white' : 'border-pink-200 bg-white text-pink-600 hover:border-pink-300'}`}>
                  {amt === 0 ? 'Skip' : `₹${amt}`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(2)} className="flex-1 rounded-xl">Back</Button>
            <Button disabled={!form.date || !form.time} onClick={() => setStep(4)} className="flex-1 rounded-xl bg-primary text-white hover:bg-primary/90 gap-2">
              Continue <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      )}

      {/* Step 4 – Confirm */}
      {step === 4 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-3xl p-6 card-shadow space-y-5">
          <h2 className="font-bold text-lg">Confirm Booking</h2>

          {/* Summary */}
          <div className="bg-muted rounded-2xl p-4 space-y-2.5 text-sm">
            <SummaryRow label="Pet" value={form.pet_name} />
            <SummaryRow label="Clinic" value={form.clinic_name} />
            <SummaryRow label="Service" value={<span className="capitalize">{form.service}</span>} />
            {selectedClinic?.service_pricing?.[form.service] && (
              <SummaryRow label="Price" value={<span className="text-primary font-bold">{selectedClinic.service_pricing[form.service]}</span>} />
            )}
            <SummaryRow label="Date & Time" value={`${form.date} at ${form.time}`} />
            {form.donation > 0 && (
              <SummaryRow label="Donation" value={<span className="text-pink-600 font-semibold">+₹${form.donation} 💝</span>} />
            )}
          </div>

          {selectedClinic && (
            <div className="flex items-center gap-3 p-3 bg-paw-blue-light/40 rounded-xl border border-primary/10">
              <div className="w-10 h-10 rounded-xl bg-paw-blue-light flex items-center justify-center text-xl">🏥</div>
              <div>
                <p className="text-sm font-semibold text-foreground">{selectedClinic.name}</p>
                {selectedClinic.phone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> {selectedClinic.phone}</p>}
                {selectedClinic.address && <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {selectedClinic.address}</p>}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(3)} className="flex-1 rounded-xl">Back</Button>
            <Button disabled={createMut.isPending} onClick={() => createMut.mutate(form)} className="flex-1 rounded-xl bg-primary text-white hover:bg-primary/90">
              {createMut.isPending ? 'Booking...' : 'Confirm Booking'}
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}