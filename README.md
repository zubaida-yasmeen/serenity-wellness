# Serenity Wellness

A non-diagnostic adolescent wellness-support web application combining structured self-reflection, personal wellness tools, survey-based machine-learning indications and supportive AI explanations.

**Live application:** https://serenity-wellness-gules.vercel.app  
**Repository:** https://github.com/zubaida-yasmeen/serenity-wellness

> **Important:** Serenity Wellness is an educational/support prototype. Its output is a wellness pattern indication, not a medical diagnosis, clinical assessment, suicide/self-harm prediction or substitute for professional care.

## Project overview

Serenity aims to provide a single platform for structured wellness reflection and supportive resources. The current codebase includes authentication, assessment, a dashboard, journaling and habit/mood-related features, supportive AI flows and administrative views.

## Technology stack

| Layer | Technologies |
|---|---|
| Web application | Next.js 15, React 18, TypeScript |
| Authentication/data | Firebase Authentication, Cloud Firestore |
| ML development | Python, pandas, NumPy, scikit-learn, joblib |
| Inference | TypeScript deterministic inference from exported model specification |
| Generative AI | Genkit, Google GenAI |
| UI | Tailwind CSS, Radix UI, Recharts |

## Machine-learning dataset

The ML source code identifies the **WHO Global School-based Student Health Survey (GSHS), India — Jaipur, 2022**. The training script expects the authorized CSV at:

`ml/data/raw/IND-Jaipur-2022.csv`

The raw data directory is excluded from Git. Obtain the data through the applicable official access process; do not commit restricted microdata. See [Dataset Documentation](docs/DATASET_DOCUMENTATION.md) for target definition, predictors, provenance and reproducibility requirements.

The target field is `mh_b_depressed`, mapped by the current preprocessing code as 1 → positive and 2 → negative. This is a survey response indicator, not a diagnosis.

## Architecture

See [System Architecture](docs/SYSTEM_ARCHITECTURE.md) for the architecture diagram and data flow.

## Getting started

### Prerequisites
- Node.js version compatible with the project dependencies
- npm
- Python 3 and pip for ML training
- Firebase project configuration for authenticated application features
- Google GenAI credentials if enabling the Genkit flows

### Frontend
```bash
git clone https://github.com/zubaida-yasmeen/serenity-wellness.git
cd serenity-wellness
npm ci
```

Create a local environment file using the variable names referenced in the Firebase and Genkit initialization files. Never commit secrets or production credentials.

Run the development server:

```bash
npm run dev
```

The development server is configured for port 9002.

### Quality checks
```bash
npm run typecheck
npm run build
```

### ML environment
```bash
python -m venv .venv
pip install -r ml/requirements.txt
```

Place the authorized GSHS CSV at `ml/data/raw/IND-Jaipur-2022.csv`, then run:

```bash
python ml/audit_data.py
python ml/train.py
python ml/export_model.py
```

Training cannot run without the separately obtained dataset. Record its official source, release/version and SHA-256 checksum for reproducibility.

## Model status and evaluation

The repository contains historical model reports and a current training script that are not fully aligned. The committed historical report identifies Random Forest as selected, while the current training script writes a Logistic Regression V2 pipeline and the browser model specification contains a Logistic Regression threshold of approximately 0.36555. Newer results discussed during development must not be treated as reproducible release metrics until the matching model, threshold, exported specification and report are committed together.

See [Model Card](docs/MODEL_CARD.md) and [Testing](docs/TESTING.md).

## Privacy and safety

- Firestore rules use authenticated UID checks for user-owned documents and subcollections.
- Treat assessment and journal content as sensitive.
- Do not log raw responses or expose private credentials in client code.
- Provide clear privacy, retention and deletion information appropriate to the intended users.
- The model is not validated for clinical use or nationwide generalization.
- Users needing help should be encouraged to contact a trusted adult or qualified professional; emergency information should be appropriate to their location.

## Documentation

- [Final-year project report](docs/PROJECT_REPORT.md)
- [System architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Dataset documentation](docs/DATASET_DOCUMENTATION.md)
- [Model card](docs/MODEL_CARD.md)
- [Testing and QA](docs/TESTING.md)
- [Product blueprint](docs/blueprint.md)

## Current known limitations

1. Historical reports, current training script and browser model specification disagree on selected model/version/threshold.
2. Raw GSHS microdata is not included in the repository.
3. The current Python/TypeScript equivalence script does not independently execute TypeScript.
4. GSHS feature coding and binning need validation against the official codebook.
5. External and subgroup validation are not established by the committed artifacts.

## Academic integrity

Report only experiments that can be reproduced from the documented dataset, code, model artifact and environment. Clearly distinguish historical results from the final evaluated release.
