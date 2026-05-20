const API_BASE = 'http://localhost:8080/api/audio';

// DOM элементы
const audioFile = document.getElementById('audioFile');
const uploadBtn = document.getElementById('uploadBtn');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');
const rollDiceBtn = document.getElementById('rollDiceBtn');
const volumeBar = document.getElementById('volumeBar');
const volumeValue = document.getElementById('volumeValue');
const statusText = document.getElementById('statusText');
const lastRollDiv = document.getElementById('lastRoll');
const audioElement = document.getElementById('audioElement');

let currentVolume = 50;
let coinSide = 'louder';

function updateUI(state) {
    if (state.fileName) {
        statusText.textContent = state.statusMessage || (state.playing ? '▶ Воспроизводится' : '⏹ Остановлен');
        if (state.playing && audioElement.paused) {
            audioElement.play().catch(e => console.log(e));
        } else if (!state.playing && !audioElement.paused) {
            audioElement.pause();
        }
    } else {
        statusText.textContent = 'Нет загруженного файла';
        audioElement.pause();
    }

    if (state.volume !== undefined) {
        currentVolume = state.volume;
        volumeBar.style.width = currentVolume + '%';
        volumeValue.textContent = currentVolume;
        audioElement.volume = currentVolume / 100;
    }
}

async function loadState() {
    try {
        const response = await fetch(`${API_BASE}/state`);
        const state = await response.json();
        updateUI(state);
    } catch (error) {
        console.error('Error loading state:', error);
    }
}

async function uploadAudio(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`${API_BASE}/upload`, {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            const state = await response.json();
            updateUI(state);
            audioElement.src = `${API_BASE}/stream?t=${Date.now()}`;
            audioElement.volume = currentVolume / 100;
            setTimeout(() => {
                if (cringeMessage.textContent.includes('Загружено')) {
                }
            }, 3000);
        } else {
            const error = await response.json();
            lastRollDiv.textContent = `❌ Ошибка: ${error.statusMessage}`;
        }
    } catch (error) {
        console.error('Upload error:', error);
    }
}

async function playAudio() {
    try {
        const response = await fetch(`${API_BASE}/play`, { method: 'POST' });
        const state = await response.json();
        updateUI(state);
    } catch (error) {
        console.error(error);
    }
}

async function stopAudio() {
    try {
        const response = await fetch(`${API_BASE}/stop`, { method: 'POST' });
        const state = await response.json();
        updateUI(state);
    } catch (error) {
        console.error(error);
    }
}

// Функция для преобразования громкости (0-100) в число на кубике (1-20)
function volumeToDiceNumber(volume) {
    // Преобразуем громкость обратно в приблизительное значение кубика
    // Это приблизительное значение, так как точное восстановление невозможно
    let diceNumber = Math.round(volume / 5);
    if (diceNumber < 1) diceNumber = 1;
    if (diceNumber > 20) diceNumber = 20;
    return diceNumber;
}

// Функция для извлечения числа из сообщения API
function extractDiceNumberFromMessage(message) {
    // Сообщение типа: "🎲 ГРОМЧЕ, выброшено 12 → громкость 78%"
    const match = message.match(/выброшено\s+(\d+)/i);
    if (match) {
        return parseInt(match[1]);
    }
    return null;
}

async function rollDice() {
    try {
        // Получаем текущую сторону монетки
        const currentCoinSide = window.getCoinSide ? window.getCoinSide() : 'louder';

        // Делаем запрос к API с учетом стороны монетки
        const response = await fetch(`${API_BASE}/volume?coinSide=${currentCoinSide}`, {
            method: 'POST'
        });
        const state = await response.json();

        // Обновляем UI с новым состоянием
        updateUI(state);

        if (state.statusMessage) {
            // Показываем сообщение
            lastRollDiv.innerHTML = `${state.statusMessage}`;

            // Извлекаем реальное число, которое выпало на сервере
            const actualDiceNumber = extractDiceNumberFromMessage(state.statusMessage);

            console.log(`🎲 Реальное число с сервера: ${actualDiceNumber}`);
            console.log(`📊 Громкость: ${state.volume}%`);
            console.log(`🪙 Монетка: ${currentCoinSide}`);

            // Вращаем кубик к реальному числу!
            if (window.dice3d && actualDiceNumber) {
                // Сначала анимация броска (случайные вращения)
                window.dice3d.rollToNumber(actualDiceNumber);
                console.log(`🎲 Поворачиваю кубик к грани ${actualDiceNumber}`);
            } else if (window.dice3d && state.volume !== undefined) {
                // Если не удалось извлечь число, используем громкость
                const diceFromVolume = volumeToDiceNumber(state.volume);
                window.dice3d.rollToNumber(diceFromVolume);
                console.log(`🎲 Поворачиваю кубик к грани ${diceFromVolume} (из громкости ${state.volume}%)`);
            }
        }

        // Визуальный эффект
        const diceContainer = document.getElementById('dice3dContainer');
        diceContainer.style.filter = 'drop-shadow(0 0 20px #ffd93d)';
        setTimeout(() => diceContainer.style.filter = '', 500);

    } catch (error) {
        console.error('Roll dice error:', error);
        lastRollDiv.textContent = '❌ Ошибка броска кубика';
    }
}

// Обработчики
uploadBtn.addEventListener('click', () => {
    const file = audioFile.files[0];
    if (file) uploadAudio(file);
    else lastRollDiv.textContent = '❌ Выберите файл';
});

playBtn.addEventListener('click', playAudio);
stopBtn.addEventListener('click', stopAudio);
rollDiceBtn.addEventListener('click', rollDice);
document.getElementById('dice3dContainer').addEventListener('click', rollDice);
audioElement.addEventListener('ended', stopAudio);

// Загрузка начального состояния
loadState();
setInterval(loadState, 2000);

console.log('🎲 Music player ready - кубик синхронизирован с сервером!');