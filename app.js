class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.totalPairs = 0;
        this.moves = 0;
        this.timeElapsed = 0;
        this.timer = null;
        this.isProcessing = false;
        this.gameStarted = false;
        
        this.difficulty = '4x3';
        this.gameMode = 'normal';
        this.timeLimit = 60;
        this.timeRemaining = 0;
        this.timerInterval = null;
        
        this.cardEmojis = [
            '🍎', '🍊', '🍋', '🍇', '🍓', '🍒',
            '🐶', '🐱', '🐰', '🦊', '🐼', '🐨',
            '🚗', '✈️', '🚀', '⛵', '🎪', '🎡',
            '💎', '⭐', '🌟', '💫', '🎨', '🎵'
        ];
        
        this.audioContext = null;
        
        this.init();
    }
    
    init() {
        this.loadRecords();
        this.bindEvents();
        this.updateRecordsDisplay();
        this.initAudio();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    playSound(type) {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        switch (type) {
            case 'flip':
                oscillator.frequency.value = 500;
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.1);
                break;
                
            case 'match':
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
                gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                
                setTimeout(() => {
                    const osc2 = this.audioContext.createOscillator();
                    const gain2 = this.audioContext.createGain();
                    osc2.connect(gain2);
                    gain2.connect(this.audioContext.destination);
                    osc2.frequency.value = 1000;
                    osc2.type = 'sine';
                    gain2.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                    gain2.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                    osc2.start();
                    osc2.stop(this.audioContext.currentTime + 0.3);
                }, 100);
                
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.15);
                break;
                
            case 'nomatch':
                oscillator.frequency.value = 200;
                oscillator.type = 'sawtooth';
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.3);
                break;
                
            case 'win':
                const frequencies = [523, 659, 784, 1047];
                frequencies.forEach((freq, index) => {
                    setTimeout(() => {
                        const osc = this.audioContext.createOscillator();
                        const gain = this.audioContext.createGain();
                        osc.connect(gain);
                        gain.connect(this.audioContext.destination);
                        osc.frequency.value = freq;
                        osc.type = 'sine';
                        gain.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                        osc.start();
                        osc.stop(this.audioContext.currentTime + 0.4);
                    }, index * 150);
                });
                break;
                
            case 'lose':
                oscillator.frequency.value = 300;
                oscillator.type = 'sawtooth';
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.5);
                break;
        }
    }
    
    bindEvents() {
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setDifficulty(e.target.dataset.difficulty);
            });
        });
        
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setGameMode(e.target.dataset.mode);
            });
        });
        
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setTimeLimit(parseInt(e.target.dataset.time));
            });
        });
        
        document.getElementById('start-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('menu-btn').addEventListener('click', () => {
            this.showScreen('menu');
            this.stopTimer();
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('back-to-menu-btn').addEventListener('click', () => {
            this.showScreen('menu');
        });
    }
    
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
        });
    }
    
    setGameMode(mode) {
        this.gameMode = mode;
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });
        
        const timedOptions = document.getElementById('timed-options');
        if (mode === 'timed') {
            timedOptions.classList.remove('hidden');
        } else {
            timedOptions.classList.add('hidden');
        }
    }
    
    setTimeLimit(time) {
        this.timeLimit = time;
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.time) === time);
        });
    }
    
    showScreen(screen) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(`${screen}-screen`).classList.add('active');
    }
    
    startGame() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        this.resetGame();
        this.setupBoard();
        this.showScreen('game');
        
        if (this.gameMode === 'timed') {
            const timedBar = document.getElementById('timed-bar');
            timedBar.classList.remove('hidden');
            this.timeRemaining = this.timeLimit;
            this.updateTimeDisplay();
            this.updateTimedBar(100);
        } else {
            document.getElementById('timed-bar').classList.add('hidden');
        }
    }
    
    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.timeElapsed = 0;
        this.isProcessing = false;
        this.gameStarted = false;
        this.stopTimer();
        
        document.getElementById('moves-count').textContent = '0';
        document.getElementById('time-count').textContent = '00:00';
    }
    
    setupBoard() {
        const [cols, rows] = this.difficulty.split('x').map(Number);
        this.totalPairs = (cols * rows) / 2;
        
        document.getElementById('pairs-count').textContent = `0/${this.totalPairs}`;
        
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        gameBoard.className = `game-board grid-${this.difficulty}`;
        
        const selectedEmojis = this.cardEmojis.slice(0, this.totalPairs);
        const cardPairs = [...selectedEmojis, ...selectedEmojis];
        
        this.cards = this.shuffleArray(cardPairs);
        
        this.cards.forEach((emoji, index) => {
            const card = this.createCardElement(emoji, index);
            gameBoard.appendChild(card);
        });
    }
    
    createCardElement(emoji, index) {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.dataset.value = emoji;
        
        card.innerHTML = `
            <div class="card-inner">
                <div class="card-back"></div>
                <div class="card-front">${emoji}</div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            this.handleCardClick(card);
        });
        
        return card;
    }
    
    handleCardClick(card) {
        if (this.isProcessing) return;
        if (card.classList.contains('flipped')) return;
        if (card.classList.contains('matched')) return;
        if (this.flippedCards.length >= 2) return;
        
        if (!this.gameStarted) {
            this.gameStarted = true;
            if (this.gameMode === 'timed') {
                this.startTimedMode();
            } else {
                this.startTimer();
            }
        }
        
        this.playSound('flip');
        card.classList.add('flipped');
        this.flippedCards.push(card);
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            document.getElementById('moves-count').textContent = this.moves;
            this.checkMatch();
        }
    }
    
    checkMatch() {
        const [card1, card2] = this.flippedCards;
        const value1 = card1.dataset.value;
        const value2 = card2.dataset.value;
        
        this.isProcessing = true;
        
        if (value1 === value2) {
            this.playSound('match');
            this.matchedPairs++;
            document.getElementById('pairs-count').textContent = `${this.matchedPairs}/${this.totalPairs}`;
            
            card1.classList.add('matched');
            card2.classList.add('matched');
            
            this.flippedCards = [];
            this.isProcessing = false;
            
            this.createMatchParticles(card1);
            this.createMatchParticles(card2);
            
            if (this.matchedPairs === this.totalPairs) {
                setTimeout(() => this.gameWin(), 500);
            }
        } else {
            setTimeout(() => {
                this.playSound('nomatch');
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                this.flippedCards = [];
                this.isProcessing = false;
            }, 1000);
        }
    }
    
    createMatchParticles(card) {
        const rect = card.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const particles = ['✨', '⭐', '💫', '🌟', '⭐'];
        
        particles.forEach((particle, i) => {
            setTimeout(() => {
                this.createParticle(particle, centerX, centerY);
            }, i * 100);
        });
    }
    
    createParticle(emoji, x, y) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emoji;
        
        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 100;
        const duration = 1 + Math.random();
        
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.animationDuration = duration + 's';
        
        document.getElementById('particles').appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, duration * 1000);
    }
    
    startTimer() {
        if (this.gameMode === 'timed') return;
        
        this.timer = setInterval(() => {
            this.timeElapsed++;
            this.updateTimeDisplay();
        }, 1000);
    }
    
    startTimedMode() {
        this.timeRemaining = this.timeLimit;
        this.updateTimedBar(100);
        
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimeDisplay();
            
            const percentage = (this.timeRemaining / this.timeLimit) * 100;
            this.updateTimedBar(percentage);
            
            if (this.timeRemaining <= 0) {
                this.gameLose();
            }
        }, 1000);
    }
    
    updateTimeDisplay() {
        let seconds;
        if (this.gameMode === 'timed') {
            seconds = this.timeRemaining;
        } else {
            seconds = this.timeElapsed;
        }
        
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        document.getElementById('time-count').textContent = 
            `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    updateTimedBar(percentage) {
        const bar = document.getElementById('timed-bar-inner');
        bar.style.width = percentage + '%';
        
        if (percentage < 30) {
            bar.classList.add('warning');
        } else {
            bar.classList.remove('warning');
        }
    }
    
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    gameWin() {
        this.stopTimer();
        this.playSound('win');
        
        let finalTime;
        if (this.gameMode === 'timed') {
            finalTime = this.timeLimit - this.timeRemaining;
        } else {
            finalTime = this.timeElapsed;
        }
        
        const rating = this.calculateRating(finalTime, this.moves);
        const isNewRecord = this.checkAndSaveRecord(finalTime, this.moves, rating);
        
        const mins = Math.floor(finalTime / 60);
        const secs = finalTime % 60;
        
        document.getElementById('result-icon').textContent = '🎉';
        document.getElementById('result-title').textContent = '恭喜通关！';
        document.getElementById('result-time').textContent = 
            `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        document.getElementById('result-moves').textContent = this.moves;
        document.getElementById('result-rating').textContent = '⭐'.repeat(rating) + '☆'.repeat(3 - rating);
        
        const newRecordEl = document.getElementById('new-record');
        if (isNewRecord) {
            newRecordEl.classList.remove('hidden');
        } else {
            newRecordEl.classList.add('hidden');
        }
        
        this.createWinParticles();
        this.showScreen('result');
    }
    
    gameLose() {
        this.stopTimer();
        this.playSound('lose');
        
        const timeUsed = this.timeLimit - this.timeRemaining;
        const mins = Math.floor(timeUsed / 60);
        const secs = timeUsed % 60;
        
        document.getElementById('result-icon').textContent = '😢';
        document.getElementById('result-title').textContent = '时间到了！';
        document.getElementById('result-time').textContent = 
            `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        document.getElementById('result-moves').textContent = this.moves;
        document.getElementById('result-rating').textContent = '☆☆☆';
        document.getElementById('new-record').classList.add('hidden');
        
        this.showScreen('result');
    }
    
    createWinParticles() {
        const particles = ['🎉', '🎊', '⭐', '🌟', '✨', '💫', '🎈', '🎁'];
        
        for (let i = 0; i < 30; i++) {
            setTimeout(() => {
                const x = Math.random() * window.innerWidth;
                const emoji = particles[Math.floor(Math.random() * particles.length)];
                this.createParticle(emoji, x, -20);
            }, i * 100);
        }
    }
    
    calculateRating(time, moves) {
        const totalCards = this.totalPairs * 2;
        const perfectMoves = this.totalPairs;
        
        const movesRatio = moves / perfectMoves;
        
        let timeScore = 1;
        
        if (this.gameMode === 'timed') {
            const timeUsedRatio = time / this.timeLimit;
            
            if (timeUsedRatio <= 0.25) {
                timeScore = 1;
            } else if (timeUsedRatio <= 0.5) {
                timeScore = 0.8;
            } else if (timeUsedRatio <= 0.75) {
                timeScore = 0.6;
            } else {
                timeScore = 0.4;
            }
        } else {
            if (time <= 30) {
                timeScore = 1;
            } else if (time <= 60) {
                timeScore = 0.8;
            } else if (time <= 120) {
                timeScore = 0.6;
            } else {
                timeScore = 0.4;
            }
        }
        
        let rating = 1;
        if (movesRatio <= 1.5 && timeScore >= 0.8) {
            rating = 3;
        } else if (movesRatio <= 2.5 && timeScore >= 0.6) {
            rating = 2;
        }
        
        return rating;
    }
    
    checkAndSaveRecord(time, moves, rating) {
        const key = `record_${this.difficulty}_${this.gameMode}`;
        const existingRecord = localStorage.getItem(key);
        
        let parsedRecord = null;
        if (existingRecord) {
            try {
                parsedRecord = JSON.parse(existingRecord);
            } catch (e) {
                parsedRecord = null;
            }
        }
        
        const newRecord = {
            time,
            moves,
            rating,
            difficulty: this.difficulty,
            mode: this.gameMode,
            date: new Date().toISOString()
        };
        
        if (!parsedRecord) {
            localStorage.setItem(key, JSON.stringify(newRecord));
            this.updateRecordsDisplay();
            return true;
        }
        
        const isBetter = (newRecord.rating > parsedRecord.rating) ||
            (newRecord.rating === parsedRecord.rating && newRecord.time < parsedRecord.time) ||
            (newRecord.rating === parsedRecord.rating && newRecord.time === parsedRecord.time && newRecord.moves < parsedRecord.moves);
        
        if (isBetter) {
            localStorage.setItem(key, JSON.stringify(newRecord));
            this.updateRecordsDisplay();
            return true;
        }
        
        return false;
    }
    
    loadRecords() {
        this.records = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('record_')) {
                try {
                    const record = JSON.parse(localStorage.getItem(key));
                    this.records[key] = record;
                } catch (e) {
                    console.error('Error loading record:', e);
                }
            }
        }
    }
    
    updateRecordsDisplay() {
        this.loadRecords();
        const container = document.getElementById('records-display');
        const records = Object.values(this.records);
        
        if (records.length === 0) {
            container.innerHTML = '<p class="no-records">暂无记录</p>';
            return;
        }
        
        const groupedRecords = {};
        records.forEach(record => {
            const key = `${record.difficulty}_${record.mode}`;
            if (!groupedRecords[key]) {
                groupedRecords[key] = record;
            }
        });
        
        const displayOrder = [
            { diff: '4x3', mode: 'normal', label: '4×3 简单（普通模式）' },
            { diff: '4x3', mode: 'timed', label: '4×3 简单（限时模式）' },
            { diff: '5x4', mode: 'normal', label: '5×4 困难（普通模式）' },
            { diff: '5x4', mode: 'timed', label: '5×4 困难（限时模式）' }
        ];
        
        let html = '';
        displayOrder.forEach(item => {
            const key = `${item.diff}_${item.mode}`;
            const record = groupedRecords[key];
            
            if (record) {
                html += `
                    <div class="record-item">
                        <div class="difficulty">${item.label}</div>
                        <div class="score">
                            用时：${Math.floor(record.time / 60).toString().padStart(2, '0')}:${(record.time % 60).toString().padStart(2, '0')} | 
                            步数：${record.moves} | 
                            评级：${'⭐'.repeat(record.rating)}${'☆'.repeat(3 - record.rating)}
                        </div>
                    </div>
                `;
            } else {
                html += `
                    <div class="record-item empty">
                        <div class="difficulty">${item.label}</div>
                        <div class="score empty-score">-- 暂无记录 --</div>
                    </div>
                `;
            }
        });
        
        container.innerHTML = html;
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});
