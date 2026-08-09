
import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder

def get_feature_pipeline():
    """
    Creates a scikit-learn preprocessing pipeline for the 15 candidate GSHS features.
    Ordinal variables are treated as nominal (OneHot) to avoid interval assumptions
    and capture non-linear effects in student responses.
    """
    categorical_features = [
        'de_age', 'de_sex', 'de_grade', 
        'mh_friends', 'mh_lonely', 'mh_worry',
        'in_b_bullsch', 'in_b_cyberbull',
        'ot_b_botnarpa', 'ot_b_mobilehours',
        'pa_b_sedentary', 'pa_b_sleep',
        'pf_b_misssch', 'pf_b_talk', 'pf_b_parunderstood'
    ]

    # Imputation: Mode (Most Frequent) is used as GSHS data is categorical/ordinal.
    # Encoding: OneHot handles the 1.0-8.0 codes correctly.
    cat_transformer = Pipeline(steps=[
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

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
    Includes explicit binning logic to match the frontend feature-engineer.ts mappings.
    """
    # Exclude suicide variables from features to prevent leakage into wellness model
    leaking_cols = ['mh_b_considersui', 'mh_b_plansui', 'mh_b_attemptsui']
    df = df.drop(columns=[c for c in leaking_cols if c in df.columns])

    # Remove rows where the target (depressed symptoms) is missing or 0
    df = df[df['mh_b_depressed'].isin([1, 2])].copy()
    
    # Map target: 1 (Yes) -> 1, 2 (No) -> 0
    df['target'] = df['mh_b_depressed'].map({1: 1, 2: 0})

    # Explicit Binning logic to match frontend 'feature-engineer.ts' mappings
    # Many GSHS variables are already numeric codes, but some need specific grouping.
    
    # Example: pa_b_sleep binning (0-4 nights -> 1.0, 5-7 nights -> 2.0)
    if 'pa_b_sleep' in df.columns:
        df['pa_b_sleep'] = df['pa_b_sleep'].apply(lambda x: 2.0 if x >= 5 else 1.0)

    # Example: ot_b_botnarpa binning (0-4 days -> 1.0, 5-7 days -> 2.0)
    if 'ot_b_botnarpa' in df.columns:
        df['ot_b_botnarpa'] = df['ot_b_botnarpa'].apply(lambda x: 2.0 if x >= 5 else 1.0)

    # Bullying binning (0 days -> 2.0, any other days -> 1.0)
    if 'in_b_bullsch' in df.columns:
        df['in_b_bullsch'] = df['in_b_bullsch'].apply(lambda x: 2.0 if x == 1 else 1.0) # Adjust based on raw codebook if 1=0 days

    return df
