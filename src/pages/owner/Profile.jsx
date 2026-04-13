import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, MapPin, Phone, Mail, Edit2, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      setForm({
        full_name: u.full_name || '',
        phone: u.phone || '',
        address: u.address || '',
        city: u.city || '',
      });
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await base44.auth.updateMe(form);
    const updated = await base44.auth.me();
    setUser(updated);
    setSaving(false);
    setEditing(false);
  };

  if (!user) return (
    <div className="flex justify-center items-center py-20">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your personal information</p>
      </div>

      {/* Avatar card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-3xl p-6 card-shadow flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl paw-gradient flex items-center justify-center text-3xl font-bold text-white flex-shrink-0 shadow-lg">
          {user.full_name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">{user.full_name || 'Pet Owner'}</h2>
          <p className="text-muted-foreground text-sm mt-0.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" /> {user.email}
          </p>
          {user.city && (
            <p className="text-muted-foreground text-sm mt-0.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> {user.city}
            </p>
          )}
        </div>
      </motion.div>

      {/* Info card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-3xl p-6 card-shadow space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-foreground">Personal Information</h3>
          {!editing ? (
            <Button size="sm" variant="outline" onClick={() => setEditing(true)} className="rounded-xl gap-2">
              <Edit2 className="w-3.5 h-3.5" /> Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="rounded-xl gap-1">
                <X className="w-3.5 h-3.5" /> Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving} className="rounded-xl gap-1 bg-primary text-white">
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <InfoField
            icon={<User className="w-4 h-4" />}
            label="Full Name"
            value={form.full_name}
            editing={editing}
            onChange={v => setForm({ ...form, full_name: v })}
          />
          <InfoField
            icon={<Mail className="w-4 h-4" />}
            label="Email"
            value={user.email}
            editing={false}
          />
          <InfoField
            icon={<Phone className="w-4 h-4" />}
            label="Phone Number"
            value={form.phone}
            editing={editing}
            onChange={v => setForm({ ...form, phone: v })}
            placeholder="+1 234 567 8900"
          />
          <InfoField
            icon={<MapPin className="w-4 h-4" />}
            label="Address"
            value={form.address}
            editing={editing}
            onChange={v => setForm({ ...form, address: v })}
            placeholder="Your street address"
          />
          <InfoField
            icon={<MapPin className="w-4 h-4" />}
            label="City"
            value={form.city}
            editing={editing}
            onChange={v => setForm({ ...form, city: v })}
            placeholder="Your city"
          />
        </div>
      </motion.div>
    </div>
  );
}

function InfoField({ icon, label, value, editing, onChange, placeholder }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
        {icon} {label}
      </Label>
      {editing && onChange ? (
        <Input
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="rounded-xl"
        />
      ) : (
        <p className="text-sm text-foreground px-1">{value || <span className="text-muted-foreground italic">Not set</span>}</p>
      )}
    </div>
  );
}