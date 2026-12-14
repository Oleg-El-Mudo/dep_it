/* ==========================================================================
   Деп IT 3.0 — Liquid Glass: сила преломления
   --------------------------------------------------------------------------
   Сила оптической линзы живёт в атрибуте scale фильтра #liquid-lens
   (index.html), а настраивается в CSS-переменной --glass-refraction-scale
   (css/base.css). Модуль читает переменную и записывает её в
   feDisplacementMap, чтобы всю регулировку стекла держать в CSS.
   ========================================================================== */

const MIN_SCALE = 18; // рекомендуемый диапазон «жидкого стекла»
const MAX_SCALE = 32;

/** Переносит --glass-refraction-scale в атрибут scale фильтра #liquid-lens. */
export function initLiquidGlass() {
    const filter = document.getElementById('liquid-lens');
    const displacement = filter && filter.querySelector('feDisplacementMap');
    if (!displacement) return;

    const raw = getComputedStyle(document.documentElement)
        .getPropertyValue('--glass-refraction-scale');
    const scale = parseFloat(raw);
    if (!Number.isFinite(scale)) return;

    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
    displacement.setAttribute('scale', String(clamped));
}