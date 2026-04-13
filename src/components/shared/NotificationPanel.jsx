import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, CheckCircle, XCircle, Clock, Syringe } from 'lucide-react';

const statusIcon = {
  accepted:  <CheckCircle className="w-4 h-4 text-green-500" />,
  rejected:  <XCircle className="w-4 h-4 text-red-500" />,
  pending:   <Clock className="w-4 h-4 text-yellow-500" />,
  completed: <CheckCircle className="w-4 h-4 text-muted-foreground" />,
  referred:  <Calendar className="w-4 h-4 text-purple-500" />,
};

const statusMsg = {
  accepted:  'Appointment confirmed by clinic',
  rejected:  'Appointment was rejected',
  pending:   'Appointment awaiting confirmation',
  completed: 'Appointment completed',
  referred:  'Appointment referred to another clinic',
};

export default function NotificationsPanel({ open, onClose, appointments = [] }) {
  // Sort by most recent update
  const sorted = [...appointments].sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date));

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <p className="font-bold text-foreground text-sm">Notifications</p>
              <button onClick={onClose} className="p-1 rounded-lg hover:bg-muted">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-border">
              {sorted.length === 0 ? (
                <div className="py-10 flex flex-col items-center gap-2 text-center px-4">
                  <span className="text-3xl">🔔</span>
                  <p className="text-sm text-muted-foreground">No notifications yet</p>
                </div>
              ) : sorted.map(apt => (
                <div key={apt.id} className="px-4 py-3 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex-shrink-0">
                      {statusIcon[apt.status] || <Calendar className="w-4 h-4 text-primary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{apt.pet_name} – {apt.service}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{statusMsg[apt.status] || apt.status}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{apt.date} at {apt.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}