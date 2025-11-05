const apiKey = "e30fcdd95a1c441f9a5d6b103e9d5485";

// Navigation
function goTo(page) {
  window.location.href = page;
}

// Get meal ID from URL
const urlParams = new URLSearchParams(window.location.search);
const mealId = urlParams.get("id");

// Fetch meal details
async function fetchMealDetails() {
  try {
    const response = await fetch(`https://api.spoonacular.com/recipes/${mealId}/information?apiKey=${apiKey}`);
    const meal = await response.json();

    if (meal && meal.title) {
      const result = checkHalalStatus(meal);
      if (result.halal) {
        displayMealDetails(meal);
        localStorage.setItem("currentMealDetails", JSON.stringify(meal));
      } else {
        document.getElementById("mealDetails").innerHTML = `
          <div class="non-halal-warning">
            <p>This meal contains non-halal ingredients:</p>
            <ul>${result.flagged.map(item => `<li>${item}</li>`).join("")}</ul>
          </div>
        `;
      }
    } else {
      console.log("Meal not found.");
    }
  } catch (error) {
    console.error("Error fetching meal details:", error);
  }
}

//Check for haram ingredients
function checkHalalStatus(meal) {
  const haramKeywords = [
    "pork", "sausage", "bacon", "ham", "alcohol", "rum", "beer", "wine", "gelatin",
    "lard", "prosciutto", "blood", "vodka", "whiskey", "pepperoni"
  ];
  const flagged = [];

  meal.extendedIngredients.forEach(ing => {
    const name = ing.name.toLowerCase();
    if (haramKeywords.some(haram => name.includes(haram))) {
      flagged.push(ing.name);
    }
  });

  return {
    halal: flagged.length === 0,
    flagged
  };
}

// Display meal details
function displayMealDetails(meal) {
  const mealDetailsDiv = document.getElementById("mealDetails");

  const ingredients = meal.extendedIngredients.map(ing => {
    return `${ing.amount} ${ing.unit} ${ing.name}`;
  });

  mealDetailsDiv.innerHTML = `
    <h2 id="mealTitle">${meal.title}</h2>
    <img src="${meal.image}" alt="${meal.title}" class="meal-img" />
    <p><strong>Category:</strong> ${meal.dishTypes?.join(", ") || "N/A"}</p>
    <p><strong>Cuisine:</strong> ${meal.cuisines?.join(", ") || "N/A"}</p>
    <p><strong>Instructions:</strong></p>
    <p>${meal.instructions || "No instructions available."}</p>
    <h3>Ingredients:</h3>
    <ul class="ingredients-list">
      ${ingredients.map(ingredient => `<li class="ingredient-item">${ingredient}</li>`).join("")}
    </ul>
    ${meal.sourceUrl ? `<p><strong>Source:</strong> <a href="${meal.sourceUrl}" target="_blank">Recipe Link</a></p>` : ""}
  `;
}

// Show day + meal type + note dialog
function showPlannerDialog(meal) {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const types = ["Breakfast", "Lunch", "Dinner"];

  const overlay = document.createElement("div");
  overlay.className = "dialog-overlay";

  const dialog = document.createElement("div");
  dialog.className = "planner-dialog";

  dialog.innerHTML = `
    <h3>Add "${meal.title}" to Planner</h3>

    <label for="daySelect">Day:</label>
    <select id="daySelect">
      <option value="">Choose a day</option>
      ${days.map(day => `<option value="${day}">${day}</option>`).join("")}
    </select>

    <label for="typeSelect">Meal Type:</label>
    <select id="typeSelect">
      <option value="">Choose type</option>
      ${types.map(type => `<option value="${type}">${type}</option>`).join("")}
    </select>

    <label for="noteInput">Optional Note:</label>
    <input type="text" id="noteInput" placeholder="Add a note..." />

    <div class="dialog-buttons">
      <button id="confirmAdd">Add to Planner</button>
      <button id="cancelDialog">Cancel</button>
    </div>
  `;

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  document.getElementById("confirmAdd").addEventListener("click", () => {
    const day = document.getElementById("daySelect").value;
    const type = document.getElementById("typeSelect").value;
    const note = document.getElementById("noteInput").value.trim();

    if (!day || !type) {
      alert("Please select both day and meal type.");
      return;
    }

    const savedPlan = JSON.parse(localStorage.getItem("weeklyMealPlan")) || {
      Breakfast: {}, Lunch: {}, Dinner: {}
    };

    savedPlan[type][day] = {
      title: meal.title,
      note: note
    };

    localStorage.setItem("weeklyMealPlan", JSON.stringify(savedPlan));
    alert(`Added "${meal.title}" to ${type} on ${day}`);
    overlay.remove();
  });

  document.getElementById("cancelDialog").addEventListener("click", () => {
    overlay.remove();
  });
}

// Initialize page
document.addEventListener("DOMContentLoaded", () => {
  fetchMealDetails();

  const saveToPlanner = document.getElementById("saveToPlanner");
  if (saveToPlanner) {
    saveToPlanner.addEventListener("click", () => {
      const currentMeal = JSON.parse(localStorage.getItem("currentMealDetails"));
      if (currentMeal) {
        showPlannerDialog(currentMeal);
      } else {
        console.error("No meal details found in localStorage");
      }
    });
  }
});
