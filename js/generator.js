/* ==========================================================================
   Деп IT 3.0 — генерация билетов
   --------------------------------------------------------------------------
   Чистая логика без обращения к DOM: удобно читать, менять и тестировать.
   ========================================================================== */

/** Собирает один билет: теория берётся из фиксированных диапазонов пула,
 *  практика — случайной выборкой без повторов. */
export function buildTicket(questions, tasks, questionsPerTicket, tasksPerTicket) {
    const totalQuestions = questions.length;
    const totalTasks = tasks.length;

    const questionsRangeSize = Math.ceil(totalQuestions / questionsPerTicket);

    // Генерация теоретических вопросов
    const ticketQuestions = [];

    for (let j = 0; j < questionsPerTicket; j++) {
        const rangeStart = j * questionsRangeSize;
        let rangeEnd = (j + 1) * questionsRangeSize;

        if (rangeEnd > totalQuestions) {
            rangeEnd = totalQuestions;
        }

        if (rangeStart >= rangeEnd) {
            const availableQuestions = questions.filter(q => !ticketQuestions.includes(q));
            if (availableQuestions.length > 0) {
                const randomIndex = Math.floor(Math.random() * availableQuestions.length);
                ticketQuestions.push(availableQuestions[randomIndex]);
            } else {
                const randomIndex = Math.floor(Math.random() * questions.length);
                ticketQuestions.push(questions[randomIndex]);
            }
            continue;
        }

        const rangeQuestions = questions.slice(rangeStart, rangeEnd);
        const availableRangeQuestions = rangeQuestions.filter(q => !ticketQuestions.includes(q));

        let selectedQuestion;
        if (availableRangeQuestions.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableRangeQuestions.length);
            selectedQuestion = availableRangeQuestions[randomIndex];
        } else {
            const randomIndex = Math.floor(Math.random() * rangeQuestions.length);
            selectedQuestion = rangeQuestions[randomIndex];
        }

        ticketQuestions.push(selectedQuestion);
    }

    // Генерация практических задач
    const ticketTasks = [];

    if (tasksPerTicket > 0 && totalTasks > 0) {
        const availableTasks = [...tasks];

        for (let j = 0; j < tasksPerTicket; j++) {
            if (availableTasks.length === 0) break;

            const randomIndex = Math.floor(Math.random() * availableTasks.length);
            const selectedTask = availableTasks[randomIndex];

            ticketTasks.push(selectedTask);
            availableTasks.splice(randomIndex, 1);
        }
    }

    // Ключ уникальности считается по отсортированным копиям,
    // порядок вопросов в билете при этом сохраняется
    const ticketKey = [
        ...ticketQuestions.slice().sort(),
        ...ticketTasks.slice().sort()
    ].join('|');

    return { questions: ticketQuestions, tasks: ticketTasks, key: ticketKey };
}

/** Генерирует список билетов: сначала без повторов, при нехватке —
 *  добивает повторами, чтобы число билетов совпало с числом студентов. */
export function generateTickets(questions, tasks, studentsCount, questionsPerTicket, tasksPerTicket) {
    const tickets = [];
    const seenKeys = new Set();

    // Ограниченное число попыток: если уникальных билетов мало,
    // генерация не зацикливается
    const maxAttempts = studentsCount * 30 + 200;
    let attempts = 0;

    while (tickets.length < studentsCount && attempts < maxAttempts) {
        attempts++;

        const ticket = buildTicket(questions, tasks, questionsPerTicket, tasksPerTicket);

        if (seenKeys.has(ticket.key)) continue;
        seenKeys.add(ticket.key);

        tickets.push({
            id: tickets.length + 1,
            questions: ticket.questions,
            tasks: ticket.tasks,
            key: ticket.key
        });
    }

    // Если уникальные билеты закончились, добиваем список свежими
    // (возможно повторяющимися), чтобы число билетов совпало
    if (tickets.length < studentsCount) {
        console.warn('Уникальных билетов не хватило — часть билетов повторяется.');
    }

    while (tickets.length < studentsCount) {
        const ticket = buildTicket(questions, tasks, questionsPerTicket, tasksPerTicket);

        tickets.push({
            id: tickets.length + 1,
            questions: ticket.questions,
            tasks: ticket.tasks,
            key: ticket.key
        });
    }

    return tickets;
}