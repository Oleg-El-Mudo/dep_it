document.addEventListener('DOMContentLoaded', function() {
    // 1. Сначала объявляем ВСЕ переменные
    const questionsTextarea = document.getElementById('questions');
    const studentsCountInput = document.getElementById('studentsCount');
    const questionsPerTicketInput = document.getElementById('questionsPerTicket');
    const generateBtn = document.getElementById('generateBtn');
    const exportBtn = document.getElementById('exportBtn');
    const slotMachine = document.getElementById('slotMachine');
    const currentTicketContainer = document.getElementById('currentTicketContainer');
    const resultsContainer = document.getElementById('resultsContainer');
    const notification = document.getElementById('notification');
    const totalQuestionsSpan = document.getElementById('totalQuestions');
    const generatedTicketsSpan = document.getElementById('generatedTickets');
    const uniqueQuestionsSpan = document.getElementById('uniqueQuestions');
    const currentTicketSpan = document.getElementById('currentTicket');
    const totalTicketsSpan = document.getElementById('totalTickets');
    const progressFill = document.getElementById('progressFill');
    const currentTicketSection = document.getElementById('currentTicketSection');
    const themeSelect = document.getElementById('theme-select');
    const snowContainer = document.getElementById('snow-container');
    const newyearTheme = document.getElementById('newyear-theme');
    
    // Новые переменные для режима "теория+практика"
    const modeSelect = document.getElementById('modeSelect');
    const practiceContainer = document.getElementById('practiceContainer');
    const tasksCountInput = document.getElementById('tasksCount');
    const tasksPerTicketInput = document.getElementById('tasksPerTicket');
    const generateTasksBtn = document.getElementById('generateTasksBtn');
    const tasksInputContainer = document.getElementById('tasksInputContainer');
    
    let slots = [];
    let isGenerating = false;
    let generatedTickets = [];
    let tasks = []; // Массив для хранения задач

    // 2. Функция для создания снежинок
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

    // 3. Функция для переключения темы
    function switchTheme(theme) {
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

    // 4. Функция для переключения режимов
    function switchMode(mode) {
        const isPracticeMode = mode === 'theory_practice';
        
        practiceContainer.style.display = isPracticeMode ? 'block' : 'none';
        
        if (!isPracticeMode) {
            tasksCountInput.value = 0;
            tasksPerTicketInput.value = 0;
            tasksInputContainer.innerHTML = '';
            tasks = [];
            tasksPerTicketInput.disabled = true;
        }
        
        localStorage.setItem('selectedMode', mode);
    }

    // 5. УНИВЕРСАЛЬНАЯ функция для показа уведомлений
    function showNotification(message, type = 'success') {
        if (!notification) return;
        
        notification.textContent = message;
        notification.className = 'notification';

        // Цвет берётся из токенов темы, поэтому переключается автоматически
        notification.style.background =
            type === 'error' ? 'var(--danger)' :
            type === 'info' ? 'var(--info)' :
            'var(--success)';
        
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    // 6. Функции управления видимостью текущего билета
    function showCurrentTicketSection() {
        currentTicketSection.classList.remove('hidden');
    }
    
    function hideCurrentTicketSection() {
        currentTicketSection.classList.add('hidden');
    }
    
    // 7. Функции для работы с вопросами
    function getQuestionsList() {
        return questionsTextarea.value
            .split('\n')
            .map(q => q.trim())
            .filter(q => q.length > 0);
    }
    
    function updateStats() {
        const questions = getQuestionsList();
        totalQuestionsSpan.textContent = questions.length;
    }
    
    // 8. Функции для работы с задачами
    function getTasksList() {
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
    
    // 9. Функции для работы с рулеточными колёсами
    const WHEEL_LABELS_MAX = 24; // максимум номеров на об оде колеса

    function mod360(angle) {
        return ((angle % 360) + 360) % 360;
    }

    function createSlots(count) {
        slotMachine.innerHTML = '';
        slots = [];
        
        for (let i = 0; i < count; i++) {
            const slot = document.createElement('div');
            slot.className = 'slot';
            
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
    
    function fillSlotReel(slotIndex, items, label) {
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
    
    function spinAllSlots(indices, duration, callback) {
        let completed = 0;
        const total = slots.length;
        
        // Колёса останавливаются не одновременно — как в настоящей рулетке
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
    
    // 10. Функция генерации билетов
    // Собирает один билет: теория берётся из фиксированных диапазонов пула,
    // практика — случайной выборкой без повторов
    function buildTicket(questions, tasks, questionsPerTicket, tasksPerTicket) {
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
    
    function generateTickets(questions, tasks, studentsCount, questionsPerTicket, tasksPerTicket) {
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
    
    // 11. Функции отображения билетов
    function displayTicket(ticket, isFinal = false) {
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
        
        if (isFinal) {
            const ticketElement = document.createElement('div');
            ticketElement.className = 'ticket';
            ticketElement.innerHTML = html;
            return ticketElement;
        } else {
            return html;
        }
    }
    
    function displayCurrentTicket(ticket) {
        currentTicketContainer.innerHTML = displayTicket(ticket, false);
    }
    
    function displayFinalTicket(ticket) {
        const ticketElement = displayTicket(ticket, true);
        resultsContainer.appendChild(ticketElement);
    }
    
    // 12. Инициализация и восстановление настроек
    const savedTheme = localStorage.getItem('selectedTheme') || 'casino';
    if (themeSelect) {
        themeSelect.value = savedTheme;
        switchTheme(savedTheme);
    }
    
    const savedMode = localStorage.getItem('selectedMode') || 'theory';
    if (modeSelect) {
        modeSelect.value = savedMode;
        switchMode(savedMode);
    }
    
    // 13. Обработчики событий
    if (themeSelect) {
        themeSelect.addEventListener('change', function() {
            switchTheme(this.value);
        });
    }
    
    if (modeSelect) {
        modeSelect.addEventListener('change', function() {
            switchMode(this.value);
        });
    }
    
    if (generateTasksBtn) {
        generateTasksBtn.addEventListener('click', function() {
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
            tasks = [];
            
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
    
    generateBtn.addEventListener('click', async function() {
        if (isGenerating) return;
        
        const questions = getQuestionsList();
        const studentsCount = parseInt(studentsCountInput.value);
        const questionsPerTicket = parseInt(questionsPerTicketInput.value);
        const mode = modeSelect.value;
        
        let tasks = [];
        let tasksPerTicket = 0;
        
        if (mode === 'theory_practice') {
            tasks = getTasksList();
            tasksPerTicket = parseInt(tasksPerTicketInput.value) || 0;
            
            if (tasksCountInput.value === '0' || tasks.length === 0) {
                showNotification('Сначала создайте и заполните задачи', 'error');
                return;
            }
            
            if (tasksPerTicket < 1) {
                showNotification('Количество задач в билете должно быть больше 0', 'error');
                return;
            }
            
            if (tasks.length < tasksPerTicket) {
                showNotification('В пуле задач меньше, чем требуется для одного билета', 'error');
                return;
            }
        }
        
        // Общая валидация
        if (questions.length === 0) {
            showNotification('Добавьте хотя бы один вопрос', 'error');
            hideCurrentTicketSection();
            return;
        }
        
        if (!Number.isFinite(studentsCount) || studentsCount < 1) {
            showNotification('Количество студентов должно быть больше 0', 'error');
            hideCurrentTicketSection();
            return;
        }
        
        if (!Number.isFinite(questionsPerTicket) || questionsPerTicket < 1) {
            showNotification('Количество вопросов в билете должно быть больше 0', 'error');
            hideCurrentTicketSection();
            return;
        }
        
        if (questions.length < questionsPerTicket) {
            showNotification('В пуле вопросов меньше, чем требуется для одного билета', 'error');
            hideCurrentTicketSection();
            return;
        }
        
        showCurrentTicketSection();
        
        isGenerating = true;
        generateBtn.disabled = true;
        exportBtn.disabled = true;
        resultsContainer.innerHTML = '';
        
        const totalSlots = mode === 'theory_practice' 
            ? questionsPerTicket + tasksPerTicket 
            : questionsPerTicket;
        
        createSlots(totalSlots);
        
        for (let i = 0; i < questionsPerTicket; i++) {
            fillSlotReel(i, questions);
        }
        
        if (mode === 'theory_practice' && tasksPerTicket > 0) {
            for (let i = 0; i < tasksPerTicket; i++) {
                fillSlotReel(questionsPerTicket + i, tasks.map((t, idx) => `Задача ${idx + 1}`), 'Задача');
            }
        }
        
        generatedTickets = generateTickets(questions, tasks, studentsCount, questionsPerTicket, tasksPerTicket);
        const usedQuestions = new Set();
        const usedTasks = new Set();
        
        totalTicketsSpan.textContent = studentsCount;
        progressFill.style.width = '0%';
        
        for (let i = 0; i < generatedTickets.length; i++) {
            currentTicketSpan.textContent = i + 1;
            progressFill.style.width = `${((i + 1) / generatedTickets.length) * 100}%`;
            
            displayCurrentTicket(generatedTickets[i]);
            
            generatedTickets[i].questions.forEach(q => usedQuestions.add(q));
            if (generatedTickets[i].tasks) {
                generatedTickets[i].tasks.forEach(t => usedTasks.add(t));
            }
            
            uniqueQuestionsSpan.textContent = usedQuestions.size + (usedTasks.size > 0 ? ` (+${usedTasks.size} задач)` : '');
            generatedTicketsSpan.textContent = i + 1;
            
            const questionIndices = generatedTickets[i].questions.map(q => questions.indexOf(q));
            const taskIndices = generatedTickets[i].tasks 
                ? generatedTickets[i].tasks.map(t => tasks.indexOf(t)) 
                : [];
            
            const allIndices = [...questionIndices, ...taskIndices];
            
            await new Promise(resolve => {
                spinAllSlots(allIndices, 3000, () => {
                    setTimeout(resolve, 1200);
                });
            });
            
            displayFinalTicket(generatedTickets[i]);
        }
        
        slots.forEach(slot => slot.element.classList.add('won'));
        
        isGenerating = false;
        generateBtn.disabled = false;
        exportBtn.disabled = false;
        
        setTimeout(() => {
            hideCurrentTicketSection();
        }, 500);
        
        showNotification(`Сгенерировано ${studentsCount} билетов`);
    });
    
    exportBtn.addEventListener('click', function() {
        if (generatedTickets.length === 0) {
            showNotification('Сначала сгенерируйте билеты', 'error');
            return;
        }
        
        try {
            const mode = modeSelect.value;
            const data = [];
            
            if (mode === 'theory') {
                data.push(['Билет', 'Теоретические вопросы']);
            } else {
                data.push(['Билет', 'Теоретические вопросы / Практические задачи']);
            }
            
            generatedTickets.forEach(ticket => {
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
            const dateStr = `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth()+1).toString().padStart(2, '0')}.${date.getFullYear()}`;
            const modeStr = mode === 'theory' ? 'теория' : 'теория_практика';
            const fileName = `билеты_${modeStr}_${dateStr}.xlsx`;
            
            XLSX.writeFile(wb, fileName);
            
            showNotification(`Экспортировано ${generatedTickets.length} билетов в Excel`);
        } catch (error) {
            console.error('Ошибка при экспорте в Excel:', error);
            showNotification('Ошибка при экспорте в Excel', 'error');
        }
    });
    
    // Инициализация
    questionsTextarea.addEventListener('input', updateStats);
    updateStats();
    hideCurrentTicketSection();
});