# Serenity Wellness — Final-Year Project Report (Working Draft)

## Title
Serenity Wellness: An Adolescent Wellness Support Platform Using Survey-Based Machine Learning

## Abstract
Serenity Wellness is a web-based adolescent wellness-support application combining structured self-report assessment, a deterministic machine-learning indication, personal wellness features and a generative-AI explanation layer. The repository identifies WHO GSHS India Jaipur 2022 as the training source. The target is mh_b_depressed, mapped from survey code 1 to positive and code 2 to negative. The output is a non-diagnostic indication, not a clinical assessment. The implementation uses Next.js, TypeScript, Firebase, Python and scikit-learn. Model artifacts and historical reports currently disagree, so final performance claims require one reproducible release run.

## 1. Introduction
Digital tools can support structured wellbeing reflection and access to supportive information. Such tools must protect sensitive data, communicate uncertainty and avoid presenting statistical associations as diagnoses.

## 2. Problem Statement
Develop an accessible platform combining structured wellness reflection, personal tracking and supportive guidance while preserving privacy and keeping model inference reproducible and non-diagnostic.

## 3. Objectives
1. Develop a responsive wellness-support web application.
2. Provide a structured assessment mapped to documented survey variables.
3. Train and evaluate a reproducible classifier.
4. Integrate deterministic inference into the application.
5. Provide constrained supportive explanations that cannot alter model outputs.
6. Protect user records through authenticated UID-scoped access.
7. Document limitations, safety and reproducibility.

## 4. Scope
The application includes authentication, assessment, dashboard, personal wellness tools, supportive AI features and administrative views present in the codebase. It is a prototype/support tool, not a medical device or clinical service.

## 5. Technology Stack
Next.js 15, React 18, TypeScript, Firebase Authentication, Cloud Firestore, Python, pandas, NumPy, scikit-learn, joblib, Genkit, Google GenAI, Tailwind CSS, Radix UI and Recharts.

## 6. Dataset and Features
The ML scripts identify WHO GSHS India Jaipur 2022 and expect ml/data/raw/IND-Jaipur-2022.csv. Raw data is excluded from Git. The target is mh_b_depressed. Candidate inputs include demographics, social connection, loneliness, worry, bullying, activity, mobile use, sleep, school attendance and parental communication/understanding. Validate exact wording, coding, missing-value conventions and survey weights against the official codebook. Jaipur-specific data must not be described as nationally representative without evidence.

## 7. Methodology
The current preprocessing script removes specified suicide-related fields, retains target codes 1 and 2, maps the target to binary labels, bins selected fields, imputes categorical missing values using the most frequent value and one-hot encodes predictors. The training script uses a stratified 80/20 split and 5-fold stratified CV. It compares Logistic Regression and Random Forest and tunes a threshold from out-of-fold training predictions. The current script writes a Logistic Regression V2 pipeline, while committed historical artifacts describe conflicting model-selection details. A single reproducible training run is required before stating final performance.

## 8. System Architecture
The Next.js frontend collects responses. TypeScript feature engineering maps UI values to numeric survey codes. The inference engine applies the exported model specification. Genkit may explain the fixed result using a constrained schema but must not recalculate or change the score. Firebase Auth and Firestore support identity and persistence. See SYSTEM_ARCHITECTURE.md.

## 9. Security and Privacy
Firestore rules require authenticated UID matching for user-owned documents and subcollections. Add emulator-based authorization tests, minimize sensitive data retention, avoid logging assessment content, keep credentials server-side, and document privacy, retention and deletion practices appropriate to the intended age group.

## 10. Testing and Results
The committed historical training_report.json records Logistic Regression test recall 0.7184, precision 0.1995, F1 0.3122, ROC-AUC 0.7184, PR-AUC 0.4027 and threshold 0.36555; Random Forest metrics are also documented in MODEL_CARD.md. These are historical values, not current release claims. The current equivalence script copies Python probabilities into the TypeScript result field and must be replaced with an independent cross-runtime test.

## 11. Limitations
- Raw microdata is not committed; provenance/checksum must accompany reproducible runs.
- The sample is Jaipur-specific and cross-sectional.
- Survey coding and transformations require official codebook validation.
- Model performance and calibration may vary across subgroups and regions.
- Output is not a diagnosis and cannot replace professional support.
- Current model artifacts and documentation need reconciliation.

## 12. Future Work
External validation, subgroup/fairness analysis, calibration assessment, real Python/TypeScript parity tests in CI, accessibility/usability testing with appropriate consent, stronger privacy controls, and automated model version/reproducibility checks.

## 13. Conclusion
The project demonstrates integration of a web application, Firebase-backed user features, survey-based machine learning and a constrained AI explanation layer. It should be presented as a non-diagnostic wellness-support prototype. Before final submission, reconcile model/version/threshold/report, validate GSHS mappings, run reproducible tests and document dataset provenance and ethical safeguards.

## References to complete
1. WHO GSHS official India Jaipur 2022 dataset landing page, questionnaire and codebook (add exact release and access date).
2. Scikit-learn documentation for Pipeline, preprocessing, model evaluation and sample weights.
3. Firebase Authentication and Cloud Firestore Security Rules documentation.
4. Next.js and Genkit official documentation.
