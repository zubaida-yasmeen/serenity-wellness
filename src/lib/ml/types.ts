export interface ModelMetadata {
  model_type: string;
  target: string;
  dataset: string;
  training_timestamp: string;
  final_threshold: number;
  random_seed: number;
}

export interface PreprocessingSpec {
  imputation_strategy: string;
  imputer_values: Record<string, number>;
  onehot_categories: (number | string)[][];
  feature_names: string[];
}

export interface ModelParams {
  intercept: number;
  coefficients: number[];
  transformed_feature_names: string[];
}

export interface ModelSpecification {
  metadata: ModelMetadata;
  preprocessing: PreprocessingSpec;
  model_params: ModelParams;
}

export interface FeatureContribution {
  feature: string;
  label: string;
  contribution: number;
  direction: 'increases' | 'decreases';
}

export interface PredictionResult {
  riskLevel: 'Low' | 'Moderate' | 'High';
  riskScore: number;
  threshold: number;
  modelVersion: string;
  modelType: string;
  topContributingFeatures: FeatureContribution[];
  explanation?: PredictionExplanation;
}

export interface PredictionExplanation {
  summary: string;
  contributingFactors: {
    factor: string;
    explanation: string;
    direction: 'increases' | 'decreases';
  }[];
  practicalSuggestions: string[];
  disclaimer: string;
}
