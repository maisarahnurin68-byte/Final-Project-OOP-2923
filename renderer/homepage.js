const apiKey = "e30fcdd95a1c441f9a5d6b103e9d5485";


const sunnahList = ["dates", "raisin", "milk", "olive oil"];
const haramIngredients = [
  "pork", "bacon", "ham", "gelatin", "lard", "alcohol", "wine", "beer", "rum",
  "whiskey", "vodka", "sausage", "pepperoni", "prosciutto", "blood"
];

function goTo(page) {
  window.location.href = page;
}

function searchRecipes() {
  const query = document.getElementById("searchInput").value.trim();
  if (query) {
    goTo(`search.html?ingredient=${encodeURIComponent(query)}`);
  }
}
//view details by the ID
function viewDetails(id) {
  goTo(`meal-details.html?id=${id}`);
}

//fetc sunnah ingredients and filter ot haram ones
async function fetchSunnahMeals() {
  const url = `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${sunnahList.join(",")}&number=100&apiKey=${apiKey}`;
  try {
    const res = await fetch(url);
    const data = await res.json();

    const halal = data.filter(recipe => {
      const allIngredients = [...recipe.usedIngredients, ...recipe.missedIngredients];
      return !allIngredients.some(ing => haramIngredients.includes(ing.name.toLowerCase()));
    });

    renderCards("sunnahMeals", halal);
  } catch (error) {
    console.error("Failed to fetch Sunnah meals:", error);
    document.getElementById("sunnahMealsCards").innerHTML = "<p>Unable to load Sunnah meals.</p>";
  }
}

//Render Sunnah ingredient cards with images and links to search
async function renderSunnahIngredients() {
  const container = document.getElementById("sunnahIngredientsCards");
  container.innerHTML = "";

  for (const ingredient of sunnahList) {
    const url = `https://api.spoonacular.com/food/ingredients/search?query=${ingredient}&number=1&apiKey=${apiKey}`;
    try {
      const res = await fetch(url);
      const data = await res.json();
      const ing = data.results[0];
      const imageUrl = ing ? `https://spoonacular.com/cdn/ingredients_100x100/${ing.image}` : "assets/default-meal.png";

      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <img src="${imageUrl}" alt="${ingredient}" />
        <h3>${ingredient}</h3>
        <button onclick="goTo('search.html?ingredient=${ingredient}')">See Recipes</button>
      `;
      container.appendChild(card);
    } catch (error) {
      console.error(`Failed to load image for ${ingredient}:`, error);
    }
  }
}

function renderCards(sectionId, recipes) {
  const container = document.getElementById(sectionId + "Cards");
  container.innerHTML = "";

  if (recipes.length === 0) {
    container.innerHTML = "<p>No halal meals found.</p>";
    return;
  }

  recipes.forEach(recipe => {
    const card = document.createElement("div");
    card.className = "card";
    const imageUrl = recipe.image || "assets/default-meal.jpg";

    card.innerHTML = `
      <img src="${imageUrl}" alt="${recipe.title}" />
      <h3>${recipe.title}</h3>
      <button onclick="viewDetails(${recipe.id})">View Details</button>
    `;
    container.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  fetchSunnahMeals();
  renderSunnahIngredients();
});
