const API_BASE = "https://cloud-practice-6-api.ohrimenko-valeri.workers.dev";

const tasksContainer = document.getElementById("tasks");
const statsContainer = document.getElementById("stats");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");

async function loadTasks() {
  message.textContent = "Завантаження завдань...";
  message.className = "";

  try {
    const response = await fetch(`${API_BASE}/api/tasks`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    renderTasks(data.tasks);
    message.textContent = `Завантажено: ${data.count}`;
    return true;
  } catch (error) {
    message.textContent = `Помилка: ${error.message}`;
    message.className = "error";
    return false;
  }
}

async function loadStats() {
  try {
    const response = await fetch(`${API_BASE}/api/stats`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const s = data.stats;

    statsContainer.innerHTML = `
      <div class="stat"><strong>Усього</strong><br>${s.total}</div>
      <div class="stat"><strong>Нові</strong><br>${s.new}</div>
      <div class="stat"><strong>У роботі</strong><br>${s.in_progress}</div>
      <div class="stat"><strong>Виконані</strong><br>${s.done}</div>
      <div class="stat"><strong>Пріоритет 3</strong><br>${s.high_priority}</div>
    `;
    return true;
  } catch (error) {
    statsContainer.innerHTML = `<p class="error">Не вдалося завантажити статистику</p>`;
    return false;
  }
}

function renderTasks(tasks) {
  tasksContainer.innerHTML = "";

  for (const task of tasks) {
    const card = document.createElement("article");
    card.className = `task priority-${task.priority}`;

    const categoryName = task.category?.name || "Без категорії";

    card.innerHTML = `
      <h3>${escapeHtml(task.title)}</h3>
      <p><strong>Категорія:</strong> ${escapeHtml(categoryName)}</p>
      <p><strong>Статус:</strong> ${escapeHtml(task.status)}</p>
      <p><strong>Пріоритет:</strong> ${task.priority}</p>
    `;

    tasksContainer.appendChild(card);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadAll() {
  const results = await Promise.all([loadTasks(), loadStats()]);

  // варіант 8: час оновлюю тільки якщо обидва запити пройшли
  if (results[0] && results[1]) {
    const time = new Date().toLocaleTimeString("uk-UA");
    document.getElementById("lastUpdate").textContent = "Останнє оновлення: " + time;
  }
}

refreshBtn.addEventListener("click", loadAll);
loadAll();
