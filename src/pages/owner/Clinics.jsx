import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Phone, Star, Clock, Calendar } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';



export default function Clinics() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: clinics = [] } = useQuery({
    queryKey: ['clinics'],
    queryFn: () => base44.entities.Clinic.list(),
  });

  const filtered = clinics.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.city?.toLowerCase().includes(search.toLowerCase()) ||
    c.address?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden h-40">
        <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80&fit=crop" alt="Find clinics" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-6">
          <h1 className="text-2xl font-bold text-white">Find Clinics</h1>
          <p className="text-white/70 text-sm mt-1">Discover trusted veterinary clinics near you</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by clinic name or city..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-11 rounded-2xl h-12 text-sm border-border focus:border-primary bg-card"
        />
      </div>

      <p className="text-sm text-muted-foreground">{filtered.length} clinic{filtered.length !== 1 ? 's' : ''} found</p>

      {filtered.length === 0 ? (
        <div className="bg-card border-2 border-dashed border-border rounded-3xl py-16 flex flex-col items-center gap-4 text-center">
          <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=200&q=80&fit=crop" alt="No clinics" className="w-20 h-20 rounded-full object-cover opacity-60" />
          <div>
            <p className="font-bold text-xl text-foreground">No clinics found</p>
            <p className="text-muted-foreground mt-1 text-sm">Try a different search term</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((clinic, i) => (
            <motion.div key={clinic.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <ClinicCard clinic={clinic} onBook={() => navigate('/owner/book')} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function ClinicCard({ clinic, onBook }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 card-shadow hover:card-shadow-hover transition-all">
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-paw-blue-light flex items-center justify-center text-3xl flex-shrink-0">🏥</div>

        {/* Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-foreground text-base leading-tight">{clinic.name}</h3>
              {clinic.city && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                  <MapPin className="w-3 h-3" /> {clinic.city}{clinic.address ? `, ${clinic.address}` : ''}
                </span>
              )}
            </div>
            {clinic.rating && (
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-600 text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {clinic.rating}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 mt-2">
            {clinic.phone && (
              <a href={`tel:${clinic.phone}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                <Phone className="w-3.5 h-3.5" /> {clinic.phone}
              </a>
            )}
            {clinic.opening_hours && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5" /> {clinic.opening_hours}
              </span>
            )}
          </div>

          {clinic.description && (
            <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{clinic.description}</p>
          )}

          {/* Services with pricing */}
          {clinic.services?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {clinic.services.map(s => {
                const price = clinic.service_pricing?.[s];
                return (
                  <span key={s} className="inline-flex items-center gap-1.5 text-xs bg-paw-blue-light text-primary px-2.5 py-1 rounded-full font-medium capitalize">
                    {s}
                    {price && (
                      <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {price}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Button onClick={onBook} className="w-full rounded-xl bg-primary text-white hover:bg-primary/90 gap-2 mt-4">
        <Calendar className="w-4 h-4" /> Book Appointment
      </Button>
    </div>
  );
}