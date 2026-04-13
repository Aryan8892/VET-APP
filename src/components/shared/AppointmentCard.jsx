import { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, Hash } from 'lucide-react';

const statusConfig = {
  pending: { label: 'Pending', cls: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  accepted: { label: 'Confirmed', cls: 'bg-paw-green-light text-green-700 border-green-200' },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-600 border-red-200' },
  completed: { label: 'Completed', cls: 'bg-muted text-muted-foreground border-border' },
  rescheduled: { label: 'Rescheduled', cls: 'bg-blue-100 text-blue-600 border-blue-200' },
  referred: { label: 'Referred', cls: 'bg-purple-100 text-purple-600 border-purple-200' }
};

const serviceEmoji = { vaccination: '💉', checkup: '🩺', grooming: '✂️', dental: '🦷', surgery: '🔬', other: '📋' };

export default function AppointmentCard({ appointment, role = 'owner', onAccept, onReject, onReschedule, onRefer }) {
  const [showReferDialog, setShowReferDialog] = useState(false);
  const [referClinic, setReferClinic] = useState('');
  const status = statusConfig[appointment.status] || statusConfig.pending;

  const handleRefer = () => {
    if (!referClinic.trim()) return;
    onRefer?.(appointment, referClinic.trim());
    setShowReferDialog(false);
    setReferClinic('');
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 card-shadow transition-all hover:card-shadow-hover">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-paw-blue-light flex items-center justify-center text-xl flex-shrink-0">
          {serviceEmoji[appointment.service] || '📋'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold text-foreground text-sm">{appointment.pet_name}</p>
              <p className="text-muted-foreground text-xs mt-0.5 capitalize">{appointment.service?.replace('_', ' ')}</p>
            </div>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${status.cls} flex-shrink-0`}>
              {status.label}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 mt-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" /> {appointment.date}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" /> {appointment.time}
            </span>
            {role === 'owner' && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="w-3.5 h-3.5" /> {appointment.clinic_name}
              </span>
            )}
          </div>

          {/* Booking ID */}
          {appointment.booking_id &&
            <div className="flex items-center gap-1 mt-1.5">
              <Hash className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground font-mono">{appointment.booking_id}</span>
            </div>
          }

          {/* Clinic view: owner info + call button */}
          {role === 'clinic' &&
            <div className="flex items-center justify-between mt-2">
              {appointment.owner_name &&
                <p className="text-xs text-muted-foreground">
                  Owner: <span className="font-medium text-foreground">{appointment.owner_name}</span>
                </p>
              }
              {appointment.owner_phone &&
                <a
                  href={`tel:${appointment.owner_phone}`}
                  className="flex items-center gap-1 text-xs font-medium text-primary bg-primary/10 hover:bg-primary hover:text-white px-2.5 py-1 rounded-lg transition-colors">

                  <Phone className="w-3 h-3" /> Call
                </a>
              }
            </div>
          }

          {/* Owner view: referred clinic info */}
          {role === 'owner' && appointment.status === 'referred' && appointment.referred_to &&
            <p className="text-xs text-purple-600 mt-1.5 bg-purple-50 px-2 py-1 rounded-lg">
              Referred to: <strong>{appointment.referred_to}</strong>
            </p>
          }

          {/* Clinic action buttons */}
          {role === 'clinic' &&
            <div className="flex flex-wrap gap-2 mt-3">
              {appointment.status === 'pending' &&
                <>
                  <button onClick={() => onAccept?.(appointment)} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors">Accept</button>
                  <button onClick={() => setShowReferDialog(true)} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white transition-colors">Refer</button>
                  <button onClick={() => onReject?.(appointment)} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors">Reject</button>
                  <button onClick={() => onReschedule?.(appointment)} className="bg-blue-100 text-blue-600 px-3 py-1.5 text-xs font-medium rounded-lg hover:bg-muted/80 transition-colors">Reschedule</button>
                </>
              }
              {appointment.status === 'accepted' &&
                <button onClick={() => onReschedule?.(appointment)} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors">Reschedule</button>
              }
            </div>
          }

          {/* Refer dialog */}
          {showReferDialog &&
            <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
              <p className="text-xs font-semibold text-purple-700">Refer to another clinic:</p>
              <input
                value={referClinic}
                onChange={(e) => setReferClinic(e.target.value)}
                placeholder="Enter clinic name..."
                className="w-full text-xs rounded-lg border border-purple-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300 bg-white" />

              <div className="flex gap-2">
                <button onClick={handleRefer} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors">Confirm Referral</button>
                <button onClick={() => setShowReferDialog(false)} className="text-xs font-medium px-3 py-1.5 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors">Cancel</button>
              </div>
            </div>
          }
        </div>
      </div>
    </div>);

}