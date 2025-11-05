const apiKey = "e30fcdd95a1c441f9a5d6b103e9d5485";

const haramIngredients = [
  "pork", "bacon", "ham", "gelatin", "lard", "alcohol", "wine", "beer", "rum",
  "whiskey", "vodka", "sausage", "pepperoni", "prosciutto", "blood"
];

function goTo(page) {
  window.location.href = page;
}

const urlParams = new URLSearchParams(window.location.search);
const ingredient = urlParams.get("ingredient");

document.getElementById("ingredientQuery").textContent = ingredient;

//fetch recipes using ingredients
async function fetchSearchResults() {
  const url = `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${ingredient}&number=50&apiKey=${apiKey}`;
  try {
    const res = await fetch(url);
    const data = await res.json();

    const halal = data.filter(recipe => {
      const allIngredients = [...recipe.usedIngredients, ...recipe.missedIngredients];
      return !allIngredients.some(ing => haramIngredients.includes(ing.name.toLowerCase()));
    });

    renderSearchResults(halal);
  } catch (error) {
    console.error("Failed to fetch search results:", error);
    document.getElementById("searchResults").innerHTML = "<p>Unable to load recipes.</p>";
  }
}

function renderSearchResults(recipes) {
  const container = document.getElementById("searchResults");
  container.innerHTML = "";

  if (recipes.length === 0) {
    container.innerHTML = "<p>No halal meals found for this ingredient.</p>";
    return;
  }

  recipes.forEach(recipe => {
    const card = document.createElement("div");
    card.className = "card";
    const imageUrl = recipe.image || "assets/default-meal.jpg";

    card.innerHTML = `
      <img src="${imageUrl}" alt="${recipe.title}" />
      <h3>${recipe.title}</h3>
      <button onclick="goTo('meal-details.html?id=${recipe.id}')">View Details</button>
    `;
    container.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", fetchSearchResults);
