const STORAGE_KEY = "simple-todo.items";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const emptyState = document.querySelector("#empty-state");
const remainingCount = document.querySelector("#remaining-count");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = [...document.querySelectorAll(".filter")];

let items = loadItems();
let currentFilter = "all";

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) {
    input.focus();
    return;
  }

  items.unshift({
    id: crypto.randomUUID(),
    title,
    completed: false
  });
  input.value = "";
  persistAndRender();
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((candidate) => {
      const isActive = candidate === button;
      candidate.classList.toggle("is-active", isActive);
      candidate.setAttribute("aria-pressed", String(isActive));
    });
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  items = items.filter((item) => !item.completed);
  persistAndRender();
});

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  render();
}

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function visibleItems() {
  if (currentFilter === "active") {
    return items.filter((item) => !item.completed);
  }
  if (currentFilter === "completed") {
    return items.filter((item) => item.completed);
  }
  return items;
}

function render() {
  const visible = visibleItems();
  const remaining = items.filter((item) => !item.completed).length;
  const completedCount = items.length - remaining;

  list.replaceChildren(
    ...visible.map((item) => {
      const row = document.createElement("li");
      row.className = "todo-item" + (item.completed ? " is-completed" : "");
      row.dataset.id = item.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.completed;
      checkbox.setAttribute("aria-label", item.title + " を完了にする");
      checkbox.addEventListener("change", () => {
        item.completed = checkbox.checked;
        persistAndRender();
      });

      const title = document.createElement("span");
      title.className = "todo-title";
      title.textContent = item.title;

      const label = document.createElement("label");
      label.append(checkbox, title);

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "delete-button";
      deleteButton.textContent = "削除";
      deleteButton.addEventListener("click", () => {
        items = items.filter((candidate) => candidate.id !== item.id);
        persistAndRender();
      });

      row.append(label, deleteButton);
      return row;
    })
  );

  remainingCount.textContent = remaining + " 件の未完了";
  emptyState.classList.toggle("is-hidden", visible.length > 0);
  emptyState.textContent =
    items.length === 0
      ? "まだタスクはありません。上の入力欄から追加してください。"
      : "この表示に該当するタスクはありません。";
  clearCompletedButton.hidden = completedCount === 0;
}

render();
