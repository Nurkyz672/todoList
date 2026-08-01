const STORAGE_KEY = "todo-list-items";

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const emptyMessage = document.getElementById("emptyMessage");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

/** @type {Array<{id: string, text: string, completed: boolean}>} */
let todos = loadTodos();

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) return;

  todos.push({
    id: crypto.randomUUID(),
    text,
    completed: false,
  });

  todoInput.value = "";
  saveTodos();
  render();
});

todoList.addEventListener("click", (event) => {
  const target = event.target;
  const item = target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;

  if (target.classList.contains("todo-checkbox")) {
    toggleTodo(id);
  }

  if (target.classList.contains("btn-delete")) {
    deleteTodo(id);
  }
});

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.text === "string" &&
        typeof item.completed === "boolean"
    );
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

function updateStats() {
  const completed = todos.filter((todo) => todo.completed).length;
  const active = todos.length - completed;

  activeCount.textContent = `${active} активных`;
  completedCount.textContent = `${completed} выполнено`;
}

function render() {
  todoList.innerHTML = "";

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " completed" : ""}`;
    li.dataset.id = todo.id;

    li.innerHTML = `
      <input
        type="checkbox"
        class="todo-checkbox"
        ${todo.completed ? "checked" : ""}
        aria-label="Отметить задачу выполненной"
      >
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button type="button" class="btn-delete" aria-label="Удалить задачу">Удалить</button>
    `;

    todoList.appendChild(li);
  });

  emptyMessage.classList.toggle("hidden", todos.length > 0);
  updateStats();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

render();
