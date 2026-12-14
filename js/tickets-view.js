/* ==========================================================================
   Деп IT 3.0 — отрисовка билетов
   --------------------------------------------------------------------------
   Разметка билета, панель «Текущий билет» и лента результатов.
   ========================================================================== */

import {
    currentTicketSection,
    currentTicketContainer,
    resultsContainer
} from './dom.js';

/** Собирает HTML билета (без обёртки .ticket — обёртку навешивает вызывающий). */
function ticketMarkup(ticket) {
    let html = `
        <div class="ticket-header">
            <span class="ticket-title">Билет №${ticket.id}</span>
        </div>
    `;

    if (ticket.questions.length > 0) {
        html += `
            <div class="ticket-section">
                <h3 class="section-subtitle">Теоретические вопросы:</h3>
                <ol class="ticket-questions">
                    ${ticket.questions.map(q => `<li>${q}</li>`).join('')}
                </ol>
            </div>
        `;
    }

    if (ticket.tasks && Array.isArray(ticket.tasks) && ticket.tasks.length > 0) {
        html += `
            <div class="ticket-section">
                <h3 class="section-subtitle">Практические задачи:</h3>
                <ol class="ticket-tasks">
                    ${ticket.tasks.map((t, idx) => `<li><strong>Задача ${idx + 1}:</strong> ${t}</li>`).join('')}
                </ol>
            </div>
        `;
    }

    return html;
}

/** Показывает билет в панели «Текущий билет» (во время прокрутки рулетки). */
export function renderCurrentTicket(ticket) {
    currentTicketContainer.innerHTML = ticketMarkup(ticket);
}

/** Добавляет билет в ленту результатов генерации. */
export function appendResultTicket(ticket) {
    const ticketElement = document.createElement('div');
    ticketElement.className = 'ticket liquid-glass';
    ticketElement.innerHTML = ticketMarkup(ticket);
    resultsContainer.appendChild(ticketElement);
}

/** Очищает ленту результатов перед новой генерацией. */
export function clearResults() {
    resultsContainer.innerHTML = '';
}

export function showCurrentTicketSection() {
    currentTicketSection.classList.remove('hidden');
}

export function hideCurrentTicketSection() {
    currentTicketSection.classList.add('hidden');
}