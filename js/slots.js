/* ==========================================================================
   Деп IT 3.0 — рулеточные колёса
   --------------------------------------------------------------------------
   Создание колёс, раскраска секторов под пул вопросов и прокрутка
   с плавным торможением, как у настоящей рулетки.
   ========================================================================== */

import { slotMachine } from './dom.js';

const WHEEL_LABELS_MAX = 24; // максимум номеров на об оде колеса

let slots = [];

function mod360(angle) {
    return ((angle % 360) + 360) % 360;
}

/** Пересоздаёт все колёса в блоке #slotMachine. */
export function createSlots(count) {
    slotMachine.innerHTML = '';
    slots = [];

    for (let i = 0; i < count; i++) {
        const slot = document.createElement('div');
        slot.className = 'slot liquid-glass';

        const frame = document.createElement('div');
        frame.className = 'wheel-frame';

        const rotor = document.createElement('div');
        rotor.className = 'wheel-rotor idle';

        const spokes = document.createElement('div');
        spokes.className = 'wheel-spokes';

        const numbers = document.createElement('div');
        numbers.className = 'wheel-numbers';

        rotor.appendChild(spokes);
        rotor.appendChild(numbers);

        const hub = document.createElement('div');
        hub.className = 'wheel-hub';

        const ballOrbit = document.createElement('div');
        ballOrbit.className = 'ball-orbit';

        const ball = document.createElement('div');
        ball.className = 'ball';
        ballOrbit.appendChild(ball);

        const pointer = document.createElement('div');
        pointer.className = 'wheel-pointer';

        frame.appendChild(rotor);
        frame.appendChild(ballOrbit);
        frame.appendChild(hub);
        frame.appendChild(pointer);

        const result = document.createElement('div');
        result.className = 'slot-result';

        const resultChip = document.createElement('span');
        resultChip.className = 'slot-result-chip';
        resultChip.textContent = '—';

        const resultText = document.createElement('span');
        resultText.className = 'slot-result-text';
        resultText.textContent = 'Ожидание рулетки';

        result.appendChild(resultChip);
        result.appendChild(resultText);

        slot.appendChild(frame);
        slot.appendChild(result);
        slotMachine.appendChild(slot);

        slots.push({
            element: slot,
            rotor: rotor,
            numbers: numbers,
            ballOrbit: ballOrbit,
            resultEl: result,
            resultChip: resultChip,
            resultText: resultText,
            rotation: 0,
            ballRotation: 0,
            itemCount: 0,
            items: [],
            label: 'Вопрос',
            signature: null,
            spinning: false
        });
    }
}

/** Наполняет колесо пулом элементов и подписью (например «Вопрос» или «Задача»). */
export function fillSlotReel(slotIndex, items, label) {
    const slot = slots[slotIndex];

    slot.items = items;
    slot.label = label || 'Вопрос';
    slot.itemCount = items.length;
    slot.resultChip.textContent = slot.label;
    slot.resultText.textContent = 'Ожидание рулетки';
    slot.resultText.title = '';

    // Пересобираем колесо только если пул изменился
    const signature = items.join('\u0001');
    if (slot.signature === signature) return;
    slot.signature = signature;

    const count = items.length;
    const theta = 360 / count;

    // Сектора чередуются как в рулетке: первый — зелёный, дальше красный/чёрный,
    // между ними — золотые разделители
    const stops = ['var(--wheel-line) 0deg 0.6deg'];

    for (let i = 0; i < count; i++) {
        const start = i * theta;
        const end = (i + 1) * theta;
        const color = i === 0
            ? 'var(--wheel-green)'
            : (i % 2 === 1 ? 'var(--wheel-red)' : 'var(--wheel-black)');

        stops.push(`${color} ${(start + 0.6).toFixed(3)}deg ${(end - 0.6).toFixed(3)}deg`);

        if (i < count - 1) {
            stops.push(`var(--wheel-line) ${(end - 0.6).toFixed(3)}deg ${(end + 0.6).toFixed(3)}deg`);
        }
    }

    stops.push(`var(--wheel-line) ${(360 - 0.6).toFixed(3)}deg 360deg`);
    slot.rotor.style.background = `conic-gradient(from ${(-theta / 2).toFixed(3)}deg, ${stops.join(', ')})`;

    // Номера по ободу колеса (при большом пуле — через один)
    slot.numbers.innerHTML = '';
    const labelStep = Math.max(1, Math.ceil(count / WHEEL_LABELS_MAX));
    const radius = 'calc(var(--wheel-size) * -0.5 + 17px)';

    for (let i = 0; i < count; i += labelStep) {
        const num = document.createElement('span');
        num.className = 'wheel-num';
        num.textContent = i + 1;
        num.style.transform = `rotate(${(i * theta).toFixed(3)}deg) translateY(${radius})`;
        slot.numbers.appendChild(num);
    }
}

/** Прокручивает одно колесо до сектора targetIndex и показывает выпавший элемент. */
function spinSlot(slotIndex, targetIndex, duration, callback) {
    const slot = slots[slotIndex];

    // Угол, при котором нужный сектор оказывается под указателем сверху
    const theta = 360 / Math.max(slot.itemCount, 1);
    const jitter = (Math.random() - 0.5) * theta * 0.55;
    const desired = mod360(-targetIndex * theta + jitter);

    const extraTurns = 4 + Math.floor(Math.random() * 3); // 4–6 полных оборотов
    const startRot = slot.rotation;
    const target = startRot + extraTurns * 360 + mod360(desired - startRot);

    // Шарик бежит в обратную сторону и садится на указатель (сверху);
    // число оборотов кратно 360°, чтобы точка посадки совпадала с указателем
    const startBall = slot.ballRotation;
    const ballTarget = startBall - mod360(startBall) - extraTurns * 360 * 2;

    slot.spinning = true;
    slot.rotor.classList.remove('idle');
    slot.rotor.classList.add('spinning');

    const startTime = performance.now();

    function animate(now) {
        if (!slot.spinning) return;

        const progress = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 5); // плавное торможение, как у колеса

        slot.rotation = startRot + (target - startRot) * ease;
        slot.rotor.style.transform = `rotate(${slot.rotation}deg)`;

        const ballProgress = Math.min(progress * 1.12, 1);
        const ballEase = 1 - Math.pow(1 - ballProgress, 3);
        slot.ballRotation = startBall + (ballTarget - startBall) * ballEase;
        slot.ballOrbit.style.transform = `rotate(${slot.ballRotation}deg)`;

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            slot.spinning = false;
            slot.rotor.classList.remove('spinning');

            const item = slot.items[targetIndex] || '';
            slot.resultChip.textContent = `${slot.label} №${targetIndex + 1}`;
            slot.resultText.textContent = item;
            slot.resultText.title = item;

            slot.resultEl.classList.remove('winner');
            void slot.resultEl.offsetWidth; // перезапуск анимации
            slot.resultEl.classList.add('winner');

            if (callback) callback();
        }
    }

    requestAnimationFrame(animate);
}

/** Прокручивает все колёса до нужных секторов; колёса останавливаются
 *  не одновременно — как в настоящей рулетке. */
export function spinAllSlots(indices, duration, callback) {
    let completed = 0;
    const total = slots.length;

    indices.forEach((index, slotIndex) => {
        const delay = slotIndex * 240 + Math.random() * 140;

        setTimeout(() => {
            spinSlot(slotIndex, index, duration, () => {
                completed++;
                if (completed === total && callback) {
                    callback();
                }
            });
        }, delay);
    });
}

/** Подсвечивает колёса огнём после завершения всей генерации. */
export function markSlotsWon() {
    slots.forEach(slot => slot.element.classList.add('won'));
}