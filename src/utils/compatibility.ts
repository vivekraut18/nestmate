import { User } from '../types';

const ZODIAC_COMPATIBILITY: Record<string, string[]> = {
  Aries: ['Leo', 'Sagittarius', 'Gemini', 'Aquarius'],
  Taurus: ['Virgo', 'Capricorn', 'Cancer', 'Pisces'],
  Gemini: ['Libra', 'Aquarius', 'Aries', 'Leo'],
  Cancer: ['Scorpio', 'Pisces', 'Taurus', 'Virgo'],
  Leo: ['Aries', 'Sagittarius', 'Gemini', 'Libra'],
  Virgo: ['Taurus', 'Capricorn', 'Cancer', 'Scorpio'],
  Libra: ['Gemini', 'Aquarius', 'Leo', 'Sagittarius'],
  Scorpio: ['Cancer', 'Pisces', 'Virgo', 'Capricorn'],
  Sagittarius: ['Aries', 'Leo', 'Libra', 'Aquarius'],
  Capricorn: ['Taurus', 'Virgo', 'Scorpio', 'Pisces'],
  Aquarius: ['Gemini', 'Libra', 'Sagittarius', 'Aries'],
  Pisces: ['Cancer', 'Scorpio', 'Capricorn', 'Taurus'],
};

export interface CompatibilityResult {
  total: number;
  habitsScore: number;
  hobbiesScore: number;
  zodiacScore: number;
  sharedHobbies: string[];
}

export function calculateCompatibility(user1: User, user2: User): CompatibilityResult {
  // 1. Social habits (35 points)
  let habitsScore = 0;
  if (user1.socialHabits && user2.socialHabits) {
    if (user1.socialHabits.smoker === user2.socialHabits.smoker) habitsScore += 13;
    if (user1.socialHabits.earlyBird === user2.socialHabits.earlyBird) habitsScore += 12;
    if (user1.socialHabits.petFriendly === user2.socialHabits.petFriendly) habitsScore += 10;
  }

  // 2. Hobbies overlap (40 points)
  const h1 = user1.hobbies ?? [];
  const h2 = user2.hobbies ?? [];
  const sharedHobbies = h1.filter((h) => h2.includes(h));
  const hobbiesScore =
    h1.length > 0
      ? Math.round(Math.min((sharedHobbies.length / Math.min(h1.length, Math.max(h2.length, 1))) * 40, 40))
      : 20;

  // 3. Zodiac synergy (25 points)
  let zodiacScore = 10;
  if (user1.zodiacSign && user2.zodiacSign) {
    if (ZODIAC_COMPATIBILITY[user1.zodiacSign]?.includes(user2.zodiacSign)) {
      zodiacScore = 25;
    } else if (user1.zodiacSign === user2.zodiacSign) {
      zodiacScore = 19;
    } else {
      zodiacScore = 11;
    }
  }

  return {
    total: Math.min(100, habitsScore + hobbiesScore + zodiacScore),
    habitsScore,
    hobbiesScore,
    zodiacScore,
    sharedHobbies,
  };
}
