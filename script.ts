type Zone = "left" | "middle" | "right";
type MessageType = "win" | "save";

const TOTAL_SHOTS = 5;
const ZONES: Zone[] = ["left", "middle", "right"];
type Difficulty = "easy" | "medium" | "hard";
const SAVE_CHANCE: Record<Difficulty, number> = {
    easy: 0.15,
    medium: 0.25,
    hard: 0.45
};

let shotsTaken = 0;
let goals = 0;
let locked = false;
let difficulty: Difficulty = "medium";

const ball = document.getElementById("ball") as HTMLElement;
const keeper = document.getElementById("keeper") as HTMLElement;
const message = document.getElementById("message") as HTMLElement;
const goalsEl = document.getElementById("goals") as HTMLElement;
const shotsLeftEl = document.getElementById("shots-left") as HTMLElement;
const bestEl = document.getElementById("best") as HTMLElement;
const historyEl = document.getElementById("history") as HTMLElement;
const restartBtn = document.getElementById("restart") as HTMLButtonElement;
const zoneButtons = document.querySelectorAll<HTMLButtonElement>(".zone");
const levelButtons = document.querySelectorAll<HTMLButtonElement>(".level");

let best = Number(localStorage.getItem("onfootBest")) || 0;
bestEl.textContent = String(best);

function keeperChoice(playerZone: Zone): Zone {
    if (Math.random() < SAVE_CHANCE[difficulty]) {
        return playerZone;
    }
    const otherZones = ZONES.filter(function (zone) {
        return zone !== playerZone;
    });
    return otherZones[Math.floor(Math.random() * otherZones.length)];
}

function setButtons(enabled: boolean): void {
    zoneButtons.forEach(function (button) {
        button.disabled = !enabled;
    });
}

function setLevelButtons(enabled: boolean): void {
    levelButtons.forEach(function (button) {
        button.disabled = !enabled;
    });
}

function chooseDifficulty(level: Difficulty): void {
    difficulty = level;
    levelButtons.forEach(function (button) {
        button.classList.toggle("active", button.dataset.level === level);
    });
}

function showMessage(text: string, type: MessageType): void {
    message.textContent = text;
    message.className = "message " + type;
}

function updateScore(): void {
    goalsEl.textContent = String(goals);
    shotsLeftEl.textContent = String(TOTAL_SHOTS - shotsTaken);
}

function shoot(playerZone: Zone): void {
    if (locked || shotsTaken >= TOTAL_SHOTS) {
        return;
    }

    locked = true;
    setButtons(false);
    setLevelButtons(false);
    shotsTaken++;

    const keeperZone = keeperChoice(playerZone);
    ball.className = "ball to-" + playerZone;
    keeper.className = "keeper at-" + keeperZone;

    setTimeout(function () {
        const span = document.createElement("span");

        if (playerZone === keeperZone) {
            showMessage("SAVED!", "save");
            span.textContent = "❌";
        } else {
            goals++;
            showMessage("GOAL!", "win");
            span.textContent = "⚽";
        }

        historyEl.appendChild(span);
        updateScore();
    }, 500);

    setTimeout(nextRound, 1500);
}

function nextRound(): void {
    ball.className = "ball";
    keeper.className = "keeper at-middle";
    message.textContent = "";

    if (shotsTaken >= TOTAL_SHOTS) {
        endGame();
    } else {
        locked = false;
        setButtons(true);
    }
}

function endGame(): void {
    let text = "Keep practising!";
    if (goals === TOTAL_SHOTS) {
        text = "Perfect! You are a legend!";
    } else if (goals >= 3) {
        text = "Nice shooting!";
    }

    showMessage(goals + " / " + TOTAL_SHOTS + " " + text, "win");

    if (goals > best) {
        best = goals;
        bestEl.textContent = String(best);
        localStorage.setItem("onfootBest", String(best));
    }

    restartBtn.classList.add("show");
}

function restartGame(): void {
    shotsTaken = 0;
    goals = 0;
    locked = false;
    historyEl.innerHTML = "";
    message.textContent = "";
    restartBtn.classList.remove("show");
    setLevelButtons(true);
    updateScore();
    setButtons(true);
}

zoneButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        shoot(button.dataset.zone as Zone);
    });
});

levelButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        chooseDifficulty(button.dataset.level as Difficulty);
    });
});

restartBtn.addEventListener("click", restartGame);

const infoBtn = document.getElementById("info-btn") as HTMLElement;
const popup = document.getElementById("popup") as HTMLElement;
const popupClose = document.getElementById("popup-close") as HTMLElement;

function openPopup(): void {
    popup.classList.add("show");
}

function closePopup(): void {
    popup.classList.remove("show");
}

infoBtn.addEventListener("click", openPopup);
popupClose.addEventListener("click", closePopup);

popup.addEventListener("click", function (event: MouseEvent) {
    if (event.target === popup) {
        closePopup();
    }
});

document.addEventListener("keydown", function (event: KeyboardEvent) {
    if (popup.classList.contains("show")) {
        if (event.key === "Escape") {
            closePopup();
        }
        return;
    }

    if (event.key === "ArrowLeft") {
        shoot("left");
    } else if (event.key === "ArrowUp") {
        shoot("middle");
    } else if (event.key === "ArrowRight") {
        shoot("right");
    }
});

updateScore();