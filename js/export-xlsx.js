/* ==========================================================================
   Деп IT 3.0 — экспорт результатов в Excel
   --------------------------------------------------------------------------
   Собирает билеты в таблицу и скачивает .xlsx.
   Использует глобальный XLSX (SheetJS), подключённый в index.html.
   ========================================================================== */

import { showNotification } from './notifications.js';

/** Экспортирует сгенерированные билеты в Excel.
 *  @param {Array} tickets — билеты из generator.js.
 *  @param {'theory'|'theory_practice'} mode — режим генерации. */
export function exportTicketsToExcel(tickets, mode) {
    if (tickets.length === 0) {
        showNotification('Сначала сгенерируйте билеты', 'error');
        return;
    }

    try {
        const data = [];

        if (mode === 'theory') {
            data.push(['Билет', 'Теоретические вопросы']);
        } else {
            data.push(['Билет', 'Теоретические вопросы / Практические задачи']);
        }

        tickets.forEach(ticket => {
            data.push([`Билет ${ticket.id}`, ticket.questions[0]]);

            for (let i = 1; i < ticket.questions.length; i++) {
                data.push(['', ticket.questions[i]]);
            }

            if (ticket.tasks && ticket.tasks.length > 0) {
                data.push(['', '--- Практические задачи ---']);

                ticket.tasks.forEach((task, idx) => {
                    data.push(['', `Задача ${idx + 1}: ${task}`]);
                });
            }

            data.push(['', '']);
        });

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(data);

        const colWidths = [
            { wch: 15 },
            { wch: 100 }
        ];
        ws['!cols'] = colWidths;

        const range = XLSX.utils.decode_range(ws['!ref']);
        for (let R = range.s.r; R <= range.e.r; ++R) {
            const cell_address = { c: 1, r: R };
            const cell_ref = XLSX.utils.encode_cell(cell_address);
            if (ws[cell_ref]) {
                ws[cell_ref].s = { alignment: { wrapText: true, vertical: 'top' } };
            }
        }

        XLSX.utils.book_append_sheet(wb, ws, 'Билеты');

        const date = new Date();
        const dateStr = `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getFullYear()}`;
        const modeStr = mode === 'theory' ? 'теория' : 'теория_практика';
        const fileName = `билеты_${modeStr}_${dateStr}.xlsx`;

        XLSX.writeFile(wb, fileName);

        showNotification(`Экспортировано ${tickets.length} билетов в Excel`);
    } catch (error) {
        console.error('Ошибка при экспорте в Excel:', error);
        showNotification('Ошибка при экспорте в Excel', 'error');
    }
}