# Serenity ML Training Pipeline
## Dataset: IND_2022_GSHS_v01 (Jaipur)

This directory contains the reproducible training pipeline for the Adolescent Wellness Risk Indication model.

### Methodology
1. **Target**: `mh_b_depressed` (Binary). Map 1 (Yes) to 1, 2 (No) to 0.
2. **Features**: 15 categorical/ordinal variables mapping demographics, social stressors, and behavior.
3. **Split**: 80/20 Stratified Train/Test.
4. **Weights**: Incorporates survey `weight` during fitting via `sample_weight`.
5. **Class Imbalance**: Handled via `class_weight='balanced'` and custom threshold tuning.
6. **Threshold Tuning**: Performed on out-of-fold training probabilities to achieve target recall (~0.75-0.80).

### Execution
1. Install dependencies: `pip install -r requirements.txt`
2. Run training: `python train.py`

### Artifacts
- `model/wellness_risk_pipeline.joblib`: The trained scikit-learn pipeline.
- `reports/training_report.json`: Detailed performance metrics on the held-out test set.
