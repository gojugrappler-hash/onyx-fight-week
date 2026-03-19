/**
 * FightWeekService — Generates the 7-day fight week protocol.
 * Ported from pfc-fight-camp-ref. Pure functions, no side effects.
 * @see AI_GOVERNANCE §14.8
 */
import type { CutSeverity } from '@/types/refuel';
import type { FightWeekProtocol, FightWeekDay, FightWeekSubPhase } from '@/types/fightWeek';
import { classifyCutSeverity } from '@/lib/refuelConstants';

const GLYCOGEN_CARB_PER_KG = 10;

const WATER_TARGETS: Record<FightWeekSubPhase, number> = {
    water_loading: 9,
    taper_loading: 4.5,
    restriction: 2,
    cut_day: 0.5,
    weigh_in_pre: 0,
    weigh_in_post: 3,
    fight_day: 0,
};

const SODIUM_TARGETS: Record<FightWeekSubPhase, number> = {
    water_loading: 4000,
    taper_loading: 1500,
    restriction: 0,
    cut_day: 0,
    weigh_in_pre: 0,
    weigh_in_post: 2000,
    fight_day: 0,
};

const FIBER_TARGETS: Record<FightWeekSubPhase, number> = {
    water_loading: 30,
    taper_loading: 20,
    restriction: 10,
    cut_day: 5,
    weigh_in_pre: 0,
    weigh_in_post: 5,
    fight_day: 15,
};

const CARB_STRATEGIES: Record<FightWeekSubPhase, FightWeekDay['carbStrategy']> = {
    water_loading: 'normal',
    taper_loading: 'moderate',
    restriction: 'low',
    cut_day: 'low',
    weigh_in_pre: 'low',
    weigh_in_post: 'supercomp',
    fight_day: 'normal',
};

export function classifySubPhase(dayOffset: number, isPostWeighIn: boolean = false): FightWeekSubPhase {
    if (dayOffset <= -5) return 'water_loading';
    if (dayOffset <= -3) return 'taper_loading';
    if (dayOffset === -2) return 'restriction';
    if (dayOffset === -1) return 'cut_day';
    if (dayOffset === 0) return isPostWeighIn ? 'weigh_in_post' : 'weigh_in_pre';
    return 'fight_day';
}

function getDayLabel(dayOffset: number): string {
    if (dayOffset === -1) return 'Cut Day';
    if (dayOffset === 0) return 'Weigh-In Day';
    if (dayOffset === 1) return 'Fight Day';
    return `Day ${dayOffset}`;
}

function getChecklist(subPhase: FightWeekSubPhase, dayOffset: number): string[] | undefined {
    switch (subPhase) {
        case 'water_loading':
            return dayOffset === -7
                ? ['Confirm weigh-in date and time', 'Stock water loading supplies (electrolyte sachets)', 'Log morning weight']
                : ['Log morning weight', 'Track water intake (target met?)'];
        case 'taper_loading':
            return ['Log morning weight', 'Track water intake (taper target)', 'Review sodium intake — reducing today'];
        case 'restriction':
            return ['Log morning weight', 'Pack refuel bag (carbs, electrolytes, fluids)', 'Confirm venue / sauna access'];
        case 'cut_day':
            return ['Morning weight check — log immediately', 'Hot bath / sauna session protocol', 'Physician contact number accessible', 'Pack refuel bag for weigh-in venue', 'Set weigh-in alarm'];
        case 'weigh_in_pre':
            return ['Final weight check before venue', 'Scale weight logged at official weigh-in'];
        case 'weigh_in_post':
            return ['Refuel protocol activated', 'First electrolyte dose taken', 'Begin gradual fluid intake'];
        case 'fight_day':
            return ['Pre-fight meal completed', 'Warm-up routine confirmed', 'Corner supplies packed'];
    }
}

function getTrainingNotes(subPhase: FightWeekSubPhase): string {
    switch (subPhase) {
        case 'water_loading': return 'Light pad work or shadow boxing only (20 min max). Pro camps conserve energy during loading.';
        case 'taper_loading': return 'Light mobility / yoga. No sparring. Conserve glycogen stores.';
        case 'restriction': return 'Rest only. Light walking if needed. Monitor energy levels.';
        case 'cut_day': return 'No training. Active dehydration protocol under supervision. Rest between sessions.';
        case 'weigh_in_pre': return 'Pre-weigh-in prep. No training. Focus on making weight.';
        case 'weigh_in_post': return 'Weigh-in complete → immediate refuel. No training until post-refuel stabilization.';
        case 'fight_day': return 'Fight day warm-up routine. Light pad touch, movement drills.';
    }
}

function getNutritionNotes(subPhase: FightWeekSubPhase): string {
    switch (subPhase) {
        case 'water_loading': return 'Pro camps typically maintain normal caloric intake with elevated sodium to drive fluid retention. High-sodium meals recommended.';
        case 'taper_loading': return 'Athletes in this phase typically begin reducing sodium to promote fluid shedding. Water intake tapers accordingly.';
        case 'restriction': return 'Low-residue, low-fiber meals. No added sodium. Fluid intake significantly reduced from loading levels.';
        case 'cut_day': return 'Minimal fluid intake — sipping only as needed. Athletes in your range typically work with their team during this phase.';
        case 'weigh_in_pre': return 'Pre-weigh-in: minimal intake. No sodium. Focus on making weight.';
        case 'weigh_in_post': return 'Post-weigh-in: Refuel protocol begins. Glycogen supercompensation phase — high carbohydrate, controlled sodium reintroduction.';
        case 'fight_day': return 'Pre-fight meal 3-4 hours before competition. Familiar foods, moderate carbohydrate, low fiber, adequate hydration.';
    }
}

function getMentalPrepNote(subPhase: FightWeekSubPhase): string | undefined {
    switch (subPhase) {
        case 'water_loading': return 'Visualize fight gameplan. Review opponent footage. Stay focused on process.';
        case 'taper_loading': return 'Minimize external stressors. Conserve mental energy. Trust your preparation.';
        case 'restriction': return 'Discomfort is temporary. Your discipline brought you here. Stay present.';
        case 'cut_day': return 'Stay calm and focused. This is the final push. Your team is with you.';
        case 'weigh_in_pre': return 'Almost there. Stay focused on the scale. Relief is imminent.';
        case 'weigh_in_post': return 'Relief phase begins. Focus on refueling and recovery. Fight prep starts now.';
        case 'fight_day': return 'You are prepared. Trust your training. Enjoy the moment.';
        default: return undefined;
    }
}

function generateWarnings(_severity: CutSeverity, waterCutKg: number, fighterWeightKg: number): string[] {
    const warnings: string[] = [];
    const cutPercent = ((waterCutKg / fighterWeightKg) * 100).toFixed(1);
    if (waterCutKg > fighterWeightKg * 0.05) {
        warnings.push(`Athletes in your range may experience performance impacts at this dehydration level (${cutPercent}%). Your protocol reflects pro-level safety margins.`);
    }
    return warnings;
}

export function generateFightWeekProtocol(
    fightDate: string,
    weighInDate: string,
    waterCutKg: number,
    fighterWeightKg: number,
): FightWeekProtocol {
    const cutPercent = (waterCutKg / fighterWeightKg) * 100;
    const cutSeverity = classifyCutSeverity(cutPercent);
    const glycogenTargetG = Math.round(fighterWeightKg * GLYCOGEN_CARB_PER_KG);
    const days: FightWeekDay[] = [];

    for (let offset = -7; offset <= 0; offset++) {
        const subPhase = classifySubPhase(offset);
        days.push({
            dayOffset: offset,
            label: getDayLabel(offset),
            subPhase,
            waterTargetL: WATER_TARGETS[subPhase],
            sodiumTargetMg: SODIUM_TARGETS[subPhase],
            fiberTargetG: FIBER_TARGETS[subPhase],
            carbStrategy: CARB_STRATEGIES[subPhase],
            trainingNotes: getTrainingNotes(subPhase),
            nutritionNotes: getNutritionNotes(subPhase),
            sleepTargetH: subPhase === 'cut_day' ? 8 : 9,
            mentalPrepNote: getMentalPrepNote(subPhase),
            checklist: getChecklist(subPhase, offset),
        });
    }

    const warnings = generateWarnings(cutSeverity, waterCutKg, fighterWeightKg);
    return { fightDate, weighInDate, days, cutSeverity, waterCutKg, fighterWeightKg, glycogenTargetG, warnings };
}
