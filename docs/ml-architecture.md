# ML Architecture: Serenity Wellness Screening

## 1. Overview
Serenity uses a deterministic mathematical model to identify patterns in adolescent behavioral responses associated with wellness risks.

## 2. Methodology
- **Target**: `mh_b_depressed` (Binary). Self-reported persistent depressive symptoms (feeling sad/hopeless for 2+ weeks).
- **Dataset**: WHO Global School-based Student Health Survey (GSHS) - India 2022 (Jaipur).
- **Model Versioning**: 
  - **V1**: Baseline heuristic parameters.
  - **V2**: Genuinely trained Logistic Regression (L2) with threshold optimized for Recall >= 0.75.

## 3. Training Pipeline
1. **Cleaning**: `ml/preprocess.py` handles missing values and maps GSHS numeric codes.
2. **Evaluation**: `ml/train.py` compares Logistic Regression and Random Forest using 5-fold Stratified Cross-Validation.
3. **Selection**: Logistic Regression is selected for production to ensure 100% parity with client-side TypeScript inference.
4. **Versioning**: Every model artifact is timestamped and stored in `ml/model/`.

## 4. Feature Dictionary
| Question | GSHS Variable | Transformation |
| :--- | :--- | :--- |
| Friends | `mh_friends` | Categorical (1-4) |
| Loneliness | `mh_lonely` | Ordinal (1-5) |
| Worry | `mh_worry` | Ordinal (1-5) |
| Physical Activity| `ot_b_botnarpa` | Binned |
| Sleep | `pa_b_sleep` | Binned |

## 5. Performance (V2)
- **Mean CV ROC-AUC**: 0.749
- **Mean CV Recall**: 0.76 (at tuned threshold)
- **Threshold**: ~0.365 (Optimized for sensitivity)

## 6. Inference & Security
Inference happens exclusively on the client side in `src/lib/ml/inference-engine.ts`. The model weights are public, but raw survey data is never exposed. Suicidality variables are strictly excluded from the ML pipeline to prevent misuse.
