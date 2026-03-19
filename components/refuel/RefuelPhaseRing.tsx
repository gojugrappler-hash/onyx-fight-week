'use client';
import type { RefuelPhase } from '@/types/refuel';

interface RefuelPhaseRingProps { phases: RefuelPhase[]; hoursToFight: number; minutesSinceWeighIn: number; }

const PHASE_COLORS: Record<string, string> = {
  hydration: '#60a5fa', electrolytes: '#facc15', carbs: '#fb923c',
  protein: '#f87171', rest: '#a78bfa', 'pre-fight': '#C9A84C',
};

export function RefuelPhaseRing({ phases, hoursToFight, minutesSinceWeighIn }: RefuelPhaseRingProps) {
  const totalMinutes = hoursToFight * 60;
  const pct = Math.min(100, Math.max(0, (minutesSinceWeighIn / totalMinutes) * 100));
  const r = 40; const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <div style={{ position: 'relative', width: 120, height: 120 }}>
        <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle cx="60" cy="60" r={r} fill="none" stroke="#C9A84C" strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={circ - dash}
            strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#C9A84C', lineHeight: 1 }}>{Math.round(pct)}%</div>
          <div style={{ fontSize: '0.5rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)' }}>Complete</div>
        </div>
      </div>
      {phases.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center' }}>
          {phases.map(p => (
            <span key={p.id} style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0.25rem 0.65rem', borderRadius: '9999px', background: `${PHASE_COLORS[p.priority] || '#C9A84C'}15`, border: `1px solid ${PHASE_COLORS[p.priority] || '#C9A84C'}30`, color: PHASE_COLORS[p.priority] || '#C9A84C' }}>
              {p.icon} {p.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
