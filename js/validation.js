/* ==========================================================================
   Деп IT 3.0 — проверка ввода перед генерацией
   --------------------------------------------------------------------------
   Чистая логика: возвращает null, если всё в порядке, иначе описание ошибки.
   ========================================================================== */

/** Проверяет данные формы.
 *  @param {'theory'|'theory_practice'} mode — режим генерации.
 *  @param {object} input — данные формы:
 *    questions — строки теоретических вопросов,
 *    studentsCount — число студентов (билетов),
 *    questionsPerTicket — вопросов в билете,
 *    tasks — заполненные практические задачи,
 *    tasksPerTicket — задач в билете,
 *    tasksCountValue — сырое значение поля #tasksCount.
 *  @returns {null | { message: string, hideTicketSection: boolean }}
 *    hideTicketSection — нужно ли прятать панель «Текущий билет»
 *    (ошибки формы прячут, ошибки блока практики — нет, как и раньше). */
export function validateGeneration(mode, input) {
    const {
        questions,
        studentsCount,
        questionsPerTicket,
        tasks,
        tasksPerTicket,
        tasksCountValue
    } = input;

    // Проверки блока практики выполняются раньше — они срабатывают
    // до появления панели «Текущий билет»
    if (mode === 'theory_practice') {
        if (tasksCountValue === '0' || tasks.length === 0) {
            return { message: 'Сначала создайте и заполните задачи', hideTicketSection: false };
        }

        if (tasksPerTicket < 1) {
            return { message: 'Количество задач в билете должно быть больше 0', hideTicketSection: false };
        }

        if (tasks.length < tasksPerTicket) {
            return { message: 'В пуле задач меньше, чем требуется для одного билета', hideTicketSection: false };
        }
    }

    if (questions.length === 0) {
        return { message: 'Добавьте хотя бы один вопрос', hideTicketSection: true };
    }

    if (!Number.isFinite(studentsCount) || studentsCount < 1) {
        return { message: 'Количество студентов должно быть больше 0', hideTicketSection: true };
    }

    if (!Number.isFinite(questionsPerTicket) || questionsPerTicket < 1) {
        return { message: 'Количество вопросов в билете должно быть больше 0', hideTicketSection: true };
    }

    if (questions.length < questionsPerTicket) {
        return { message: 'В пуле вопросов меньше, чем требуется для одного билета', hideTicketSection: true };
    }

    return null;
}