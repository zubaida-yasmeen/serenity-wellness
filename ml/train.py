import pandas as pd
import numpy as np
import os
import json
import joblib
from datetime import datetime
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_predict, cross_validate
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    recall_score, precision_score, f1_score, roc_auc_score, 
    precision_recall_curve, average_precision_score, 
    confusion_matrix, accuracy_score, brier_score_loss
)
from preprocess import get_feature_pipeline, clean_gshs_data

# Configurations
DATA_PATH = 'ml/data/raw/IND-Jaipur-2022.csv'
RANDOM_SEED = 42
TEST_SIZE = 0.2
MODEL_DIR = 'ml/model/'
REPORT_DIR = 'ml/reports/'
TARGET_RECALL = 0.75 # Threshold tuning target for OOF

def run_training_pipeline():
    print(f"--- Starting GSHS Training Pipeline: {datetime.now()} ---")
    
    # 1. Load and Clean Data
    if not os.path.exists(DATA_PATH):
        print(f"CRITICAL ERROR: Dataset not found at {DATA_PATH}")
        return

    df_raw = pd.read_csv(DATA_PATH)
    df = clean_gshs_data(df_raw)
    
    features = [
        'de_age', 'de_sex', 'de_grade', 'mh_friends', 'mh_lonely', 'mh_worry',
        'in_b_bullsch', 'in_b_cyberbull', 'ot_b_botnarpa', 'ot_b_mobilehours',
        'pa_b_sedentary', 'pa_b_sleep', 'pf_b_misssch', 'pf_b_talk', 'pf_b_parunderstood'
    ]
    
    X = df[features]
    y = df['target']
    weights = df['weight']

    # 2. Stratified Split
    X_train, X_test, y_train, y_test, w_train, w_test = train_test_split(
        X, y, weights, test_size=TEST_SIZE, stratify=y, random_state=RANDOM_SEED
    )

    print(f"Training rows: {len(X_train)} (Positive prevalence: {y_train.mean():.2%})")
    print(f"Test rows: {len(X_test)}")

    # 3. Model Definitions
    models = {
        'LogisticRegression': LogisticRegression(
            class_weight='balanced', 
            max_iter=2000, 
            random_state=RANDOM_SEED,
            penalty='l2',
            solver='lbfgs'
        ),
        'RandomForest': RandomForestClassifier(
            n_estimators=200, 
            class_weight='balanced', 
            random_state=RANDOM_SEED,
            max_depth=12,
            min_samples_leaf=5
        )
    }

    results_summary = []
    importance_data = {}
    confusion_data = {}
    calibration_data = {}
    cv_detailed_results = {}

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_SEED)

    # 4. Evaluation Loop
    for name, model in models.items():
        print(f"\nEvaluating Model: {name}")
        
        pipeline = Pipeline(steps=[
            ('preprocessor', get_feature_pipeline()),
            ('clf', model)
        ])

        # A. Cross-Validation (Metrics)
        cv_results = cross_validate(
            pipeline, X_train, y_train, cv=cv, 
            scoring=['recall', 'precision', 'f1', 'average_precision', 'roc_auc'],
            params={'clf__sample_weight': w_train}
        )
        
        # Log fold-level results
        cv_detailed_results[name] = []
        for i in range(5):
            cv_detailed_results[name].append({
                'fold': i + 1,
                'recall': float(cv_results['test_recall'][i]),
                'precision': float(cv_results['test_precision'][i]),
                'f1': float(cv_results['test_f1'][i]),
                'pr_auc': float(cv_results['test_average_precision'][i]),
                'roc_auc': float(cv_results['test_roc_auc'][i])
            })

        # B. Out-of-Fold Threshold Tuning
        y_probas_oof = cross_val_predict(
            pipeline, X_train, y_train, cv=cv, method='predict_proba', 
            params={'clf__sample_weight': w_train}
        )[:, 1]

        p, r, thresholds = precision_recall_curve(y_train, y_probas_oof)
        # Filter for recall >= TARGET_RECALL
        valid_indices = np.where(r >= TARGET_RECALL)[0]
        if len(valid_indices) > 0:
            # Maximize F1 among valid recall candidates
            f1_scores = 2 * (p[valid_indices] * r[valid_indices]) / (p[valid_indices] + r[valid_indices] + 1e-10)
            best_idx = valid_indices[np.argmax(f1_scores)]
            final_threshold = thresholds[best_idx] if best_idx < len(thresholds) else 0.5
            oof_recall = float(r[best_idx])
            oof_precision = float(p[best_idx])
            oof_f1 = float(f1_scores[np.argmax(f1_scores)])
        else:
            final_threshold = 0.5
            oof_recall = 0.0
            oof_precision = 0.0
            oof_f1 = 0.0

        # C. Final Fit & Test Evaluation
        pipeline.fit(X_train, y_train, clf__sample_weight=w_train)
        
        test_probas = pipeline.predict_proba(X_test)[:, 1]
        test_preds = (test_probas >= final_threshold).astype(int)

        # Metrics
        cm = confusion_matrix(y_test, test_preds)
        tn, fp, fn, tp = cm.ravel()
        
        metrics = {
            'model': name,
            'cv_recall_mean': float(np.mean(cv_results['test_recall'])),
            'cv_recall_std': float(np.std(cv_results['test_recall'])),
            'cv_f1_mean': float(np.mean(cv_results['test_f1'])),
            'cv_pr_auc_mean': float(np.mean(cv_results['test_average_precision'])),
            'cv_roc_auc_mean': float(np.mean(cv_results['test_roc_auc'])),
            'oof_threshold': float(final_threshold),
            'oof_recall': oof_recall,
            'oof_precision': oof_precision,
            'oof_f1': oof_f1,
            'test_recall': float(recall_score(y_test, test_preds)),
            'test_precision': float(precision_score(y_test, test_preds, zero_division=0)),
            'test_f1': float(f1_score(y_test, test_preds, zero_division=0)),
            'test_pr_auc': float(average_precision_score(y_test, test_probas)),
            'test_roc_auc': float(roc_auc_score(y_test, test_probas)),
            'test_accuracy': float(accuracy_score(y_test, test_preds)),
            'test_specificity': float(tn / (tn + fp) if (tn + fp) > 0 else 0),
        }
        
        results_summary.append(metrics)
        confusion_data[name] = {'tp': int(tp), 'tn': int(tn), 'fp': int(fp), 'fn': int(fn)}
        
        # D. Feature Importance
        preprocessor = pipeline.named_steps['preprocessor']
        clf = pipeline.named_steps['clf']
        cat_encoder = preprocessor.named_transformers_['cat'].named_steps['onehot']
        ohe_features = cat_encoder.get_feature_names_out(features)
        
        if name == 'LogisticRegression':
            importance_data[name] = dict(zip(ohe_features, clf.coef_[0].tolist()))
        else:
            importance_data[name] = dict(zip(ohe_features, clf.feature_importances_.tolist()))

        # E. Calibration
        calibration_data[name] = {
            'brier_score': float(brier_score_loss(y_test, test_probas)),
            'mean_predicted_value': float(np.mean(test_probas)),
            'observed_prevalence': float(y_test.mean())
        }

    # 5. Model Selection (Priority: CV Recall > CV PR-AUC > CV F1)
    results_summary.sort(key=lambda x: (x['cv_recall_mean'], x['cv_pr_auc_mean']), reverse=True)
    selected_model_meta = results_summary[0]
    
    print(f"\nSELECTED MODEL: {selected_model_meta['model']}")
    print(f"CV Recall: {selected_model_meta['cv_recall_mean']:.4f}, CV PR-AUC: {selected_model_meta['cv_pr_auc_mean']:.4f}")

    # 6. Save Artifacts
    os.makedirs(MODEL_DIR, exist_ok=True)
    os.makedirs(REPORT_DIR, exist_ok=True)
    
    # Save final pipeline (refit on full training set with weights)
    final_pipeline = Pipeline(steps=[
        ('preprocessor', get_feature_pipeline()),
        ('clf', models[selected_model_meta['model']])
    ])
    final_pipeline.fit(X_train, y_train, clf__sample_weight=w_train)
    joblib.dump(final_pipeline, os.path.join(MODEL_DIR, 'wellness_risk_pipeline.joblib'))
    
    # Export Artifacts
    pd.DataFrame(results_summary).to_csv(os.path.join(REPORT_DIR, 'model_comparison.csv'), index=False)
    
    with open(os.path.join(REPORT_DIR, 'cv_results.json'), 'w') as f:
        json.dump(cv_detailed_results, f, indent=4)
    with open(os.path.join(REPORT_DIR, 'feature_importance.json'), 'w') as f:
        json.dump(importance_data, f, indent=4)
    with open(os.path.join(REPORT_DIR, 'confusion_matrix.json'), 'w') as f:
        json.dump(confusion_data, f, indent=4)
    with open(os.path.join(REPORT_DIR, 'calibration_metrics.json'), 'w') as f:
        json.dump(calibration_data, f, indent=4)
    
    report = {
        'metadata': {
            'training_date': datetime.now().isoformat(),
            'dataset': 'WHO GSHS India 2022 (Jaipur)',
            'target': 'mh_b_depressed',
            'survey_weight_strategy': 'Passed to sample_weight in clf.fit()',
            'selection_hierarchy': 'CV Recall > CV PR-AUC > CV F1',
            'threshold_strategy': f'OOF Recall >= {TARGET_RECALL} maximizing F1'
        },
        'selected_model': selected_model_meta,
        'freeze_recommendation': {
            'model': selected_model_meta['model'],
            'reason': 'Highest CV Recall among candidates while maintaining stable PR-AUC.',
            'threshold': selected_model_meta['oof_threshold'],
            'limitations': 'Predicted scores are wellness risk indications, not clinical diagnoses.'
        }
    }
    
    with open(os.path.join(REPORT_DIR, 'training_report.json'), 'w') as f:
        json.dump(report, f, indent=4)

    print(f"\n--- Training Complete. Artifacts saved to {REPORT_DIR} ---")

if __name__ == "__main__":
    run_training_pipeline()
