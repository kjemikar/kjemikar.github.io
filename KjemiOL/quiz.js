"use strict";

const title = document.querySelector("#question-title");
const image = document.querySelector("#question-image");
const form = document.querySelector("#answer-form");
const choices = form.querySelector("fieldset");
const check = document.querySelector("#check-answer");
const feedback = document.querySelector("#feedback");
const next = document.querySelector("#next-question");
const retry = document.querySelector("#retry");

let questions = [];
let remaining = [];
let current;

function drawQuestion() {
    if (remaining.length === 0) {
        remaining = questions.filter((question) => question !== current);
        if (remaining.length === 0) remaining = [...questions];
    }
    const index = Math.floor(Math.random() * remaining.length);
    [current] = remaining.splice(index, 1);
}

async function showQuestion(moveFocus = false) {
    next.hidden = true;
    retry.hidden = true;
    form.hidden = true;
    image.hidden = true;
    title.hidden = true;
    feedback.textContent = "Lastar oppgåva …";

    try {
        image.src = current.image;
        await image.decode();
    } catch {
        feedback.textContent = "Kunne ikkje laste oppgåvebiletet.";
        retry.hidden = false;
        if (moveFocus) retry.focus();
        return;
    }

    title.textContent = `${current.year} · ${current.round}. runde · Oppgåve ${current.number}`;
    image.alt = `Oppgåve ${current.number} med svaralternativ A–D`;
    form.reset();
    choices.disabled = false;
    check.disabled = true;
    check.hidden = false;
    feedback.textContent = "";
    title.hidden = false;
    image.hidden = false;
    form.hidden = false;
    if (moveFocus) title.focus();
}

async function loadQuestions(moveFocus = false) {
    retry.hidden = true;
    feedback.textContent = "Lastar oppgåvene …";
    try {
        const response = await fetch("questions.json");
        if (!response.ok) throw new Error("Could not load questions");
        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) throw new Error("Empty quiz");
        questions = data;
    } catch {
        feedback.textContent = "Kunne ikkje laste oppgåvene.";
        retry.hidden = false;
        if (moveFocus) retry.focus();
        return;
    }

    drawQuestion();
    await showQuestion(moveFocus);
}

form.addEventListener("change", () => {
    check.disabled = false;
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (check.disabled) return;
    const answer = new FormData(form).get("answer");
    if (!answer) return;

    feedback.textContent = answer === current.answer
        ? `Rett! Svaret er ${current.answer}.`
        : `Du valde ${answer}. Rett svar er ${current.answer}.`;
    check.disabled = true;
    check.hidden = true;
    choices.disabled = true;
    next.hidden = false;
    next.focus();
});

next.addEventListener("click", () => {
    drawQuestion();
    void showQuestion(true);
});

retry.addEventListener("click", () => {
    if (current) {
        void showQuestion(true);
    } else {
        void loadQuestions(true);
    }
});

void loadQuestions();
