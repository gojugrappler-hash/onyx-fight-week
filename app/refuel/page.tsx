'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Zap, AlertTriangle } from 'lucide-react';
import { generateRefuelProtocol, saveRefuelState, loadRefuelState, formatCountdown, ELECTROLYTE_PRODUCTS } from '@/lib/RefuelService';
import { RefuelTimeline } from '@/components/refuel/RefuelTimeline';
import { RefuelMealCard } from '@/components/refuel/RefuelMealCard';
import { RefuelPhaseRing } from '@/components/refuel/RefuelPhaseRing';
import type { RefuelProtocol } from '@/types/refuel';

const PROFILE_KEY = 'onyx_fighter_profile';
interface Profile { bodyWeightKg: number; waterCutKg: number; weighInDate: string; fightDate: string; }

const SEV_COLOR: Record<string, string> = { mild: '#34d399', moderate: '#facc15', severe: '#fb923c', dangerous: '#ef4444' };

export default function RefuelPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weighInTime, setWeighInTime] = useState('09:00');
  const [fightTime, setFightTime] = useState('20:00');
  const [protocol, setProtocol] = useState<RefuelProtocol | null>(null);
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [now, setNow] = useState(new Date());
  const [activeTab, setActiveTab] = useState<'timeline' | 'meals' | 'electrolytes'>('timeline');

  useEffect(() => {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) { try { setProfile(JSON.parse(raw)); } catch {} }
    const s = loadRefuelState();
    if (s) setCompletedItems(s.completedItems);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);

  function buildProtocol() {
    if (!profile) return;
    const wDate = profile.weighInDate;
    const fDate = profile.fightDate;
    const wi = new Date(`${wDate}T${weighInTime}:00`);
    const fi = new Date(`${fDate}T${fightTime}:00`);
    const p = generateRefuelProtocol(wi, fi, completedItems, profile.waterCutKg, profile.bodyWeightKg);
    setProtocol(p);
  }

  const handleToggle = useCallback((id: string) => {
    setCompletedItems(prev => {
      const next = prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id];
      saveRefuelState({ weighInTime: null, fightTime: null, completedItems: next, isActive: true });
      return next;
    });
  }, []);

  // Recompute protocol whenever completedItems or now changes (for live updates)
  useEffect(() => {
    if (!profile) return;
    const wDate = profile.weighInDate;
    const fDate = profile.fightDate;
    const wi = new Date(`${wDate}T${weighInTime}:00`);
    const fi = new Date(`${fDate}T${fightTime}:00`);
    const p = generateRefuelProtocol(wi, fi, completedItems, profile.waterCutKg, profile.bodyWeightKg);
    setProtocol(p);
  }, [completedItems, now, profile, weighInTime, fightTime]);

  const minutesSinceWeighIn = protocol
    ? (now.getTime() - protocol.weighInTime.getTime()) / (1000 * 60)
    : 0;
  const msToFight = protocol ? protocol.fightTime.getTime() - now.getTime() : 0;

  const inputStyle = { padding: '0.6rem 0.9rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.6rem', color: '#f0f0f0', fontSize: '0.85rem', outline: 'none', fontFamily: 'inherit', colorScheme: 'dark' as const };

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '1.5rem 1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <Link href="/fight-week" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none', color: 'rgba(255,255,255,0.45)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> Fight Week
        </Link>
        <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Zap style={{ width: 14, height: 14, color: '#facc15' }} />
          <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#facc15', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Refuel Protocol</span>
        </div>
      </div>

      {!profile ? (
        <div style={{ padding: '3rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1rem' }}>No profile found. Set up your protocol first.</p>
          <Link href="/" style={{ display: 'inline-block', padding: '0.65rem 1.25rem', background: '#C9A84C', borderRadius: '0.65rem', color: '#0a0a0a', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}>Go to Setup</Link>
        </div>
      ) : (
        <>
          {/* Setup card */}
          <div style={{ padding: '1.25rem', background: 'rgba(250,204,21,0.04)', border: '1px solid rgba(250,204,21,0.15)', borderRadius: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div>
                <label style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.4rem' }}>Weigh-In Time ({profile.weighInDate})</label>
                <input type="time" value={weighInTime} onChange={e => setWeighInTime(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: '0.4rem' }}>Fight Time ({profile.fightDate})</label>
                <input type="time" value={fightTime} onChange={e => setFightTime(e.target.value)} style={inputStyle} />
              </div>
            </div>
            <button onClick={buildProtocol} style={{ width: '100%', padding: '0.65rem', background: '#facc15', border: 'none', borderRadius: '0.6rem', color: '#0a0a0a', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.72rem', cursor: 'pointer' }}>
              Generate Refuel Timeline
            </button>
          </div>

          {protocol && (
            <>
              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Progress', value: `${protocol.progress}%`, color: '#34d399' },
                  { label: 'Hours to Fight', value: `${protocol.hoursToFight.toFixed(1)}h`, color: '#C9A84C' },
                  { label: 'Rehydration Target', value: `${(protocol.targetRehydrationMl / 1000).toFixed(1)}L`, color: '#60a5fa' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ padding: '0.85rem 0.75rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '0.75rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 900, color }}>{value}</div>
                    <div style={{ fontSize: '0.55rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)', marginTop: '0.2rem' }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Severity warning */}
              {protocol.environmentalNote && (
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.75rem', marginBottom: '1.25rem', display: 'flex', gap: '0.5rem' }}>
                  <AlertTriangle style={{ width: 14, height: 14, color: '#f87171', flexShrink: 0, marginTop: 1 }} />
                  <p style={{ fontSize: '0.7rem', color: '#fca5a5', fontWeight: 600 }}>{protocol.environmentalNote}</p>
                </div>
              )}

              {/* Phase ring + countdown */}
              <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1rem', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <RefuelPhaseRing phases={protocol.activePhases} hoursToFight={protocol.hoursToFight} minutesSinceWeighIn={minutesSinceWeighIn} />
                {msToFight > 0 && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '0.25rem' }}>Fight Countdown</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#C9A84C', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.05em' }}>{formatCountdown(msToFight)}</div>
                  </div>
                )}
                {protocol.cutSeverity && (
                  <div style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: SEV_COLOR[protocol.cutSeverity], padding: '0.3rem 0.85rem', border: `1px solid ${SEV_COLOR[protocol.cutSeverity]}30`, borderRadius: '9999px', background: `${SEV_COLOR[protocol.cutSeverity]}10` }}>
                    {protocol.cutSeverity} cut
                  </div>
                )}
              </div>

              {/* Tab nav */}
              <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1rem', padding: '0.25rem', background: 'rgba(0,0,0,0.3)', borderRadius: '0.75rem' }}>
                {(['timeline', 'meals', 'electrolytes'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    style={{ flex: 1, padding: '0.5rem', borderRadius: '0.6rem', border: 'none', background: activeTab === tab ? 'rgba(255,255,255,0.06)' : 'transparent', color: activeTab === tab ? '#C9A84C' : 'rgba(255,255,255,0.4)', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', cursor: 'pointer', transition: 'all 0.2s' }}>
                    {tab === 'timeline' ? '⏱ Timeline' : tab === 'meals' ? '🍽 Meals' : '⚡ Products'}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              {activeTab === 'timeline' && (
                <RefuelTimeline timeline={protocol.timeline} onToggle={handleToggle} minutesSinceWeighIn={minutesSinceWeighIn} />
              )}

              {activeTab === 'meals' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {protocol.meals.map((meal, i) => <RefuelMealCard key={meal.id} meal={meal} index={i} />)}
                </div>
              )}

              {activeTab === 'electrolytes' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.25rem' }}>Recommended products — ranked by sodium density for rapid rehydration.</p>
                  {ELECTROLYTE_PRODUCTS.map(p => (
                    <div key={p.name} style={{ padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 120 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#f0f0f0', marginBottom: '0.25rem' }}>{p.name}</div>
                        <div style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.4)' }}>{p.bestFor}</div>
                        <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.2rem' }}>{p.servingSize}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#facc15' }}>{p.sodiumMg}</div>
                          <div style={{ fontSize: '0.52rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.3)' }}>Na mg</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#a78bfa' }}>{p.potassiumMg}</div>
                          <div style={{ fontSize: '0.52rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.3)' }}>K mg</div>
                        </div>
                      </div>
                      {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.6rem', color: '#C9A84C', fontWeight: 700, textDecoration: 'none', flexShrink: 0 }}>Buy →</a>}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
