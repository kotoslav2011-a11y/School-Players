
const API = "/api";

let users = [];
let rooms = [];

async function request(url, options = {}) {
    const response = await fetch(API + url, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        },
        ...options
    });

    if (!response.ok) {
        throw new Error("Помилка сервера: " + response.status);
    }

    if (response.status === 204) return null;

    return response.json();
}

function showPage(page) {
    document.querySelectorAll(".page").forEach(el =>
        el.classList.remove("active")
    );

    document.querySelectorAll(".nav-btn").forEach(el =>
        el.classList.remove("active")
    );

    document.getElementById(page).classList.add("active");

    const button = document.querySelector(`[data-page="${page}"]`);
    if (button) button.classList.add("active");

    const titles = {
        home: "Головна",
        players: "Гравці",
        ranking: "Рейтинг",
        rooms: "Кімнати",
        messages: "Повідомлення",
        profile: "Мій профіль"
    };

    document.getElementById("page-title").textContent = titles[page];

    if (page === "players") renderPlayers();
    if (page === "ranking") renderRanking();
    if (page === "rooms") renderRooms();
}

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () =>
        showPage(button.dataset.page)
    );
});

async function loadData() {
    try {
        users = await request("/users");
        rooms = await request("/rooms");

        document.getElementById("total-players").textContent = users.length;
        document.getElementById("total-rooms").textContent = rooms.length;

        const ranking = [...users].sort((a, b) =>
            (b.points || 0) - (a.points || 0)
        );

        document.getElementById("top-player").textContent =
            ranking.length ? ranking[0].displayName || ranking[0].username : "—";

        renderPlayers();
        renderRanking();
        renderRooms();
        renderHomeRanking();

    } catch (error) {
        console.error(error);
        alert("Не вдалося підключитися до сервера. Перевір запуск Java.");
    }
}

function renderPlayers() {
    const container = document.getElementById("players-list");
    if (!container) return;

    const search = document.getElementById("player-search").value.toLowerCase();

    const filtered = users.filter(user =>
        (user.displayName || user.username || "")
            .toLowerCase().includes(search)
    );

    container.innerHTML = filtered.map(user => `
        <div class="player-card">
            <img class="avatar"
                 src="${escapeHtml(user.avatarUrl || "")}"
                 onerror="this.style.display='none'">
            <h3>${escapeHtml(user.displayName || user.username)}</h3>
            <p>Клас: ${escapeHtml(user.className || "Не вказано")}</p>
            <p>⭐ ${user.points || 0} балів</p>
            <button class="primary-btn" onclick="viewPlayer(${user.id})">
                Профіль
            </button>
        </div>
    `).join("") || "<p>Гравців поки немає.</p>";
}

function renderHomeRanking() {
    const container = document.getElementById("home-ranking");

    const top = [...users]
        .sort((a, b) => (b.points || 0) - (a.points || 0))
        .slice(0, 3);

    container.innerHTML = top.map(user => `
        <div class="player-card">
            <h3>${escapeHtml(user.displayName || user.username)}</h3>
            <p>⭐ ${user.points || 0} балів</p>
        </div>
    `).join("") || "<p>Поки немає гравців.</p>";
}

function renderRanking() {
    const container = document.getElementById("ranking-list");

    const sorted = [...users].sort((a, b) =>
        (b.points || 0) - (a.points || 0)
    );

    container.innerHTML = sorted.map((user, index) => `
        <div class="ranking-row">
            <span>#${index + 1} ${escapeHtml(user.displayName || user.username)}</span>
            <strong>⭐ ${user.points || 0}</strong>
        </div>
    `).join("") || "<p>Рейтинг порожній.</p>";
}

function renderRooms() {
    const container = document.getElementById("rooms-list");

    container.innerHTML = rooms.map(room => `
        <div class="room-card">
            <h3>🎮 ${escapeHtml(room.name)}</h3>
            <p>Гра: ${escapeHtml(room.gameName || "Не вказано")}</p>
            <p>${escapeHtml(room.description || "")}</p>
            <p>Власник ID: ${room.ownerId ?? "—"}</p>
        </div>
    `).join("") || "<p>Кімнат поки немає.</p>";
}

function openUserForm() {
    document.getElementById("user-form").classList.remove("hidden");
}

function closeUserForm() {
    document.getElementById("user-form").classList.add("hidden");
}

async function createUser() {
    const user = {
        username: document.getElementById("new-username").value.trim(),
        displayName: document.getElementById("new-name").value.trim(),
        className: document.getElementById("new-class").value.trim(),
        avatarUrl: document.getElementById("new-avatar").value.trim(),
        description: document.getElementById("new-description").value.trim(),
        points: 0
    };

    if (!user.username || !user.displayName) {
        alert("Вкажи логін та ім'я!");
        return;
    }

    try {
        await request("/users", {
            method: "POST",
            body: JSON.stringify(user)
        });

        closeUserForm();
        await loadData();
        alert("Профіль створено!");
    } catch (error) {
        alert("Не вдалося створити профіль: " + error.message);
    }
}

async function viewPlayer(id) {
    try {
        const user = await request("/users/" + id);
        const details = document.getElementById("profile-details");

        details.classList.remove("hidden");
        details.innerHTML = `
            <h2>${escapeHtml(user.displayName || user.username)}</h2>
            <p>Логін: ${escapeHtml(user.username)}</p>
            <p>Клас: ${escapeHtml(user.className || "Не вказано")}</p>
            <p>Про себе: ${escapeHtml(user.description || "Немає опису")}</p>
            <p>Рейтинг: ${user.points || 0}</p>
        `;

        details.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        alert(error.message);
    }
}

function openRoomForm() {
    document.getElementById("room-form").classList.remove("hidden");
}

function closeRoomForm() {
    document.getElementById("room-form").classList.add("hidden");
}

async function createRoom() {
    const room = {
        name: document.getElementById("room-name").value.trim(),
        gameName: document.getElementById("room-game").value.trim(),
        description: document.getElementById("room-description").value.trim(),
        ownerId: Number(document.getElementById("room-owner").value)
    };

    if (!room.name || !room.gameName || !room.ownerId) {
        alert("Заповни назву, гру та ID власника!");
        return;
    }

    try {
        await request("/rooms", {
            method: "POST",
            body: JSON.stringify(room)
        });

        closeRoomForm();
        await loadData();
        alert("Кімнату створено!");
    } catch (error) {
        alert(error.message);
    }
}

async function sendMessage() {
    const message = {
        senderId: Number(document.getElementById("sender-id").value),
        receiverId: Number(document.getElementById("receiver-id").value),
        content: document.getElementById("message-content").value.trim()
    };

    if (!message.senderId || !message.receiverId || !message.content) {
        alert("Заповни всі поля!");
        return;
    }

    try {
        await request("/messages", {
            method: "POST",
            body: JSON.stringify(message)
        });

        document.getElementById("message-content").value = "";
        alert("Повідомлення відправлено!");
    } catch (error) {
        alert(error.message);
    }
}

async function showMyProfile() {
    const id = document.getElementById("my-profile-id").value;

    try {
        const user = await request("/users/" + id);

        document.getElementById("my-profile-details").innerHTML = `
            <h3>${escapeHtml(user.displayName || user.username)}</h3>
            <p>Клас: ${escapeHtml(user.className || "Не вказано")}</p>
            <p>Опис: ${escapeHtml(user.description || "Немає опису")}</p>
            <p>⭐ ${user.points || 0}</p>
        `;
    } catch (error) {
        alert("Профіль не знайдено.");
    }
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

loadData();
