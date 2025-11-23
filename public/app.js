// public/app.js

// If backend is same origin (local express), keep empty string.
// If hosting frontend separately, set API_BASE to your backend URL.
const API_BASE = "";

// ELEMENTS
const tabStudentAuth = document.getElementById("tab-student-auth");
const tabAdminAuth = document.getElementById("tab-admin-auth");
const tabStudentDashboard = document.getElementById("tab-student-dashboard");
const tabAdminDashboard = document.getElementById("tab-admin-dashboard");

const authSection = document.getElementById("auth-section");
const studentAuthDiv = document.getElementById("student-auth");
const adminAuthDiv = document.getElementById("admin-auth");
const studentDashboardDiv = document.getElementById("student-dashboard");
const adminDashboardDiv = document.getElementById("admin-dashboard");

const toastEl = document.getElementById("toast");

// Forms
const studentRegisterForm = document.getElementById("student-register-form");
const studentLoginForm = document.getElementById("student-login-form");
const adminRegisterForm = document.getElementById("admin-register-form");
const adminLoginForm = document.getElementById("admin-login-form");

const complaintForm = document.getElementById("complaint-form");
const myComplaintsDiv = document.getElementById("my-complaints");
const studentLogoutBtn = document.getElementById("student-logout");
const studentNotificationsDiv = document.getElementById("student-notifications");

const studentChatComplaintSelect = document.getElementById(
  "student-chat-complaint-select"
);
const studentChatMessagesDiv = document.getElementById(
  "student-chat-messages"
);
const studentChatForm = document.getElementById("student-chat-form");
const studentChatInput = document.getElementById("student-chat-input");

const adminLogoutBtn = document.getElementById("admin-logout");
const adminFilterStatus = document.getElementById("admin-filter-status");
const adminFilterCategory = document.getElementById("admin-filter-category");
const adminFilterPriority = document.getElementById("admin-filter-priority");
const adminFilterMy = document.getElementById("admin-filter-my");
const adminFilterApplyBtn = document.getElementById("admin-filter-apply");
const adminComplaintsDiv = document.getElementById("admin-complaints");
const adminAnalyticsDiv = document.getElementById("admin-analytics");

const adminChatComplaintSelect = document.getElementById(
  "admin-chat-complaint-select"
);
const adminChatMessagesDiv = document.getElementById("admin-chat-messages");
const adminChatForm = document.getElementById("admin-chat-form");
const adminChatInput = document.getElementById("admin-chat-input");

// STATE
let currentUser = null;
let token = null;
let myComplaintsCache = [];
let adminComplaintsCache = [];

/* ========== Helpers ========== */

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  setTimeout(() => toastEl.classList.add("hidden"), 2600);
}

function setAuthState(userData, jwtToken) {
  currentUser = userData;
  token = jwtToken;
  if (userData && jwtToken) {
    localStorage.setItem("hostelhub_user", JSON.stringify(userData));
    localStorage.setItem("hostelhub_token", jwtToken);
  } else {
    localStorage.removeItem("hostelhub_user");
    localStorage.removeItem("hostelhub_token");
  }
}

function loadAuthState() {
  try {
    const u = localStorage.getItem("hostelhub_user");
    const t = localStorage.getItem("hostelhub_token");
    if (u && t) {
      currentUser = JSON.parse(u);
      token = t;
    }
  } catch (e) {
    currentUser = null;
    token = null;
  }
}

async function apiFetch(url, options = {}) {
  const headers = options.headers || {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(API_BASE + url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = "Request failed";
    try {
      const data = await res.json();
      msg = data.message || msg;
    } catch (_) {}
    throw new Error(msg);
  }

  try {
    return await res.json();
  } catch (_) {
    return {};
  }
}

/* ========== Tabs / View Switching ========== */

function showStudentAuth() {
  tabStudentAuth.classList.add("active");
  tabAdminAuth.classList.remove("active");
  tabStudentDashboard.classList.add("hidden");
  tabAdminDashboard.classList.add("hidden");

  authSection.classList.remove("hidden");
  studentAuthDiv.classList.remove("hidden");
  adminAuthDiv.classList.add("hidden");
  studentDashboardDiv.classList.add("hidden");
  adminDashboardDiv.classList.add("hidden");
}

function showAdminAuth() {
  tabAdminAuth.classList.add("active");
  tabStudentAuth.classList.remove("active");
  tabStudentDashboard.classList.add("hidden");
  tabAdminDashboard.classList.add("hidden");

  authSection.classList.remove("hidden");
  adminAuthDiv.classList.remove("hidden");
  studentAuthDiv.classList.add("hidden");
  studentDashboardDiv.classList.add("hidden");
  adminDashboardDiv.classList.add("hidden");
}

function showStudentDashboard() {
  tabStudentDashboard.classList.remove("hidden");
  tabAdminDashboard.classList.add("hidden");
  tabStudentDashboard.classList.add("active");
  tabStudentAuth.classList.remove("active");
  tabAdminAuth.classList.remove("active");

  authSection.classList.add("hidden");
  studentDashboardDiv.classList.remove("hidden");
  adminDashboardDiv.classList.add("hidden");
}

function showAdminDashboard() {
  tabAdminDashboard.classList.remove("hidden");
  tabStudentDashboard.classList.add("hidden");
  tabAdminDashboard.classList.add("active");
  tabStudentAuth.classList.remove("active");
  tabAdminAuth.classList.remove("active");

  authSection.classList.add("hidden");
  adminDashboardDiv.classList.remove("hidden");
  studentDashboardDiv.classList.add("hidden");
}

// tab events
tabStudentAuth.addEventListener("click", showStudentAuth);
tabAdminAuth.addEventListener("click", showAdminAuth);
tabStudentDashboard.addEventListener("click", showStudentDashboard);
tabAdminDashboard.addEventListener("click", showAdminDashboard);

/* ========== Student Auth ========== */

studentRegisterForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document
    .getElementById("student-register-name")
    .value.trim();
  const email = document
    .getElementById("student-register-email")
    .value.trim();
  const password = document
    .getElementById("student-register-password")
    .value.trim();

  try {
    await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, role: "student" }),
    });
    showToast("Student registered. Now login.");
    studentRegisterForm.reset();
  } catch (err) {
    showToast(err.message);
  }
});

studentLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document
    .getElementById("student-login-email")
    .value.trim();
  const password = document
    .getElementById("student-login-password")
    .value.trim();

  try {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthState(data.user, data.token);
    if (currentUser.role !== "student") {
      showToast("This is not a student account");
      setAuthState(null, null);
      return;
    }
    showToast("Student logged in");
    await refreshStudentDashboard();
    showStudentDashboard();
  } catch (err) {
    showToast(err.message);
  }
});

/* ========== Admin Auth (with secret key) ========== */

adminRegisterForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document
    .getElementById("admin-register-name")
    .value.trim();
  const email = document
    .getElementById("admin-register-email")
    .value.trim();
  const password = document
    .getElementById("admin-register-password")
    .value.trim();
  const department = document.getElementById("admin-register-dept").value;
  const adminKey = document
    .getElementById("admin-register-key")
    .value.trim();

  try {
    await apiFetch("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
        role: "admin",
        department,
        adminKey,
      }),
    });
    showToast("Admin registered. Now login.");
    adminRegisterForm.reset();
  } catch (err) {
    showToast(err.message);
  }
});

adminLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document
    .getElementById("admin-login-email")
    .value.trim();
  const password = document
    .getElementById("admin-login-password")
    .value.trim();

  try {
    const data = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuthState(data.user, data.token);
    if (currentUser.role !== "admin") {
      showToast("This is not an admin account");
      setAuthState(null, null);
      return;
    }
    showToast("Admin logged in");
    await refreshAdminDashboard();
    showAdminDashboard();
  } catch (err) {
    showToast(err.message);
  }
});

/* ========== Logout ========== */

studentLogoutBtn.addEventListener("click", () => {
  setAuthState(null, null);
  myComplaintsCache = [];
  showStudentAuth();
});

adminLogoutBtn.addEventListener("click", () => {
  setAuthState(null, null);
  adminComplaintsCache = [];
  showAdminAuth();
});

/* ========== Student Dashboard ========= */

complaintForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("complaint-title").value.trim();
  const description = document
    .getElementById("complaint-description")
    .value.trim();
  const category = document.getElementById("complaint-category").value;
  const priority = document.getElementById("complaint-priority").value;
  const imageInput = document.getElementById("complaint-image");

  const formData = new FormData();
  formData.append("title", title);
  formData.append("description", description);
  formData.append("category", category);
  formData.append("priority", priority);
  if (imageInput.files[0]) {
    formData.append("image", imageInput.files[0]);
  }

  try {
    await apiFetch("/api/complaints", {
      method: "POST",
      body: formData,
    });
    showToast("Complaint submitted");
    complaintForm.reset();
    await refreshStudentComplaints();
  } catch (err) {
    showToast(err.message);
  }
});

async function refreshStudentComplaints() {
  try {
    const complaints = await apiFetch("/api/complaints/my");
    myComplaintsCache = complaints;
    renderStudentComplaints();
    refreshStudentChatComplaintOptions();
  } catch (err) {
    showToast(err.message);
  }
}

function renderStudentComplaints() {
  myComplaintsDiv.innerHTML = "";
  if (myComplaintsCache.length === 0) {
    myComplaintsDiv.textContent = "No complaints yet.";
    return;
  }

  myComplaintsCache.forEach((c) => {
    const div = document.createElement("div");
    div.className = "complaint-card";

    const statusClass =
      c.status === "OPEN"
        ? "status-open"
        : c.status === "IN_PROGRESS"
        ? "status-inprogress"
        : "status-resolved";

    div.innerHTML = `
      <div><strong>${c.title}</strong></div>
      <div class="complaint-meta">
        Category: ${c.category} | Priority: ${c.priority} |
        <span class="${statusClass}">${c.status}</span><br>
        Created: ${new Date(c.created_at).toLocaleString()}
        ${
          c.image_path
            ? `<br><a href="${c.image_path}" target="_blank">View Image</a>`
            : ""
        }
      </div>
    `;
    myComplaintsDiv.appendChild(div);
  });
}

async function refreshStudentNotifications() {
  try {
    const notifs = await apiFetch("/api/notifications");
    studentNotificationsDiv.innerHTML = "";
    if (notifs.length === 0) {
      studentNotificationsDiv.textContent = "No notifications.";
      return;
    }
    notifs.forEach((n) => {
      const div = document.createElement("div");
      div.className = "notification";
      div.textContent = `${new Date(n.created_at).toLocaleString()} - ${
        n.message
      }`;
      studentNotificationsDiv.appendChild(div);
    });
  } catch (_) {
    // ignore silently
  }
}

function refreshStudentChatComplaintOptions() {
  studentChatComplaintSelect.innerHTML =
    '<option value="">Select a complaint to open chat</option>';
  myComplaintsCache.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.title} (${c.status})`;
    studentChatComplaintSelect.appendChild(opt);
  });
}

studentChatComplaintSelect.addEventListener("change", async () => {
  const id = studentChatComplaintSelect.value;
  if (!id) {
    studentChatMessagesDiv.innerHTML = "";
    return;
  }
  await loadComments(id, "student");
});

studentChatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = studentChatComplaintSelect.value;
  if (!id) {
    showToast("Select a complaint first");
    return;
  }
  const message = studentChatInput.value.trim();
  if (!message) return;

  try {
    await apiFetch(`/api/complaints/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    studentChatInput.value = "";
    await loadComments(id, "student");
  } catch (err) {
    showToast(err.message);
  }
});

/* ========== Admin Dashboard ========= */

adminFilterApplyBtn.addEventListener("click", async () => {
  await refreshAdminComplaints();
});

async function refreshAdminComplaints() {
  try {
    let url = "/api/admin/complaints?";
    const params = [];
    const status = adminFilterStatus.value;
    const category = adminFilterCategory.value;
    const priority = adminFilterPriority.value;
    if (status) params.push(`status=${encodeURIComponent(status)}`);
    if (category) params.push(`category=${encodeURIComponent(category)}`);
    if (priority) params.push(`priority=${encodeURIComponent(priority)}`);
    if (adminFilterMy.checked) params.push("my=true");
    url += params.join("&");

    const complaints = await apiFetch(url);
    adminComplaintsCache = complaints;
    renderAdminComplaints();
    refreshAdminChatComplaintOptions();
  } catch (err) {
    showToast(err.message);
  }
}

function renderAdminComplaints() {
  adminComplaintsDiv.innerHTML = "";
  if (adminComplaintsCache.length === 0) {
    adminComplaintsDiv.textContent = "No complaints found.";
    return;
  }

  adminComplaintsCache.forEach((c) => {
    const div = document.createElement("div");
    div.className = "complaint-card";

    const statusClass =
      c.status === "OPEN"
        ? "status-open"
        : c.status === "IN_PROGRESS"
        ? "status-inprogress"
        : "status-resolved";

    div.innerHTML = `
      <div><strong>${c.title}</strong> – by ${c.student_name}</div>
      <div class="complaint-meta">
        Category: ${c.category} | Priority: ${c.priority} |
        <span class="${statusClass}">${c.status}</span><br>
        Created: ${new Date(c.created_at).toLocaleString()}
        ${
          c.assigned_admin_id
            ? `<br>Assigned Admin ID: ${c.assigned_admin_id}`
            : ""
        }
        ${
          c.image_path
            ? `<br><a href="${c.image_path}" target="_blank">View Image</a>`
            : ""
        }
      </div>
    `;

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "complaint-actions";

    const statusSelect = document.createElement("select");
    ["OPEN", "IN_PROGRESS", "RESOLVED"].forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s.replace("_", " ");
      if (c.status === s) opt.selected = true;
      statusSelect.appendChild(opt);
    });

    const statusBtn = document.createElement("button");
    statusBtn.textContent = "Update Status";
    statusBtn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/admin/complaints/${c.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: statusSelect.value }),
        });
        showToast("Status updated");
        await refreshAdminComplaints();
      } catch (err) {
        showToast(err.message);
      }
    });

    actionsDiv.appendChild(statusSelect);
    actionsDiv.appendChild(statusBtn);

    div.appendChild(actionsDiv);
    adminComplaintsDiv.appendChild(div);
  });
}

function refreshAdminChatComplaintOptions() {
  adminChatComplaintSelect.innerHTML =
    '<option value="">Select a complaint</option>';
  adminComplaintsCache.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.title} (${c.status})`;
    adminChatComplaintSelect.appendChild(opt);
  });
}

adminChatComplaintSelect.addEventListener("change", async () => {
  const id = adminChatComplaintSelect.value;
  if (!id) {
    adminChatMessagesDiv.innerHTML = "";
    return;
  }
  await loadComments(id, "admin");
});

adminChatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = adminChatComplaintSelect.value;
  if (!id) {
    showToast("Select a complaint first");
    return;
  }
  const message = adminChatInput.value.trim();
  if (!message) return;
  try {
    await apiFetch(`/api/complaints/${id}/comments`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
    adminChatInput.value = "";
    await loadComments(id, "admin");
  } catch (err) {
    showToast(err.message);
  }
});

async function refreshAdminAnalytics() {
  try {
    const stats = await apiFetch("/api/admin/stats");
    const { issuesByCategory, avgResolutionHours, statusCounts } = stats;

    adminAnalyticsDiv.innerHTML = "";

    const catDiv = document.createElement("div");
    catDiv.innerHTML = "<strong>Issues by Category:</strong>";
    if (issuesByCategory.length === 0) {
      catDiv.innerHTML += "<br>None yet.";
    } else {
      const ul = document.createElement("ul");
      issuesByCategory.forEach((row) => {
        const li = document.createElement("li");
        li.textContent = `${row.category}: ${row.count}`;
        ul.appendChild(li);
      });
      catDiv.appendChild(ul);
    }

    const avgDiv = document.createElement("div");
    avgDiv.innerHTML = `<strong>Average Resolution Time:</strong> ${avgResolutionHours.toFixed(
      2
    )} hours`;

    const statusDiv = document.createElement("div");
    statusDiv.innerHTML = "<strong>Counts by Status:</strong>";
    if (statusCounts.length === 0) {
      statusDiv.innerHTML += "<br>None yet.";
    } else {
      const ul2 = document.createElement("ul");
      statusCounts.forEach((row) => {
        const li = document.createElement("li");
        li.textContent = `${row.status}: ${row.count}`;
        ul2.appendChild(li);
      });
      statusDiv.appendChild(ul2);
    }

    adminAnalyticsDiv.appendChild(catDiv);
    adminAnalyticsDiv.appendChild(avgDiv);
    adminAnalyticsDiv.appendChild(statusDiv);
  } catch (err) {
    adminAnalyticsDiv.textContent = "Failed to load analytics";
  }
}

/* ========== Comments loader (shared) ========= */

async function loadComments(complaintId, mode) {
  try {
    const comments = await apiFetch(
      `/api/complaints/${complaintId}/comments`
    );
    const targetDiv =
      mode === "student" ? studentChatMessagesDiv : adminChatMessagesDiv;
    targetDiv.innerHTML = "";
    if (comments.length === 0) {
      targetDiv.textContent = "No messages yet.";
      return;
    }
    comments.forEach((c) => {
      const div = document.createElement("div");
      div.className = "chat-message";
      div.innerHTML = `
        <span class="from">[${c.user_role}] ${c.user_name}:</span>
        <span class="text"> ${c.message}</span>
        <span class="time">${new Date(
          c.created_at
        ).toLocaleString()}</span>
      `;
      targetDiv.appendChild(div);
    });
    targetDiv.scrollTop = targetDiv.scrollHeight;
  } catch (err) {
    showToast(err.message);
  }
}

/* ========== Dashboard Refresh Helpers ========== */

async function refreshStudentDashboard() {
  await refreshStudentComplaints();
  await refreshStudentNotifications();
}

async function refreshAdminDashboard() {
  await refreshAdminComplaints();
  await refreshAdminAnalytics();
}

/* ========== Init ========== */

(async function init() {
  loadAuthState();
  if (!currentUser) {
    showStudentAuth();
    return;
  }

  try {
    await apiFetch("/api/health");
  } catch (_) {
    showToast("Backend not reachable");
  }

  if (currentUser.role === "student") {
    await refreshStudentDashboard();
    showStudentDashboard();
  } else if (currentUser.role === "admin") {
    await refreshAdminDashboard();
    showAdminDashboard();
  } else {
    setAuthState(null, null);
    showStudentAuth();
  }
})();
