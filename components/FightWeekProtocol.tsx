'use client';
import { useState, useCallback, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Droplets, Ban, Moon, Scale, ChevronDown, ShieldCheck, Thermometer } from 'lucide-react';
import { clsx } from 'clsx';
import { SymptomChecklist } from './SymptomChecklist';
import { MedicalDisclaimer } from './MedicalDisclaimer';
import { brand } from '@/config/brand';
import { generateFightWeekProtocol } from '@/lib/FightWeekService';
import { getElectrolyteFoodEquivalence } from '@/lib/fightWeekUtils';
import type { FightWeekSubPhase } from '@/types/fightWeek';

interface FightWeekProtocolProps {
  bodyWeightKg: number;
  waterCutPercent?: number;
  targetWeightKg?: number;
  fightDate?: string;
  weighInDate?: string;
  weightHistory?: { date: string; weight: number }[];
}

const DISCLAIMER_KEY = `${brand.storagePrefix}_fight_week_disclaimer_accepted`;
const DAILY_CONFIRM_KEY = `${brand.storagePrefix}_fight_week_daily_confirm`;

function hasAcceptedDisclaimer() { if (typeof window === 'undefined') return false; return localStorage.getItem(DISCLAIMER_KEY) === 'true'; }
function acceptDisclaimer() { localStorage.setItem(DISCLAIMER_KEY, 'true'); }
function hasDailyConfirmation() { if (typeof window === 'undefined') return false; const s = localStorage.getItem(DAILY_CONFIRM_KEY); return s === new Date().toISOString().split('T')[0]; }
function confirmDaily() { localStorage.setItem(DAILY_CONFIRM_KEY, new Date().toISOString().split('T')[0]); }

const SUB_PHASE_ICONS: Record<FightWeekSubPhase, typeof Droplets> = {
  water_loading: Droplets, taper_loading: Droplets, restriction: Ban, cut_day: CheckCircle2,
  weigh_in_pre: Scale, weigh_in_post: Scale, fight_day: CheckCircle2,
};

const cardStyle = (extra?: object) => ({
  padding: '1.25rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: '1rem', position: 'relative' as const, overflow: 'hidden', ...extra,
});

export function FightWeekProtocol({ bodyWeightKg, waterCutPercent = 0.03, targetWeightKg, fightDate, weighInDate, weightHistory }: FightWeekProtocolProps) {
  const [activeDay, setActiveDay] = useState(0);
  const [hydrationStatus, setHydrationStatus] = useState<string | null>(null);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(hasAcceptedDisclaimer);
  const [dailyConfirmed, setDailyConfirmed] = useState(hasDailyConfirmation);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [showSaunaSafety, setShowSaunaSafety] = useState(false);

  const handleEmergencyChange = useCallback((v: boolean) => setEmergencyActive(v), []);

  const protocol = useMemo(() => {
    const waterCutKg = bodyWeightKg * waterCutPercent;
    const now = Date.now();
    const rf = fightDate || new Date(now + 7 * 86400000).toISOString();
    const rw = weighInDate || new Date(now + 6 * 86400000).toISOString();
    return generateFightWeekProtocol(rf, rw, waterCutKg, bodyWeightKg);
  }, [bodyWeightKg, waterCutPercent, fightDate, weighInDate]);

  const days = protocol.days;
  const currentDay = days[activeDay] ?? days[0];
  const weightTrend = weightHistory && weightHistory.length > 0 ? weightHistory.slice(-7) : null;
  const latestWeight = weightTrend ? weightTrend[weightTrend.length - 1].weight : null;
  const weightStatus = latestWeight && targetWeightKg
    ? latestWeight <= targetWeightKg ? 'On Target' : latestWeight - targetWeightKg < 1 ? 'Close — Minor Adjustment Needed' : 'Behind Schedule — Adjust Intake'
    : null;
  const electrolyteGuidance = useMemo(() => getElectrolyteFoodEquivalence(currentDay.subPhase), [currentDay.subPhase]);
  const carbScale = waterCutPercent <= 0.02 ? 'mild' : waterCutPercent <= 0.04 ? 'moderate' : 'aggressive';
  const showSaunaForPhase = currentDay.subPhase === 'restriction' || currentDay.subPhase === 'cut_day';

  // ── Disclaimer Gate ──
  if (!disclaimerAccepted) {
    return (
      <div style={cardStyle({ padding: '2rem' })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <ShieldCheck style={{ width: 28, height: 28, color: '#C9A84C', flexShrink: 0 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#f0f0f0' }}>Fight Week Protocol — Safety Acknowledgment</h3>
        </div>
        <div style={{ padding: '1.25rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.75rem', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: '#f0f0f0', marginBottom: '0.75rem' }}>This protocol involves <strong style={{ color: '#f87171' }}>intentional dehydration</strong> which carries inherent health risks including but not limited to:</p>
          <ul style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', listStyle: 'disc inside', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {['Kidney injury and renal complications','Cardiac arrhythmia and cardiovascular stress','Heat-related illness and thermoregulatory failure','Cognitive impairment and reduced reaction time','Electrolyte imbalances and muscle dysfunction'].map(r => <li key={r}>{r}</li>)}
          </ul>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f0f0f0', marginTop: '1rem' }}>{brand.name} provides guidance only. You assume all risk. Consult your personal physician before beginning any weight cutting protocol.</p>
        </div>
        <button onClick={() => { acceptDisclaimer(); setDisclaimerAccepted(true); }}
          style={{ width: '100%', padding: '1rem', background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.4)', color: '#C9A84C', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.12em', borderRadius: '0.75rem', cursor: 'pointer', fontSize: '0.8rem', transition: 'all 0.2s' }}>
          I Understand the Risks — Show Protocol
        </button>
      </div>
    );
  }

  // ── Daily Confirmation Gate ──
  if (!dailyConfirmed) {
    return (
      <div style={cardStyle({ padding: '2rem' })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <CheckCircle2 style={{ width: 20, height: 20, color: '#C9A84C' }} />
          <h3 style={{ fontSize: '0.9rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#f0f0f0' }}>Daily Safety Check</h3>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.25rem' }}>Before viewing today's protocol, confirm you are not experiencing any emergency symptoms.</p>
        <SymptomChecklist onEmergencyStateChange={handleEmergencyChange} />
        {!emergencyActive && (
          <button onClick={() => { confirmDaily(); setDailyConfirmed(true); }}
            style={{ marginTop: '1.25rem', width: '100%', padding: '0.85rem', background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', color: '#34d399', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', borderRadius: '0.75rem', cursor: 'pointer', fontSize: '0.75rem' }}>
            No Symptoms — Continue to Protocol
          </button>
        )}
      </div>
    );
  }

  // ── Emergency Override ──
  if (emergencyActive) {
    return (
      <div style={cardStyle({ border: '1px solid rgba(239,68,68,0.3)', padding: '2rem' })}>
        <SymptomChecklist onEmergencyStateChange={handleEmergencyChange} />
        <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '0.75rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.7rem', color: '#f87171', fontWeight: 700 }}>Protocol content is hidden while emergency symptoms are active. Clear all symptoms or seek medical attention.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1rem', overflow: 'hidden', background: 'rgba(255,255,255,0.02)' }}>
      {/* Warnings Banner */}
      {protocol.warnings.length > 0 && (
        <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.05)', borderBottom: '1px solid rgba(239,68,68,0.15)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {protocol.warnings.map((w, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <AlertTriangle style={{ width: 12, height: 12, color: '#f87171', flexShrink: 0, marginTop: 1 }} />
              <p style={{ fontSize: '0.68rem', color: '#fca5a5', fontWeight: 700 }}>{w}</p>
            </div>
          ))}
        </div>
      )}

      {/* Day Tab Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${days.length}, 1fr)`, borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.2)' }}>
        {days.map((d, idx) => {
          const Icon = SUB_PHASE_ICONS[d.subPhase];
          const isActive = activeDay === idx;
          return (
            <button key={d.dayOffset} onClick={() => setActiveDay(idx)}
              style={{ padding: '0.6rem 0.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem', borderBottom: `2px solid ${isActive ? '#C9A84C' : 'transparent'}`, background: isActive ? 'rgba(201,168,76,0.08)' : 'transparent', cursor: 'pointer', transition: 'all 0.2s', opacity: isActive ? 1 : 0.45 }}>
              <span style={{ fontSize: '0.55rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.6)' }}>
                {d.dayOffset === 0 ? 'D0' : `D${d.dayOffset}`}
              </span>
              <Icon style={{ width: 14, height: 14, color: isActive ? '#C9A84C' : '#f0f0f0' }} />
            </button>
          );
        })}
      </div>

      {/* Day Detail */}
      <div key={currentDay.dayOffset} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 900, textTransform: 'uppercase', color: '#f0f0f0', letterSpacing: '-0.02em' }}>{currentDay.label}</h2>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A84C', marginTop: '0.25rem' }}>{currentDay.subPhase.replace(/_/g, ' ')}</p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.35rem' }}>
              <span style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)' }}>Severity: {protocol.cutSeverity}</span>
              {carbScale !== 'moderate' && <span style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.35)' }}>• Carb: {carbScale}</span>}
            </div>
          </div>
          <span style={{ fontSize: '3rem', fontWeight: 900, color: 'rgba(255,255,255,0.04)', lineHeight: 1 }}>
            {currentDay.dayOffset === 0 ? 'D0' : `D${currentDay.dayOffset}`}
          </span>
        </div>

        {/* Stat Boxes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
          {[
            { label: 'Water Target', value: currentDay.waterTargetL > 0 ? `${currentDay.waterTargetL}L` : 'Sips only', color: '#60a5fa', border: 'rgba(96,165,250,0.2)' },
            { label: 'Fiber Cap', value: `${currentDay.fiberTargetG}g`, color: '#facc15', border: 'rgba(250,204,21,0.2)' },
            { label: 'Carb Strategy', value: currentDay.carbStrategy.replace('_', ' '), color: '#fb923c', border: 'rgba(251,146,60,0.2)' },
          ].map(({ label, value, color, border }) => (
            <div key={label} style={{ padding: '1rem 0.75rem', background: 'rgba(255,255,255,0.02)', border: `1px solid ${border}`, borderRadius: '0.75rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.4)', marginBottom: '0.4rem' }}>{label}</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 900, color }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Electrolyte Guidance (DSHEA) */}
        <div style={cardStyle()}>
          <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {electrolyteGuidance.icon} Electrolyte Guidance
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)' }}><span style={{ fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>Sodium: </span>{electrolyteGuidance.sodium}</p>
            <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)' }}><span style={{ fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>Potassium: </span>{electrolyteGuidance.potassium}</p>
          </div>
        </div>

        {/* Nutrition Notes */}
        <div style={cardStyle()}>
          <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '0.5rem' }}>🍽 Nutrition Notes</h4>
          <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.65 }}>{currentDay.nutritionNotes}</p>
        </div>

        {/* Training Notes */}
        <div style={cardStyle()}>
          <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '0.5rem' }}>🥊 Training</h4>
          <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)' }}>{currentDay.trainingNotes}</p>
        </div>

        {/* Mental Prep */}
        {currentDay.mentalPrepNote && (
          <div style={cardStyle({ border: '1px solid rgba(139,92,246,0.15)', background: 'rgba(139,92,246,0.04)' })}>
            <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Moon style={{ width: 14, height: 14, color: '#a78bfa' }} /> Mental Prep
            </h4>
            <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)' }}>{currentDay.mentalPrepNote}</p>
          </div>
        )}

        {/* Checklist */}
        {currentDay.checklist && currentDay.checklist.length > 0 && (
          <div style={cardStyle()}>
            <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '0.75rem' }}>✅ Day Checklist</h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {currentDay.checklist.map((item, i) => (
                <li key={i} style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <span style={{ color: '#C9A84C', fontWeight: 900, flexShrink: 0 }}>›</span>{item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Sauna Safety */}
        {showSaunaForPhase && (
          <div style={{ border: '1px solid rgba(251,146,60,0.2)', borderRadius: '1rem', overflow: 'hidden' }}>
            <button onClick={() => setShowSaunaSafety(p => !p)}
              style={{ width: '100%', padding: '0.85rem 1.25rem', background: 'rgba(251,146,60,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', border: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Thermometer style={{ width: 14, height: 14, color: '#fb923c' }} />
                <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fb923c' }}>Sauna / Hot Bath Safety</span>
              </div>
              <ChevronDown style={{ width: 14, height: 14, color: '#fb923c', transform: showSaunaSafety ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            {showSaunaSafety && (
              <div style={{ padding: '1rem 1.25rem', background: 'rgba(251,146,60,0.04)', borderTop: '1px solid rgba(251,146,60,0.12)' }}>
                <p style={{ fontSize: '0.68rem', fontWeight: 800, color: '#fdba74', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>⚠️ {brand.name} does not recommend sauna use during weight cuts. If you choose to, follow these safety rules:</p>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {['Never cut alone — always have a partner present','Maximum: 20 min sauna or 15 min hot bath per session','Check weight between rounds','STOP immediately if: dizziness, nausea, confusion, or chest tightness','Keep water nearby for emergency re-hydration'].map((rule, i) => (
                    <li key={i} style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>• {rule}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Hydration Self-Monitor */}
        <div style={cardStyle({ padding: '1.5rem' })}>
          <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '1rem' }}>Hydration Status</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
            {[
              { id: 'pale', color: '#34d399', label: 'Pale Yellow', status: 'Optimal', action: 'Maintain current intake' },
              { id: 'yellow', color: '#facc15', label: 'Yellow', status: 'Mild Monitor', action: 'Increase fluid intake slightly' },
              { id: 'dark', color: '#fb923c', label: 'Dark Yellow', status: 'Dehydrated', action: 'Increase fluid and consult coach' },
              { id: 'brown', color: '#dc2626', label: 'Brown', status: 'CRITICAL', action: 'STOP. Seek medical attention.' },
            ].map(({ id, color, label, status, action }) => {
              const active = hydrationStatus === id;
              return (
                <button key={id} onClick={() => setHydrationStatus(id)}
                  style={{ padding: '0.75rem', borderRadius: '0.75rem', border: `1px solid ${active ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)'}`, background: active ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.2)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: color, marginBottom: '0.5rem', boxShadow: `0 0 12px ${color}40` }} />
                  <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#f0f0f0', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.15rem' }}>{label}</div>
                  <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>{status}</div>
                  {active && <div style={{ marginTop: '0.35rem', fontSize: '0.65rem', fontWeight: 700, color: '#C9A84C' }}>{action}</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* D-0 Decision Tree */}
        {currentDay.dayOffset === 0 && latestWeight && targetWeightKg && (
          <div style={cardStyle()}>
            <h4 style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f0f0f0', marginBottom: '0.75rem' }}>⚖️ Wake-Up Decision Tree</h4>
            <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'rgba(255,255,255,0.6)', marginBottom: '0.75rem' }}>
              Current: <strong style={{ color: '#f0f0f0' }}>{latestWeight.toFixed(1)}kg</strong>
              {' → '}Target: <strong style={{ color: '#C9A84C' }}>{targetWeightKg.toFixed(1)}kg</strong>
              {' → '}Diff: <strong style={{ color: latestWeight - targetWeightKg <= 0 ? '#34d399' : '#f87171' }}>
                {latestWeight - targetWeightKg > 0 ? '+' : ''}{(latestWeight - targetWeightKg).toFixed(1)}kg
              </strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                { range: '≤ 0.5kg over', action: 'Spit protocol + light movement', color: '#34d399' },
                { range: '0.5–1.0kg over', action: 'Hot bath (15 min max, not alone)', color: '#facc15' },
                { range: '> 1.0kg over', action: 'Extended protocol — consult your coach', color: '#f87171' },
              ].map(item => (
                <div key={item.range} style={{ padding: '0.65rem 0.85rem', borderRadius: '0.65rem', border: `1px solid ${item.color}30`, background: `${item.color}08` }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 800, color: item.color, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>{item.range}</div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>{item.action}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Symptom Checklist */}
        <SymptomChecklist onEmergencyStateChange={handleEmergencyChange} />

        {/* Legal Disclaimer */}
        <MedicalDisclaimer />
      </div>
    </div>
  );
}

// Suppress unused import warning from clsx
void clsx;
