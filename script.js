const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const taskCount = document.getElementById("task-count");
const statusText = document.getElementById("status-text");
const clearCompletedButton = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");
const todoTemplate = document.getElementById("todo-item-template");

const storageKey = "todo-list-app-items";

let todos = loadTodos();
let currentFilter = "all";

function loadTodos() {
  try {
    const savedTodos = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(savedTodos) ? savedTodos : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(storageKey, JSON.stringify(todos));
}

function createTodo(text) {
  return {
    id: crypto.randomUUID(),
    text,
    completed: false
  };
}

function getFilteredTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }

  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

function updateSummary() {
  const total = todos.length;
  const active = todos.filter((todo) => !todo.completed).length;
  const completed = total - active;

  taskCount.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;

  if (total === 0) {
    statusText.textContent = "Nothing added yet";
    return;
  }

  statusText.textContent = `${active} active, ${completed} completed`;
}

function renderTodos() {
  todoList.innerHTML = "";

  const filteredTodos = getFilteredTodos();

  if (filteredTodos.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent =
      currentFilter === "all"
        ? "Add your first task to get started."
        : `No ${currentFilter} tasks right now.`;
    todoList.append(emptyState);
    updateSummary();
    return;
  }

  filteredTodos.forEach((todo) => {
    const todoNode = todoTemplate.content.firstElementChild.cloneNode(true);
    const checkbox = todoNode.querySelector(".toggle-task");
    const textNode = todoNode.querySelector(".task-text");
    const deleteButton = todoNode.querySelector(".delete-btn");

    todoNode.dataset.id = todo.id;
    textNode.textContent = todo.text;
    checkbox.checked = todo.completed;

    if (todo.completed) {
      todoNode.classList.add("completed");
    }

    checkbox.addEventListener("change", () => toggleTodo(todo.id));
    deleteButton.addEventListener("click", () => deleteTodo(todo.id));

    todoList.append(todoNode);
  });

  updateSummary();
}

function addTodo(text) {
  todos.unshift(createTodo(text));
  saveTodos();
  renderTodos();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );

  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

function clearCompleted() {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
}

function setFilter(nextFilter) {
  currentFilter = nextFilter;

  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === nextFilter);
  });

  renderTodos();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) {
    input.focus();
    return;
  }

  addTodo(text);
  form.reset();
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setFilter(button.dataset.filter);
  });
});

clearCompletedButton.addEventListener("click", clearCompleted);

renderTodos();
