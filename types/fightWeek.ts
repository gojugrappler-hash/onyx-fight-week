/**
 * Fight Week Protocol Types — Day-by-day protocol for the final 7 days before weigh-in.
 * Ported from pfc-fight-camp-ref (clinical review intact).
 */
import type { CutSeverity } from './refuel';

// Sub-Phase Classification
export type FightWeekSubPhase =
    | 'water_loading'
    | 'taper_loading'
    | 'restriction'
    | 'cut_day'
    | 'weigh_in_pre'
    | 'weigh_in_post'
    | 'fight_day';

// Daily Fight Week Targets
export interface FightWeekDay {
    dayOffset: number;
    label: string;
    subPhase: FightWeekSubPhase;
    waterTargetL: number;
    sodiumTargetMg: number;
    fiberTargetG: number;
    carbStrategy: 'normal' | 'moderate' | 'low' | 'supercomp';
    trainingNotes: string;
    nutritionNotes: string;
    sleepTargetH: number;
    mentalPrepNote?: string;
    checklist?: string[];
}

// Full Protocol
export interface FightWeekProtocol {
    fightDate: string;
    weighInDate: string;
    days: FightWeekDay[];
    cutSeverity: CutSeverity;
    waterCutKg: number;
    fighterWeightKg: number;
    glycogenTargetG: number;
    warnings: string[];
}
