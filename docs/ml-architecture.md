
# ML Architecture: Adolescent Wellness Risk Indication

## 1. Overview
This system identifies patterns in adolescent behavioral responses associated with persistent depressive symptoms. It uses a deterministic mathematical model derived from the WHO India 2022 GSHS (Jaipur) dataset.

## 2. Methodology
- **Target**: `mh_b_depressed` (Binary). Self-reported persistent depressive symptoms (feeling so sad/hopeless for 2+ weeks that usual activities stopped).
- **Dataset**: WHO Global School-based Student Health Survey (GSHS) - India 2022 (Jaipur).
- **Population**: School-going adolescents aged 13-17.
- **Model Type**: Regularized L2 Logistic Regression.
- **Threshold**: 0.36555428974129317 (Optimized for Recall >= 0.75).

## 3. Data Processing Pipeline
1. **Feature Engineering**: `src/lib/ml/feature-engineer.ts` maps application responses to GSHS numeric codes (1.0 - 8.0).
2. **Deterministic Inference**: `src/lib/ml/inference-engine.ts` reproduces the Python scikit-learn pipeline exactly (1e-16 precision).
3. **Imputation**: Mode imputation (most frequent) learned from the Jaipur training distribution.
4. **Encoding**: One-hot encoding of all 15 categorical/ordinal features into a 50-dimension vector.

## 4. Safety & Privacy
- **Safety-First AI**: Gemini is used only as an explanation layer. It cannot modify the risk score or perform a primary assessment.
- **Prohibited Data**: Suicidality variables (`mh_b_considersui`, etc.) are strictly excluded from predictive inputs.
- **Privacy**: No raw PII is passed to GenAI prompts. Data is isolated per user in Firestore.

## 5. Limitations
- **Geographic Bias**: The model represents the Jaipur survey population and is not representative of all adolescents in India.
- **Non-Clinical**: This is a screening-support tool, not a medical diagnostic system.
- **Cross-Sectional**: The model uses a snapshot of current data and does not account for longitudinal change in its internal weights.
