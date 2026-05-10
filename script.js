const grid = document.getElementById('grid');
const mineCountDisplay = document.getElementById('mine-count');
const resetBtn = document.getElementById('reset-btn');
const width = 10;
const totalMines = 15;
let cells = [];
let isGameOver = false;

// 1. Oyunu Başlat
function initGame() {
    grid.innerHTML = '';
    cells = [];
    isGameOver = false;
    resetBtn.innerText = '😊';
    mineCountDisplay.innerText = totalMines.toString().padStart(3, '0');

    // Bombaları dağıt
    const gameArr = Array(totalMines).fill('mine')
        .concat(Array(width * width - totalMines).fill('empty'))
        .sort(() => Math.random() - 0.5);

    // Grid'i oluştur
    for (let i = 0; i < width * width; i++) {
        const cell = document.createElement('div');
        cell.id = i;
        cell.classList.add('cell');
        cell.dataset.type = gameArr[i];
        
        grid.appendChild(cell);
        cells.push(cell);

        // Tıklama olayları
        cell.addEventListener('click', () => handleLeftClick(cell));
        cell.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            handleRightClick(cell);
        });
    }

    // Komşu bomba sayılarını hesapla[cite: 1]
    for (let i = 0; i < cells.length; i++) {
        if (cells[i].dataset.type === 'empty') {
            const neighbors = getNeighbors(i);
            const mineTotal = neighbors.filter(n => cells[n].dataset.type === 'mine').length;
            cells[i].dataset.surrounding = mineTotal;
        }
    }
}

// 2. Yardımcı: Komşu Hücreleri Bul[cite: 1]
function getNeighbors(index) {
    const row = Math.floor(index / width);
    const col = index % width;
    const neighbors = [];

    for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
            const neighborRow = row + r;
            const neighborCol = col + c;
            if (neighborRow >= 0 && neighborRow < width && neighborCol >= 0 && neighborCol < width) {
                const neighborIndex = neighborRow * width + neighborCol;
                if (neighborIndex !== index) neighbors.push(neighborIndex);
            }
        }
    }
    return neighbors;
}

// 3. Sol Tıklama (Hücre Açma)[cite: 1]
function handleLeftClick(cell) {
    if (isGameOver || cell.classList.contains('revealed') || cell.classList.contains('flag')) return;

    if (cell.dataset.type === 'mine') {
        endGame(false);
    } else {
        revealCell(cell);
        checkWin();
    }
}

// 4. Hücreyi ve Gerekirse Komşuları Aç[cite: 1]
function revealCell(cell) {
    const count = cell.dataset.surrounding;
    cell.classList.add('revealed');

    if (count > 0) {
        cell.innerText = count;
        cell.classList.add(`n${count}`);
    } else {
        // Çevrede bomba yoksa komşuları da aç (Otomatik Açılma)[cite: 1]
        const neighbors = getNeighbors(parseInt(cell.id));
        neighbors.forEach(id => {
            const neighborCell = cells[id];
            if (!neighborCell.classList.contains('revealed')) revealCell(neighborCell);
        });
    }
}

// 5. Sağ Tıklama (Bayrak Koyma)[cite: 1]
function handleRightClick(cell) {
    if (isGameOver || cell.classList.contains('revealed')) return;
    cell.classList.toggle('flag');
}

// 6. Oyun Sonu Kontrolü[cite: 1]
function endGame(win) {
    isGameOver = true;
    resetBtn.innerText = win ? '😎' : '😵';
    cells.forEach(cell => {
        if (cell.dataset.type === 'mine') {
            cell.classList.add('revealed', 'mine');
            cell.innerText = '💣';
        }
    });
    if (!win) alert('BOOM! Patladınız.');
}

function checkWin() {
    const revealedCount = cells.filter(c => c.classList.contains('revealed')).length;
    if (revealedCount === width * width - totalMines) {
        endGame(true);
        alert('Tebrikler! Kazandınız.');
    }
}

// Başlat ve Resetle
resetBtn.addEventListener('click', initGame);
initGame();