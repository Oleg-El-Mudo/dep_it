/* ==========================================================================
   Деп IT 3.0 — точка входа
   --------------------------------------------------------------------------
   Собирает данные формы, вешает события и проигрывает сценарий генерации.
   Логика разнесена по модулям:
     generator.js    — сборка билетов (чистая логика),
     validation.js   — проверка ввода (чистая логика),
     slots.js        — рулеточные колёса,
     tickets-view.js — отрисовка билетов,
     practice.js     — режим «Теория + Практика»,
     themes.js       — темы оформления,
     liquid-glass.js — сила преломления стекла,
     notifications.js— всплывающие сообщения,
     export-xlsx.js  — выгрузка в Excel,
     dom.js          — ссылки на элементы страницы.
   Файл подключается как ES-модуль (<script type="module">), поэтому
   выполняется уже после разбора DOM — ждать DOMContentLoaded не нужно.
   ========================================================================== */

import {
    questionsTextarea,
    studentsCountInput,
    questionsPerTicketInput,
    tasksCountInput,
    tasksPerTicketInput,
    modeSelect,
    themeSelect,
    generateBtn,
    exportBtn,
    currentTicketSpan,
    totalTicketsSpan,
    progressFill,
    totalQuestionsSpan,
    generatedTicketsSpan,
    uniqueQuestionsSpan
} from './dom.js';

import { generateTickets } from './generator.js';
import { validateGeneration } from './validation.js';
import { createSlots, fillSlotReel, spinAllSlots, markSlotsWon } from './slots.js';
import {
    renderCurrentTicket,
    appendResultTicket,
    clearResults,
    showCurrentTicketSection,
    hideCurrentTicketSection
} from './tickets-view.js';
import { switchMode, getTasksList, setupPracticeInputs } from './practice.js';
import { switchTheme, setupThemes } from './themes.js';
import { initLiquidGlass } from './liquid-glass.js';
import { showNotification } from './notifications.js';
import { exportTicketsToExcel } from './export-xlsx.js';

let isGenerating = false;
let generatedTickets = [];

/** Теоретические вопросы из текстового поля (по одному на строку). */
function getQuestionsList() {
    return questionsTextarea.value
        .split('\n')
        .map(q => q.trim())
        .filter(q => q.length > 0);
}

/** Обновляет счётчик «Всего вопросов» в статистике. */
function refreshQuestionCount() {
    totalQuestionsSpan.textContent = getQuestionsList().length;
}

/** Полный сценарий генерации: проверка → рулетка → лента билетов. */
async function runGeneration() {
    if (isGenerating) return;

    const questions = getQuestionsList();
    const studentsCount = parseInt(studentsCountInput.value);
    const questionsPerTicket = parseInt(questionsPerTicketInput.value);
    const mode = modeSelect.value;

    let tasks = [];
    let tasksPerTicket = 0;

    if (mode === 'theory_practice') {
        tasks = getTasksList();
        tasksPerTicket = parseInt(tasksPerTicketInput.value) || 0;
    }

    const error = validateGeneration(mode, {
        questions,
        studentsCount,
        questionsPerTicket,
        tasks,
        tasksPerTicket,
        tasksCountValue: tasksCountInput.value
    });

    if (error) {
        showNotification(error.message, 'error');
        if (error.hideTicketSection) hideCurrentTicketSection();
        return;
    }

    showCurrentTicketSection();

    isGenerating = true;
    generateBtn.disabled = true;
    exportBtn.disabled = true;
    clearResults();

    const totalSlots = mode === 'theory_practice'
        ? questionsPerTicket + tasksPerTicket
        : questionsPerTicket;

    createSlots(totalSlots);

    for (let i = 0; i < questionsPerTicket; i++) {
        fillSlotReel(i, questions);
    }

    if (mode === 'theory_practice' && tasksPerTicket > 0) {
        for (let i = 0; i < tasksPerTicket; i++) {
            fillSlotReel(questionsPerTicket + i, tasks.map((t, idx) => `Задача ${idx + 1}`), 'Задача');
        }
    }

    generatedTickets = generateTickets(questions, tasks, studentsCount, questionsPerTicket, tasksPerTicket);

    const usedQuestions = new Set();
    const usedTasks = new Set();

    totalTicketsSpan.textContent = studentsCount;
    progressFill.style.width = '0%';

    for (let i = 0; i < generatedTickets.length; i++) {
        currentTicketSpan.textContent = i + 1;
        progressFill.style.width = `${((i + 1) / generatedTickets.length) * 100}%`;

        renderCurrentTicket(generatedTickets[i]);

        generatedTickets[i].questions.forEach(q => usedQuestions.add(q));
        if (generatedTickets[i].tasks) {
            generatedTickets[i].tasks.forEach(t => usedTasks.add(t));
        }

        uniqueQuestionsSpan.textContent = usedQuestions.size + (usedTasks.size > 0 ? ` (+${usedTasks.size} задач)` : '');
        generatedTicketsSpan.textContent = i + 1;

        const questionIndices = generatedTickets[i].questions.map(q => questions.indexOf(q));
        const taskIndices = generatedTickets[i].tasks
            ? generatedTickets[i].tasks.map(t => tasks.indexOf(t))
            : [];

        const allIndices = [...questionIndices, ...taskIndices];

        await new Promise(resolve => {
            spinAllSlots(allIndices, 3000, () => {
                setTimeout(resolve, 1200);
            });
        });

        appendResultTicket(generatedTickets[i]);
    }

    markSlotsWon();

    isGenerating = false;
    generateBtn.disabled = false;
    exportBtn.disabled = false;

    setTimeout(() => {
        hideCurrentTicketSection();
    }, 500);

    showNotification(`Сгенерировано ${studentsCount} билетов`);
}

/** События формы: запуск генерации, экспорт, живой счётчик вопросов. */
function setupFormEvents() {
    generateBtn.addEventListener('click', runGeneration);

    exportBtn.addEventListener('click', function () {
        exportTicketsToExcel(generatedTickets, modeSelect.value);
    });

    modeSelect.addEventListener('change', function () {
        switchMode(this.value);
    });

    questionsTextarea.addEventListener('input', refreshQuestionCount);
}

/* ============================ ИНИЦИАЛИЗАЦИЯ ============================== */

initLiquidGlass();
setupThemes();
setupPracticeInputs();
setupFormEvents();

const savedTheme = localStorage.getItem('selectedTheme') || 'casino';
if (themeSelect) {
    themeSelect.value = savedTheme;
    switchTheme(savedTheme);
}

const savedMode = localStorage.getItem('selectedMode') || 'theory';
if (modeSelect) {
    modeSelect.value = savedMode;
    switchMode(savedMode);
}

refreshQuestionCount();
hideCurrentTicketSection();
