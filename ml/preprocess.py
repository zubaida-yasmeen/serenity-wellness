import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

def get_feature_pipeline():
    """
    Creates a scikit-learn preprocessing pipeline for the 15 candidate GSHS features.
    Ordinal variables are treated as nominal (OneHot) to avoid interval assumptions.
    """
    
    # 1. Categorical/Ordinal Features
    categorical_features = [
        'de_age', 'de_sex', 'de_grade', 
        'mh_friends', 'mh_lonely', 'mh_worry',
        'in_b_bullsch', 'in_b_cyberbull',
        'ot_b_botnarpa', 'ot_b_mobilehours',
        'pa_b_sedentary', 'pa_b_sleep',
        'pf_b_misssch', 'pf_b_talk', 'pf_b_parunderstood'
    ]

    # Imputation: Most frequent for all (categorical/ordinal nature of GSHS)
    # Encoding: OneHot for all to handle non-linear categorical effects
    cat_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

    # 2. Combine into ColumnTransformer
    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', cat_transformer, categorical_features)
        ],
        remainder='drop'
    )

    return preprocessor

def clean_gshs_data(df):
    """
    Standardizes the raw GSHS CSV data.
    Target: mh_b_depressed (1=Yes, 2=No) mapped to (1=Yes, 0=No).
    """
    # Remove missing target rows
    df = df[df['mh_b_depressed'].isin([1, 2])].copy()
    
    # Map target: 1 -> 1 (Depressed), 2 -> 0 (Not Depressed)
    df['target'] = df['mh_b_depressed'].map({1: 1, 2: 0})
    
    return df
