import { ModelSpecification, PredictionResult, FeatureContribution } from './types';
import modelSpecRaw from './model-specification.json';

const modelSpec = modelSpecRaw as unknown as ModelSpecification;

// The system now supports versioned inference based on the exported specification
export const MODEL_VERSION = modelSpec.metadata.version || "GSHS-JAIPUR-2022-LR-L2-v2";

const FEATURE_LABELS: Record<string, string> = {
  "de_age_1.0": "Age group (under 12)",
  "de_age_2.0": "Age group (12)",
  "de_age_3.0": "Age group (13)",
  "de_age_4.0": "Age group (14)",
  "de_age_5.0": "Age group (15)",
  "de_age_6.0": "Age group (16)",
  "de_age_7.0": "Age group (17)",
  "de_age_8.0": "Age group (18+)",
  "de_sex_1.0": "Gender Identification (Male)",
  "de_sex_2.0": "Gender Identification (Female)",
  "de_grade_1.0": "Grade Level (8th)",
  "de_grade_2.0": "Grade Level (9th)",
  "de_grade_3.0": "Grade Level (10th)",
  "de_grade_4.0": "Grade Level (11th)",
  "de_grade_5.0": "Grade Level (12th)",
  "mh_friends_1.0": "Social Connection (0 close friends)",
  "mh_friends_2.0": "Social Connection (1 close friend)",
  "mh_friends_3.0": "Social Connection (2 close friends)",
  "mh_friends_4.0": "Social Connection (3+ close friends)",
  "mh_lonely_1.0": "Never feeling lonely",
  "mh_lonely_2.0": "Infrequent feelings of loneliness",
  "mh_lonely_3.0": "Occasional feelings of loneliness",
  "mh_lonely_4.0": "Frequent feelings of loneliness",
  "mh_lonely_5.0": "Very frequent feelings of loneliness",
  "mh_worry_1.0": "Good sleep patterns",
  "mh_worry_2.0": "Infrequent worry-induced sleep loss",
  "mh_worry_3.0": "Occasional worry-induced sleep loss",
  "mh_worry_4.0": "Frequent worry-induced sleep loss",
  "mh_worry_5.0": "Very frequent worry-induced sleep loss",
  "in_b_bullsch_1.0": "Experiences with bullying at school",
  "in_b_bullsch_2.0": "No recent bullying at school",
  "in_b_cyberbull_1.0": "Experiences with online bullying",
  "in_b_cyberbull_2.0": "No recent online bullying",
  "ot_b_botnarpa_1.0": "Limited physical activity",
  "ot_b_botnarpa_2.0": "Regular physical activity",
  "ot_b_mobilehours_1.0": "High mobile device usage",
  "ot_b_mobilehours_2.0": "Moderate mobile device usage",
  "pa_b_sedentary_1.0": "High sedentary time",
  "pa_b_sedentary_2.0": "Low sedentary time",
  "pa_b_sleep_1.0": "Irregular sleep duration",
  "pa_b_sleep_2.0": "Consistent 8+ hours of sleep",
  "pf_b_misssch_1.0": "Recent school attendance patterns",
  "pf_b_misssch_2.0": "Consistent school attendance",
  "pf_b_talk_1.0": "Communication with parents",
  "pf_b_talk_2.0": "Frequent open talk with parents",
  "pf_b_parunderstood_1.0": "Feeling misunderstood by parents",
  "pf_b_parunderstood_2.0": "Feeling understood by parents"
};

/**
 * Deterministic TypeScript Inference Engine.
 * Supports any exported L2 Logistic Regression spec with automated imputer handling.
 */
export function predictWellnessRisk(rawFeatures: Record<string, number>): PredictionResult {
  const { metadata, preprocessing, model_params } = modelSpec;
  
  // 1. Imputation (Matches Pipeline strategy)
  const imputedFeatures: Record<string, number> = { ...rawFeatures };
  preprocessing.feature_names.forEach(name => {
    if (isNaN(imputedFeatures[name]) || imputedFeatures[name] === undefined || imputedFeatures[name] === null) {
      imputedFeatures[name] = preprocessing.imputer_values[name];
    }
  });

  // 2. One-Hot Encoding
  const encodedVector: number[] = new Array(model_params.transformed_feature_names.length).fill(0);
  let currentIndex = 0;

  preprocessing.feature_names.forEach((name, featureIdx) => {
    const val = imputedFeatures[name];
    const categories = preprocessing.onehot_categories[featureIdx];
    
    categories.forEach(cat => {
      if (val === cat) {
        encodedVector[currentIndex] = 1.0;
      }
      currentIndex++;
    });
  });

  // 3. Inference: p = 1 / (1 + exp(-(intercept + Σ coef * x)))
  let z = model_params.intercept;
  const contributions: FeatureContribution[] = [];

  model_params.coefficients.forEach((coef, i) => {
    const contrib = coef * encodedVector[i];
    z += contrib;
    
    if (encodedVector[i] === 1.0) {
      const internalName = model_params.transformed_feature_names[i];
      contributions.push({
        feature: internalName,
        label: FEATURE_LABELS[internalName] || internalName,
        contribution: contrib,
        direction: contrib > 0 ? 'increases' : 'decreases'
      });
    }
  });

  const riskScore = 1 / (1 + Math.exp(-z));
  const isAtRisk = riskScore >= metadata.final_threshold;

  return {
    riskLevel: riskScore > 0.6 ? 'High' : isAtRisk ? 'Moderate' : 'Low',
    riskScore,
    threshold: metadata.final_threshold,
    modelVersion: MODEL_VERSION,
    modelType: metadata.model_type,
    topContributingFeatures: contributions
      .sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution))
      .slice(0, 5)
  };
}
