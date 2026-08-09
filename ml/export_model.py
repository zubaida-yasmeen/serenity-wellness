import joblib
import json
import numpy as np
import os
from datetime import datetime

def export_model_to_json(pipeline_path, output_path):
    """
    Exports a scikit-learn Logistic Regression pipeline to a deterministic 
    JSON specification for TypeScript inference.
    """
    if not os.path.exists(pipeline_path):
        print(f"Error: Pipeline not found at {pipeline_path}")
        return

    pipeline = joblib.load(pipeline_path)
    
    # 1. Extract Preprocessor
    preprocessor = pipeline.named_steps['preprocessor']
    cat_transformer = preprocessor.named_transformers_['cat']
    onehot = cat_transformer.named_steps['onehot']
    imputer = cat_transformer.named_steps['imputer']
    
    # 2. Extract Classifier
    clf = pipeline.named_steps['clf']
    
    # 3. Build Specification
    spec = {
        "metadata": {
            "model_type": "Regularized L2 Logistic Regression",
            "target": "mh_b_depressed",
            "dataset": "WHO GSHS India 2022 (Jaipur)",
            "training_timestamp": datetime.now().isoformat(),
            "final_threshold": 0.36555428974129317,
            "random_seed": 42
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
    
    print(f"Model specification exported to {output_path}")

if __name__ == "__main__":
    export_model_to_json('ml/model/wellness_risk_pipeline.joblib', 'src/lib/ml/model-specification.json')
