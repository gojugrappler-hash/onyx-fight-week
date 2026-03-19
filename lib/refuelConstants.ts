/**
 * Rehydration protocol safety constants.
 * Sources: WHO ORS Guidelines, ACSM Position Stand, NATA Fluid Replacement (2000).
 */
import type { CutSeverity } from '@/types/refuel';

export const CUT_SEVERITY_THRESHOLDS = {
    mild: 0.03,
    moderate: 0.04,
    severe: 0.06,
} as const;

export const MAX_FLUID_RATE_ML_PER_HOUR: Record<string, number> = {
    light: 800,
    medium: 1000,
    heavy: 1200,
};

export const ELECTROLYTE_TARGETS_PER_KG_CUT = {
    sodiumMg: 1500,
    potassiumMg: 600,
} as const;

export const GI_PRIME_DURATIONS: Record<CutSeverity, number> = {
    mild: 30,
    moderate: 45,
    severe: 60,
    dangerous: 60,
};

export const URINE_COLOR_TARGETS = [
    { timeOffsetMin: 60, targetColor: 4 as const, guidance: 'Dark is expected — you just weighed in' },
    { timeOffsetMin: 120, targetColor: 3 as const, guidance: 'Getting lighter — rehydration working' },
    { timeOffsetMin: 240, targetColor: 2 as const, guidance: 'Pale yellow — on track' },
    { timeOffsetMin: 360, targetColor: 1 as const, guidance: 'Clear to pale — well hydrated for fight' },
] as const;

export function classifyCutSeverity(cutPercent: number): CutSeverity {
    if (cutPercent <= 0) return 'mild';
    if (cutPercent < CUT_SEVERITY_THRESHOLDS.mild) return 'mild';
    if (cutPercent < CUT_SEVERITY_THRESHOLDS.moderate) return 'moderate';
    if (cutPercent <= CUT_SEVERITY_THRESHOLDS.severe) return 'severe';
    return 'dangerous';
}

export function computeElectrolyteTargets(waterCutKg: number): {
    targetSodiumMg: number;
    targetPotassiumMg: number;
} {
    return {
        targetSodiumMg: Math.round(waterCutKg * ELECTROLYTE_TARGETS_PER_KG_CUT.sodiumMg),
        targetPotassiumMg: Math.round(waterCutKg * ELECTROLYTE_TARGETS_PER_KG_CUT.potassiumMg),
    };
}

export function getMaxFluidRate(fighterWeightKg: number): number {
    if (fighterWeightKg < 70) return MAX_FLUID_RATE_ML_PER_HOUR.light;
    if (fighterWeightKg <= 90) return MAX_FLUID_RATE_ML_PER_HOUR.medium;
    return MAX_FLUID_RATE_ML_PER_HOUR.heavy;
}
