'use client';
import { useEffect, useState } from 'react';
import { FightWeekProtocol } from '@/components/FightWeekProtocol';
import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';

const PROFILE_KEY = 'onyx_fighter_profile';

interface Profile {
  bodyWeightKg: number;
  waterCutKg: number;
  waterCutPercent: number;
  weighInDate: string;
  fightDate: string;
}

const SEV_COLORS: Record<string, string> = { mild: '#34d399', moderate: '#facc15', severe: '#fb923c', dangerous: '#ef4444' };

export default function FightWeekPage() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) { try { setProfile(JSON.parse(raw)); } catch {} }
  }, []);

  const severityLabel = profile
    ? profile.waterCutPercent < 0.03 ? 'mild' : profile.waterCutPercent < 0.04 ? 'moderate' : profile.waterCutPercent <= 0.06 ? 'severe' : 'dangerous'
    : null;

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '1.5rem 1.25rem' }}>
      {/* Back nav */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none', color: 'rgba(255,255,255,0.45)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> Setup
        </Link>
        <Link href="/refuel" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none', color: '#C9A84C', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Refuel <ChevronRight style={{ width: 14, height: 14 }} />
        </Link>
      </div>

      {/* Fighter stats banner */}
      {profile && (
        <div style={{ padding: '1rem 1.25rem', background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.18)', borderRadius: '1rem', marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '0.2rem' }}>Body Weight</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#f0f0f0' }}>{profile.bodyWeightKg.toFixed(1)}<span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginLeft: 2 }}>kg</span></div>
          </div>
          <div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '0.2rem' }}>Water Cut</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#60a5fa' }}>{profile.waterCutKg.toFixed(1)}<span style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', marginLeft: 2 }}>kg</span></div>
          </div>
          <div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '0.2rem' }}>Severity</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em', color: severityLabel ? SEV_COLORS[severityLabel] : '#f0f0f0' }}>{severityLabel}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.35)', marginBottom: '0.2rem' }}>Weigh-In</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#f0f0f0' }}>{profile.weighInDate}</div>
          </div>
        </div>
      )}

      {!profile ? (
        <div style={{ padding: '3rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1rem' }}>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1rem' }}>No fighter profile found.</p>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.7rem 1.4rem', background: '#C9A84C', borderRadius: '0.65rem', color: '#0a0a0a', fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em', textDecoration: 'none' }}>
            Go to Setup <ChevronRight style={{ width: 14, height: 14 }} />
          </Link>
        </div>
      ) : (
        <FightWeekProtocol
          bodyWeightKg={profile.bodyWeightKg}
          waterCutPercent={profile.waterCutPercent}
          weighInDate={profile.weighInDate}
          fightDate={profile.fightDate}
        />
      )}
    </div>
  );
}
