import joblib
import json
import os
from datetime import datetime

def export_v2_to_json(pipeline_path, output_path):
    """
    Exports the trained Scikit-learn Logistic Regression pipeline 
    to a JSON spec for deterministic browser inference.
    """
    if not os.path.exists(pipeline_path):
        print(f"Error: V2 Pipeline not found at {pipeline_path}")
        return

    pipeline = joblib.load(pipeline_path)
    preprocessor = pipeline.named_steps['preprocessor']
    clf = pipeline.named_steps['clf']
    
    # Extract Imputer & Encoder
    cat_transformer = preprocessor.named_transformers_['cat']
    imputer = cat_transformer.named_steps['imputer']
    onehot = cat_transformer.named_steps['onehot']
    
    # Load previous threshold from training report
    with open('ml/reports/v2_training_report.json', 'r') as f:
        report = json.load(f)
    v2_metrics = next(m for m in report['results'] if m['model'] == 'LogisticRegression_V2')

    spec = {
        "metadata": {
            "model_type": "Regularized L2 Logistic Regression",
            "target": "mh_b_depressed",
            "dataset": "WHO GSHS India 2022 (Jaipur)",
            "training_timestamp": datetime.now().isoformat(),
            "final_threshold": v2_metrics['final_threshold'],
            "version": "GSHS-JAIPUR-2022-LR-L2-v2"
        },
        "preprocessing": {
            "imputation_strategy": "most_frequent",
            "imputer_values": dict(zip(preprocessor.transformers[0][2], imputer.statistics_.tolist())),
            "onehot_categories": [cat.tolist() for cat in onehot.categories_],
            "feature_names": preprocessor.transformers[0][2]
        },
        "model_params": {
            "intercept": float(clf.intercept_[0]),
            "coefficients": clf.coef_[0].tolist(),
            "transformed_feature_names": onehot.get_feature_names_out(preprocessor.transformers[0][2]).tolist()
        }
    }
    
    with open(output_path, 'w') as f:
        json.dump(spec, f, indent=2)
    
    print(f"V2 Model specification exported to {output_path}")

if __name__ == "__main__":
    export_v2_to_json('ml/model/serenity_v2_pipeline.joblib', 'src/lib/ml/model-specification.json')
