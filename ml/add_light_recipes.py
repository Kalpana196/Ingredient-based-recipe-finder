
import pandas as pd

file_path = "ml/dataset/ingredients.csv"

df = pd.read_csv(file_path, encoding="utf-8-sig")

new_recipes = [
    {
        "recipe_id": 541,
        "recipe_name": "Vegetable Clear Soup",
        "food_category": "Indian",
        "cuisine": "Indian",
        "diet": "Vegetarian",
        "meal_type": "Light Food",
        "ingredients": "potato; tomato; onion; carrot; beans; cabbage; pepper; salt; water",
        "instructions": "Wash and chop all vegetables. Heat water in a pan. Add onion and all vegetables. Cook until soft. Add salt and pepper. Serve hot.",
        "prep_time_min": 10,
        "cook_time_min": 15
    },
    {
        "recipe_id": 542,
        "recipe_name": "Tomato Vegetable Soup",
        "food_category": "Indian",
        "cuisine": "Indian",
        "diet": "Vegetarian",
        "meal_type": "Light Food",
        "ingredients": "tomato; potato; onion; garlic; carrot; pepper; salt; water",
        "instructions": "Wash and chop the vegetables. Heat a little oil in a pan. Add onion and garlic. Add tomato, potato and carrot. Add water and cook until soft. Blend the mixture. Add salt and pepper. Serve warm.",
        "prep_time_min": 10,
        "cook_time_min": 20
    },
    {
        "recipe_id": 543,
        "recipe_name": "Mixed Vegetable Soup",
        "food_category": "Indian",
        "cuisine": "Indian",
        "diet": "Vegetarian",
        "meal_type": "Light Food",
        "ingredients": "potato; tomato; onion; carrot; peas; beans; ginger; salt; pepper; water",
        "instructions": "Wash and chop the vegetables. Heat oil in a pan. Add onion and ginger. Add all vegetables and mix well. Pour water into the pan. Cook until the vegetables become soft. Add salt and pepper. Serve hot.",
        "prep_time_min": 10,
        "cook_time_min": 20
    },
    {
        "recipe_id": 544,
        "recipe_name": "Light Vegetable Khichdi",
        "food_category": "Indian",
        "cuisine": "Indian",
        "diet": "Vegetarian",
        "meal_type": "Light Food",
        "ingredients": "rice; moong dal; potato; tomato; onion; carrot; turmeric; salt; water",
        "instructions": "Wash rice and moong dal. Chop the vegetables. Heat a little oil in a cooker. Add onion and vegetables. Add rice, dal, turmeric, salt and water. Cook until everything becomes soft. Serve warm.",
        "prep_time_min": 10,
        "cook_time_min": 20
    },
    {
        "recipe_id": 545,
        "recipe_name": "Vegetable Moong Dal Soup",
        "food_category": "Indian",
        "cuisine": "Indian",
        "diet": "Vegetarian",
        "meal_type": "Light Food",
        "ingredients": "moong dal; potato; tomato; onion; carrot; ginger; cumin; salt; water",
        "instructions": "Wash the moong dal. Chop the vegetables. Add dal, vegetables, ginger and water to a cooker. Cook until soft. Add cumin and salt. Mix well and serve warm.",
        "prep_time_min": 10,
        "cook_time_min": 20
    }
]

new_df = pd.DataFrame(new_recipes)

# Avoid adding duplicate recipe IDs
new_df = new_df[~new_df["recipe_id"].isin(df["recipe_id"])]

if not new_df.empty:
    df = pd.concat([df, new_df], ignore_index=True)
    df.to_csv(file_path, index=False, encoding="utf-8-sig")
    print("5 Light Food recipes added successfully!")
else:
    print("These recipes are already present.")

print("Total recipes:", len(df))
