'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Scale, Calendar, Droplets, ChevronRight } from 'lucide-react';

const PROFILE_KEY = 'onyx_fighter_profile';

interface Profile {
  bodyWeightKg: number;
  waterCutKg: number;
  waterCutPercent: number;
  weighInDate: string;
  fightDate: string;
}

function saveProfile(p: Profile) {
  if (typeof window !== 'undefined') localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

export function loadProfile(): Profile | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as Profile; } catch { return null; }
}

export default function SetupPage() {
  const router = useRouter();
  const [unit, setUnit] = useState<'kg' | 'lbs'>('lbs');
  const [bodyWeight, setBodyWeight] = useState('');
  const [cutMode, setCutMode] = useState<'pct' | 'target'>('pct');
  const [waterCutPct, setWaterCutPct] = useState('5');
  const [targetWeight, setTargetWeight] = useState('');
  const [weighInDate, setWeighInDate] = useState('');
  const [fightDate, setFightDate] = useState('');
  const [error, setError] = useState('');

  function toKg(v: number) { return unit === 'lbs' ? v * 0.453592 : v; }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const bw = parseFloat(bodyWeight);
    if (!bw || bw <= 0) { setError('Enter a valid body weight.'); return; }
    if (!weighInDate) { setError('Enter weigh-in date.'); return; }
    if (!fightDate) { setError('Enter fight date.'); return; }
    const bwKg = toKg(bw);
    let waterCutKg: number;
    if (cutMode === 'pct') {
      const pct = parseFloat(waterCutPct) / 100;
      waterCutKg = bwKg * pct;
    } else {
      const tw = parseFloat(targetWeight);
      if (!tw || tw <= 0) { setError('Enter a valid target weight.'); return; }
      waterCutKg = bwKg - toKg(tw);
      if (waterCutKg <= 0) { setError('Target weight must be less than body weight.'); return; }
    }
    const profile: Profile = {
      bodyWeightKg: bwKg,
      waterCutKg,
      waterCutPercent: waterCutKg / bwKg,
      weighInDate,
      fightDate,
    };
    saveProfile(profile);
    router.push('/fight-week');
  }

  const inputStyle = { width: '100%', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.65rem', color: '#f0f0f0', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' };
  const labelStyle = { fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' as const, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.45)', display: 'block', marginBottom: '0.5rem' };
  const cardStyle = { padding: '1.5rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1rem', display: 'flex', flexDirection: 'column' as const, gap: '0.75rem' };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 1rem', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)', borderRadius: '9999px', marginBottom: '1rem' }}>
          <span style={{ fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.12em', color: '#C9A84C', textTransform: 'uppercase' }}>Fight Week Protocol System</span>
        </div>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#f0f0f0', letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>
          ONYX <span style={{ color: '#C9A84C' }}>Protocol</span>
        </h1>
        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>Clinical-grade fight week hydration, nutrition & post-weigh-in recovery. Enter your parameters to generate your protocol.</p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Body Weight */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Scale style={{ width: 16, height: 16, color: '#C9A84C' }} />
              <span style={{ ...labelStyle, marginBottom: 0 }}>Body Weight</span>
            </div>
            <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
              {(['lbs', 'kg'] as const).map(u => (
                <button key={u} type="button" onClick={() => setUnit(u)}
                  style={{ padding: '0.3rem 0.7rem', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: unit === u ? '#C9A84C' : 'transparent', color: unit === u ? '#0a0a0a' : 'rgba(255,255,255,0.4)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}>
                  {u}
                </button>
              ))}
            </div>
          </div>
          <input id="bodyWeight" type="number" placeholder={`e.g. ${unit === 'lbs' ? '185' : '84'}`} value={bodyWeight} onChange={e => setBodyWeight(e.target.value)} style={inputStyle} required />
        </div>

        {/* Water Cut */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Droplets style={{ width: 16, height: 16, color: '#60a5fa' }} />
              <span style={{ ...labelStyle, marginBottom: 0 }}>Water Cut</span>
            </div>
            <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
              {([['pct', '% Body Wt'], ['target', 'Target Wt']] as const).map(([m, label]) => (
                <button key={m} type="button" onClick={() => setCutMode(m)}
                  style={{ padding: '0.3rem 0.7rem', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', background: cutMode === m ? '#C9A84C' : 'transparent', color: cutMode === m ? '#0a0a0a' : 'rgba(255,255,255,0.4)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          {cutMode === 'pct'
            ? <div>
                <input id="waterCutPct" type="number" min="0" max="15" step="0.5" placeholder="e.g. 5" value={waterCutPct} onChange={e => setWaterCutPct(e.target.value)} style={inputStyle} />
                <p style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.4rem' }}>Standard fight cuts: 3% (mild) → 5% (moderate) → 7%+ (aggressive)</p>
              </div>
            : <div>
                <input id="targetWeight" type="number" placeholder={`Target weight in ${unit}`} value={targetWeight} onChange={e => setTargetWeight(e.target.value)} style={inputStyle} />
                <p style={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.4rem' }}>Enter your division weigh-in limit</p>
              </div>
          }
        </div>

        {/* Dates */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <Calendar style={{ width: 16, height: 16, color: '#a78bfa' }} />
            <span style={{ ...labelStyle, marginBottom: 0 }}>Fight Dates</span>
          </div>
          <div>
            <label style={labelStyle}>Weigh-In Date</label>
            <input id="weighInDate" type="date" value={weighInDate} onChange={e => { setWeighInDate(e.target.value); if (!fightDate) { const d = new Date(e.target.value); d.setDate(d.getDate() + 1); setFightDate(d.toISOString().split('T')[0]); }}} style={{ ...inputStyle, colorScheme: 'dark' }} required />
          </div>
          <div>
            <label style={labelStyle}>Fight Night Date</label>
            <input id="fightDate" type="date" value={fightDate} onChange={e => setFightDate(e.target.value)} style={{ ...inputStyle, colorScheme: 'dark' }} required />
          </div>
        </div>

        {error && <p style={{ fontSize: '0.72rem', color: '#f87171', padding: '0.5rem 0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.5rem' }}>{error}</p>}

        <button id="generateProtocol" type="submit"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', width: '100%', padding: '1rem', background: '#C9A84C', border: 'none', borderRadius: '0.8rem', color: '#0a0a0a', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 0 32px rgba(201,168,76,0.2)' }}>
          Generate Protocol <ChevronRight style={{ width: 18, height: 18 }} />
        </button>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" onClick={() => router.push('/fight-week')} style={{ flex: 1, padding: '0.65rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '0.65rem', color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', cursor: 'pointer' }}>
            Fight Week ↗
          </button>
          <button type="button" onClick={() => router.push('/refuel')} style={{ flex: 1, padding: '0.65rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '0.65rem', color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', cursor: 'pointer' }}>
            Refuel ↗
          </button>
        </div>
      </form>
    </div>
  );
}
