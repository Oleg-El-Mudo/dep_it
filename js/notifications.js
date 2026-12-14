/* ==========================================================================
   Деп IT 3.0 — уведомления
   --------------------------------------------------------------------------
   Универсальный показ всплывающих сообщений в углу экрана.
   ========================================================================== */

import { notification } from './dom.js';

/** Показывает уведомление.
 *  @param {string} message — текст сообщения.
 *  @param {'success'|'error'|'info'} type — тип, от него зависит цвет.
 *  Цвет берётся из токенов темы, поэтому переключается автоматически. */
export function showNotification(message, type = 'success') {
    if (!notification) return;

    notification.textContent = message;
    notification.className = 'notification liquid-glass';

    // Тонировка стекла под тип сообщения: цвет берётся из токенов темы,
    // поэтому переключается автоматически вместе с темами
    const tintSource =
        type === 'error' ? 'var(--danger)' :
        type === 'info' ? 'var(--info)' :
        'var(--success)';
    notification.style.setProperty('--glass-tint', `color-mix(in srgb, ${tintSource} 45%, transparent)`);

    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}