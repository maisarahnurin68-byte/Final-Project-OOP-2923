const apiKey = "e30fcdd95a1c441f9a5d6b103e9d5485";

// Haram ingredients to filter
const haramIngredients = [
  "pork", "bacon", "ham", "gelatin", "lard", "alcohol", "wine", "beer", "rum",
  "whiskey", "vodka", "sausage", "pepperoni", "prosciutto", "blood"
];

// Navigation
function goTo(page) {
  window.location.href = page;
}

// Search bar
function searchRecipes() {
  const query = document.getElementById("searchInput").value.trim();
  if (query) {
    goTo(`search.html?ingredient=${encodeURIComponent(query)}`);
  }
}

// Build planner table and load saved meals
document.addEventListener("DOMContentLoaded", () => {
  const table = document.getElementById("plannerTable");
  const rows = table.querySelectorAll("tbody tr");

  rows.forEach(row => {
    for (let i = 0; i < 7; i++) {
      const cell = row.insertCell();
      cell.innerHTML = `
        <div class="cell-content">
          <span class="meal-name"></span>
          <span class="meal-note"></span>
        </div>
        <input type="text" class="note-input" style="display:none;" placeholder="Edit note..." />
        <div class="cell-buttons">
          <button class="delete-btn" onclick="clearCell(this)">🗑️</button>
          <button class="edit-btn" onclick="startNoteEdit(this)">✏️</button>
          <button class="save-btn" onclick="saveNoteEdit(this)" style="display:none;">💾</button>
        </div>
      `;
      cell.className = "planner-cell";
    }
  });

  loadSavedPlan(); // Load meals from localStorage
});


function clearCell(button) {
  const cell = button.closest("td");
  const rowIndex = cell.parentElement.rowIndex - 1;
  const colIndex = cell.cellIndex;

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const types = ["Breakfast", "Lunch", "Dinner"];
  const day = days[colIndex];
  const type = types[rowIndex];

  cell.querySelector(".meal-name").textContent = "";
  cell.querySelector(".meal-note").textContent = "";

  const savedPlan = JSON.parse(localStorage.getItem("weeklyMealPlan")) || {
    Breakfast: {}, Lunch: {}, Dinner: {}
  };

  if (savedPlan[type] && savedPlan[type][day]) {
    delete savedPlan[type][day];
    localStorage.setItem("weeklyMealPlan", JSON.stringify(savedPlan));
  }
}


function savePlan() {
  alert("Plan saved!");
}


function resetPlanner() {
  const cells = document.querySelectorAll(".planner-cell");
  cells.forEach(cell => {
    cell.querySelector(".meal-name").textContent = "";
    cell.querySelector(".meal-note").textContent = "";
  });
  localStorage.removeItem("weeklyMealPlan");
}

// Export planner as JSON
function exportMealPlanAsJSON() {
  const table = document.getElementById("plannerTable");
  const plan = {};
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const rows = table.querySelectorAll("tbody tr");

  rows.forEach(row => {
    const mealType = row.cells[0].textContent;
    plan[mealType] = {};
    for (let i = 1; i < row.cells.length; i++) {
      const cell = row.cells[i];
      const name = cell.querySelector(".meal-name")?.textContent || "";
      const note = cell.querySelector(".meal-note")?.textContent || "";
      plan[mealType][days[i - 1]] = {
        title: name,
        note: note.replace(/^ \(|\)$/g, "")
      };
    }
  });

  const blob = new Blob([JSON.stringify(plan, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "meal-plan.json";
  link.click();
}


function startNoteEdit(button) {
  const cell = button.closest("td");
  const noteSpan = cell.querySelector(".meal-note");
  const input = cell.querySelector(".note-input");
  const saveBtn = cell.querySelector(".save-btn");

  input.value = noteSpan.textContent.replace(/^ \(|\)$/g, "");
  noteSpan.style.display = "none";
  input.style.display = "inline-block";
  button.style.display = "none";
  saveBtn.style.display = "inline-block";
}

// Save edited note and update localStorage
function saveNoteEdit(button) {
  const cell = button.closest("td");
  const noteSpan = cell.querySelector(".meal-note");
  const input = cell.querySelector(".note-input");
  const editBtn = cell.querySelector(".edit-btn");

  const newNote = input.value.trim();
  noteSpan.textContent = newNote ? ` (${newNote})` : "";
  noteSpan.style.display = "inline";
  input.style.display = "none";
  button.style.display = "none";
  editBtn.style.display = "inline-block";

  const rowIndex = cell.parentElement.rowIndex - 1;
  const colIndex = cell.cellIndex;
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const types = ["Breakfast", "Lunch", "Dinner"];
  const day = days[colIndex];
  const type = types[rowIndex];

  const savedPlan = JSON.parse(localStorage.getItem("weeklyMealPlan")) || {
    Breakfast: {}, Lunch: {}, Dinner: {}
  };

  if (savedPlan[type] && savedPlan[type][day]) {
    savedPlan[type][day].note = newNote;
    localStorage.setItem("weeklyMealPlan", JSON.stringify(savedPlan));
  }
}

// Load saved meals from localStorage into planner table
function loadSavedPlan() {
  const savedPlan = JSON.parse(localStorage.getItem("weeklyMealPlan"));
  if (!savedPlan) return;

  const table = document.getElementById("plannerTable");
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const types = ["Breakfast", "Lunch", "Dinner"];

  types.forEach((type, rowIndex) => {
    days.forEach((day, colIndex) => {
      const mealData = savedPlan[type]?.[day];
      if (mealData) {
        const cell = table.rows[rowIndex + 1].cells[colIndex];
        cell.querySelector(".meal-name").textContent = mealData.title || "";
        cell.querySelector(".meal-note").textContent = mealData.note ? ` (${mealData.note})` : "";
      }
    });
  });
}
