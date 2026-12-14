/* ==========================================================================
   Деп IT 3.0 — темы оформления
   --------------------------------------------------------------------------
   Переключение тем (казино / новогодняя) и снежинки для зимней темы.
   Палитры живут в css/themes/, здесь — только поведение.
   ========================================================================== */

import { themeSelect, snowContainer, newyearTheme } from './dom.js';
import { showNotification } from './notifications.js';

/** Создаёт падающие снежинки для новогодней темы. */
function createSnowflakes() {
    if (!snowContainer) return;

    snowContainer.innerHTML = '';

    for (let i = 0; i < 36; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');

        const size = Math.random() * 3 + 2;
        snowflake.style.width = `${size}px`;
        snowflake.style.height = `${size}px`;
        snowflake.style.left = `${Math.random() * 100}%`;
        snowflake.style.animationDelay = `${Math.random() * 5}s`;

        const duration = Math.random() * 10 + 5;
        snowflake.style.animationDuration = `${duration}s`;
        snowflake.style.opacity = Math.random() * 0.4 + 0.25;

        snowContainer.appendChild(snowflake);
    }
}

/** Переключает тему оформления и запоминает выбор. */
export function switchTheme(theme) {
    const body = document.body;

    body.classList.remove('newyear-theme');

    if (newyearTheme) {
        newyearTheme.disabled = true;
    }

    if (snowContainer) {
        snowContainer.style.display = 'none';
    }

    switch (theme) {
        case 'casino':
            break;

        case 'newyear':
            body.classList.add('newyear-theme');
            if (newyearTheme) {
                newyearTheme.disabled = false;
            }
            if (snowContainer) {
                snowContainer.style.display = 'block';
                createSnowflakes();
            }
            break;

        case 'halloween':
            showNotification('Тема Хэллоуин скоро будет доступна', 'info');
            break;
    }

    localStorage.setItem('selectedTheme', theme);
}

/** Навешивает обработчик на селектор темы. */
export function setupThemes() {
    if (!themeSelect) return;

    themeSelect.addEventListener('change', function () {
        switchTheme(this.value);
    });
}