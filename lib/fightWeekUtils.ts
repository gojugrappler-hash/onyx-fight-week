/**
 * Food Equivalence Transform - DSHEA Compliance Layer.
 * Transforms raw electrolyte sub-phases into food-based UI strings.
 * Raw mg values must NEVER appear in rendered UI.
 */
import type { FightWeekSubPhase } from '@/types/fightWeek';

interface ElectrolyteGuidance {
    potassium: string;
    sodium: string;
    icon: string;
}

export function getElectrolyteFoodEquivalence(subPhase: FightWeekSubPhase): ElectrolyteGuidance {
    switch (subPhase) {
        case 'water_loading':
            return {
                potassium: 'Include potassium-rich foods at each meal — banana, sweet potato, coconut water, avocado',
                sodium: 'Season meals normally. Include salty foods — pretzels, pickles, broth',
                icon: '🧂',
            };
        case 'taper_loading':
            return {
                potassium: 'Include potassium-rich foods at each meal — banana, sweet potato, coconut water',
                sodium: 'Reduce added salt to about half your normal amount',
                icon: '🧂',
            };
        case 'restriction':
        case 'cut_day':
            return {
                potassium: 'Include one potassium-rich food per meal — banana with breakfast, baked potato at dinner',
                sodium: 'Avoid added salt. Choose unseasoned foods — plain rice, unseasoned chicken, steamed vegetables',
                icon: '🍌',
            };
        case 'weigh_in_pre':
            return {
                potassium: 'Small banana or coconut water with any food consumed',
                sodium: 'No added salt',
                icon: '🍌',
            };
        case 'weigh_in_post':
            return {
                potassium: 'Prioritize potassium-rich recovery foods — coconut water with each meal, banana, sweet potato, white potato',
                sodium: 'Resume normal seasoning. Add an electrolyte beverage — coconut water or oral rehydration solution',
                icon: '⚡',
            };
        case 'fight_day':
            return {
                potassium: 'Familiar foods — include a banana and coconut water as part of your pre-fight routine',
                sodium: 'Season meals normally. Stick to foods you have tested in training',
                icon: '🥊',
            };
    }
}
