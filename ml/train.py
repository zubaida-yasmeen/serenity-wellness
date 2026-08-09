import pandas as pd
import numpy as np
import os
import json
import joblib
from datetime import datetime
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_validate, cross_val_predict
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    recall_score, precision_score, f1_score, roc_auc_score, 
    precision_recall_curve, confusion_matrix, accuracy_score, brier_score_loss
)
from preprocess import get_feature_pipeline, clean_gshs_data

# Configurations
DATA_PATH = 'ml/data/raw/IND-Jaipur-2022.csv'
RANDOM_SEED = 42
MODEL_DIR = 'ml/model/'
REPORT_DIR = 'ml/reports/'
TARGET_RECALL = 0.75 # Priority for screening tools

def run_training_pipeline():
    print(f"--- Starting Serenity ML Training Pipeline: {datetime.now()} ---")
    
    if not os.path.exists(DATA_PATH):
        print(f"ERROR: Dataset not found at {DATA_PATH}. Ensure GSHS microdata is available.")
        return

    # 1. Data Preparation
    df_raw = pd.read_csv(DATA_PATH)
    df = clean_gshs_data(df_raw)
    
    features = [
        'de_age', 'de_sex', 'de_grade', 'mh_friends', 'mh_lonely', 'mh_worry',
        'in_b_bullsch', 'in_b_cyberbull', 'ot_b_botnarpa', 'ot_b_mobilehours',
        'pa_b_sedentary', 'pa_b_sleep', 'pf_b_misssch', 'pf_b_talk', 'pf_b_parunderstood'
    ]
    
    X = df[features]
    y = df['target']
    weights = df['weight'] if 'weight' in df.columns else None

    # 2. Train/Test Split
    X_train, X_test, y_train, y_test, w_train, w_test = train_test_split(
        X, y, weights, test_size=0.2, stratify=y, random_state=RANDOM_SEED
    )

    # 3. Model Definitions
    models = {
        'LogisticRegression_V2': LogisticRegression(
            class_weight='balanced', 
            max_iter=2000, 
            random_state=RANDOM_SEED,
            penalty='l2'
        ),
        'RandomForest': RandomForestClassifier(
            n_estimators=200, 
            max_depth=10,
            class_weight='balanced', 
            random_state=RANDOM_SEED
        )
    }

    results = []
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_SEED)

    for name, model in models.items():
        print(f"Evaluating: {name}")
        pipeline = Pipeline(steps=[
            ('preprocessor', get_feature_pipeline()),
            ('clf', model)
        ])

        # Cross-validation
        cv_scores = cross_validate(
            pipeline, X_train, y_train, cv=cv, 
            scoring=['recall', 'precision', 'f1', 'roc_auc'],
            params={'clf__sample_weight': w_train} if w_train is not None else None
        )

        # Threshold Optimization for Recall Target
        y_probas_oof = cross_val_predict(
            pipeline, X_train, y_train, cv=cv, method='predict_proba',
            params={'clf__sample_weight': w_train} if w_train is not None else None
        )[:, 1]

        p, r, thresholds = precision_recall_curve(y_train, y_probas_oof)
        idx = np.where(r >= TARGET_RECALL)[0][-1] # Maximize precision at target recall
        best_threshold = thresholds[idx] if idx < len(thresholds) else 0.5

        # Final Test Evaluation
        pipeline.fit(X_train, y_train, clf__sample_weight=w_train if w_train is not None else None)
        y_probas_test = pipeline.predict_proba(X_test)[:, 1]
        y_preds_test = (y_probas_test >= best_threshold).astype(int)

        metrics = {
            'model': name,
            'cv_recall': float(np.mean(cv_scores['test_recall'])),
            'cv_roc_auc': float(np.mean(cv_scores['test_roc_auc'])),
            'test_recall': float(recall_score(y_test, y_preds_test)),
            'test_f1': float(f1_score(y_test, y_preds_test)),
            'test_accuracy': float(accuracy_score(y_test, y_preds_test)),
            'final_threshold': float(best_threshold)
        }
        results.append(metrics)

    # 4. Save V2 Artifacts
    # We select LogisticRegression for production deployment to ensure 100% 
    # parity with the client-side TS inference engine.
    v2_pipeline = Pipeline(steps=[
        ('preprocessor', get_feature_pipeline()),
        ('clf', models['LogisticRegression_V2'])
    ])
    v2_pipeline.fit(X_train, y_train, clf__sample_weight=w_train if w_train is not None else None)
    
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(v2_pipeline, os.path.join(MODEL_DIR, 'serenity_v2_pipeline.joblib'))

    with open(os.path.join(REPORT_DIR, 'v2_training_report.json'), 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'target_recall': TARGET_RECALL,
            'results': results,
            'selected_model': 'LogisticRegression_V2'
        }, f, indent=2)

    print(f"V2 Training Complete. Report saved to {REPORT_DIR}")

if __name__ == "__main__":
    run_training_pipeline()
