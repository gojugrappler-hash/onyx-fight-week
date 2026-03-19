'use client';
import type { RefuelItem } from '@/types/refuel';
import { formatTimeOffset } from '@/lib/RefuelService';
import { CheckCircle2, Circle } from 'lucide-react';

const PHASE_COLORS: Record<string, string> = {
  hydration: '#60a5fa', electrolytes: '#facc15', carbs: '#fb923c',
  protein: '#f87171', rest: '#a78bfa', 'pre-fight': '#C9A84C',
};
const PHASE_ICONS: Record<string, string> = {
  hydration: '💧', electrolytes: '⚡', carbs: '🍚',
  protein: '🥩', rest: '😴', 'pre-fight': '🥊',
};

interface RefuelTimelineProps {
  timeline: RefuelItem[];
  onToggle: (id: string) => void;
  minutesSinceWeighIn: number;
}

export function RefuelTimeline({ timeline, onToggle, minutesSinceWeighIn }: RefuelTimelineProps) {
  const upcoming = timeline.filter(i => !i.isCompleted && i.timeOffset > minutesSinceWeighIn - 30);
  const nextItem = upcoming[0] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      {timeline.map((item) => {
        const color = PHASE_COLORS[item.phase] || '#C9A84C';
        const icon = PHASE_ICONS[item.phase] || '•';
        const isNext = nextItem?.id === item.id;
        const isPast = item.timeOffset < minutesSinceWeighIn - 30 && !item.isCompleted;
        return (
          <button key={item.id} onClick={() => onToggle(item.id)}
            style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.9rem 1rem', background: item.isCompleted ? 'rgba(52,211,153,0.04)' : isNext ? 'rgba(201,168,76,0.06)' : 'rgba(255,255,255,0.02)', border: `1px solid ${item.isCompleted ? 'rgba(52,211,153,0.15)' : isNext ? 'rgba(201,168,76,0.25)' : 'rgba(255,255,255,0.06)'}`, borderRadius: '0.75rem', cursor: 'pointer', textAlign: 'left', opacity: isPast ? 0.45 : 1, transition: 'all 0.2s' }}>
            {/* Check icon */}
            <div style={{ flexShrink: 0, marginTop: 2 }}>
              {item.isCompleted
                ? <CheckCircle2 style={{ width: 16, height: 16, color: '#34d399' }} />
                : <Circle style={{ width: 16, height: 16, color: isNext ? '#C9A84C' : 'rgba(255,255,255,0.2)' }} />}
            </div>
            {/* Content */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '9999px', background: `${color}15`, border: `1px solid ${color}30`, color }}>
                  {icon} {item.phase.replace('-', ' ')}
                </span>
                <span style={{ fontSize: '0.6rem', fontWeight: 700, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  +{formatTimeOffset(item.timeOffset)}
                </span>
                {isNext && <span style={{ fontSize: '0.55rem', fontWeight: 800, color: '#C9A84C', textTransform: 'uppercase', letterSpacing: '0.08em' }}>▶ NOW</span>}
              </div>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: item.isCompleted ? '#34d399' : '#f0f0f0', textDecoration: item.isCompleted ? 'line-through' : 'none', opacity: item.isCompleted ? 0.6 : 1 }}>{item.action}</p>
              {item.quantity && <p style={{ fontSize: '0.65rem', color: '#C9A84C', fontWeight: 700, marginTop: '0.15rem' }}>{item.quantity}</p>}
              {item.notes && <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginTop: '0.25rem', lineHeight: 1.5 }}>{item.notes}</p>}
              {item.products && item.products.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.35rem' }}>
                  {item.products.map(p => <span key={p} style={{ fontSize: '0.58rem', padding: '0.1rem 0.45rem', borderRadius: '9999px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>{p}</span>)}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
