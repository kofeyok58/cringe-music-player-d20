// 3D монетка с учетом направления изменения громкости
const coinIcon = document.getElementById('coinIcon');
const coinBtn = document.getElementById('coinBtn');

let isFlipping = false;
let coinSide = 'louder'; // 'louder' или 'quieter'

// Функция подбрасывания монетки
function flipCoin() {
    if (isFlipping) return;
    isFlipping = true;

    // Добавляем класс анимации
    coinIcon.classList.add('coin-flip-animation');

    // Случайный результат: true = ГРОМЧЕ, false = ТИШЕ
    const showLouder = Math.random() < 0.5;

    // Меняем сторону после анимации
    setTimeout(() => {
        const inner = coinIcon.querySelector('.coin-inner');
        if (showLouder) {
            inner.style.transform = 'rotateY(0deg)';
            coinSide = 'louder';
            console.log('Монетка показала: ГРОМЧЕ');
        } else {
            inner.style.transform = 'rotateY(180deg)';
            coinSide = 'quieter';
            console.log('Монетка показала: ТИШЕ');
        }

        coinIcon.classList.remove('coin-flip-animation');
        isFlipping = false;
        
        // Обновляем кнопку с текущим состоянием монетки
        const coinBtn = document.getElementById('coinBtn');
        if (coinBtn) {
            coinBtn.textContent = showLouder ? '🔊 ГРОМЧЕ' : '🔇 ТИШЕ';
        }
    }, 600);
}

// При клике на монетку — крутим её
if (coinIcon) {
    coinIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        flipCoin();
    });
}

// Инициализация: показываем сторону ГРОМЧЕ
if (coinIcon) {
    const inner = coinIcon.querySelector('.coin-inner');
    if (inner) inner.style.transform = 'rotateY(0deg)';
}

// Экспортируем состояние монетки для использования в других модулях
window.getCoinSide = () => coinSide;

console.log('✅ 3D монетка с ГРОМЧЕ/ТИШЕ добавлена');
