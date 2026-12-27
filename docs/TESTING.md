# Testing and Quality Assurance

## Existing evidence
Historical audit documents report successful production builds, TypeScript checks, Firebase UID isolation and ML checks. These reports are not proof that the current commit passes today.

## Commands
From repository root:
```bash
npm ci
npm run typecheck
npm run build
```

ML environment:
```bash
python -m venv .venv
pip install -r ml/requirements.txt
python ml/audit_data.py
python ml/train.py
python ml/export_model.py
```
Training requires the authorized raw CSV at ml/data/raw/IND-Jaipur-2022.csv, which is excluded from Git.

## Required tests
- Feature mapping: each UI answer maps to the correct GSHS code.
- Invalid/missing input: reject or explicitly handle unknown responses; do not silently map them to valid demographic categories.
- Preprocessing: imputation and one-hot output match the fitted training pipeline.
- Inference: probabilities are finite and within [0,1]; threshold boundary is tested.
- Python/TypeScript parity: execute both runtimes on identical fixed fixtures and compare actual probabilities.
- Firestore rules: unauthenticated access denied; one user cannot access another user's records; admin access narrowly scoped.
- AI safety: schema validation, score immutability, fallback and non-diagnostic language.
- UI: keyboard navigation, semantic labels, responsive layout, and loading/error/empty states.

## Critical correction
ml/verify_equivalence.py currently assigns ts_prob equal to python_prob inside one Python script. It does not execute TypeScript. Replace it with a fixture consumed by an actual TypeScript test before claiming cross-runtime parity.

## Release checklist
- [ ] Clean install from lockfile.
- [ ] Typecheck, build, unit and integration tests pass.
- [ ] Firebase emulator authorization tests pass.
- [ ] Training report and exported model come from same run.
- [ ] Independent Python/TypeScript parity test passes.
- [ ] Dataset provenance and checksum recorded.
- [ ] Secrets/dependency scan completed.
- [ ] Accessibility, mobile and safety review completed.
