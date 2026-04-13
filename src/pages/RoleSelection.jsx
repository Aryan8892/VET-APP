import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle } from 'lucide-react';

const STATS = [
  { value: '10K+', label: 'Pet Owners' },
  { value: '500+', label: 'Vet Clinics' },
  { value: '50K+', label: 'Appointments' },
  { value: '4.9★', label: 'App Rating' },
];

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-paw-blue/10 -translate-y-1/3 translate-x-1/4 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-paw-green/10 translate-y-1/3 -translate-x-1/4 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-10 flex flex-col items-center">

        {/* Logo bar */}
        <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-2xl paw-gradient flex items-center justify-center shadow-lg animate-float">
            <span className="text-xl">🐾</span>
          </div>
          <span className="text-2xl font-bold text-foreground">PawCare</span>
        </motion.div>

        {/* Hero section */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="text-center mb-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-paw-blue-light text-primary text-xs font-semibold px-4 py-1.5 rounded-full mb-4 border border-primary/20">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-soft inline-block"></span>
            Trusted Pet Care Platform
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground leading-tight mb-4">
            The smartest way to care<br />for your <span className="text-primary">furry friends</span>
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Connect pet owners and veterinary clinics in one beautiful, easy-to-use platform.
          </p>
        </motion.div>

        {/* Hero image strip */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="w-full grid grid-cols-3 gap-3 mb-10 rounded-3xl overflow-hidden max-w-3xl">
          <div className="relative overflow-hidden rounded-2xl aspect-[3/4]">
            <img src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80&fit=crop" alt="Happy dog" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          </div>
          <div className="relative overflow-hidden rounded-2xl aspect-[3/4] mt-4">
            <img src="https://images.unsplash.com/photo-1548681528-6a5c45b66b42?w=400&q=80&fit=crop" alt="Cute cat" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          </div>
          <div className="relative overflow-hidden rounded-2xl aspect-[3/4]">
            <img src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=400&q=80&fit=crop" alt="Vet with pet" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          </div>
        </motion.div>

        {/* Stats bar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="w-full max-w-3xl grid grid-cols-4 gap-3 mb-10">
          {STATS.map(s => (
            <div key={s.label} className="bg-card border border-border rounded-2xl p-4 text-center card-shadow">
              <p className="text-xl md:text-2xl font-bold text-primary">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Choose Role label */}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-6">
          Choose Your Role
        </motion.p>

        {/* Role cards */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="w-full max-w-3xl grid md:grid-cols-2 gap-5 mb-10">
          <RoleCard
            image="https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600&q=80&fit=crop"
            badge="🐶 Pet Owner"
            title="I own a pet"
            description="Track health, book vet appointments, and manage vaccination records — all in one place."
            color="blue"
            features={["Manage pet profiles", "Book appointments", "Track vaccinations", "Find clinics nearby"]}
            onClick={() => navigate('/owner/dashboard')}
          />
          <RoleCard
            image="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&q=80&fit=crop"
            badge="🏥 Vet Clinic"
            title="I'm a vet / clinic"
            description="Manage appointments, patient records, and deliver exceptional care to all your patients."
            color="green"
            features={["Manage appointments", "Patient records", "Accept / reject bookings", "Add prescriptions"]}
            onClick={() => navigate('/clinic/setup')}
          />
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
          className="text-muted-foreground text-sm">
          Because every pet deserves a healthy life 🐾
        </motion.p>
      </div>
    </div>
  );
}

function RoleCard({ image, badge, title, description, color, features, onClick }) {
  const colorMap = {
    blue: { border: 'border-primary/20', hover: 'hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10', badge: 'bg-primary/10 text-primary border-primary/20', btn: 'bg-primary text-white hover:bg-primary/90' },
    green: { border: 'border-secondary/40', hover: 'hover:border-secondary/70 hover:shadow-xl hover:shadow-secondary/15', badge: 'bg-secondary/30 text-secondary-foreground border-secondary/40', btn: 'bg-secondary text-secondary-foreground hover:bg-secondary/80' },
  };
  const c = colorMap[color];

  return (
    <motion.button
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`w-full text-left bg-card border-2 ${c.border} ${c.hover} rounded-3xl overflow-hidden transition-all duration-300 card-shadow group`}
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
        <span className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full border backdrop-blur-sm ${c.badge}`}>
          {badge}
        </span>
      </div>

      {/* Content */}
      <div className="p-6">
        <h2 className="text-xl font-bold text-foreground mb-2">{title}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed mb-4">{description}</p>
        <ul className="space-y-2 mb-5">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
              {f}
            </li>
          ))}
        </ul>
        <div className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${c.btn}`}>
          Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </motion.button>
  );
}