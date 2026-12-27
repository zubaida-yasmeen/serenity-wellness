# Model Card — Serenity Wellness

## Identity
- Task: indicate patterns associated with the GSHS self-reported depressive-symptom target.
- Target: mh_b_depressed (1 mapped positive; 2 mapped negative).
- Dataset identifier in code: WHO GSHS India, Jaipur 2022.
- Predictors: 15 fields listed in DATASET_DOCUMENTATION.md.
- Browser inference: src/lib/ml/inference-engine.ts.
- Committed browser model: src/lib/ml/model-specification.json.
- Specification currently describes L2 Logistic Regression and threshold 0.36555428974129317. Its metadata/version must be reconciled with the current training run.

## Intended use
A non-diagnostic wellness-support feature for reflection and signposting to support. Not for diagnosis, treatment, eligibility, discipline or other high-stakes decisions.

## Exclusions
Not a clinical depression diagnosis, suicide/self-harm predictor, substitute for a qualified professional, or validated national model.

## Training implementation
ml/train.py currently defines Logistic Regression and Random Forest, uses a stratified 80/20 split and 5-fold stratified CV, and tunes a threshold using out-of-fold training predictions. It writes a Logistic Regression V2 pipeline.

## Historical committed metrics
The committed ml/reports/training_report.json records:

| Model | Test recall | Precision | F1 | ROC-AUC | PR-AUC | Threshold |
|---|---:|---:|---:|---:|---:|---:|
| Random Forest | 0.7184 | 0.1796 | 0.2874 | 0.7318 | 0.4051 | 0.28655 |
| Logistic Regression | 0.7184 | 0.1995 | 0.3122 | 0.7184 | 0.4027 | 0.36555 |

These are historical artifacts, not a verified current release. They differ from newer results described during project work. Re-run training and export the selected model before publishing final performance.

## Risks and limitations
Jaipur-specific cross-sectional data; feature coding needs codebook validation; class imbalance makes accuracy insufficient; high recall can increase false positives; subgroup/generalization performance is not established. Suicide-related fields are excluded by current cleaning code. Do not imply clinical validity.

## Release requirements
One model/version/threshold across Python training, JSON export, TypeScript inference and UI; reproducible data provenance; independent cross-language tests; external and subgroup validation; human-reviewed safety/support pathways; privacy and security review.
