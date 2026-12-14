/* ==========================================================================
   Деп IT 3.0 — режим «Теория + Практика»
   --------------------------------------------------------------------------
   Переключение режимов, генерация полей для практических задач
   и сбор заполненных задач из формы.
   ========================================================================== */

import {
    practiceContainer,
    tasksCountInput,
    tasksPerTicketInput,
    generateTasksBtn,
    tasksInputContainer
} from './dom.js';
import { showNotification } from './notifications.js';

/** Переключает режим: показывает или прячет блок практических задач. */
export function switchMode(mode) {
    const isPracticeMode = mode === 'theory_practice';

    practiceContainer.style.display = isPracticeMode ? 'block' : 'none';

    if (!isPracticeMode) {
        tasksCountInput.value = 0;
        tasksPerTicketInput.value = 0;
        tasksInputContainer.innerHTML = '';
        tasksPerTicketInput.disabled = true;
    }

    localStorage.setItem('selectedMode', mode);
}

/** Заполненные практические задачи (пустые поля пропускаются). */
export function getTasksList() {
    const taskElements = tasksInputContainer.querySelectorAll('textarea');
    const tasksList = [];

    taskElements.forEach(textarea => {
        const task = textarea.value.trim();
        if (task.length > 0) {
            tasksList.push(task);
        }
    });

    return tasksList;
}

/** Навешивает обработчик кнопки «Создать поля для задач». */
export function setupPracticeInputs() {
    if (!generateTasksBtn) return;

    generateTasksBtn.addEventListener('click', function () {
        const tasksCount = parseInt(tasksCountInput.value);

        if (tasksCount < 1) {
            showNotification('Введите количество задач больше 0', 'error');
            return;
        }

        if (tasksCount > 100) {
            showNotification('Количество задач не должно превышать 100', 'error');
            return;
        }

        tasksInputContainer.innerHTML = '';

        for (let i = 0; i < tasksCount; i++) {
            const taskGroup = document.createElement('div');
            taskGroup.className = 'task-input-group';

            taskGroup.innerHTML = `
                <label for="task-${i}">Задача ${i + 1}:</label>
                <textarea id="task-${i}" rows="2"></textarea>
            `;

            tasksInputContainer.appendChild(taskGroup);
        }

        tasksPerTicketInput.disabled = false;
        tasksPerTicketInput.max = tasksCount;
        tasksPerTicketInput.value = Math.min(1, tasksCount);

        showNotification(`Создано ${tasksCount} полей для ввода задач`, 'info');
    });
}