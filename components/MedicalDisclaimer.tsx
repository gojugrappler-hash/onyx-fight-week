'use client';
import { ShieldCheck } from 'lucide-react';

export function MedicalDisclaimer() {
  return (
    <div style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '0.75rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
      <ShieldCheck style={{ width: 14, height: 14, color: '#C9A84C', flexShrink: 0, marginTop: 1 }} />
      <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', lineHeight: 1.6 }}>
        ONYX provides educational guidance only. This is not medical advice. Consult a licensed physician before beginning any weight-cutting protocol. You assume all risk associated with implementing these guidelines.
      </p>
    </div>
  );
}
