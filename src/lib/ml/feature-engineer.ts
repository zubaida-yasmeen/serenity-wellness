/**
 * @fileOverview Deterministic feature engineering for GSHS-based inference.
 * Maps application data (strings) to numeric codes used in WHO India 2022 survey.
 */

export const GSHS_MAPPINGS: Record<string, Record<string, number>> = {
  de_sex: { male: 1.0, female: 2.0, other: 1.0 },
  de_grade: { '8': 1.0, '9': 2.0, '10': 3.0, '11': 4.0, '12': 5.0 },
  mh_friends: { '0': 1.0, '1': 2.0, '2': 3.0, '3 or more': 4.0 },
  mh_lonely: { Never: 1.0, Rarely: 2.0, Sometimes: 3.0, 'Most of the time': 4.0, Always: 5.0 },
  mh_worry: { Never: 1.0, Rarely: 2.0, Sometimes: 3.0, 'Most of the time': 4.0, Always: 5.0 },
  in_b_bullsch: { '0 days': 2.0, '1 or 2 days': 1.0, '3 to 5 days': 1.0, '6 to 9 days': 1.0, '10 to 19 days': 1.0, '20 to 29 days': 1.0, 'All 30 days': 1.0 },
  in_b_cyberbull: { '0 days': 2.0, '1 or 2 days': 1.0, '3 to 5 days': 1.0, '6 to 9 days': 1.0, '10 to 19 days': 1.0, '20 to 29 days': 1.0, 'All 30 days': 1.0 },
  ot_b_botnarpa: { '0 days': 1.0, '1 day': 1.0, '2 days': 1.0, '3 days': 1.0, '4 days': 1.0, '5 days': 2.0, '6 days': 2.0, '7 days': 2.0 },
  ot_b_mobilehours: { 'Less than 1 hour': 2.0, '1 hour': 2.0, '2 hours': 2.0, '3 hours': 1.0, '4 hours': 1.0, '5 or more hours': 1.0 },
  pa_b_sedentary: { 'Less than 1 hour': 2.0, '1 hour': 2.0, '2 hours': 2.0, '3 hours': 1.0, '4 hours': 1.0, '5 to 8 hours': 1.0, 'More than 8 hours': 1.0 },
  pa_b_sleep: { '0 nights': 1.0, '1 night': 1.0, '2 nights': 1.0, '3 nights': 1.0, '4 nights': 1.0, '5 nights': 2.0, '6 nights': 2.0, '7 nights': 2.0 },
  pf_b_misssch: { '0 days': 2.0, '1 or 2 days': 1.0, '3 to 5 days': 1.0, '6 to 9 days': 1.0, '10 or more days': 1.0 },
  pf_b_talk: { Never: 1.0, Rarely: 1.0, Sometimes: 1.0, 'Most of the time': 2.0, Always: 2.0 },
  pf_b_parunderstood: { Never: 1.0, Rarely: 1.0, Sometimes: 1.0, 'Most of the time': 2.0, Always: 2.0 },
};

/**
 * Maps chronological age to GSHS de_age categorical value (1-8).
 */
export function mapAgeToGSHSCode(age: number): number {
  if (age <= 11) return 1.0;
  if (age === 12) return 2.0;
  if (age === 13) return 3.0;
  if (age === 14) return 4.0;
  if (age === 15) return 5.0;
  if (age === 16) return 6.0;
  if (age === 17) return 7.0;
  return 8.0; // 18+
}

/**
 * Creates the raw feature record for the model.
 */
export function engineerFeatures(user: any, responses: Record<string, string>): Record<string, number> {
  const rawFeatures: Record<string, number> = {};

  rawFeatures['de_age'] = mapAgeToGSHSCode(user.age);
  rawFeatures['de_sex'] = GSHS_MAPPINGS['de_sex'][user.gender] || 1.0;
  rawFeatures['de_grade'] = GSHS_MAPPINGS['de_grade'][user.grade?.toString()] || 1.0;

  const surveyKeys = [
    'mh_friends', 'mh_lonely', 'mh_worry', 'in_b_bullsch', 'in_b_cyberbull',
    'ot_b_botnarpa', 'ot_b_mobilehours', 'pa_b_sedentary', 'pa_b_sleep',
    'pf_b_misssch', 'pf_b_talk', 'pf_b_parunderstood'
  ];

  surveyKeys.forEach(key => {
    const response = responses[key];
    rawFeatures[key] = response ? GSHS_MAPPINGS[key][response] : NaN; 
  });

  return rawFeatures;
}
