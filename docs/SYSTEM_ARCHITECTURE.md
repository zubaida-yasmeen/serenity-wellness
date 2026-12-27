# Serenity Wellness — System Architecture

## Purpose
A non-diagnostic adolescent wellness-support web application combining structured self-report assessment, deterministic machine-learning inference, personal wellness tools and a constrained generative-AI explanation layer.

## Observed stack
- Next.js 15, React 18, TypeScript
- Firebase Authentication and Cloud Firestore
- Genkit with Google GenAI integration
- Python, pandas, NumPy, scikit-learn and joblib
- TypeScript browser inference using an exported model specification
- Tailwind CSS, Radix UI and Recharts

## Architecture
```mermaid
flowchart TD
 U[Student] --> W[Next.js application]
 W --> A[Firebase Auth]
 W --> Q[Wellness assessment]
 Q --> F[Feature engineering]
 F --> I[TypeScript inference engine]
 I --> R[Wellness pattern indication]
 R --> G[Genkit explanation]
 W <--> D[(Cloud Firestore)]
 M[GSHS Jaipur 2022 microdata] --> P[Python preprocessing and training]
 P --> S[Exported model specification]
 S --> I
```

## ML lifecycle
1. Obtain authorized GSHS microdata and record its provenance/checksum.
2. Validate columns, coding, missingness, target and survey weights.
3. Apply preprocessing and split stratified train/test data.
4. Compare estimators and tune threshold using training-only out-of-fold predictions.
5. Evaluate on the held-out test set.
6. Export the fitted pipeline and exact inference parameters.
7. Test actual Python and TypeScript predictions against the same fixed fixtures.
8. Release only when model, threshold, feature mappings and reports agree.

## Security boundaries
Firebase Auth identifies users. Firestore rules scope user-owned records by authenticated UID. Avoid unnecessary retention/logging of assessment responses and never expose service-account credentials or private API keys in browser code.

## Audit caveats
The current training script selects Logistic Regression V2, while a committed historical report identifies Random Forest as selected. The committed browser specification is Logistic Regression with threshold 0.365554... . The raw CSV is excluded by .gitignore. The current equivalence script copies Python output into its TypeScript result field and is not an independent parity test. Historical audit claims must be rerun on the release commit.
