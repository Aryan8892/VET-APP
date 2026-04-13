import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, ArrowRight, ArrowLeft, Stethoscope, MapPin, Phone, Clock, Scissors, LocateFixed } from 'lucide-react';

const SERVICES_LIST = [
  { id: 'vaccination', label: 'Vaccination', emoji: '💉' },
  { id: 'checkup', label: 'General Checkup', emoji: '🩺' },
  { id: 'grooming', label: 'Grooming', emoji: '✂️' },
  { id: 'dental', label: 'Dental Care', emoji: '🦷' },
  { id: 'surgery', label: 'Surgery', emoji: '🔬' },
  { id: 'other', label: 'Other Services', emoji: '📋' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const TIME_SLOTS = [
  '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
  '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM',
];

const STEPS = [
  { id: 1, label: 'Basic Info', icon: Stethoscope },
  { id: 2, label: 'Location', icon: MapPin },
  { id: 3, label: 'Services', icon: Scissors },
  { id: 4, label: 'Schedule', icon: Clock },
];

export default function ClinicSetup() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [step, setStep] = useState(1);
  const [existingClinicId, setExistingClinicId] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    phone: '',
    address: '',
    city: '',
    services: [],
    service_pricing: {},
    days: [],
    opening_hours: '',
    open_time: '09:00 AM',
    close_time: '06:00 PM',
  });

  // Check if clinic already exists for this user
  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { isLoading: checkingExisting } = useQuery({
    queryKey: ['my-clinic'],
    queryFn: () => base44.entities.Clinic.filter({ owner_email: user?.email }),
    enabled: !!user?.email,
    onSuccess: (data) => {
      if (data && data.length > 0) {
        const c = data[0];
        setExistingClinicId(c.id);
        setForm({
          name: c.name || '',
          description: c.description || '',
          phone: c.phone || '',
          address: c.address || '',
          city: c.city || '',
          services: c.services || [],
          service_pricing: c.service_pricing || {},
          days: [],
          opening_hours: c.opening_hours || '',
          open_time: '09:00 AM',
          close_time: '06:00 PM',
        });
      }
    },
  });

  const saveMut = useMutation({
    mutationFn: (data) => {
      if (existingClinicId) {
        return base44.entities.Clinic.update(existingClinicId, data);
      }
      return base44.entities.Clinic.create(data);
    },
    onSuccess: () => {
      qc.invalidateQueries(['my-clinic']);
      navigate('/clinic/dashboard');
    },
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const toggleService = (id) => {
    set('services', form.services.includes(id)
      ? form.services.filter(s => s !== id)
      : [...form.services, id]);
  };

  const toggleDay = (day) => {
    set('days', form.days.includes(day)
      ? form.days.filter(d => d !== day)
      : [...form.days, day]);
  };

  const canProceed = () => {
    if (step === 1) return form.name.trim().length > 0 && form.phone.trim().length > 0;
    if (step === 2) return form.address.trim().length > 0 && form.city.trim().length > 0;
    if (step === 3) return form.services.length > 0;
    return form.days.length > 0;
  };

  const handleFinish = () => {
    const opening_hours = form.days.length > 0
      ? `${form.days.join(', ')}: ${form.open_time} – ${form.close_time}`
      : form.opening_hours;

    saveMut.mutate({
      name: form.name,
      description: form.description,
      phone: form.phone,
      address: form.address,
      city: form.city,
      services: form.services,
      service_pricing: form.service_pricing,
      opening_hours,
      owner_email: user?.email,
    });
  };

  if (checkingExisting) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center py-10 px-4">
      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-paw-green/10 -translate-y-1/3 translate-x-1/4 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-paw-blue/10 translate-y-1/3 -translate-x-1/4 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-11 h-11 rounded-2xl paw-gradient flex items-center justify-center shadow-lg">
              <span className="text-xl">🐾</span>
            </div>
            <span className="text-2xl font-bold text-foreground">PawCare</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {existingClinicId ? 'Update Clinic Profile' : 'Set Up Your Clinic'}
          </h1>
          <p className="text-muted-foreground">
            {existingClinicId
              ? 'Update your clinic information below.'
              : 'Tell us about your clinic so pet owners can find you.'}
          </p>
        </motion.div>

        {/* Step indicators */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                  active ? 'bg-primary text-white shadow-md' :
                  done ? 'bg-paw-green-light text-green-700' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {done ? <CheckCircle className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{s.label}</span>
                  <span className="sm:hidden">{s.id}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-6 h-0.5 rounded-full transition-colors ${done ? 'bg-primary' : 'bg-border'}`} />
                )}
              </div>
            );
          })}
        </motion.div>

        {/* Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
            className="bg-card border border-border rounded-3xl p-6 md:p-8 card-shadow"
          >
            {step === 1 && <StepBasicInfo form={form} set={set} />}
            {step === 2 && <StepLocation form={form} set={set} />}
            {step === 3 && <StepServices form={form} set={set} toggleService={toggleService} />}
            {step === 4 && <StepSchedule form={form} set={set} toggleDay={toggleDay} />}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
              <button
                onClick={() => step > 1 ? setStep(s => s - 1) : navigate('/')}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> {step > 1 ? 'Back' : 'Cancel'}
              </button>

              {step < 4 ? (
                <button
                  onClick={() => setStep(s => s + 1)}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleFinish}
                  disabled={!canProceed() || saveMut.isPending}
                  className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {saveMut.isPending ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</span>
                  ) : (
                    <><CheckCircle className="w-4 h-4" /> {existingClinicId ? 'Save Changes' : 'Complete Setup'}</>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <p className="text-center text-xs text-muted-foreground mt-6">
          You can update your clinic information anytime from the settings.
        </p>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all placeholder:text-muted-foreground";

function StepBasicInfo({ form, set }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground mb-1">Basic Information</h2>
        <p className="text-sm text-muted-foreground">Let's start with the essentials about your clinic.</p>
      </div>
      <Field label="Clinic Name" required>
        <input className={inputCls} placeholder="e.g. Happy Paws Veterinary Clinic" value={form.name} onChange={e => set('name', e.target.value)} />
      </Field>
      <Field label="Phone Number" required>
        <input className={inputCls} placeholder="e.g. +1 234 567 8900" value={form.phone} onChange={e => set('phone', e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className={`${inputCls} resize-none h-24`} placeholder="Briefly describe your clinic, specialties, and approach to care..." value={form.description} onChange={e => set('description', e.target.value)} />
      </Field>
    </div>
  );
}

function StepLocation({ form, set }) {
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const fetchLocation = () => {
    if (!navigator.geolocation) { setLocError('Geolocation not supported by your browser.'); return; }
    setLocating(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const data = await res.json();
          const addr = data.address || {};
          const road = addr.road || addr.pedestrian || '';
          const houseNum = addr.house_number ? `${addr.house_number} ` : '';
          set('address', `${houseNum}${road}`.trim() || data.display_name?.split(',')[0] || '');
          set('city', addr.city || addr.town || addr.village || addr.county || '');
        } catch {
          setLocError('Could not resolve address. Please enter manually.');
        }
        setLocating(false);
      },
      () => { setLocError('Location access denied. Please enter manually.'); setLocating(false); }
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground mb-1">Location</h2>
        <p className="text-sm text-muted-foreground">Help pet owners find your clinic easily.</p>
      </div>
      <button
        type="button"
        onClick={fetchLocation}
        disabled={locating}
        className="flex items-center gap-2 text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2.5 rounded-xl transition-all disabled:opacity-60 w-full justify-center border border-primary/20"
      >
        {locating
          ? <><span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" /> Detecting location...</>
          : <><LocateFixed className="w-4 h-4" /> Use my current location</>}
      </button>
      {locError && <p className="text-xs text-destructive">{locError}</p>}
      <Field label="Street Address" required>
        <input className={inputCls} placeholder="e.g. 123 Main Street, Suite 4" value={form.address} onChange={e => set('address', e.target.value)} />
      </Field>
      <Field label="City" required>
        <input className={inputCls} placeholder="e.g. New York" value={form.city} onChange={e => set('city', e.target.value)} />
      </Field>
    </div>
  );
}

function StepServices({ form, set, toggleService }) {
  const setPrice = (id, price) => {
    set('service_pricing', { ...form.service_pricing, [id]: price });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground mb-1">Services & Pricing</h2>
        <p className="text-sm text-muted-foreground">Select services and optionally add pricing for each.</p>
      </div>
      <div className="space-y-3">
        {SERVICES_LIST.map(s => {
          const active = form.services.includes(s.id);
          return (
            <div key={s.id} className={`rounded-2xl border-2 transition-all duration-200 overflow-hidden ${
              active ? 'border-primary bg-primary/5' : 'border-border bg-background'
            }`}>
              <button
                type="button"
                onClick={() => toggleService(s.id)}
                className="w-full flex items-center gap-3 p-3 text-left"
              >
                <span className="text-xl">{s.emoji}</span>
                <span className={`text-sm font-semibold flex-1 ${active ? 'text-primary' : 'text-muted-foreground'}`}>{s.label}</span>
                {active && <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />}
              </button>
              {active && (
                <div className="px-3 pb-3 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Price:</span>
                  <input
                    className="flex-1 text-xs rounded-lg border border-input bg-background px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
                    placeholder="e.g. ₹25 or Free"
                    value={form.service_pricing?.[s.id] || ''}
                    onChange={e => setPrice(s.id, e.target.value)}
                    onClick={e => e.stopPropagation()}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StepSchedule({ form, set, toggleDay }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-foreground mb-1">Availability & Schedule</h2>
        <p className="text-sm text-muted-foreground">Set the days and hours you're open for appointments.</p>
      </div>

      <Field label="Available Days" required>
        <div className="flex flex-wrap gap-2 mt-1">
          {DAYS.map(day => {
            const active = form.days.includes(day);
            const short = day.slice(0, 3);
            return (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all duration-200 ${
                  active
                    ? 'border-primary bg-primary text-white shadow-sm'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/40'
                }`}
              >
                {short}
              </button>
            );
          })}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Opening Time">
          <select className={inputCls} value={form.open_time} onChange={e => set('open_time', e.target.value)}>
            {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Closing Time">
          <select className={inputCls} value={form.close_time} onChange={e => set('close_time', e.target.value)}>
            {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
      </div>

      {form.days.length > 0 && (
        <div className="bg-paw-green-light/40 border border-secondary/30 rounded-2xl px-4 py-3 text-sm text-secondary-foreground">
          <strong>Preview:</strong> {form.days.map(d => d.slice(0, 3)).join(', ')} · {form.open_time} – {form.close_time}
        </div>
      )}
    </div>
  );
}