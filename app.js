
let tasks         = JSON.parse(localStorage.getItem("tasks_data")) || [];
let currentFilter = "all";

function save() {
  localStorage.setItem("tasks_data", JSON.stringify(tasks));
}


function render() {
  updateStats();

  const list = document.getElementById("task-list");

  let filtered = [...tasks];
  if (currentFilter === "pending")   filtered = tasks.filter(t => !t.done);
  if (currentFilter === "completed") filtered = tasks.filter(t => t.done);
  if (currentFilter === "high")      filtered = tasks.filter(t => t.priority === "high");

  // Incomplete first, then newest on top
  filtered.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return b.id - a.id;
  });

  const count = filtered.length;
  document.getElementById("task-count").textContent =
    count === 0 ? "" : count === 1 ? "1 task" : `${count} tasks`;

  if (filtered.length === 0) {
    list.innerHTML = `<p class="empty">No tasks here.</p>`;
    return;
  }

  list.innerHTML = "";
  filtered.forEach(t => list.appendChild(buildRow(t)));
}

function updateStats() {
  document.getElementById("stat-total").textContent   = tasks.length;
  document.getElementById("stat-pending").textContent = tasks.filter(t => !t.done).length;
  document.getElementById("stat-done").textContent    = tasks.filter(t => t.done).length;
}

function buildRow(task) {
  const row  = document.createElement("div");
  row.className = `task-row${task.done ? " done" : ""}`;

  // Due date
  let dueHtml = "";
  if (task.due) {
    const today   = new Date(); today.setHours(0,0,0,0);
    const dueDate = new Date(task.due + "T00:00:00");
    const overdue = !task.done && dueDate < today;
    const label   = dueDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    dueHtml = `<span class="due-label${overdue ? " overdue" : ""}">${overdue ? "Overdue · " : ""}${label}</span>`;
  }

  const noteHtml = task.note ? `<p class="task-note">${task.note}</p>` : "";

  row.innerHTML = `
    <button class="check-btn" onclick="toggle(${task.id})">${task.done ? "&#x2713;" : ""}</button>
    <div class="task-body">
      <p class="task-title">${task.title}</p>
      ${noteHtml}
      <div class="task-meta">
        <span class="p-tag ${task.priority}">${task.priority}</span>
        ${dueHtml}
      </div>
    </div>
    <button class="del-btn" onclick="remove(${task.id})">&#x2715;</button>
  `;

  return row;
}


function toggle(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
  save();
  render();
}

function remove(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function setFilter(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  const labels = { all: "All tasks", pending: "Pending", completed: "Completed", high: "High priority" };
  document.getElementById("page-heading").textContent = labels[filter];

  render();
}


function openModal() {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("f-due").value = today;
  document.getElementById("overlay").classList.add("open");
  setTimeout(() => document.getElementById("f-title").focus(), 80);
}

function closeModal() {
  document.getElementById("overlay").classList.remove("open");
  document.getElementById("f-title").value    = "";
  document.getElementById("f-note").value     = "";
  document.getElementById("f-priority").value = "medium";
  document.getElementById("f-due").value      = "";
  document.getElementById("f-title").style.borderColor = "";
}

function overlayClick(e) {
  if (e.target === document.getElementById("overlay")) closeModal();
}

function saveTask() {
  const title = document.getElementById("f-title").value.trim();

  if (!title) {
    document.getElementById("f-title").style.borderColor = "#dc2626";
    document.getElementById("f-title").focus();
    return;
  }

  tasks.push({
    id:       Date.now(),
    title,
    note:     document.getElementById("f-note").value.trim(),
    priority: document.getElementById("f-priority").value,
    due:      document.getElementById("f-due").value,
    done:     false,
  });

  save();
  render();
  closeModal();
}

// Keyboard
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

document.getElementById("f-title").addEventListener("keypress", e => {
  if (e.key === "Enter") saveTask();
});


render();
