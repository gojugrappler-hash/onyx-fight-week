'use client';
import type { RefuelMeal } from '@/types/refuel';

interface RefuelMealCardProps { meal: RefuelMeal; index: number; }

export function RefuelMealCard({ meal, index }: RefuelMealCardProps) {
  const delay = index * 60;
  return (
    <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: '1rem', borderLeft: '3px solid #C9A84C' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 900, color: '#f0f0f0' }}>{meal.name}</h4>
          <p style={{ fontSize: '0.65rem', color: '#C9A84C', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '0.15rem' }}>
            {delay > 0 ? `+${Math.floor(delay / 60)}h${delay % 60 > 0 ? ` ${delay % 60}m` : ''}` : 'Immediately'} post weigh-in
          </p>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: '1rem', fontWeight: 900, color: '#C9A84C' }}>{meal.macros.calories}</div>
          <div style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>kcal</div>
        </div>
      </div>
      <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.75rem', lineHeight: 1.55 }}>{meal.description}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
        {[
          { label: 'Carbs', value: meal.macros.carbs, color: '#fb923c' },
          { label: 'Protein', value: meal.macros.protein, color: '#f87171' },
          { label: 'Fat', value: meal.macros.fat, color: '#a78bfa' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ padding: '0.4rem', background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 900, color }}>{value}g</div>
            <div style={{ fontSize: '0.52rem', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>{label}</div>
          </div>
        ))}
      </div>
      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginBottom: meal.tips ? '0.75rem' : 0 }}>
        {meal.foods.map((f, i) => <li key={i} style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.55)', display: 'flex', gap: '0.4rem' }}><span style={{ color: '#C9A84C', flexShrink: 0 }}>›</span>{f}</li>)}
      </ul>
      {meal.tips && (
        <div style={{ padding: '0.5rem 0.75rem', background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: '0.5rem' }}>
          <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', fontStyle: 'italic' }}>{meal.tips}</p>
        </div>
      )}
    </div>
  );
}
