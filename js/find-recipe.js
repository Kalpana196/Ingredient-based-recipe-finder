
document.addEventListener("DOMContentLoaded", () => {

    const findButton = document.getElementById("findRecipesBtn");
    const message = document.getElementById("findMessage");
    const selectedBox = document.getElementById("selectedIngredients");

    if (!findButton || !selectedBox) return;

    let resultsBox = document.getElementById("recipeResults");

    if (!resultsBox) {
        resultsBox = document.createElement("div");
        resultsBox.id = "recipeResults";
        resultsBox.hidden = true;

        const actionBox = findButton.closest(".find-action");

        if (actionBox) {
            actionBox.insertAdjacentElement("afterend", resultsBox);
        } else {
            findButton.insertAdjacentElement("afterend", resultsBox);
        }
    }

    let recipeView = document.getElementById("fullRecipeView");

    if (!recipeView) {
        recipeView = document.createElement("section");
        recipeView.id = "fullRecipeView";
        recipeView.className = "full-recipe-view";
        recipeView.hidden = true;
        resultsBox.insertAdjacentElement("afterend", recipeView);
    }

    function createElement(tag, className, text = "") {
        const element = document.createElement(tag);
        element.className = className;
        element.textContent = text;
        return element;
    }

    function splitIngredients(value) {
        if (Array.isArray(value)) return value;

        return String(value || "")
            .split(/[,;\n|]+/)
            .map(item => item.trim())
            .filter(Boolean);
    }

    
function splitInstructions(instructions) {
  if (!instructions) return [];

  const text = Array.isArray(instructions)
    ? instructions.join("\n")
    : String(instructions);

  return text
    .replace(/\r/g, "")
    .split(/(?:\n+|\|+|(?=\s*\d+[.)]\s*))/)
    .map(step => step.replace(/^\s*\d+[.)]?\s*/, "").trim())
    .filter(step => step && !/^\d+[.)]?$/.test(step));
}

    function openFullRecipe(recipe) {

        resultsBox.hidden = true;
        recipeView.hidden = false;
        recipeView.innerHTML = "";

        const wrapper = createElement("div", "full-recipe-container");

        const topBar = createElement("div", "full-recipe-topbar");

        const backButton = createElement(
            "button",
            "recipe-back-button",
            "← Back to Recommendations"
        );

        backButton.type = "button";

        backButton.addEventListener("click", () => {
            recipeView.hidden = true;
            resultsBox.hidden = false;

            resultsBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        topBar.appendChild(backButton);

        const hero = createElement("div", "recipe-detail-hero");

        const label = createElement(
            "span",
            "recipe-detail-label",
            "YOUR RECOMMENDED RECIPE"
        );

        const title = createElement(
            "h1",
            "recipe-detail-title",
            recipe.recipe_name || "Delicious Recipe"
        );

        const description = createElement(
            "p",
            "recipe-detail-description",
            `${recipe.cuisine || "Cuisine"} • ${recipe.diet || "Recipe"}`
        );

        const stats = createElement("div", "recipe-detail-stats");

        [
            ["⏱", "Preparation Time", `${recipe.prep_time_min ?? 0} min`],
            ["🍳", "Cooking Time", `${recipe.cook_time_min ?? 0} min`],
            ["⭐", "Ingredient Match", `${recipe.match_score ?? 0}%`]
        ].forEach(([icon, heading, value]) => {

            const stat = createElement("div", "recipe-stat");

            stat.append(
                createElement("span", "recipe-stat-icon", icon),
                createElement("span", "recipe-stat-heading", heading),
                createElement("strong", "recipe-stat-value", value)
            );

            stats.appendChild(stat);
        });

        hero.append(label, title, description, stats);

        const content = createElement("div", "recipe-detail-content");

        const ingredientsSection = createElement(
            "section",
            "recipe-detail-section"
        );

        ingredientsSection.appendChild(
            createElement("h2", "recipe-section-title", "🥕 Ingredients")
        );

        ingredientsSection.appendChild(
            createElement(
                "p",
                "recipe-section-subtitle",
                "Collect all these ingredients before you start cooking."
            )
        );

        const ingredientList = createElement(
            "div",
            "recipe-detail-ingredients"
        );

        splitIngredients(recipe.ingredients).forEach(item => {

            const ingredient = createElement(
                "label",
                "recipe-ingredient-item"
            );

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";

            const name = createElement(
                "span",
                "ingredient-name",
                item
            );

            ingredient.append(checkbox, name);

            ingredientList.appendChild(ingredient);
        });

        ingredientsSection.appendChild(ingredientList);

        const instructionsSection = createElement(
            "section",
            "recipe-detail-section"
        );

        instructionsSection.appendChild(
            createElement("h2", "recipe-section-title", "👩‍🍳 Let's Cook!")
        );

        instructionsSection.appendChild(
            createElement(
                "p",
                "recipe-section-subtitle",
                "Follow these simple steps to prepare your recipe."
            )
        );

        const steps = splitInstructions(recipe.instructions);

        const instructionList = createElement(
            "div",
            "recipe-detail-steps"
        );

        steps.forEach((step, index) => {

            const stepCard = createElement(
                "div",
                "recipe-step-card"
            );

            const stepNumber = createElement(
                "span",
                "recipe-step-number",
                `STEP ${String(index + 1).padStart(2, "0")}`
            );

            const stepText = createElement(
                "p",
                "recipe-step-text",
                step
            );

            const completeLabel = createElement(
                "label",
                "recipe-step-complete"
            );

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";

            checkbox.addEventListener("change", () => {
                stepCard.classList.toggle(
                    "step-completed",
                    checkbox.checked
                );
            });

            completeLabel.append(
                checkbox,
                createElement("span", "", "Step Completed")
            );

            stepCard.append(
                stepNumber,
                stepText,
                completeLabel
            );

            instructionList.appendChild(stepCard);
        });

        instructionsSection.appendChild(instructionList);

        content.append(
            ingredientsSection,
            instructionsSection
        );

        const bottomBack = createElement(
            "button",
            "recipe-bottom-back",
            "← Back to All Recommendations"
        );

        bottomBack.type = "button";

        bottomBack.addEventListener("click", () => {
            recipeView.hidden = true;
            resultsBox.hidden = false;

            resultsBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        wrapper.append(
            topBar,
            hero,
            content,
            bottomBack
        );

        recipeView.appendChild(wrapper);

        recipeView.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    findButton.addEventListener("click", async () => {

        const ingredients = window.getSelectedIngredients
            ? window.getSelectedIngredients()
            : [];

        const activeCategory = document.querySelector(
            ".category-card.selected"
        );

        const category = activeCategory
            ? activeCategory.dataset.category
            : "Indian Veg";

        if (!ingredients.length) {
            message.textContent =
                "Please select at least one ingredient.";

            resultsBox.innerHTML = "";
            recipeView.hidden = true;
            return;
        }

        findButton.disabled = true;
        findButton.textContent = "Finding Recipes...";

        message.textContent = "";
        resultsBox.innerHTML = "";
        resultsBox.hidden = false;
        recipeView.hidden = true;

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/find-recipes",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        ingredients: ingredients,
                        category: category
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Something went wrong."
                );
            }

            if (!data.recipes || data.recipes.length === 0) {

                message.textContent =
                    "No matching recipes found for this category.";

                return;
            }

            const heading = createElement(
                "h2",
                "ml-results-heading",
                "Your Recommended Recipes"
            );

            const subtitle = createElement(
                "p",
                "ml-results-subtitle",
                `We found ${data.recipes.length} recipes for your ingredients.`
            );

            const closeButton = createElement(
                "button",
                "recommendation-close",
                "✕ Close"
            );

            closeButton.type = "button";

            closeButton.addEventListener("click", () => {
                resultsBox.hidden = true;
            });

            const grid = createElement(
                "div",
                "ml-recipe-grid"
            );

            data.recipes.forEach((recipe, index) => {

                const card = createElement(
                    "article",
                    "ml-recipe-card"
                );

                const number = createElement(
                    "span",
                    "ml-recipe-number",
                    `RECIPE ${String(index + 1).padStart(2, "0")}`
                );

                const name = createElement(
                    "h3",
                    "ml-recipe-title",
                    recipe.recipe_name || "Recommended Recipe"
                );

                const diet = createElement(
                    "span",
                    "ml-diet-badge",
                    recipe.diet || "Recipe"
                );

                const match = createElement(
                    "p",
                    "ml-card-match",
                    `⭐ ${recipe.match_score ?? 0}% Ingredient Match`
                );

                const time = createElement(
                    "p",
                    "ml-card-time",
                    `⏱ Preparation: ${recipe.prep_time_min ?? 0} min | Cooking: ${recipe.cook_time_min ?? 0} min`
                );

                const button = createElement(
                    "button",
                    "ml-view-button",
                    "View Full Recipe →"
                );

                button.type = "button";

                button.addEventListener("click", () => {
                    openFullRecipe(recipe);
                });

                card.append(
                    number,
                    name,
                    diet,
                    match,
                    time,
                    button
                );

                grid.appendChild(card);
            });

            resultsBox.append(
                closeButton,
                heading,
                subtitle,
                grid
            );

            message.textContent =
                "Recipes found successfully!";

            resultsBox.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {

            console.error(error);

            message.textContent =
                "Could not connect to the ML backend. Check the Python server.";

        } finally {

            findButton.disabled = false;

            findButton.innerHTML =
                'Find My Recipes <i class="fas fa-arrow-right"></i>';
        }
    });

});
