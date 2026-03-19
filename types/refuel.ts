// Post-Weigh-In Refuel Protocol Types
// Ported from pfc-fight-camp-ref (AI_GOVERNANCE §14.8)

export type CutSeverity = 'mild' | 'moderate' | 'severe' | 'dangerous';
export type TipCategory = 'hydration' | 'gi' | 'sleep' | 'emotional' | 'environmental';

export interface UrineCheckpoint {
    timeOffsetMin: number;
    targetColor: 1 | 2 | 3 | 4 | 5 | 6;
    guidance: string;
}

export type RefuelPriority = 'hydration' | 'electrolytes' | 'carbs' | 'protein' | 'rest' | 'pre-fight';

export interface RefuelPhase {
    id: string;
    name: string;
    startHour: number;
    endHour: number;
    priority: RefuelPriority;
    icon: string;
    color: string;
    description: string;
}

export interface RefuelItem {
    id: string;
    timeOffset: number;
    phase: RefuelPriority;
    action: string;
    quantity?: string;
    products?: string[];
    notes?: string;
    warning?: string;
    tipCategory?: TipCategory;
    isCompleted?: boolean;
}

export interface RefuelMeal {
    id: string;
    name: string;
    timing: string;
    timingMinutes: number;
    description: string;
    macros: {
        calories: number;
        carbs: number;
        protein: number;
        fat: number;
    };
    foods: string[];
    tips?: string;
}

export interface ElectrolyteProduct {
    name: string;
    sodiumMg: number;
    potassiumMg: number;
    magnesiumMg?: number;
    servingSize: string;
    bestFor: string;
    link?: string;
}

export interface RefuelProtocol {
    weighInTime: Date;
    fightTime: Date;
    hoursToFight: number;
    activePhases: RefuelPhase[];
    nextItem: RefuelItem | null;
    timeline: RefuelItem[];
    meals: RefuelMeal[];
    progress: number;
    targetRehydrationMl: number;
    fighterWeightKg: number;
    cutSeverity?: CutSeverity;
    targetSodiumMg?: number;
    targetPotassiumMg?: number;
    maxFluidRateMlPerHour?: number;
    environmentalNote?: string;
}

export interface RefuelState {
    weighInTime: string | null;
    fightTime: string | null;
    completedItems: string[];
    isActive: boolean;
}
