import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';

const speciesImages = {
  dog: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&q=80&fit=crop&crop=faces',
  cat: 'https://images.unsplash.com/photo-1548681528-6a5c45b66b42?w=200&q=80&fit=crop&crop=faces',
  bird: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=200&q=80&fit=crop',
  rabbit: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=200&q=80&fit=crop',
  other: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=200&q=80&fit=crop',
};

const speciesGradients = {
  dog: 'from-blue-400 to-primary',
  cat: 'from-purple-400 to-pink-400',
  bird: 'from-yellow-400 to-orange-400',
  rabbit: 'from-pink-400 to-rose-400',
  other: 'from-teal-400 to-green-400',
};

export default function PetCard({ pet, onClick }) {
  const imgSrc = pet.photo_url || speciesImages[pet.species] || speciesImages.other;
  const gradient = speciesGradients[pet.species] || 'from-teal-400 to-green-400';

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className="bg-card border border-border rounded-2xl overflow-hidden cursor-pointer card-shadow hover:card-shadow-hover transition-all duration-200 group"
    >
      {/* Image strip */}
      <div className="relative h-28 overflow-hidden">
        <img src={imgSrc} alt={pet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-30`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        {/* Gender badge */}
        {pet.gender && (
          <span className="absolute top-2 right-2 bg-white/20 backdrop-blur-sm text-white text-xs rounded-full px-2 py-0.5">
            {pet.gender === 'male' ? '♂️ Male' : '♀️ Female'}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-foreground">{pet.name}</h3>
          <p className="text-muted-foreground text-xs mt-0.5 capitalize truncate">
            {pet.breed || pet.species}{pet.age ? ` · ${pet.age}y` : ''}{pet.weight ? ` · ${pet.weight}kg` : ''}
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0" />
      </div>
    </motion.div>
  );
}