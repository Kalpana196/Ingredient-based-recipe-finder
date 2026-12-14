from flask_cors import CORS
import pandas as pd
import re
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


app = Flask(__name__)

CORS(app, resources={
    r"/*": {
        "origins": [
            "http://localhost",
            "http://127.0.0.1",
            "http://localhost:5500",
            "http://127.0.0.1:5500"
        ]
    }
})

DATA_PATH = "ml/dataset/ingredients.csv"

df = pd.read_csv(DATA_PATH, encoding="utf-8-sig")
df = df.fillna("")

required_columns = [
    "recipe_name", "food_category", "cuisine",
    "diet", "meal_type", "ingredients",
    "instructions", "prep_time_min", "cook_time_min"
]

for column in required_columns:
    if column not in df.columns:
        raise ValueError(f"Missing dataset column: {column}")

# Convert text columns to lowercase
text_columns = [
    "ingredients", "diet", "food_category",
    "cuisine", "meal_type"
]

for column in text_columns:
    df[column] = df[column].astype(str).str.lower().str.strip()


# Prepare ingredient lists
def get_ingredient_list(value):
    return [
        item.strip().lower()
        for item in re.split(r"[,;\n|]+", str(value))
        if item.strip()
    ]


# Prepare easy-to-read cooking steps
def make_easy_steps(instructions):
    text = str(instructions).strip()

    if not text:
        return []

    steps = re.split(r"\n+|;\s*", text)

    return [
        step.strip(" .-")
        for step in steps
        if step.strip(" .-")
    ]


# Prepare ML model
vectorizer = TfidfVectorizer()
ingredient_matrix = vectorizer.fit_transform(df["ingredients"])


@app.route("/")
def home():
    return "RecipeFinder ML Backend is Running!"


@app.route("/find-recipes", methods=["POST"])
def find_recipes():

    data = request.get_json(silent=True) or {}

    user_ingredients = data.get("ingredients", [])
    category = str(data.get("category", "Indian Veg")).lower().strip()

    if not isinstance(user_ingredients, list) or not user_ingredients:
        return jsonify({"error": "Please select ingredients"}), 400

    user_ingredients = [
        str(item).lower().strip()
        for item in user_ingredients
        if str(item).strip()
    ]

    if not user_ingredients:
        return jsonify({"error": "Please select valid ingredients"}), 400

    # Create query for TF-IDF
    query = " ".join(user_ingredients)
    query_vector = vectorizer.transform([query])

    cosine_scores = cosine_similarity(
        query_vector,
        ingredient_matrix
    ).flatten()

    filtered = df.copy()

    # Category filtering
    if "light food" in category:

        filtered = filtered[
            (filtered["meal_type"].str.contains("light food", regex=False))
            &
            (filtered["diet"] == "vegetarian")
        ]

    elif "non-veg" in category or "nonveg" in category:

        filtered = filtered[filtered["diet"] == "non-veg"]

    elif "egg" in category:

        filtered = filtered[filtered["diet"] == "egg"]

    elif "indian veg" in category:

        filtered = filtered[
            (filtered["diet"] == "vegetarian")
            &
            (filtered["cuisine"].str.contains("indian", regex=False))
        ]

    elif "chinese" in category:

        filtered = filtered[
            filtered["cuisine"].str.contains("chinese", regex=False)
        ]

    elif "western" in category:

        filtered = filtered[
            filtered["cuisine"].str.contains(
                "western|italian|continental",
                regex=True
            )
        ]

    elif "south indian" in category:

        filtered = filtered[
            filtered["cuisine"].str.contains("south indian", regex=False)
        ]

    elif "dessert" in category:

        filtered = filtered[
            filtered["food_category"].str.contains("dessert", regex=False)
            |
            filtered["meal_type"].str.contains("dessert", regex=False)
        ]

    # All Categories: no category filter

    if filtered.empty:
        return jsonify({"recipes": []})

    results = []

    # Rank filtered recipes
    for index in filtered.index:

        recipe = df.loc[index]

        recipe_ingredients = get_ingredient_list(
            recipe["ingredients"]
        )

        # Count matching ingredients
        matched = [
            item for item in user_ingredients
            if any(
                item == ingredient
                or item in ingredient
                for ingredient in recipe_ingredients
            )
        ]

        unique_matched = set(matched)

        if not unique_matched:
            continue

        # Actual ingredient overlap percentage
        ingredient_score = (
            len(unique_matched) / len(set(user_ingredients))
        ) * 100

        # TF-IDF similarity percentage
        tfidf_score = float(cosine_scores[index]) * 100

        # Combined ranking score
        final_score = (
            0.70 * ingredient_score
            + 0.30 * tfidf_score
        )

        results.append({
            "recipe_name": str(recipe["recipe_name"]),
            "food_category": str(recipe["food_category"]),
            "cuisine": str(recipe["cuisine"]),
            "diet": str(recipe["diet"]),
            "ingredients": str(recipe["ingredients"]),
            "instructions": make_easy_steps(recipe["instructions"]),
            "prep_time_min": int(float(recipe["prep_time_min"] or 0)),
            "cook_time_min": int(float(recipe["cook_time_min"] or 0)),
            "match_score": round(ingredient_score, 2),
            "ranking_score": round(final_score, 2)
        })

    # Sort by combined score
    results.sort(
        key=lambda item: item["ranking_score"],
        reverse=True
    )

    # Return maximum 5 recipes
    return jsonify({
        "recipes": results[:5]
    })


@app.errorhandler(Exception)
def handle_error(error):

    print("BACKEND ERROR:", repr(error), flush=True)

    return jsonify({
        "error": str(error)
    }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
