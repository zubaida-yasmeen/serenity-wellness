# Dataset Documentation

## Dataset identified in source
The training code identifies WHO Global School-based Student Health Survey (GSHS), India, Jaipur, 2022. Expected local path: ml/data/raw/IND-Jaipur-2022.csv. The raw data directory is excluded from Git, so the public repository does not contain the microdata.

## Target
Source field: mh_b_depressed. Current cleaning retains codes 1 and 2 and maps 1 to positive class 1 and 2 to negative class 0. This is a self-reported survey symptom indicator, not a clinical diagnosis.

## Candidate predictors
de_age, de_sex, de_grade, mh_friends, mh_lonely, mh_worry, in_b_bullsch, in_b_cyberbull, ot_b_botnarpa, ot_b_mobilehours, pa_b_sedentary, pa_b_sleep, pf_b_misssch, pf_b_talk, pf_b_parunderstood.

Current preprocessing treats these as categorical, uses most-frequent imputation and one-hot encoding, and bins selected fields. Validate every code and missing-value convention against the official questionnaire/codebook before release.

## Survey weights
The training script passes a column named weight as sample_weight when present. Confirm its exact source-field definition and construction before making population-representative claims.

## Reproducibility checklist
- [ ] Record official dataset landing page, exact release/version and access date.
- [ ] Record file name and SHA-256 checksum.
- [ ] Preserve official codebook/questionnaire citation.
- [ ] Verify every selected field, response code and missing-value code.
- [ ] Document target wording/reference period and excluded rows.
- [ ] Document missingness and survey-weight methodology.
- [ ] Do not publish restricted microdata or identifying records.

## Limitations
A Jaipur-specific cross-sectional sample is not automatically representative of all Indian adolescents. Associations do not establish causation or individual clinical risk. External validation is required before generalizing to other regions or populations.
