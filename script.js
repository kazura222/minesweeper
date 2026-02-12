class Minesweeper {
    constructor() {
        this.board = [];
        this.revealed = [];
        this.flagged = [];
        this.gameOver = false;
        this.timer = 0;
        this.timerInterval = null;
        this.firstClick = true;
        
        this.levels = {
            beginner: { rows: 9, cols: 9, mines: 10 },
            intermediate: { rows: 16, cols: 16, mines: 40 },
            expert: { rows: 16, cols: 30, mines: 99 }
        };
        
        this.currentLevel = 'beginner';
        this.rows = 9;
        this.cols = 9;
        this.totalMines = 10;
        this.remainingMines = 10;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.newGame();
    }
    
    bindEvents() {
        // 难度选择
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentLevel = e.target.dataset.level;
                this.newGame();
            });
        });
        
        // 重置按钮
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.newGame();
        });
        
        // 再玩一次
        document.getElementById('play-again-btn').addEventListener('click', () => {
            document.getElementById('game-over-modal').classList.add('hidden');
            this.newGame();
        });
        
        // 阻止右键菜单
        document.getElementById('game-board').addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    newGame() {
        // 重置游戏状态
        const level = this.levels[this.currentLevel];
        this.rows = level.rows;
        this.cols = level.cols;
        this.totalMines = level.mines;
        this.remainingMines = level.mines;
        this.gameOver = false;
        this.firstClick = true;
        this.timer = 0;
        
        // 清空计时器
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // 更新显示
        this.updateMineCount();
        this.updateTimer();
        document.getElementById('reset-btn').textContent = '😊';
        
        // 初始化数组
        this.board = Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
        this.revealed = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        this.flagged = Array(this.rows).fill(null).map(() => Array(this.cols).fill(false));
        
        // 渲染游戏板
        this.renderBoard();
    }
    
    placeMines(excludeRow, excludeCol) {
        let minesPlaced = 0;
        
        while (minesPlaced < this.totalMines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            // 避免在第一次点击位置及周围放雷
            if (Math.abs(row - excludeRow) <= 1 && Math.abs(col - excludeCol) <= 1) {
                continue;
            }
            
            if (this.board[row][col] !== -1) {
                this.board[row][col] = -1;
                minesPlaced++;
                
                // 更新周围格子数字
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = row + dr;
                        const nc = col + dc;
                        if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && this.board[nr][nc] !== -1) {
                            this.board[nr][nc]++;
                        }
                    }
                }
            }
        }
    }
    
    renderBoard() {
        const boardEl = document.getElementById('game-board');
        boardEl.innerHTML = '';
        boardEl.style.gridTemplateColumns = `repeat(${this.cols}, 32px)`;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // 左键点击
                cell.addEventListener('click', () => this.handleLeftClick(row, col));
                
                // 右键标记
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.handleRightClick(row, col);
                });
                
                // 双击快速揭开
                cell.addEventListener('dblclick', () => this.handleDoubleClick(row, col));
                
                boardEl.appendChild(cell);
            }
        }
    }
    
    handleLeftClick(row, col) {
        if (this.gameOver || this.flagged[row][col] || this.revealed[row][col]) {
            return;
        }
        
        // 第一次点击时放置地雷
        if (this.firstClick) {
            this.firstClick = false;
            this.placeMines(row, col);
            this.startTimer();
        }
        
        this.revealCell(row, col);
        
        // 检查是否踩雷
        if (this.board[row][col] === -1) {
            this.gameLost(row, col);
        } else {
            this.checkWin();
        }
    }
    
    handleRightClick(row, col) {
        if (this.gameOver || this.revealed[row][col]) {
            return;
        }
        
        this.flagged[row][col] = !this.flagged[row][col];
        this.remainingMines += this.flagged[row][col] ? -1 : 1;
        this.updateMineCount();
        this.updateCell(row, col);
    }
    
    handleDoubleClick(row, col) {
        if (this.gameOver || !this.revealed[row][col] || this.board[row][col] <= 0) {
            return;
        }
        
        // 计算周围标记数量
        let flagCount = 0;
        const neighbors = [];
        
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = row + dr;
                const nc = col + dc;
                if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                    if (this.flagged[nr][nc]) {
                        flagCount++;
                    } else if (!this.revealed[nr][nc]) {
                        neighbors.push({ row: nr, col: nc });
                    }
                }
            }
        }
        
        // 如果标记数量等于数字，揭开所有未标记的邻居
        if (flagCount === this.board[row][col]) {
            let hitMine = false;
            neighbors.forEach(({ row: nr, col: nc }) => {
                this.revealCell(nr, nc);
                if (this.board[nr][nc] === -1) {
                    hitMine = true;
                }
            });
            
            if (hitMine) {
                this.gameLost();
            } else {
                this.checkWin();
            }
        }
    }
    
    revealCell(row, col) {
        if (row < 0 || row >= this.rows || col < 0 || col >= this.cols || 
            this.revealed[row][col] || this.flagged[row][col]) {
            return;
        }
        
        this.revealed[row][col] = true;
        this.updateCell(row, col);
        
        // 如果是空白格子，递归揭开周围
        if (this.board[row][col] === 0) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    this.revealCell(row + dr, col + dc);
                }
            }
        }
    }
    
    updateCell(row, col) {
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (!cell) return;
        
        cell.className = 'cell';
        cell.textContent = '';
        
        if (this.flagged[row][col]) {
            cell.classList.add('flagged');
            cell.textContent = '🚩';
        } else if (this.revealed[row][col]) {
            cell.classList.add('revealed');
            
            if (this.board[row][col] === -1) {
                cell.classList.add('mine');
                cell.textContent = '💣';
            } else if (this.board[row][col] > 0) {
                cell.classList.add(`number-${this.board[row][col]}`);
                cell.textContent = this.board[row][col];
            }
        }
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    updateTimer() {
        document.getElementById('timer').textContent = this.timer.toString().padStart(3, '0');
    }
    
    updateMineCount() {
        document.getElementById('mine-count').textContent = this.remainingMines;
    }
    
    gameLost(explodedRow, explodedCol) {
        this.gameOver = true;
        clearInterval(this.timerInterval);
        document.getElementById('reset-btn').textContent = '😵';
        
        // 显示所有地雷
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col] === -1) {
                    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    cell.classList.add('revealed', 'mine');
                    cell.textContent = '💣';
                } else if (this.flagged[row][col]) {
                    // 标记错误的旗子
                    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    cell.classList.add('wrong-flag');
                }
            }
        }
        
        // 爆炸动画
        if (explodedRow !== undefined && explodedCol !== undefined) {
            const cell = document.querySelector(`[data-row="${explodedRow}"][data-col="${explodedCol}"]`);
            cell.classList.add('exploded');
        }
        
        // 显示失败弹窗
        setTimeout(() => {
            document.getElementById('result-icon').textContent = '💥';
            document.getElementById('result-title').textContent = '游戏结束！';
            document.getElementById('result-message').textContent = `用时 ${this.timer} 秒`;
            document.getElementById('game-over-modal').classList.remove('hidden');
        }, 500);
    }
    
    checkWin() {
        let revealedCount = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.revealed[row][col]) {
                    revealedCount++;
                }
            }
        }
        
        if (revealedCount === this.rows * this.cols - this.totalMines) {
            this.gameWon();
        }
    }
    
    gameWon() {
        this.gameOver = true;
        clearInterval(this.timerInterval);
        document.getElementById('reset-btn').textContent = '😎';
        
        // 自动标记所有未标记的地雷
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col] === -1 && !this.flagged[row][col]) {
                    this.flagged[row][col] = true;
                    this.updateCell(row, col);
                }
            }
        }
        this.remainingMines = 0;
        this.updateMineCount();
        
        // 显示胜利弹窗
        setTimeout(() => {
            document.getElementById('result-icon').textContent = '🎉';
            document.getElementById('result-title').textContent = '恭喜胜利！';
            document.getElementById('result-message').textContent = `用时 ${this.timer} 秒，太棒了！`;
            document.getElementById('game-over-modal').classList.remove('hidden');
        }, 300);
    }
}

// 启动游戏
document.addEventListener('DOMContentLoaded', () => {
    new Minesweeper();
});
