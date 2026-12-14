/* ==========================================================================
   Деп IT 3.0 — ссылки на DOM-элементы
   --------------------------------------------------------------------------
   Все ссылки на элементы страницы в одном месте: модули импортируют их,
   вместо того чтобы переспрашивать DOM на каждом шагу.
   ========================================================================== */

// — Поля ввода —
export const questionsTextarea = document.getElementById('questions');
export const studentsCountInput = document.getElementById('studentsCount');
export const questionsPerTicketInput = document.getElementById('questionsPerTicket');
export const modeSelect = document.getElementById('modeSelect');

// — Блок практических задач —
export const practiceContainer = document.getElementById('practiceContainer');
export const tasksCountInput = document.getElementById('tasksCount');
export const tasksPerTicketInput = document.getElementById('tasksPerTicket');
export const generateTasksBtn = document.getElementById('generateTasksBtn');
export const tasksInputContainer = document.getElementById('tasksInputContainer');

// — Кнопки —
export const generateBtn = document.getElementById('generateBtn');
export const exportBtn = document.getElementById('exportBtn');

// — Рулетка и прогресс —
export const slotMachine = document.getElementById('slotMachine');
export const currentTicketSpan = document.getElementById('currentTicket');
export const totalTicketsSpan = document.getElementById('totalTickets');
export const progressFill = document.getElementById('progressFill');

// — Статистика —
export const totalQuestionsSpan = document.getElementById('totalQuestions');
export const generatedTicketsSpan = document.getElementById('generatedTickets');
export const uniqueQuestionsSpan = document.getElementById('uniqueQuestions');

// — Вывод результатов —
export const currentTicketSection = document.getElementById('currentTicketSection');
export const currentTicketContainer = document.getElementById('currentTicketContainer');
export const resultsContainer = document.getElementById('resultsContainer');

// — Уведомления и темы —
export const notification = document.getElementById('notification');
export const themeSelect = document.getElementById('theme-select');
export const snowContainer = document.getElementById('snow-container');
export const newyearTheme = document.getElementById('newyear-theme');