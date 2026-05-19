// ============================================
// TaskFlow - Frontend JavaScript
// Handles authentication, task CRUD, and UI
// ============================================

// --- Configuration ---
// Auto-detect the API base URL from the current page location
const API_BASE = window.location.origin + "/api";

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get the stored JWT token from localStorage.
 */
function getToken() {
  return localStorage.getItem("token");
}

/**
 * Get the stored user object from localStorage.
 */
function getUser() {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}

/**
 * Save authentication data to localStorage.
 */
function saveAuth(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

/**
 * Clear authentication data from localStorage.
 */
function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

/**
 * Check if the user is logged in.
 */
function isLoggedIn() {
  return !!getToken();
}

/**
 * Make an authenticated API request.
 * Automatically includes the JWT token in headers.
 */
async function api(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Attach the token if we have one
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  // If the server says the token is invalid, log the user out
  if (response.status === 401 || response.status === 403) {
    clearAuth();
    if (window.location.pathname !== "/") {
      window.location.href = "/";
    }
  }

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

/**
 * Show an error message in a DOM element.
 */
function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
    el.style.display = message ? "block" : "none";
  }
}

/**
 * Clear all error messages.
 */
function clearErrors() {
  document.querySelectorAll(".form-error").forEach((el) => {
    el.textContent = "";
    el.style.display = "none";
  });
}

/**
 * Toggle button loading state.
 */
function setButtonLoading(btn, isLoading) {
  const textEl = btn.querySelector(".btn-text");
  const spinnerEl = btn.querySelector(".btn-spinner");
  btn.disabled = isLoading;
  if (textEl) textEl.style.display = isLoading ? "none" : "inline";
  if (spinnerEl) spinnerEl.style.display = isLoading ? "inline-block" : "none";
}

/**
 * Format a date string to a readable format.
 */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

// ============================================
// PAGE DETECTION
// ============================================

const isAuthPage = document.querySelector(".auth-container") !== null;
const isDashboardPage = document.querySelector(".dashboard") !== null;

// ============================================
// AUTH PAGE LOGIC (index.html)
// ============================================

if (isAuthPage) {
  // If already logged in, redirect to dashboard
  if (isLoggedIn()) {
    window.location.href = "/dashboard";
  }
  setupAuthPage();
}

function setupAuthPage() {
  const tabButtons = document.querySelectorAll(".auth-tab");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");

  // --- Tab Switching ---
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;

      // Update active tab style
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      // Show the matching form
      if (tab === "login") {
        loginForm.classList.add("active");
        registerForm.classList.remove("active");
      } else {
        registerForm.classList.add("active");
        loginForm.classList.remove("active");
      }

      clearErrors();
    });
  });

  // --- Login Form Submit ---
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const loginBtn = document.getElementById("login-btn");
    setButtonLoading(loginBtn, true);

    try {
      const data = await api("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      // Save auth data
      saveAuth(data.token, data.user);

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch (err) {
      showError("login-error", err.message);
    } finally {
      setButtonLoading(loginBtn, false);
    }
  });

  // --- Register Form Submit ---
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const username = document.getElementById("register-username").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    const registerBtn = document.getElementById("register-btn");
    setButtonLoading(registerBtn, true);

    try {
      const data = await api("/register", {
        method: "POST",
        body: JSON.stringify({ username, email, password }),
      });

      // Save auth data
      saveAuth(data.token, data.user);

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch (err) {
      showError("register-error", err.message);
    } finally {
      setButtonLoading(registerBtn, false);
    }
  });
}

// ============================================
// DASHBOARD PAGE LOGIC (dashboard.html)
// ============================================

if (isDashboardPage) {
  // If not logged in, redirect to login page
  if (!isLoggedIn()) {
    window.location.href = "/";
  }
  setupDashboard();
}

function setupDashboard() {
  // Show the current user's name in the navbar
  const user = getUser();
  if (user) {
    document.getElementById("nav-username").textContent = user.username;
  }

  // --- Logout Button ---
  document.getElementById("logout-btn").addEventListener("click", () => {
    clearAuth();
    window.location.href = "/";
  });

  // --- Add Task Form ---
  document.getElementById("add-task-form").addEventListener("submit", onAddTask);

  // --- Filter Buttons ---
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      loadTasks();
    });
  });

  // --- Priority Filter ---
  document.getElementById("filter-priority").addEventListener("change", () => {
    loadTasks();
  });

  // --- Modal Close ---
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-cancel").addEventListener("click", closeModal);
  document.getElementById("edit-modal").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeModal();
  });

  // --- Edit Task Form ---
  document.getElementById("edit-task-form").addEventListener("submit", onEditTask);

  // Load tasks on page load
  loadTasks();
}

// ============================================
// TASK OPERATIONS
// ============================================

/**
 * Fetch and render tasks from the server.
 */
async function loadTasks() {
  const tasksList = document.getElementById("tasks-list");
  const emptyState = document.getElementById("empty-state");
  const loadingState = document.getElementById("loading-state");

  // Show loading
  tasksList.innerHTML = "";
  emptyState.style.display = "none";
  loadingState.style.display = "block";

  // Get current filters
  const activeFilter = document.querySelector(".filter-btn.active");
  const statusFilter = activeFilter ? activeFilter.dataset.status : "all";
  const priorityFilter = document.getElementById("filter-priority").value;

  // Build query string
  const params = new URLSearchParams();
  if (statusFilter !== "all") params.append("status", statusFilter);
  if (priorityFilter) params.append("priority", priorityFilter);

  const queryString = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await api(`/tasks${queryString}`);

    loadingState.style.display = "none";

    if (data.tasks.length === 0) {
      emptyState.style.display = "block";
      // Update empty state message based on filters
      if (statusFilter !== "all" || priorityFilter) {
        emptyState.querySelector("h3").textContent = "No matching tasks";
        emptyState.querySelector("p").textContent = "Try changing your filters.";
      } else {
        emptyState.querySelector("h3").textContent = "No tasks yet";
        emptyState.querySelector("p").textContent = "Add your first task using the form above!";
      }
    } else {
      emptyState.style.display = "none";
      renderTasks(data.tasks);
    }

    updateStats();
  } catch (err) {
    loadingState.style.display = "none";
    tasksList.innerHTML = `<p style="color: var(--danger); text-align: center;">Error: ${err.message}</p>`;
  }
}

/**
 * Render an array of tasks into the DOM.
 */
function renderTasks(tasks) {
  const tasksList = document.getElementById("tasks-list");
  tasksList.innerHTML = "";

  tasks.forEach((task) => {
    const taskEl = createTaskElement(task);
    tasksList.appendChild(taskEl);
  });
}

/**
 * Create a single task DOM element.
 */
function createTaskElement(task) {
  const div = document.createElement("div");
  div.className = "task-item";
  div.dataset.taskId = task.id;

  // Determine badge CSS classes
  const priorityClass = `badge-${task.priority.toLowerCase()}`;
  const isCompleted = task.status === "completed";

  div.innerHTML = `
    <div class="task-left">
      <input
        type="checkbox"
        class="task-checkbox"
        ${isCompleted ? "checked" : ""}
        title="Mark as ${isCompleted ? "pending" : "completed"}"
      >
      <div class="task-content">
        <div class="task-title ${isCompleted ? "completed" : ""}">${escapeHtml(task.title)}</div>
        ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ""}
        <div class="task-meta">
          <span class="badge ${priorityClass}">${task.priority}</span>
          ${isCompleted ? '<span class="badge badge-status">Done</span>' : ""}
          <span class="task-date">${formatDate(task.created_at)}</span>
        </div>
      </div>
    </div>
    <div class="task-actions">
      <button class="btn btn-sm btn-secondary edit-task-btn" title="Edit task">✏️</button>
      <button class="btn btn-sm btn-danger delete-task-btn" title="Delete task">🗑️</button>
    </div>
  `;

  // --- Event: Toggle complete (checkbox) ---
  const checkbox = div.querySelector(".task-checkbox");
  checkbox.addEventListener("change", () => {
    toggleTaskStatus(task.id, checkbox.checked);
  });

  // --- Event: Edit button ---
  div.querySelector(".edit-task-btn").addEventListener("click", () => openEditModal(task));

  // --- Event: Delete button ---
  div.querySelector(".delete-task-btn").addEventListener("click", () => deleteTask(task.id));

  return div;
}

/**
 * Escape HTML to prevent XSS.
 */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Toggle a task between pending and completed.
 */
async function toggleTaskStatus(taskId, isCompleted) {
  try {
    await api(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify({ status: isCompleted ? "completed" : "pending" }),
    });
    loadTasks();
  } catch (err) {
    alert("Failed to update task: " + err.message);
    loadTasks(); // Reload to reset checkbox state
  }
}

/**
 * Handle the Add Task form submission.
 */
async function onAddTask(e) {
  e.preventDefault();
  clearErrors();

  const title = document.getElementById("task-title").value.trim();
  const description = document.getElementById("task-description").value.trim();
  const priority = document.getElementById("task-priority").value;

  const addBtn = document.getElementById("add-task-btn");
  setButtonLoading(addBtn, true);

  try {
    await api("/tasks", {
      method: "POST",
      body: JSON.stringify({ title, description: description || undefined, priority }),
    });

    // Clear the form
    document.getElementById("task-title").value = "";
    document.getElementById("task-description").value = "";
    document.getElementById("task-priority").value = "Medium";

    // Reload tasks
    loadTasks();
  } catch (err) {
    showError("task-error", err.message);
  } finally {
    setButtonLoading(addBtn, false);
  }
}

/**
 * Delete a task by ID.
 */
async function deleteTask(taskId) {
  if (!confirm("Are you sure you want to delete this task?")) {
    return;
  }

  try {
    await api(`/tasks/${taskId}`, { method: "DELETE" });
    loadTasks();
  } catch (err) {
    alert("Failed to delete task: " + err.message);
  }
}

// ============================================
// EDIT MODAL
// ============================================

/**
 * Open the edit modal and populate it with task data.
 */
function openEditModal(task) {
  document.getElementById("edit-task-id").value = task.id;
  document.getElementById("edit-task-title").value = task.title;
  document.getElementById("edit-task-description").value = task.description || "";
  document.getElementById("edit-task-status").value = task.status;
  document.getElementById("edit-task-priority").value = task.priority;

  document.getElementById("edit-error").textContent = "";
  document.getElementById("edit-modal").classList.add("active");
}

/**
 * Close the edit modal.
 */
function closeModal() {
  document.getElementById("edit-modal").classList.remove("active");
}

/**
 * Handle the Edit Task form submission.
 */
async function onEditTask(e) {
  e.preventDefault();
  clearErrors();

  const taskId = document.getElementById("edit-task-id").value;
  const title = document.getElementById("edit-task-title").value.trim();
  const description = document.getElementById("edit-task-description").value.trim();
  const status = document.getElementById("edit-task-status").value;
  const priority = document.getElementById("edit-task-priority").value;

  try {
    await api(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify({ title, description: description || undefined, status, priority }),
    });

    closeModal();
    loadTasks();
  } catch (err) {
    showError("edit-error", err.message);
  }
}

// ============================================
// STATISTICS
// ============================================

/**
 * Update the stats cards based on the currently displayed tasks.
 */
async function updateStats() {
  try {
    // Fetch ALL tasks (no filter) to get accurate stats
    const data = await api("/tasks");
    const tasks = data.tasks;

    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === "pending").length;
    const completed = tasks.filter((t) => t.status === "completed").length;

    document.getElementById("stat-total").textContent = total;
    document.getElementById("stat-pending").textContent = pending;
    document.getElementById("stat-completed").textContent = completed;
  } catch (err) {
    // Silently fail - stats are not critical
    console.error("Failed to load stats:", err);
  }
}
