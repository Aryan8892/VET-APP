import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Phone, Clock, Scissors, Edit, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SERVICE_LABELS = {
  vaccination: { label: 'Vaccination', emoji: '💉' },
  checkup: { label: 'General Checkup', emoji: '🩺' },
  grooming: { label: 'Grooming', emoji: '✂️' },
  dental: { label: 'Dental Care', emoji: '🦷' },
  surgery: { label: 'Surgery', emoji: '🔬' },
  other: { label: 'Other Services', emoji: '📋' },
};

export default function ClinicProfile() {
  const navigate = useNavigate();

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { data: clinics = [], isLoading } = useQuery({
    queryKey: ['my-clinic'],
    queryFn: () => base44.entities.Clinic.filter({ owner_email: user?.email }),
    enabled: !!user?.email,
  });

  const clinic = clinics[0];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!clinic) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 space-y-4">
        <div className="text-6xl">🏥</div>
        <h2 className="text-2xl font-bold text-foreground">No Clinic Profile Yet</h2>
        <p className="text-muted-foreground">Set up your clinic profile so pet owners can find and book with you.</p>
        <Button onClick={() => navigate('/clinic/setup')} className="bg-primary text-white hover:bg-primary/90 rounded-xl">
          Set Up Clinic Profile
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-3xl overflow-hidden card-shadow">
        {/* Banner */}
        <div className="h-32 paw-gradient relative">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Ctext x='5' y='35' font-size='28'%3E🐾%3C/text%3E%3C/svg%3E\")",
            backgroundSize: '60px'
          }} />
        </div>
        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="-mt-10 mb-4 flex items-end justify-between">
            <div className="w-20 h-20 rounded-2xl bg-white border-4 border-card shadow-md flex items-center justify-center text-4xl">
              🏥
            </div>
            <Button onClick={() => navigate('/clinic/setup')} variant="outline" size="sm" className="rounded-xl flex items-center gap-2">
              <Edit className="w-3.5 h-3.5" /> Edit Profile
            </Button>
          </div>
          <h1 className="text-2xl font-bold text-foreground">{clinic.name}</h1>
          {clinic.description && <p className="text-muted-foreground text-sm mt-1">{clinic.description}</p>}
          {clinic.rating && (
            <div className="flex items-center gap-1 mt-2">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold text-sm">{clinic.rating}</span>
              {clinic.review_count && <span className="text-muted-foreground text-xs">({clinic.review_count} reviews)</span>}
            </div>
          )}
        </div>
      </motion.div>

      {/* Contact & Location */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-3xl p-6 card-shadow space-y-4">
        <h2 className="font-bold text-foreground flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> Contact & Location</h2>
        <div className="space-y-3">
          {clinic.phone && (
            <InfoRow icon={<Phone className="w-4 h-4 text-primary" />} label="Phone" value={clinic.phone} />
          )}
          {clinic.address && (
            <InfoRow icon={<MapPin className="w-4 h-4 text-primary" />} label="Address" value={clinic.address} />
          )}
          {clinic.city && (
            <InfoRow icon={<MapPin className="w-4 h-4 text-primary" />} label="City" value={clinic.city} />
          )}
          {clinic.opening_hours && (
            <InfoRow icon={<Clock className="w-4 h-4 text-primary" />} label="Hours" value={clinic.opening_hours} />
          )}
        </div>
      </motion.div>

      {/* Services */}
      {clinic.services?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-3xl p-6 card-shadow">
          <h2 className="font-bold text-foreground flex items-center gap-2 mb-4">
            <Scissors className="w-4 h-4 text-primary" /> Services Offered
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {clinic.services.map(s => {
              const info = SERVICE_LABELS[s] || { label: s, emoji: '📋' };
              const price = clinic.service_pricing?.[s];
              return (
                <div key={s} className="flex flex-col items-center gap-1.5 p-4 rounded-2xl bg-paw-blue-light/40 border border-primary/10 text-center">
                  <span className="text-2xl">{info.emoji}</span>
                  <span className="text-xs font-semibold text-foreground">{info.label}</span>
                  {price && <span className="text-xs font-bold text-primary">{price}</span>}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}