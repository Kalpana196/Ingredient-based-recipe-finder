
document.addEventListener("DOMContentLoaded", () => {

  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => nav.classList.remove("open"));
    });
  }

  // Scroll reveal
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // Ingredient selection
  
  // Ingredient selection
  const chips = document.querySelectorAll(".ingredient-chip");
  const selectedList = document.querySelector("#selectedIngredients");
  const selected = new Set();

  function updateSelected() {
    if (!selectedList) return;

    selectedList.innerHTML = "";

    if (selected.size === 0) {
      selectedList.innerHTML =
        '<p class="empty-message">Your selected ingredients will appear here.</p>';
      return;
    }

    selected.forEach(name => {
      const item = document.createElement("span");
      item.className = "selected-item";

      const label = document.createElement("span");
      label.textContent = name;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";

      remove.addEventListener("click", () => {
        selected.delete(name);

        chips.forEach(chip => {
          if (chip.dataset.ingredient === name) {
            chip.classList.remove("selected");
          }
        });

        updateSelected();
      });

      item.append(label, remove);
      selectedList.appendChild(item);
    });
  }

  // Make selected ingredients available to find-recipe.js
  window.getSelectedIngredients = () => Array.from(selected);

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      const name = chip.dataset.ingredient;

      if (!name) return;

      if (selected.has(name)) {
        selected.delete(name);
        chip.classList.remove("selected");
      } else {
        selected.add(name);
        chip.classList.add("selected");
      }

      updateSelected();
    });
  });

  // Custom ingredient
  const customInput = document.querySelector("#customIngredient");
  const addIngredientButton = document.querySelector("#addIngredient");

  function addCustomIngredient() {
    const name = customInput.value.trim();

    if (!name) return;

    const existing = [...selected].some(
      item => item.toLowerCase() === name.toLowerCase()
    );

    if (!existing) {
      selected.add(name);
      updateSelected();
    }

    customInput.value = "";
  }

  if (addIngredientButton) {
    addIngredientButton.addEventListener("click", addCustomIngredient);
  }

  if (customInput) {
    customInput.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        addCustomIngredient();
      }
    });
  }

  // Ingredient search
  const ingredientSearch = document.querySelector("#ingredientSearch");
  const clearSearch = document.querySelector("#clearSearch");
  const noIngredients = document.querySelector("#noIngredients");

  function filterIngredients() {
    const value = ingredientSearch.value.toLowerCase().trim();
    let visible = 0;

    chips.forEach(chip => {
      const name = chip.dataset.ingredient.toLowerCase();
      chip.hidden = !name.includes(value);

      if (!chip.hidden) visible++;
    });

    if (noIngredients) {
      noIngredients.style.display = visible === 0 ? "block" : "none";
    }
  }

  if (ingredientSearch) {
    ingredientSearch.addEventListener("input", filterIngredients);
  }

  if (clearSearch) {
    clearSearch.addEventListener("click", () => {
      ingredientSearch.value = "";
      filterIngredients();
    });
  }

  // Clear ingredients
  const clearButton = document.querySelector("#clearIngredients");

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      selected.clear();
      chips.forEach(chip => chip.classList.remove("selected"));
      updateSelected();
    });
  }

  // Category selection
  const categoryCards = document.querySelectorAll(".category-card");

  categoryCards.forEach(card => {
    card.addEventListener("click", () => {
      categoryCards.forEach(item => item.classList.remove("selected"));
      card.classList.add("selected");
    });
  });

  updateSelected();


  // Our Recipes search
  const recipeSearch = document.querySelector("#recipeSearch");
  const recipeCards = document.querySelectorAll(".recipe-card");
  const filterButtons = document.querySelectorAll(".filter-btn");
  let activeCategory = "all";

  function filterRecipes() {
    const value = recipeSearch ? recipeSearch.value.toLowerCase().trim() : "";

    recipeCards.forEach(card => {
      const name = card.dataset.name.toLowerCase();
      const category = card.dataset.category;

      const nameMatch = name.includes(value);
      const categoryMatch =
        activeCategory === "all" || category === activeCategory;

      card.hidden = !(nameMatch && categoryMatch);
    });
  }

  if (recipeSearch) {
    recipeSearch.addEventListener("input", filterRecipes);
  }

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(item => item.classList.remove("active"));
      button.classList.add("active");

      activeCategory = button.dataset.category;
      filterRecipes();
    });
  });

  // Recipe steps modal
  
  // Recipe ingredients and cooking steps
  const recipeDetails = {
    "Vegetable Poha": {
      ingredients: "Poha|Onion|Potato|Green peas|Mustard seeds|Curry leaves|Turmeric|Green chilli|Lemon|Salt|Oil",
      steps: "Rinse poha gently and drain the water.|Heat oil and add mustard seeds and curry leaves.|Add onion, potato, peas and green chilli. Cook until tender.|Add turmeric, salt and poha. Mix gently.|Cook for a few minutes and finish with lemon juice and coriander."
    },
    "Paneer Butter Masala": {
      ingredients: "Paneer|Tomatoes|Onion|Cashews|Butter|Cream|Ginger|Garlic|Garam masala|Red chilli powder|Salt",
      steps: "Cut paneer into cubes.|Cook onion, tomatoes, ginger, garlic and cashews in a pan.|Cool and blend into a smooth paste.|Heat butter, add the paste and spices.|Add cream and paneer. Simmer for 5–7 minutes."
    },
    "Veg Sandwich": {
      ingredients: "Bread slices|Cucumber|Tomato|Onion|Capsicum|Butter|Green chutney|Salt|Black pepper",
      steps: "Wash and slice all vegetables.|Spread butter and green chutney on bread slices.|Arrange cucumber, tomato, onion and capsicum.|Sprinkle salt and pepper.|Cover with another slice, toast and serve."
    },
    "Masala Dosa": {
      ingredients: "Dosa batter|Potatoes|Onion|Green chilli|Mustard seeds|Curry leaves|Turmeric|Oil|Salt",
      steps: "Boil and mash the potatoes.|Prepare a tempering with mustard seeds, curry leaves, onion and spices.|Add mashed potatoes and mix well.|Spread dosa batter on a hot tawa.|Add potato filling, fold and serve."
    },
    "Veg Fried Rice": {
      ingredients: "Cooked rice|Carrot|Capsicum|Beans|Spring onion|Garlic|Soy sauce|Black pepper|Oil|Salt",
      steps: "Cook rice and let it cool.|Chop all vegetables finely.|Heat oil and sauté garlic and vegetables.|Add cooked rice, soy sauce, pepper and salt.|Toss well and garnish with spring onion."
    },
    "Aloo Paratha": {
      ingredients: "Wheat flour|Potatoes|Green chilli|Coriander|Cumin powder|Red chilli powder|Salt|Ghee",
      steps: "Prepare a soft dough using wheat flour and water.|Boil and mash potatoes.|Mix potatoes with chilli, coriander and spices.|Fill dough balls with the potato mixture and roll gently.|Cook on a hot tawa using ghee until both sides are golden."
    },
    "Chole Masala": {
      ingredients: "Chickpeas|Onion|Tomatoes|Ginger|Garlic|Chole masala|Cumin|Turmeric|Salt|Oil",
      steps: "Soak chickpeas overnight and pressure cook until soft.|Chop onion and tomatoes.|Heat oil and cook cumin, onion, ginger and garlic.|Add tomatoes and chole masala.|Add chickpeas and simmer until the gravy thickens."
    },
    "White Sauce Pasta": {
      ingredients: "Pasta|Butter|All-purpose flour|Milk|Cheese|Garlic|Black pepper|Oregano|Salt",
      steps: "Boil pasta until cooked and drain.|Melt butter in a pan and add garlic.|Add flour and stir briefly.|Gradually add milk while stirring to avoid lumps.|Add cheese and seasoning, then mix in pasta."
    },
    "Fruit Salad": {
      ingredients: "Apple|Banana|Papaya|Grapes|Pomegranate|Orange|Honey|Lemon juice",
      steps: "Wash all fruits thoroughly.|Peel and chop fruits into small pieces.|Add all fruits to a bowl.|Add honey and a little lemon juice.|Mix gently and serve chilled."
    },
    "Besan Chilla": {
      ingredients: "Besan|Onion|Tomato|Green chilli|Coriander|Turmeric|Red chilli powder|Salt|Water|Oil",
      steps: "Add besan to a bowl.|Mix in chopped onion, tomato, chilli and coriander.|Add spices, salt and water to make a smooth batter.|Spread batter on a lightly greased hot tawa.|Cook both sides until golden."
    },
    "Paneer Tikka": {
      ingredients: "Paneer|Capsicum|Onion|Curd|Ginger garlic paste|Tandoori masala|Red chilli powder|Lemon juice|Salt|Oil",
      steps: "Cut paneer and vegetables into cubes.|Mix curd, spices, lemon juice and ginger garlic paste.|Coat paneer and vegetables in the marinade.|Arrange on skewers or a baking tray.|Grill or cook on a pan until lightly browned."
    },
    "Dal Tadka": {
      ingredients: "Toor dal|Onion|Tomato|Garlic|Cumin seeds|Turmeric|Red chilli|Ghee|Salt",
      steps: "Wash and pressure cook toor dal with turmeric.|Mash the cooked dal and add water as needed.|Cook onion and tomato with spices in a pan.|Add the cooked dal and simmer.|Prepare a ghee tempering with cumin and garlic and pour over the dal."
    },
    "Chocolate Mug Cake": {
      ingredients: "All-purpose flour|Cocoa powder|Sugar|Milk|Oil|Baking powder|Vanilla essence",
      steps: "Mix flour, cocoa powder, sugar and baking powder in a microwave-safe mug.|Add milk, oil and vanilla.|Mix until smooth.|Microwave for about 1–2 minutes, checking that it is cooked.|Allow to cool slightly before eating."
    },
    "Banana Pancakes": {
      ingredients: "Banana|All-purpose flour|Milk|Sugar|Baking powder|Vanilla essence|Butter",
      steps: "Mash the banana in a bowl.|Add flour, milk, sugar and baking powder.|Mix into a smooth batter.|Pour small portions onto a lightly buttered pan.|Cook both sides until golden."
    },
    "Cucumber Raita": {
      ingredients: "Curd|Cucumber|Roasted cumin powder|Black salt|Regular salt|Coriander",
      steps: "Whisk curd until smooth.|Wash, peel and grate cucumber.|Add cucumber to the curd.|Mix in cumin powder and salt.|Garnish with coriander and chill before serving."
    },
    "Gulab Jamun": {
      ingredients: "Milk powder|All-purpose flour|Milk|Ghee|Sugar|Water|Cardamom",
      steps: "Mix milk powder, flour and a little milk into a soft dough.|Shape into small smooth balls.|Prepare sugar syrup with water and cardamom.|Cook the balls gently in medium-hot oil or ghee until golden.|Soak in warm sugar syrup before serving."
    },
    "Idli Sambar": {
      ingredients: "Idli batter|Toor dal|Drumstick|Carrot|Tomato|Onion|Sambar powder|Tamarind|Salt",
      steps: "Pour idli batter into greased idli moulds.|Steam until the idlis are cooked.|Pressure cook toor dal until soft.|Cook vegetables with tamarind water and sambar powder.|Add dal, simmer and serve with idlis."
    },
    "Vegetable Upma": {
      ingredients: "Semolina|Onion|Carrot|Peas|Green chilli|Mustard seeds|Curry leaves|Water|Salt|Oil",
      steps: "Dry roast semolina and keep aside.|Heat oil and add mustard seeds and curry leaves.|Add onion and vegetables and cook briefly.|Add water and salt and bring to a boil.|Slowly add semolina while stirring until fluffy."
    },
    "Pav Bhaji": {
      ingredients: "Potatoes|Cauliflower|Peas|Capsicum|Onion|Tomatoes|Pav bhaji masala|Butter|Pav|Salt",
      steps: "Boil potatoes, cauliflower and peas until soft.|Mash the vegetables.|Cook onion, tomato and capsicum in butter.|Add pav bhaji masala and mashed vegetables.|Simmer and serve with butter-toasted pav."
    },
    "Veg Manchurian": {
      ingredients: "Cabbage|Carrot|Capsicum|Cornflour|All-purpose flour|Garlic|Soy sauce|Chilli sauce|Spring onion|Salt",
      steps: "Grate cabbage, carrot and capsicum.|Mix vegetables with flour, cornflour and seasoning.|Shape into small balls and cook until golden.|Prepare sauce using garlic, soy sauce and chilli sauce.|Add the balls to the sauce and garnish with spring onion."
    },
    "Rajma Chawal": {
      ingredients: "Rajma|Rice|Onion|Tomatoes|Ginger|Garlic|Cumin|Turmeric|Garam masala|Salt",
      steps: "Soak rajma overnight and pressure cook until soft.|Wash and cook rice separately.|Prepare onion, tomato, ginger and garlic masala.|Add rajma and spices to the masala.|Simmer until thick and serve with rice."
    },
    "Matar Paneer": {
      ingredients: "Paneer|Green peas|Onion|Tomatoes|Ginger|Garlic|Cumin|Garam masala|Cream|Salt",
      steps: "Cut paneer into cubes.|Cook onion, tomato, ginger and garlic.|Blend into a smooth gravy.|Add peas and cook until tender.|Add paneer, spices and cream and simmer."
    },
    "Aloo Gobi": {
      ingredients: "Potatoes|Cauliflower|Onion|Tomato|Cumin|Turmeric|Coriander powder|Red chilli powder|Salt|Oil",
      steps: "Wash and cut potatoes and cauliflower.|Heat oil and add cumin seeds.|Add onion and tomato and cook briefly.|Add potatoes, cauliflower and spices.|Cover and cook until vegetables are tender."
    },
    "Palak Paneer": {
      ingredients: "Spinach|Paneer|Onion|Tomato|Ginger|Garlic|Cream|Garam masala|Salt|Oil",
      steps: "Wash and blanch spinach.|Blend spinach into a smooth puree.|Cook onion, tomato, ginger and garlic in a pan.|Add spinach puree and spices.|Add paneer and cream and simmer briefly."
    },
    "Vegetable Pulao": {
      ingredients: "Basmati rice|Carrot|Beans|Peas|Onion|Cumin|Whole spices|Ginger garlic paste|Salt|Oil",
      steps: "Wash and soak rice briefly.|Chop the vegetables.|Heat oil and add whole spices and onion.|Add vegetables, rice and seasoning.|Add water and cook covered until rice is fluffy."
    },
    "Corn Cheese Sandwich": {
      ingredients: "Bread|Sweet corn|Cheese|Capsicum|Onion|Butter|Black pepper|Salt",
      steps: "Boil sweet corn and drain.|Mix corn with chopped capsicum, onion and cheese.|Add pepper and salt.|Spread the mixture over bread slices.|Toast with butter until crisp and cheese melts."
    },
    "Tomato Soup": {
      ingredients: "Tomatoes|Onion|Garlic|Butter|Black pepper|Sugar|Salt|Water",
      steps: "Wash and chop tomatoes.|Cook tomatoes, onion and garlic in a pot.|Add water and simmer until soft.|Cool slightly and blend until smooth.|Strain if desired, season and heat before serving."
    },
    "Mushroom Masala": {
      ingredients: "Mushrooms|Onion|Tomatoes|Ginger|Garlic|Cumin|Garam masala|Turmeric|Cream|Salt",
      steps: "Clean and slice mushrooms.|Heat oil and cook cumin, onion, ginger and garlic.|Add tomatoes and spices.|Add mushrooms and cook until tender.|Finish with cream and coriander."
    },
    "Vegetable Momos": {
      ingredients: "All-purpose flour|Cabbage|Carrot|Onion|Garlic|Black pepper|Salt|Oil",
      steps: "Prepare a firm dough using flour and water.|Finely chop cabbage, carrot and onion.|Cook vegetables briefly with garlic and seasoning.|Roll small dough circles and add filling.|Fold and seal, then steam until cooked."
    },
    "Dhokla": {
      ingredients: "Besan|Curd|Water|Turmeric|Fruit salt|Mustard seeds|Green chilli|Curry leaves|Sugar|Salt",
      steps: "Mix besan, curd, water and spices into a smooth batter.|Add fruit salt just before steaming and mix gently.|Pour into a greased tray.|Steam until a toothpick comes out clean.|Add a tempering of mustard seeds, curry leaves and green chilli."
    },
    "Vegetable Khichdi": {
      ingredients: "Rice|Moong dal|Carrot|Peas|Potato|Cumin|Turmeric|Ghee|Salt",
      steps: "Wash rice and moong dal.|Chop the vegetables.|Heat ghee and add cumin and turmeric.|Add rice, dal, vegetables, salt and water.|Pressure cook until soft and serve warm."
    },
    "Jeera Rice": {
      ingredients: "Basmati rice|Cumin seeds|Ghee|Bay leaf|Salt|Water",
      steps: "Wash and soak basmati rice briefly.|Heat ghee and add cumin seeds and bay leaf.|Add drained rice and stir gently.|Add water and salt.|Cover and cook until rice is fluffy."
    },
    "Malai Kofta": {
      ingredients: "Paneer|Potatoes|Cornflour|Onion|Tomatoes|Cashews|Cream|Garam masala|Salt",
      steps: "Mash paneer and boiled potatoes together.|Add cornflour and seasoning, then shape into balls.|Cook the balls until golden.|Prepare a smooth gravy using onion, tomato and cashews.|Add cream and spices, then add koftas just before serving."
    },
    "Kadai Paneer": {
      ingredients: "Paneer|Capsicum|Onion|Tomatoes|Ginger|Garlic|Kadai masala|Coriander seeds|Red chilli|Salt",
      steps: "Cut paneer and capsicum into cubes.|Prepare kadai masala by crushing coriander seeds and spices.|Cook onion, ginger, garlic and tomatoes.|Add capsicum and kadai masala.|Add paneer and cook briefly."
    },
    "Aloo Tikki": {
      ingredients: "Potatoes|Cornflour|Green chilli|Coriander|Cumin powder|Red chilli powder|Salt|Oil",
      steps: "Boil, peel and mash potatoes.|Add cornflour, chilli, coriander and spices.|Shape into flat round patties.|Heat a little oil in a pan.|Cook both sides until crisp and golden."
    },
    "Onion Pakora": {
      ingredients: "Onion|Besan|Rice flour|Green chilli|Coriander|Red chilli powder|Ajwain|Salt|Oil",
      steps: "Slice onions thinly.|Mix onions with besan, rice flour and spices.|Add a little water to bind the mixture.|Drop small portions carefully into hot oil.|Cook until crisp and golden."
    },
    "Mango Lassi": {
      ingredients: "Ripe mango|Curd|Milk|Sugar|Cardamom|Ice cubes",
      steps: "Peel and chop the mango.|Add mango, curd and milk to a blender.|Add sugar and cardamom.|Blend until smooth and creamy.|Serve chilled."
    },
    "Carrot Halwa": {
      ingredients: "Carrots|Milk|Sugar|Ghee|Cardamom|Cashews|Almonds|Raisins",
      steps: "Wash, peel and grate carrots.|Heat ghee and sauté the carrots.|Add milk and cook until reduced.|Add sugar and cardamom.|Garnish with roasted nuts and serve."
    },
    "Rice Kheer": {
      ingredients: "Rice|Milk|Sugar|Cardamom|Almonds|Cashews|Raisins",
      steps: "Wash and soak rice briefly.|Bring milk to a gentle boil.|Add rice and cook on low heat, stirring regularly.|Add sugar and cardamom.|Garnish with nuts and serve warm or chilled."
    },
    "Shahi Paneer": {
      ingredients: "Paneer|Onion|Tomatoes|Cashews|Cream|Butter|Ginger|Garlic|Garam masala|Salt",
      steps: "Soak cashews in warm water.|Cook onion, tomatoes, ginger and garlic.|Blend with cashews into a smooth paste.|Cook the paste in butter with spices.|Add cream and paneer and simmer."
    },
    "Veg Hakka Noodles": {
      ingredients: "Hakka noodles|Cabbage|Carrot|Capsicum|Spring onion|Garlic|Soy sauce|Vinegar|Black pepper|Oil",
      steps: "Boil noodles according to packet instructions and drain.|Chop vegetables into thin strips.|Heat oil and sauté garlic and vegetables.|Add noodles, soy sauce, vinegar and pepper.|Toss well and garnish with spring onion."
    },
    "Stuffed Capsicum": {
      ingredients: "Capsicum|Potatoes|Peas|Onion|Tomatoes|Cumin|Turmeric|Coriander powder|Salt|Oil",
      steps: "Wash capsicums and remove their seeds.|Boil and mash potatoes.|Cook onion, peas and spices, then mix with potatoes.|Fill capsicums with the mixture.|Cook covered in a pan until capsicums are tender."
    },
    "Moong Dal Chilla": {
      ingredients: "Moong dal|Ginger|Green chilli|Cumin|Onion|Coriander|Salt|Oil",
      steps: "Soak moong dal for a few hours.|Drain and blend with ginger and chilli.|Add chopped onion, coriander and seasoning.|Spread batter on a hot greased tawa.|Cook both sides until golden."
    },
    "Sprouts Salad": {
      ingredients: "Moong sprouts|Cucumber|Tomato|Onion|Lemon|Coriander|Black salt|Roasted cumin powder",
      steps: "Wash sprouts thoroughly.|Steam briefly if desired.|Chop cucumber, tomato and onion.|Mix sprouts with vegetables and spices.|Add lemon juice and coriander before serving."
    },
    "Chocolate Brownie": {
      ingredients: "All-purpose flour|Cocoa powder|Chocolate|Butter|Sugar|Milk|Vanilla essence|Baking powder",
      steps: "Preheat the oven and prepare a baking tray.|Melt chocolate and butter together.|Mix in sugar, milk and vanilla.|Fold in flour, cocoa and baking powder.|Bake until the centre is just set, then cool before cutting."
    },
    "Apple Milkshake": {
      ingredients: "Apple|Milk|Sugar|Cardamom|Ice cubes",
      steps: "Wash, peel and chop the apple.|Add apple and chilled milk to a blender.|Add sugar and cardamom.|Blend until smooth.|Serve immediately."
    },
    "Garlic Bread": {
      ingredients: "Bread|Butter|Garlic|Oregano|Chilli flakes|Coriander|Cheese",
      steps: "Mix softened butter with minced garlic.|Add oregano and chilli flakes.|Spread the mixture on bread slices.|Add cheese if desired.|Toast or bake until crisp and golden."
    },
    "Veg Biryani": {
      ingredients: "Basmati rice|Carrot|Beans|Peas|Potato|Curd|Onion|Biryani masala|Mint|Coriander|Salt",
      steps: "Wash and soak basmati rice.|Chop vegetables and cook with curd and biryani spices.|Partially cook the rice separately.|Layer rice and vegetables in a pot with mint and coriander.|Cover and cook on low heat until done."
    },
    "Paneer Bhurji": {
      ingredients: "Paneer|Onion|Tomatoes|Capsicum|Green chilli|Ginger|Turmeric|Red chilli powder|Coriander|Salt",
      steps: "Crumble paneer into small pieces.|Heat oil and cook onion, ginger and green chilli.|Add tomatoes, capsicum and spices.|Add crumbled paneer and mix gently.|Cook for a few minutes and garnish with coriander."
    },
    "Sweet Corn Soup": {
      ingredients: "Sweet corn|Carrot|Beans|Cornflour|Garlic|Black pepper|Vegetable stock|Salt",
      steps: "Boil sweet corn until tender.|Blend a portion of the corn.|Heat vegetable stock with garlic and chopped vegetables.|Add whole and blended corn.|Add cornflour mixed with water and simmer until slightly thick."
    },
    "Rasgulla": {
      ingredients: "Full-fat milk|Lemon juice|Sugar|Water|Cardamom",
      steps: "Heat milk and add lemon juice to separate the chenna.|Strain the chenna and wash it with clean water.|Knead until smooth and shape into small balls.|Boil sugar and water to prepare syrup.|Cook the balls in boiling syrup until soft and expanded."
    }
  };

 
  
  // Recipe modal
  const modal = document.querySelector(".modal");
  const modalTitle = document.querySelector("#modalTitle");
  const modalIngredients = document.querySelector("#modalIngredients");
  const modalSteps = document.querySelector("#modalSteps");
  const modalClose = document.querySelector(".modal-close");

  document.querySelectorAll("[data-open-recipe]").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".recipe-card");

      if (!card || !modal || !modalTitle || !modalIngredients || !modalSteps) {
        return;
      }

      const name = card.dataset.name.trim();
      const recipe = recipeDetails[name];

      modalTitle.textContent = name;
      modalIngredients.replaceChildren();
      modalSteps.replaceChildren();

      if (recipe) {
        recipe.ingredients.split("|").forEach(ingredient => {
          const li = document.createElement("li");
          li.textContent = ingredient.trim();
          modalIngredients.appendChild(li);
        });

        recipe.steps.split("|").forEach(step => {
          const li = document.createElement("li");
          li.textContent = step.trim();
          modalSteps.appendChild(li);
        });
      } else {
        const ingredientItem = document.createElement("li");
        ingredientItem.textContent = "Recipe ingredients are not available.";
        modalIngredients.appendChild(ingredientItem);

        const stepItem = document.createElement("li");
        stepItem.textContent = "Cooking steps are not available.";
        modalSteps.appendChild(stepItem);
      }

      modalSteps.hidden = false;
      modalSteps.style.display = "block";
      modalSteps.style.visibility = "visible";
      modalSteps.style.opacity = "1";

      modal.classList.add("show");
      document.body.style.overflow = "hidden";
    });
  });

  function closeModal() {
    if (!modal) return;

    modal.classList.remove("show");
    document.body.style.overflow = "";
  }

  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }

  if (modal) {
    modal.addEventListener("click", event => {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal();
    }
  });

  });

  // Smooth Page Navigation Animation
  document.addEventListener("click", event => {
    const link = event.target.closest("a");

    if (!link) return;

    const url = link.getAttribute("href");

    if (
      !url ||
      url.startsWith("#") ||
      url.startsWith("javascript:") ||
      link.target === "_blank" ||
      link.hasAttribute("download") ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.metaKey
    ) return;

    const nextUrl = new URL(link.href, window.location.href);

    if (
      nextUrl.origin !== window.location.origin ||
      nextUrl.href === window.location.href
    ) return;

    event.preventDefault();

    document.body.classList.add("page-leaving");

    setTimeout(() => {
      window.location.href = nextUrl.href;
    }, 350);
  });



