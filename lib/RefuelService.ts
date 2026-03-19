/**
 * RefuelService — Post-weigh-in refuel protocol generator.
 * Ported from pfc-fight-camp-ref. Supabase storage replaced with localStorage.
 * Pure generator functions are unchanged. Storage calls use window.localStorage directly.
 */
import {
    RefuelPhase, RefuelItem, RefuelMeal, RefuelProtocol, ElectrolyteProduct, RefuelState
} from '@/types/refuel';
import { classifyCutSeverity, computeElectrolyteTargets, getMaxFluidRate } from '@/lib/refuelConstants';

// ============================================================================
// PHASE DEFINITIONS
// ============================================================================

export const REFUEL_PHASES: RefuelPhase[] = [
    { id: 'rapid-hydration', name: 'Rapid Hydration', startHour: 0, endHour: 2, priority: 'hydration', icon: '💧', color: 'text-blue-400', description: 'Slow, steady sipping to rehydrate without overwhelming your system' },
    { id: 'electrolyte-restore', name: 'Electrolyte Restore', startHour: 1, endHour: 4, priority: 'electrolytes', icon: '⚡', color: 'text-yellow-400', description: 'Replace sodium, potassium, and magnesium lost during the cut' },
    { id: 'glycogen-load', name: 'Glycogen Loading', startHour: 2, endHour: 8, priority: 'carbs', icon: '🍚', color: 'text-orange-400', description: 'Replenish muscle glycogen with easy-to-digest carbohydrates' },
    { id: 'protein-recovery', name: 'Protein Recovery', startHour: 4, endHour: 12, priority: 'protein', icon: '🥩', color: 'text-red-400', description: 'Rebuild muscle with quality protein sources' },
    { id: 'rest-digest', name: 'Rest & Digest', startHour: 8, endHour: 20, priority: 'rest', icon: '😴', color: 'text-purple-400', description: 'Allow your body to process nutrients and recover' },
    { id: 'pre-fight', name: 'Pre-Fight Prep', startHour: -4, endHour: 0, priority: 'pre-fight', icon: '🥊', color: 'text-amber-400', description: 'Final meal and mental preparation for competition' }
];

// ============================================================================
// ELECTROLYTE PRODUCTS
// ============================================================================

export const ELECTROLYTE_PRODUCTS: ElectrolyteProduct[] = [
    { name: 'Trioral ORS', sodiumMg: 1725, potassiumMg: 780, magnesiumMg: 0, servingSize: '1 Liter (reconstituted)', bestFor: 'WHO gold standard — recommended for severe cuts (>5% BW)', link: 'https://www.amazon.com/s?k=trioral+ors' },
    { name: 'Pedialyte', sodiumMg: 1035, potassiumMg: 780, magnesiumMg: 0, servingSize: '1 Liter', bestFor: 'Rapid rehydration, medical-grade formula', link: 'https://www.walmart.com/search?q=pedialyte' },
    { name: 'LMNT', sodiumMg: 1000, potassiumMg: 200, magnesiumMg: 60, servingSize: '1 packet', bestFor: 'High sodium, zero sugar, keto-friendly', link: 'https://www.amazon.com/s?k=LMNT+electrolytes' },
    { name: 'Liquid IV', sodiumMg: 500, potassiumMg: 380, magnesiumMg: 0, servingSize: '1 packet', bestFor: 'Convenient packets, good taste', link: 'https://www.walmart.com/search?q=liquid+iv' },
    { name: 'Drip Drop', sodiumMg: 330, potassiumMg: 185, magnesiumMg: 39, servingSize: '1 packet', bestFor: 'Medical-grade ORS, balanced formula', link: 'https://www.amazon.com/s?k=drip+drop+ors' },
    { name: 'Gatorade', sodiumMg: 270, potassiumMg: 75, magnesiumMg: 0, servingSize: '20oz bottle', bestFor: 'Budget option, widely available', link: 'https://www.walmart.com/search?q=gatorade' },
    { name: 'Pickle Juice', sodiumMg: 940, potassiumMg: 20, magnesiumMg: 0, servingSize: '2oz shot', bestFor: 'Fast sodium spike, cramp prevention', link: 'https://www.amazon.com/s?k=pickle+juice+sport' }
];

// ============================================================================
// RECOVERY MEALS
// ============================================================================

export const RECOVERY_MEALS: RefuelMeal[] = [
    { id: 'gi-prime', name: 'Gut Prime', timing: '0-45 min post weigh-in', timingMinutes: 15, description: 'Warm broth or ORS sips to prime GI tract before any solid food', macros: { calories: 50, carbs: 5, protein: 5, fat: 1 }, foods: ['8oz warm bone broth (low sodium)', 'OR: 8oz Pedialyte or Trioral ORS (room temp)', 'Small sips every 2-3 minutes'], tips: 'DO NOT eat solid food yet. Your gut needs 30-45 min to recover after dehydration.' },
    { id: 'first-snack', name: 'First Light Snack', timing: '45-75 min post weigh-in', timingMinutes: 60, description: 'Easy-to-digest simple carbs to kickstart glycogen replenishment', macros: { calories: 200, carbs: 45, protein: 5, fat: 2 }, foods: ['1 medium banana', '2-3 rice cakes with honey', '8oz sports drink'], tips: 'Keep it simple - your stomach is sensitive after cutting' },
    { id: 'first-meal', name: 'First Real Meal', timing: '2-3 hours post weigh-in', timingMinutes: 150, description: 'First substantial meal with carbs and moderate protein', macros: { calories: 600, carbs: 90, protein: 25, fat: 15 }, foods: ['1.5 cups white rice', '4oz grilled chicken breast', '1 cup steamed vegetables', 'Soy sauce or teriyaki for taste'], tips: 'White rice digests faster than brown - save the fiber for later' },
    { id: 'main-recovery', name: 'Main Recovery Feast', timing: '4-6 hours post weigh-in', timingMinutes: 300, description: 'Largest meal of the refuel - maximize glycogen storage', macros: { calories: 1000, carbs: 140, protein: 40, fat: 25 }, foods: ['Large bowl of pasta with marinara', '6oz lean protein (chicken, fish, or beef)', '2 slices garlic bread', 'Side salad with light dressing', 'Glass of juice or sports drink'], tips: 'This is your power meal - eat until satisfied but not stuffed' },
    { id: 'evening-meal', name: 'Evening Balanced Meal', timing: '8-10 hours post weigh-in', timingMinutes: 540, description: 'Balanced meal before sleep to continue recovery', macros: { calories: 700, carbs: 80, protein: 35, fat: 20 }, foods: ['Rice bowl with vegetables and protein', 'Or: Sandwich with lean meat and avocado', 'Fruit for dessert', 'Water or milk'], tips: 'Moderate portion - you want to sleep well' },
    { id: 'bedtime-protein', name: 'Bedtime Protein', timing: '30 min before sleep (~11h post weigh-in)', timingMinutes: 660, description: 'Slow-release casein protein to sustain muscle protein synthesis overnight', macros: { calories: 200, carbs: 10, protein: 35, fat: 3 }, foods: ['1 cup Greek yogurt (plain or vanilla)', 'OR: casein protein shake (30-40g)', 'Small handful blueberries or strawberries'], tips: 'Casein digests slowly over 6-8h, sustaining MPS while you sleep (Res et al., 2012)' },
    { id: 'fight-day-breakfast', name: 'Fight-Day Breakfast', timing: '14-16h post weigh-in (morning)', timingMinutes: 900, description: 'Glycogen top-off after overnight fast — familiar, easy-to-digest foods', macros: { calories: 600, carbs: 85, protein: 25, fat: 15 }, foods: ['1 cup oatmeal with banana and honey', '2-3 scrambled eggs', '1-2 slices toast with jam', '8oz juice or sports drink'], tips: 'Eat what you always eat on fight mornings. No new foods. No heavy fiber.' },
    { id: 'fight-day-snack', name: 'Fight-Day Mid-Morning Snack', timing: '18-20h post weigh-in', timingMinutes: 1140, description: 'Light bridge between breakfast and pre-fight meal to keep blood sugar stable', macros: { calories: 250, carbs: 40, protein: 10, fat: 5 }, foods: ['2 rice cakes with peanut butter', 'OR: banana + granola bar', 'OR: small smoothie (fruit + protein)'], tips: 'Keep it light — just enough to prevent blood sugar crash before the pre-fight meal' },
    { id: 'pre-fight-meal', name: 'Pre-Fight Meal', timing: '3-4 hours before fight', timingMinutes: -210, description: 'Final fuel - familiar foods only, no experiments', macros: { calories: 500, carbs: 70, protein: 20, fat: 12 }, foods: ['1 cup rice or pasta', '3-4oz lean protein', 'Banana or easily digestible fruit', 'Small amount of peanut butter (optional)'], tips: "ONLY eat foods you've eaten before - nothing new on fight day!" }
];

// ============================================================================
// TIMELINE GENERATOR
// ============================================================================

function generateTimelineItems(hoursToFight: number): RefuelItem[] {
    const items: RefuelItem[] = [];
    let id = 1;

    items.push({ id: `item-${id++}`, timeOffset: 0, phase: 'electrolytes', action: 'ORS First — sip Pedialyte or electrolyte drink', quantity: '8-16oz over 15 min', products: ['Pedialyte', 'Drip Drop', 'LMNT'], notes: '⚠️ CRITICAL: Do NOT start with plain water. ORS prevents hyponatremia.' });
    items.push({ id: `item-${id++}`, timeOffset: 15, phase: 'hydration', action: 'Alternate: small plain water sips', quantity: '4-8oz', notes: 'Alternate ORS and water. Small sips every 2-3 minutes.' });
    items.push({ id: `item-${id++}`, timeOffset: 30, phase: 'electrolytes', action: 'Second ORS serving', quantity: '8-16oz', products: ['Pedialyte', 'Trioral ORS', 'Liquid IV'], notes: 'Target: 1.0L total fluid in first hour (ORS + water combined). Increase to 1.5L/hr in hour two.' });
    items.push({ id: `item-${id++}`, timeOffset: 45, phase: 'carbs', action: 'First light snack', quantity: '200 calories', notes: 'Banana, rice cakes, or simple carbs' });
    items.push({ id: `item-${id++}`, timeOffset: 60, phase: 'rest', action: 'Caffeine permitted — coffee or energy drink for alertness', quantity: '100-200mg (1 cup coffee)', notes: 'Moderate caffeine is OK during recovery. Avoid excessive doses.' });
    items.push({ id: `item-${id++}`, timeOffset: 60, phase: 'hydration', action: 'Continue steady hydration', quantity: '8-12oz', notes: 'Mix of water and electrolyte drinks' });
    items.push({ id: `item-${id++}`, timeOffset: 90, phase: 'electrolytes', action: 'Second electrolyte serving', quantity: '16oz', products: ['Pedialyte', 'Gatorade'], notes: 'Can switch products for variety' });
    items.push({ id: `item-${id++}`, timeOffset: 120, phase: 'carbs', action: 'Prepare for first real meal', notes: 'Assess hunger and stomach comfort' });
    items.push({ id: `item-${id++}`, timeOffset: 150, phase: 'carbs', action: 'First real meal - carb focused', quantity: '600 calories', notes: 'Rice + lean protein + vegetables' });
    items.push({ id: `item-${id++}`, timeOffset: 180, phase: 'hydration', action: 'Post-meal hydration', quantity: '12-16oz', notes: 'Water or diluted juice' });
    items.push({ id: `item-${id++}`, timeOffset: 240, phase: 'electrolytes', action: 'Electrolyte top-up', quantity: '8-16oz', products: ['Liquid IV', 'LMNT'] });

    if (hoursToFight >= 8) {
        items.push({ id: `item-${id++}`, timeOffset: 300, phase: 'protein', action: 'Main recovery meal', quantity: '800-1000 calories', notes: 'Pasta, protein, bread - biggest meal of refuel' });
        items.push({ id: `item-${id++}`, timeOffset: 360, phase: 'hydration', action: 'Steady hydration continues', quantity: '8oz every 30 min', notes: 'Urine should be light yellow by now' });
        items.push({ id: `item-${id++}`, timeOffset: 420, phase: 'rest', action: 'Light snack if hungry', quantity: '200-300 calories', notes: 'Fruit, crackers, light protein' });
        items.push({ id: `item-${id++}`, timeOffset: 480, phase: 'rest', action: 'Begin rest period', notes: 'Minimize activity, focus on recovery' });
    }

    if (hoursToFight >= 16) {
        items.push({ id: `item-${id++}`, timeOffset: 540, phase: 'protein', action: 'Evening balanced meal', quantity: '600-700 calories', notes: 'Moderate carbs + protein, lower fat' });
        items.push({ id: `item-${id++}`, timeOffset: 600, phase: 'hydration', action: 'Pre-sleep hydration', quantity: '8oz', notes: 'Small amount to avoid waking up to urinate' });
        items.push({ id: `item-${id++}`, timeOffset: 640, phase: 'protein', action: 'Bedtime protein — Greek yogurt or casein shake', quantity: '200 calories, 35g protein', notes: 'Slow-release casein sustains MPS while you sleep (Res et al., 2012)' });
        items.push({ id: `item-${id++}`, timeOffset: 660, phase: 'rest', action: 'Sleep — aim for 8+ hours', notes: 'Wind down, sleep is your most powerful recovery tool' });
        items.push({ id: `item-${id++}`, timeOffset: 840, phase: 'hydration', action: 'Morning wake-up — ORS + water immediately', quantity: '16oz water + 1 ORS packet', products: ['Pedialyte', 'Liquid IV', 'LMNT'], notes: 'You lose ~500mL overnight through respiration. Replace immediately on waking.' });
        items.push({ id: `item-${id++}`, timeOffset: 870, phase: 'carbs', action: 'Fight-day breakfast', quantity: '600 calories', notes: 'Oatmeal + eggs + toast. Familiar foods only — nothing new on fight day!' });
        items.push({ id: `item-${id++}`, timeOffset: 960, phase: 'hydration', action: 'Morning hydration check — assess urine color', quantity: '8-12oz water', notes: 'Urine should be pale yellow. If dark, increase sipping.' });
        items.push({ id: `item-${id++}`, timeOffset: 1080, phase: 'carbs', action: 'Mid-morning snack — light carbs', quantity: '250 calories', notes: 'Rice cakes + PB, banana, or granola bar. Bridge to your pre-fight meal.' });
    }

    const preFightOffset = hoursToFight * 60 - 210;
    if (preFightOffset > 0) {
        items.push({ id: `item-${id++}`, timeOffset: preFightOffset, phase: 'pre-fight', action: 'Pre-fight meal', quantity: '400-500 calories', notes: 'Familiar foods only! Rice, chicken, banana' });
    }
    const finalHydration = hoursToFight * 60 - 90;
    if (finalHydration > 0) {
        items.push({ id: `item-${id++}`, timeOffset: finalHydration, phase: 'pre-fight', action: 'Final hydration cutoff', quantity: '8oz max', notes: 'Stop drinking 60-90 min before fight' });
    }
    const warmup = hoursToFight * 60 - 60;
    if (warmup > 0) {
        items.push({ id: `item-${id++}`, timeOffset: warmup, phase: 'pre-fight', action: 'Begin warm-up routine', notes: 'Light movement, mental preparation' });
    }
    const caffeineCutoff = hoursToFight * 60 - 360;
    if (caffeineCutoff > 60) {
        items.push({ id: `item-${id++}`, timeOffset: caffeineCutoff, phase: 'pre-fight', action: 'Caffeine cutoff — no more caffeine after this point', notes: 'Caffeine after this point may impair sleep or cause jitters before fight' });
    }

    return items.sort((a, b) => a.timeOffset - b.timeOffset);
}

// ============================================================================
// MEAL SCALING
// ============================================================================

function scaleMealMacros(meal: RefuelMeal, fighterWeightKg: number): RefuelMeal {
    const scale = fighterWeightKg / 77;
    const factor = Math.min(1.5, Math.max(0.6, scale));
    return {
        ...meal,
        macros: {
            calories: Math.round(meal.macros.calories * factor),
            carbs: Math.round(meal.macros.carbs * factor),
            protein: Math.round(meal.macros.protein * factor),
            fat: Math.round(meal.macros.fat * factor),
        }
    };
}

// ============================================================================
// MAIN SERVICE FUNCTION
// ============================================================================

export function generateRefuelProtocol(
    weighInTime: Date,
    fightTime: Date,
    completedItems: string[] = [],
    waterCutKg: number = 3,
    fighterWeightKg: number = 77
): RefuelProtocol {
    const now = new Date();
    const hoursToFight = (fightTime.getTime() - weighInTime.getTime()) / (1000 * 60 * 60);
    const minutesSinceWeighIn = (now.getTime() - weighInTime.getTime()) / (1000 * 60);

    const timeline = generateTimelineItems(hoursToFight).map(item => ({
        ...item,
        isCompleted: completedItems.includes(item.id)
    }));

    const activePhases = REFUEL_PHASES.filter(phase => {
        const phaseStartMinutes = phase.startHour * 60;
        const phaseEndMinutes = phase.endHour * 60;
        return minutesSinceWeighIn >= phaseStartMinutes && minutesSinceWeighIn < phaseEndMinutes;
    });

    const nextItem = timeline.find(item => !item.isCompleted && item.timeOffset > minutesSinceWeighIn - 30) || null;
    const completedCount = timeline.filter(item => item.isCompleted).length;
    const progress = timeline.length > 0 ? Math.round((completedCount / timeline.length) * 100) : 0;
    const targetRehydrationMl = Math.round(waterCutKg * 1.5 * 1000);
    const cutPercent = fighterWeightKg > 0 ? waterCutKg / fighterWeightKg : 0;
    const cutSeverity = classifyCutSeverity(cutPercent);
    const electrolyteTargets = computeElectrolyteTargets(waterCutKg);
    const maxFluidRateMlPerHour = getMaxFluidRate(fighterWeightKg);

    const environmentalNote = cutSeverity === 'dangerous'
        ? 'CRITICAL: Physician supervision required. Monitor for signs of hyponatremia, confusion, or muscle cramping.'
        : cutSeverity === 'severe'
            ? 'CAUTION: Aggressive cut — follow fluid rates strictly. Avoid hot environments during recovery.'
            : undefined;

    const relevantMeals = RECOVERY_MEALS
        .filter(meal => {
            if (meal.timingMinutes < 0) {
                const mealTime = fightTime.getTime() + (meal.timingMinutes * 60 * 1000);
                return mealTime > weighInTime.getTime();
            }
            return true;
        })
        .map(meal => scaleMealMacros(meal, fighterWeightKg));

    return {
        weighInTime, fightTime, hoursToFight, activePhases, nextItem, timeline,
        meals: relevantMeals, progress, targetRehydrationMl, fighterWeightKg, cutSeverity,
        targetSodiumMg: electrolyteTargets.targetSodiumMg,
        targetPotassiumMg: electrolyteTargets.targetPotassiumMg,
        maxFluidRateMlPerHour, environmentalNote,
    };
}

export function formatTimeOffset(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}min`;
    return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
}

export function formatCountdown(milliseconds: number): string {
    if (milliseconds <= 0) return '00:00:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ============================================================================
// STORAGE (localStorage — no Supabase)
// ============================================================================

const STORAGE_KEY = 'onyx_refuel_state';

export function saveRefuelState(state: RefuelState): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadRefuelState(): RefuelState | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw) as RefuelState; } catch { return null; }
}

export function clearRefuelState(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
}
