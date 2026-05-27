// --- Управление пользователями (localStorage) ---
let authMode = "login"; // 'login' или 'register'

function getUsers() {
    const users = localStorage.getItem("notesUsers");
    return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
    localStorage.setItem("notesUsers", JSON.stringify(users));
}

function register(login, password) {
    const users = getUsers();
    if (users.find(u => u.login === login)) {
        return { success: false, error: "Логин уже существует" };
    }
    users.push({ login, password });
    saveUsers(users);
    return { success: true };
}

function loginUser(login, password) {
    const users = getUsers();
    const user = users.find(u => u.login === login && u.password === password);
    if (user) {
        sessionStorage.setItem("notesAuth", "true");
        sessionStorage.setItem("notesUser", login);
        return { success: true };
    }
    return { success: false, error: "Неверный логин или пароль" };
}

function logout() {
    sessionStorage.removeItem("notesAuth");
    sessionStorage.removeItem("notesUser");
    document.getElementById("authContainer").style.display = "flex";
    document.getElementById("mainApp").style.display = "none";
    document.getElementById("loginInput").value = "";
    document.getElementById("passwordInput").value = "";
    authMode = "login";
    updateAuthUI();
}

function checkAuth() {
    const isLogged = sessionStorage.getItem("notesAuth");
    if (isLogged === "true") {
        const currentUser = sessionStorage.getItem("notesUser");
        document.getElementById("authContainer").style.display = "none";
        document.getElementById("mainApp").style.display = "block";
        document.getElementById("currentUser").innerText = currentUser || "гость";
        loadNotes();
        return true;
    }
    return false;
}

function updateAuthUI() {
    const title = document.getElementById("authTitle");
    const submitBtn = document.getElementById("submitAuthBtn");
    const toggleLink = document.getElementById("toggleLink");
    const toggleText = document.getElementById("toggleText");
    if (authMode === "login") {
        title.innerText = "🔐 Вход";
        submitBtn.innerText = "Войти";
        toggleText.innerText = "Нет аккаунта? ";
        toggleLink.innerText = "Зарегистрироваться";
    } else {
        title.innerText = "📝 Регистрация";
        submitBtn.innerText = "Зарегистрироваться";
        toggleText.innerText = "Уже есть аккаунт? ";
        toggleLink.innerText = "Войти";
    }
    document.getElementById("authError").innerText = "";
}

function handleAuthSubmit() {
    const login = document.getElementById("loginInput").value.trim();
    const password = document.getElementById("passwordInput").value.trim();
    const errorDiv = document.getElementById("authError");
    if (!login || !password) {
        errorDiv.innerText = "Заполните логин и пароль";
        return;
    }
    if (authMode === "login") {
        const result = loginUser(login, password);
        if (result.success) {
            document.getElementById("authContainer").style.display = "none";
            document.getElementById("mainApp").style.display = "block";
            document.getElementById("currentUser").innerText = login;
            loadNotes();
        } else {
            errorDiv.innerText = result.error;
        }
    } else {
        const result = register(login, password);
        if (result.success) {
            errorDiv.innerText = "Регистрация успешна! Теперь войдите.";
            authMode = "login";
            updateAuthUI();
            document.getElementById("loginInput").value = "";
            document.getElementById("passwordInput").value = "";
        } else {
            errorDiv.innerText = result.error;
        }
    }
}

// --- Переключение режимов ---
function toggleAuthMode() {
    authMode = authMode === "login" ? "register" : "login";
    updateAuthUI();
    document.getElementById("loginInput").value = "";
    document.getElementById("passwordInput").value = "";
    document.getElementById("authError").innerText = "";
}

// --- Инициализация ---
document.addEventListener("DOMContentLoaded", () => {
    if (!checkAuth()) {
        updateAuthUI();
        document.getElementById("submitAuthBtn").addEventListener("click", handleAuthSubmit);
        document.getElementById("toggleLink").addEventListener("click", toggleAuthMode);
        document.getElementById("passwordInput").addEventListener("keypress", (e) => {
            if (e.key === "Enter") handleAuthSubmit();
        });
        document.getElementById("loginInput").addEventListener("keypress", (e) => {
            if (e.key === "Enter") handleAuthSubmit();
        });
    }
    document.getElementById("logoutBtn")?.addEventListener("click", logout);
});

// --- API заметок (полностью без изменений) ---
const apiUrl = "/api/notes";

async function loadNotes() {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Ошибка загрузки");
        const notes = await response.json();
        const grid = document.getElementById("notesGrid");
        if (!notes.length) {
            grid.innerHTML = `<div class="empty">📭 Нет заметок. Добавьте первую!</div>`;
            return;
        }
        grid.innerHTML = "";
        for (const note of notes) {
            const card = document.createElement("div");
            card.className = "note-card";

            let priorityClass = "priority-" + note.priority;
            let priorityText = { Low: "🟢 Низкий", Normal: "🟡 Обычный", High: "🔴 Высокий" }[note.priority] || note.priority;
            let statusClass = "status-" + note.status;
            let statusText = { New: "🆕 Новая", InProgress: "⏳ В работе", Done: "✅ Выполнено" }[note.status] || note.status;

            card.innerHTML = `
                <div class="card-header">
                    <span class="note-title">${escapeHtml(note.title)}</span>
                    <span class="priority-badge ${priorityClass}">${priorityText}</span>
                </div>
                <div class="note-content">${escapeHtml(note.content.length > 150 ? note.content.slice(0,150)+"…" : note.content)}</div>
                <div class="note-meta">
                    <span>📅 ${new Date(note.createdAt).toLocaleDateString()}</span>
                    <span class="status ${statusClass}">${statusText}</span>
                </div>
                <div class="card-actions">
                    <button class="btn-icon" data-id="${note.id}" data-action="status">↻ Статус</button>
                    <button class="btn-icon btn-delete" data-id="${note.id}" data-action="delete">🗑 Удалить</button>
                </div>
            `;
            grid.appendChild(card);
        }
        document.querySelectorAll("[data-action='status']").forEach(btn => {
            btn.removeEventListener("click", statusHandler);
            btn.addEventListener("click", statusHandler);
        });
        document.querySelectorAll("[data-action='delete']").forEach(btn => {
            btn.removeEventListener("click", deleteHandler);
            btn.addEventListener("click", deleteHandler);
        });
    } catch (err) {
        console.error("Ошибка загрузки заметок", err);
        document.getElementById("notesGrid").innerHTML = `<div class="empty">⚠️ Не удалось загрузить заметки</div>`;
    }
}

function statusHandler(e) {
    const id = e.currentTarget.getAttribute("data-id");
    changeStatus(id);
}
function deleteHandler(e) {
    const id = e.currentTarget.getAttribute("data-id");
    deleteNote(id);
}

async function createNote() {
    const title = document.getElementById("title").value.trim();
    const content = document.getElementById("content").value.trim();
    const priority = document.getElementById("priority").value;
    if (!title || !content) {
        alert("✏️ Заполните заголовок и содержание заметки");
        return;
    }
    const newNote = { title, content, priority };
    const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newNote)
    });
    if (response.ok) {
        document.getElementById("title").value = "";
        document.getElementById("content").value = "";
        await loadNotes();
    } else {
        alert("Ошибка при создании заметки");
    }
}

async function changeStatus(id) {
    let newStatus = prompt("Изменить статус:\nВведите: New, InProgress, Done", "InProgress");
    if (!newStatus) return;
    if (!["New", "InProgress", "Done"].includes(newStatus)) {
        alert("Статус должен быть: New, InProgress или Done");
        return;
    }
    const res = await fetch(`${apiUrl}/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStatus)
    });
    if (res.ok) await loadNotes();
    else alert("Ошибка изменения статуса");
}

async function deleteNote(id) {
    if (!confirm("Удалить заметку навсегда?")) return;
    const res = await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
    if (res.ok) await loadNotes();
    else alert("Ошибка удаления");
}

function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}