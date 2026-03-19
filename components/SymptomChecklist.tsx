'use client';
import { useState } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';

const EMERGENCY_SYMPTOMS = [
  { id: 'confusion', label: 'Confusion or disorientation', isEmergency: true },
  { id: 'chest', label: 'Chest pain or palpitations', isEmergency: true },
  { id: 'seizure', label: 'Seizure or loss of consciousness', isEmergency: true },
  { id: 'vomiting', label: 'Severe vomiting (unable to keep fluids down)', isEmergency: true },
  { id: 'dizziness', label: 'Severe dizziness or near-fainting', isEmergency: false },
  { id: 'cramps', label: 'Severe muscle cramps', isEmergency: false },
  { id: 'headache', label: 'Severe headache', isEmergency: false },
];

interface SymptomChecklistProps {
  onEmergencyStateChange: (isEmergency: boolean) => void;
}

export function SymptomChecklist({ onEmergencyStateChange }: SymptomChecklistProps) {
  const [checked, setChecked] = useState<string[]>([]);

  function toggle(id: string) {
    const next = checked.includes(id) ? checked.filter(c => c !== id) : [...checked, id];
    setChecked(next);
    const hasEmergency = next.some(c => EMERGENCY_SYMPTOMS.find(s => s.id === c)?.isEmergency);
    onEmergencyStateChange(hasEmergency);
  }

  const hasEmergency = checked.some(c => EMERGENCY_SYMPTOMS.find(s => s.id === c)?.isEmergency);

  return (
    <div style={{ border: '1px solid rgba(239,68,68,0.2)', borderRadius: '1rem', overflow: 'hidden' }}>
      <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.05)', borderBottom: '1px solid rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <AlertTriangle style={{ width: 16, height: 16, color: '#f87171', flexShrink: 0 }} />
        <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f87171' }}>Symptom Checklist — Check Any You Are Experiencing</span>
      </div>
      <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {EMERGENCY_SYMPTOMS.map(({ id, label, isEmergency }) => (
          <label key={id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.5rem 0.75rem', borderRadius: '0.5rem', border: '1px solid transparent', background: checked.includes(id) ? (isEmergency ? 'rgba(239,68,68,0.1)' : 'rgba(251,146,60,0.08)') : 'transparent', transition: 'all 0.2s' }}>
            <input type="checkbox" checked={checked.includes(id)} onChange={() => toggle(id)}
              style={{ width: 14, height: 14, accentColor: isEmergency ? '#ef4444' : '#fb923c' }} />
            <span style={{ fontSize: '0.75rem', color: checked.includes(id) ? (isEmergency ? '#fca5a5' : '#fdba74') : 'rgba(255,255,255,0.6)' }}>
              {isEmergency && <span style={{ color: '#ef4444', fontWeight: 800, marginRight: 4 }}>⚠️</span>}
              {label}
            </span>
          </label>
        ))}
      </div>
      {hasEmergency && (
        <div style={{ padding: '1rem 1.25rem', background: 'rgba(239,68,68,0.1)', borderTop: '1px solid rgba(239,68,68,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <Phone style={{ width: 16, height: 16, color: '#ef4444' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Emergency — Call 911 or Seek Immediate Medical Attention</span>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>Do not continue the weight cut. Rehydrate immediately if safe to do so and contact emergency services.</p>
        </div>
      )}
    </div>
  );
}
