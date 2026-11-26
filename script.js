const $ = (id) => document.getElementById(id);

function pad(number) {
    return String(number).padStart(2, "0");
}

function formatTime(date, zone) {
    return new Intl.DateTimeFormat("ru-RU", {
        timeZone: zone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    }).format(date);
}

function formatDate(date, zone) {
    return new Intl.DateTimeFormat("ru-RU", {
        timeZone: zone,
        weekday: "short",
        day: "2-digit",
        month: "short"
    }).format(date);
}

document.querySelectorAll(".tab").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".tab").forEach(tab => {
            tab.classList.remove("active");
        });

        document.querySelectorAll(".tab-content").forEach(content => {
            content.classList.remove("active");
        });

        button.classList.add("active");

        $(button.dataset.tab).classList.add("active");

    });

});

const localZone =
    Intl.DateTimeFormat().resolvedOptions().timeZone;

$("localZone").textContent =
    "Ваш часовой пояс: " + localZone;

function updateClock() {

    const now = new Date();

    $("digitalClock").textContent =
        formatTime(now, localZone);

    $("todayDate").textContent =
        new Intl.DateTimeFormat("ru-RU", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }).format(now);

    drawAnalogClock(now);

    updateWorldTime(now);

    checkAlarms(now);
}

setInterval(updateClock, 1000);

const canvas = $("analogClock");
const ctx = canvas.getContext("2d");

function drawAnalogClock(now) {

    const width = canvas.width;
    const height = canvas.height;

    const centerX = width / 2;
    const centerY = height / 2;

    const radius = width * 0.43;

    ctx.clearRect(0, 0, width, height);

    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        radius + 10,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#10182a";
    ctx.fill();

    ctx.strokeStyle = "#354565";
    ctx.lineWidth = 3;
    ctx.stroke();

    for (let i = 0; i < 60; i++) {

        const angle =
            i * Math.PI / 30 - Math.PI / 2;

        const major = i % 5 === 0;

        const startX =
            centerX + Math.cos(angle) *
            (radius - (major ? 17 : 10));

        const startY =
            centerY + Math.sin(angle) *
            (radius - (major ? 17 : 10));

        const endX =
            centerX + Math.cos(angle) *
            (radius - 3);

        const endY =
            centerY + Math.sin(angle) *
            (radius - 3);

        ctx.beginPath();

        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);

        ctx.strokeStyle =
            major ? "#ffffff" : "#566583";

        ctx.lineWidth = major ? 3 : 1;

        ctx.stroke();
    }

    for (let i = 1; i <= 12; i++) {

        const angle =
            i * Math.PI / 6 - Math.PI / 2;

        const x =
            centerX + Math.cos(angle) * (radius - 30);

        const y =
            centerY + Math.sin(angle) * (radius - 30);

        ctx.fillStyle = "#ffffff";

        ctx.font = "bold 17px Arial";

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(i, x, y);
    }

    const hours =
        now.getHours() % 12 +
        now.getMinutes() / 60;

    const minutes =
        now.getMinutes() +
        now.getSeconds() / 60;

    const seconds = now.getSeconds();

    drawHand(
        hours,
        12,
        radius * 0.48,
        7,
        "#ffffff"
    );

    drawHand(
        minutes,
        60,
        radius * 0.68,
        4,
        "#7c8cff"
    );

    drawHand(
        seconds,
        60,
        radius * 0.78,
        2,
        "#55d6be"
    );

    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        6,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#55d6be";
    ctx.fill();
}

function drawHand(value, total, length, width, color) {

    const angle =
        value / total * Math.PI * 2 -
        Math.PI / 2;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.beginPath();

    ctx.moveTo(centerX, centerY);

    ctx.lineTo(
        centerX + Math.cos(angle) * length,
        centerY + Math.sin(angle) * length
    );

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";

    ctx.stroke();
}

const cities = [

    ["Бишкек", "Asia/Bishkek"],
    ["Москва", "Europe/Moscow"],
    ["Лондон", "Europe/London"],
    ["Нью-Йорк", "America/New_York"],
    ["Токио", "Asia/Tokyo"],
    ["Дубай", "Asia/Dubai"]

];

function updateWorldTime(now) {

    const worldGrid = $("worldGrid");

    worldGrid.innerHTML = "";

    cities.forEach(([city, zone]) => {

        const card = document.createElement("div");

        card.className = "world-card";

        card.innerHTML = `
            <div class="city">${city}</div>

            <div class="world-time">
                ${formatTime(now, zone)}
            </div>

            <div class="world-date">
                ${formatDate(now, zone)}
            </div>
        `;

        worldGrid.appendChild(card);

    });

}

const ALARM_KEY = "smartClockAlarms";

let alarms =
    JSON.parse(localStorage.getItem(ALARM_KEY) || "[]");

let triggeredAlarms = new Set();

function saveAlarms() {

    localStorage.setItem(
        ALARM_KEY,
        JSON.stringify(alarms)
    );

    renderAlarms();
}

function renderAlarms() {

    const list = $("alarmList");

    if (alarms.length === 0) {

        list.innerHTML = "Пока будильников нет";

        return;
    }

    list.innerHTML = "";

    alarms.forEach(alarm => {

        const item = document.createElement("div");

        item.className = "list-item";

        item.innerHTML = `
            <div>
                <strong>${alarm.time}</strong>

                <p>${alarm.label || "Будильник"}</p>
            </div>

            <button
                class="delete-btn"
                onclick="deleteAlarm(${alarm.id})">

                Удалить

            </button>
        `;

        list.appendChild(item);

    });

}

$("alarmForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const time = $("alarmTime").value;

    const label = $("alarmLabel").value;

    const alarm = {

        id: Date.now(),

        time: time,

        label: label,

        enabled: true

    };

    alarms.push(alarm);

    saveAlarms();

    $("alarmLabel").value = "";

    alert("Будильник добавлен!");

});

function deleteAlarm(id) {

    alarms = alarms.filter(alarm => alarm.id !== id);

    saveAlarms();

}

function checkAlarms(now) {

    const currentTime =
        pad(now.getHours()) + ":" +
        pad(now.getMinutes());

    alarms.forEach(alarm => {

        const alarmKey =
            alarm.id + currentTime;

        if (
            alarm.enabled &&
            alarm.time === currentTime &&
            !triggeredAlarms.has(alarmKey)
        ) {

            triggeredAlarms.add(alarmKey);

            playSound();

            alert(
                "🔔 Будильник! " +
                (alarm.label || alarm.time)
            );

        }

    });

}

function playSound() {

    const AudioContext =
        window.AudioContext ||
        window.webkitAudioContext;

    if (!AudioContext) {
        return;
    }

    const audio = new AudioContext();

    const oscillator = audio.createOscillator();

    const gain = audio.createGain();

    oscillator.type = "sine";

    oscillator.frequency.value = 880;

    gain.gain.value = 0.2;

    oscillator.connect(gain);

    gain.connect(audio.destination);

    oscillator.start();

    oscillator.stop(audio.currentTime + 0.5);

}

let stopwatchRunning = false;

let stopwatchStart = 0;

let stopwatchElapsed = 0;

let stopwatchInterval;

function updateStopwatch() {

    let time = stopwatchElapsed;

    if (stopwatchRunning) {

        time += performance.now() - stopwatchStart;

    }

    const milliseconds = Math.floor(time);

    const minutes =
        Math.floor(milliseconds / 60000);

    const seconds =
        Math.floor(milliseconds / 1000) % 60;

    const centiseconds =
        Math.floor(milliseconds / 10) % 100;

    $("stopwatchDisplay").textContent =

        pad(minutes) + ":" +
        pad(seconds) + "." +
        pad(centiseconds);

}

$("swStart").addEventListener("click", function() {

    if (!stopwatchRunning) {

        stopwatchRunning = true;

        stopwatchStart = performance.now();

        stopwatchInterval =
            setInterval(updateStopwatch, 30);

        $("swStart").textContent = "Ⅱ Пауза";

        $("swLap").disabled = false;

    } else {

        stopwatchRunning = false;

        stopwatchElapsed +=
            performance.now() - stopwatchStart;

        clearInterval(stopwatchInterval);

        $("swStart").textContent = "▶ Продолжить";

    }

});

$("swReset").addEventListener("click", function() {

    stopwatchRunning = false;

    stopwatchElapsed = 0;

    clearInterval(stopwatchInterval);

    $("stopwatchDisplay").textContent = "00:00.00";

    $("swStart").textContent = "▶ Старт";

    $("swLap").disabled = true;

    $("lapList").innerHTML = "Круги появятся здесь";

});

let timerRunning = false;

let timerRemaining = 300000;

let timerEnd = 0;

let timerInterval;

function updateTimerDisplay() {

    const seconds = Math.ceil(timerRemaining / 1000);

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    $("timerDisplay").textContent =

        pad(minutes) + ":" +
        pad(remainingSeconds);

}

$("timerStart").addEventListener("click", function() {

    if (timerRunning) {
        return;
    }

    const minutes =
        Number($("timerMinutes").value) || 0;

    const seconds =
        Number($("timerSeconds").value) || 0;

    if (timerRemaining <= 0) {

        timerRemaining =
            (minutes * 60 + seconds) * 1000;

    }

    if (timerRemaining <= 0) {

        alert("Убакытты туура киргизиңиз!");

        return;
    }

    timerRunning = true;

    timerEnd = Date.now() + timerRemaining;

    timerInterval = setInterval(function() {

        timerRemaining = timerEnd - Date.now();

        if (timerRemaining <= 0) {

            timerRemaining = 0;

            timerRunning = false;

            clearInterval(timerInterval);

            playSound();

            alert("⏰ Время вышло!");

        }

        updateTimerDisplay();

    }, 100);

});

$("timerPause").addEventListener("click", function() {

    if (timerRunning) {

        timerRemaining =
            timerEnd - Date.now();

        timerRunning = false;

        clearInterval(timerInterval);

    }

});

$("timerReset").addEventListener("click", function() {

    timerRunning = false;

    clearInterval(timerInterval);

    const minutes =
        Number($("timerMinutes").value) || 0;

    const seconds =
        Number($("timerSeconds").value) || 0;

    timerRemaining =
        (minutes * 60 + seconds) * 1000;

    updateTimerDisplay();

});

renderAlarms();

updateClock();

updateStopwatch();

updateTimerDisplay();