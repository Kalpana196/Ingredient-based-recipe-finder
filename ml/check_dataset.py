import pandas as pd

file_path = "ml/dataset/ingredients.csv"

df = pd.read_csv(file_path, encoding="utf-8-sig")

print("Dataset successfully loaded!")
print("Total recipes:", len(df))
print("Total columns:", len(df.columns))

print("\nColumn Names:")
print(df.columns.tolist())

print("\nDiet Distribution:")
print(df["diet"].value_counts())

print("\nFirst 5 Recipes:")
print(df.head())