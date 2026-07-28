const STORAGE_KEY = "richang-todos";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const countEl = document.getElementById("todo-count");
const emptyState = document.getElementById("empty-state");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

/** @type {{ id: string, text: string, completed: boolean }[]} */
let todos = loadTodos();
let currentFilter = "all";

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getVisibleTodos() {
  if (currentFilter === "active") {
    return todos.filter((todo) => !todo.completed);
  }
  if (currentFilter === "completed") {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

function updateCount() {
  const active = todos.filter((todo) => !todo.completed).length;
  const total = todos.length;

  if (total === 0) {
    countEl.textContent = "0 項待辦";
  } else if (active === 0) {
    countEl.textContent = "全部完成";
  } else {
    countEl.textContent = `${active} 項未完成 · 共 ${total} 項`;
  }

  const hasCompleted = todos.some((todo) => todo.completed);
  clearCompletedBtn.hidden = !hasCompleted;
}

function render() {
  const visible = getVisibleTodos();
  list.innerHTML = "";

  visible.forEach((todo) => {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " is-completed" : ""}`;
    li.dataset.id = todo.id;

    const check = document.createElement("button");
    check.type = "button";
    check.className = "check";
    check.setAttribute("role", "checkbox");
    check.setAttribute("aria-checked", String(todo.completed));
    check.setAttribute("aria-label", todo.completed ? "標記為未完成" : "標記為完成");

    const text = document.createElement("p");
    text.className = "todo-text";
    text.textContent = todo.text;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn-delete";
    del.setAttribute("aria-label", `刪除「${todo.text}」`);
    del.textContent = "刪除";

    check.addEventListener("click", () => toggleTodo(todo.id));
    del.addEventListener("click", () => removeTodo(todo.id, li));

    li.append(check, text, del);
    list.appendChild(li);
  });

  if (todos.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent = "還沒有待辦，從上方開始寫吧。";
  } else if (visible.length === 0) {
    emptyState.hidden = false;
    emptyState.textContent =
      currentFilter === "completed" ? "尚無已完成的項目。" : "沒有未完成的項目。";
  } else {
    emptyState.hidden = true;
  }

  updateCount();
}

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  todos.unshift({
    id: createId(),
    text: trimmed,
    completed: false,
  });

  saveTodos();
  render();
}

function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  render();
}

function removeTodo(id, element) {
  if (element) {
    element.classList.add("is-leaving");
    window.setTimeout(() => {
      todos = todos.filter((todo) => todo.id !== id);
      saveTodos();
      render();
    }, 220);
    return;
  }

  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
}

function clearCompleted() {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter || "all";
    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    render();
  });
});

clearCompletedBtn.addEventListener("click", clearCompleted);

render();
input.focus();
