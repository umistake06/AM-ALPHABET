// Основные переменные игры
        let gameState = {
            currentScreen: 'menu',
            score: 0,
            correctCount: 0,
            highScore: 0,
            gameActive: false,
            gamePaused: false,
            currentLetter: null,
            choiceLetters: [],
            timer: 10,
            timerInterval: null,
            speechSynthesis: window.speechSynthesis,
            audioContext: null,
            voiceSettings: {
                volume: 1.0,
                voiceType: 'female',
                timeLimit: 10,
                speechRate: 0.6,
                speechPitch: 1.1
            }
        };

        // Английский алфавит с произношением
        const englishAlphabet = [
            {letter: 'A', pronunciation: 'эй'},
            {letter: 'B', pronunciation: 'би'},
            {letter: 'C', pronunciation: 'си'},
            {letter: 'D', pronunciation: 'ди'},
            {letter: 'E', pronunciation: 'и'},
            {letter: 'F', pronunciation: 'эф'},
            {letter: 'G', pronunciation: 'джи'},
            {letter: 'H', pronunciation: 'эйч'},
            {letter: 'I', pronunciation: 'ай'},
            {letter: 'J', pronunciation: 'джей'},
            {letter: 'K', pronunciation: 'кей'},
            {letter: 'L', pronunciation: 'эл'},
            {letter: 'M', pronunciation: 'эм'},
            {letter: 'N', pronunciation: 'эн'},
            {letter: 'O', pronunciation: 'оу'},
            {letter: 'P', pronunciation: 'пи'},
            {letter: 'Q', pronunciation: 'кью'},
            {letter: 'R', pronunciation: 'ар'},
            {letter: 'S', pronunciation: 'эс'},
            {letter: 'T', pronunciation: 'ти'},
            {letter: 'U', pronunciation: 'ю'},
            {letter: 'V', pronunciation: 'ви'},
            {letter: 'W', pronunciation: 'дабл-ю'},
            {letter: 'X', pronunciation: 'экс'},
            {letter: 'Y', pronunciation: 'уай'},
            {letter: 'Z', pronunciation: 'зед'}
        ];

        // Яркие цвета для букв (палитра для детей)
        const letterColors = [
            'letter-color-1', 'letter-color-2', 'letter-color-3', 
            'letter-color-4', 'letter-color-5', 'letter-color-6',
            'letter-color-7', 'letter-color-8', 'letter-color-9', 'letter-color-10'
        ];

        // Инициализация игры
        function initGame() {
            loadHighScore();
            setupEventListeners();
            initSpeechSynthesis();
            initAudioContext();
            showScreen('menu');
        }

        // Инициализация AudioContext для звуков
        function initAudioContext() {
            try {
                gameState.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                console.log('AudioContext инициализирован');
            } catch (e) {
                console.log('Web Audio API не поддерживается в этом браузере');
            }
        }

        // Инициализация голосового синтезатора
        function initSpeechSynthesis() {
            if (gameState.speechSynthesis.onvoiceschanged !== undefined) {
                gameState.speechSynthesis.onvoiceschanged = function() {
                    console.log('Голоса загружены');
                };
            }
        }

        // Загрузка рекорда из localStorage
        function loadHighScore() {
            const savedHighScore = localStorage.getItem('alphabetHighScore');
            if (savedHighScore) {
                gameState.highScore = parseInt(savedHighScore);
                document.getElementById('high-score').textContent = gameState.highScore;
            }
        }

        // Сохранение рекорда в localStorage
        function saveHighScore() {
            localStorage.setItem('alphabetHighScore', gameState.highScore);
        }

        // Показать экран
        function showScreen(screenName) {
            document.getElementById('main-menu').style.display = 'none';
            document.getElementById('game-screen').style.display = 'none';
            document.getElementById('alphabet-screen').style.display = 'none';
            document.getElementById('game-over-screen').style.display = 'none';
            
            if (gameState.timerInterval) {
                clearInterval(gameState.timerInterval);
                gameState.timerInterval = null;
            }
            
            gameState.currentScreen = screenName;
            
            if (screenName === 'menu') {
                document.getElementById('main-menu').style.display = 'flex';
            } else if (screenName === 'game') {
                document.getElementById('game-screen').style.display = 'flex';
                startGame();
            } else if (screenName === 'alphabet') {
                document.getElementById('alphabet-screen').style.display = 'flex';
                showAlphabet();
            } else if (screenName === 'game-over') {
                document.getElementById('game-over-screen').style.display = 'flex';
            }
        }

        // Показать алфавит
        function showAlphabet() {
            const container = document.getElementById('alphabet-container');
            container.innerHTML = '';
            
            englishAlphabet.forEach((letterData, index) => {
                const letterElement = document.createElement('div');
                letterElement.className = 'alphabet-letter';
                letterElement.dataset.letter = letterData.letter;
                
                // Назначаем цвет из палитры
                const colorClass = letterColors[index % letterColors.length];
                letterElement.classList.add(colorClass);
                
                letterElement.innerHTML = `
                    <div class="letter-display">${letterData.letter}</div>
                    <div class="letter-pronunciation-display">${letterData.pronunciation}</div>
                `;
                
                letterElement.addEventListener('click', () => {
                    speakLetterAlphabet(letterData);
                    
                    letterElement.classList.add('letter-correct');
                    setTimeout(() => {
                        letterElement.classList.remove('letter-correct');
                    }, 800);
                });
                
                container.appendChild(letterElement);
            });
        }

        // Произнести букву в разделе алфавита (с женским голосом)
        function speakLetterAlphabet(letterData) {
            if (!gameState.speechSynthesis) {
                showMessage('Голосовое воспроизведение не поддерживается в вашем браузере', 'error');
                return;
            }
            
            gameState.speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(letterData.letter);
            utterance.lang = 'en-US';
            utterance.rate = gameState.voiceSettings.speechRate;
            utterance.volume = gameState.voiceSettings.volume;
            utterance.pitch = gameState.voiceSettings.speechPitch;
            
            const voices = gameState.speechSynthesis.getVoices();
            let femaleVoice = null;
            
            // Ищем женский голос
            for (let voice of voices) {
                if (voice.lang === 'en-US' || voice.lang === 'en-GB') {
                    const voiceName = voice.name.toLowerCase();
                    // Проверяем на наличие признаков женского голоса
                    if (voiceName.includes('female') || 
                        voiceName.includes('woman') || 
                        voiceName.includes('zira') ||  // Windows женский голос
                        voiceName.includes('samantha') ||  // macOS женский голос
                        voiceName.includes('google uk english female') ||
                        voiceName.includes('microsoft zira') ||
                        voiceName.includes('microsoft hazel') ||
                        voiceName.includes('female')) {
                        femaleVoice = voice;
                        break;
                    }
                    
                    // Если не нашли явно женский, но голос звучит как женский
                    if (!femaleVoice && (voiceName.includes('natalie') || voiceName.includes('ava') || voiceName.includes('emma'))) {
                        femaleVoice = voice;
                    }
                }
            }
            
            // Если нашли женский голос - используем его
            if (femaleVoice) {
                utterance.voice = femaleVoice;
                console.log('Используется женский голос:', femaleVoice.name);
            } else if (voices.length > 0) {
                // Если женский голос не найден, используем первый доступный
                utterance.voice = voices[0];
                console.log('Женский голос не найден, используется:', voices[0].name);
            }
            
            gameState.speechSynthesis.speak(utterance);
        }

        // Начать игру
        function startGame() {
            resetGameState();
            updateGameUI();
            selectRandomLetter();
            createChoiceLetters();
            speakLetter();
            startTimer();
        }

        // Рестарт игры
        function restartGame() {
            if (gameState.timerInterval) {
                clearInterval(gameState.timerInterval);
                gameState.timerInterval = null;
            }
            
            resetGameState();
            updateGameUI();
            selectRandomLetter();
            createChoiceLetters();
            speakLetter();
            startTimer();
            
            showMessage('Новая игра начата!', 'info');
        }

        // Пауза игры
        function pauseGame() {
            if (!gameState.gameActive) return;
            
            gameState.gamePaused = !gameState.gamePaused;
            
            const pauseBtn = document.getElementById('pause-btn');
            if (gameState.gamePaused) {
                pauseBtn.innerHTML = '<i class="fas fa-play"></i> Продолжить';
                showMessage('Игра на паузе', 'info');
                
                // Останавливаем таймер
                if (gameState.timerInterval) {
                    clearInterval(gameState.timerInterval);
                    gameState.timerInterval = null;
                }
                
                // Останавливаем голос
                gameState.speechSynthesis.cancel();
            } else {
                pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Пауза';
                showMessage('Игра продолжается', 'info');
                
                // Возобновляем таймер
                startTimer();
            }
        }

        // Сброс состояния игры
        function resetGameState() {
            gameState.score = 0;
            gameState.correctCount = 0;
            gameState.gameActive = true;
            gameState.gamePaused = false;
            gameState.choiceLetters = [];
            gameState.timer = gameState.voiceSettings.timeLimit;
            
            // Обновляем кнопку паузы
            document.getElementById('pause-btn').innerHTML = '<i class="fas fa-pause"></i> Пауза';
            
            document.getElementById('high-score').textContent = gameState.highScore;
            document.getElementById('timer').textContent = gameState.timer;
        }

        // Выбор случайной буквы
        function selectRandomLetter() {
            const randomIndex = Math.floor(Math.random() * englishAlphabet.length);
            gameState.currentLetter = englishAlphabet[randomIndex];
            
            document.getElementById('letter-pronunciation').textContent = `Буква называется "${gameState.currentLetter.pronunciation}"`;
        }

        // Создание 6 букв для выбора (3 сверху и 3 снизу)
        function createChoiceLetters() {
            const topRow = document.getElementById('top-letters-row');
            const bottomRow = document.getElementById('bottom-letters-row');
            
            topRow.innerHTML = '';
            bottomRow.innerHTML = '';
            gameState.choiceLetters = [];
            
            // Создаем массив букв: одна правильная и 5 случайных
            const lettersToShow = [gameState.currentLetter.letter];
            
            // Добавляем 5 случайных букв, отличных от правильной
            while (lettersToShow.length < 6) {
                const randomIndex = Math.floor(Math.random() * englishAlphabet.length);
                const randomLetter = englishAlphabet[randomIndex].letter;
                
                if (!lettersToShow.includes(randomLetter)) {
                    lettersToShow.push(randomLetter);
                }
            }
            
            shuffleArray(lettersToShow);
            
            // Для каждой буквы создаем элемент и распределяем по строкам
            for (let i = 0; i < lettersToShow.length; i++) {
                const letter = lettersToShow[i];
                const isCorrect = letter === gameState.currentLetter.letter;
                
                const letterElement = document.createElement('div');
                letterElement.className = 'choice-letter';
                letterElement.innerHTML = `<span>${letter}</span>`;
                letterElement.dataset.correct = isCorrect;
                letterElement.dataset.index = i;
                
                // Назначаем цвет из палитры
                const colorClass = letterColors[i % letterColors.length];
                letterElement.classList.add(colorClass);
                
                // Распределяем буквы: первые 3 в верхний ряд, следующие 3 в нижний
                if (i < 3) {
                    topRow.appendChild(letterElement);
                } else {
                    bottomRow.appendChild(letterElement);
                }
                
                const letterData = {
                    element: letterElement,
                    letter: letter,
                    isCorrect: isCorrect,
                    index: i
                };
                
                gameState.choiceLetters.push(letterData);
                
                letterElement.addEventListener('click', () => handleLetterClick(letterData));
            }
        }

        // Произнести букву в игре (с женским голосом)
        function speakLetter() {
            if (!gameState.speechSynthesis || gameState.gamePaused) {
                return;
            }
            
            gameState.speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(gameState.currentLetter.letter);
            utterance.lang = 'en-US';
            utterance.rate = gameState.voiceSettings.speechRate;
            utterance.volume = gameState.voiceSettings.volume;
            utterance.pitch = gameState.voiceSettings.speechPitch;
            
            const voices = gameState.speechSynthesis.getVoices();
            let femaleVoice = null;
            
            // Ищем женский голос
            for (let voice of voices) {
                if (voice.lang === 'en-US' || voice.lang === 'en-GB') {
                    const voiceName = voice.name.toLowerCase();
                    // Проверяем на наличие признаков женского голоса
                    if (voiceName.includes('female') || 
                        voiceName.includes('woman') || 
                        voiceName.includes('zira') ||  // Windows женский голос
                        voiceName.includes('samantha') ||  // macOS женский голос
                        voiceName.includes('google uk english female') ||
                        voiceName.includes('microsoft zira') ||
                        voiceName.includes('microsoft hazel') ||
                        voiceName.includes('female')) {
                        femaleVoice = voice;
                        break;
                    }
                    
                    // Если не нашли явно женский, но голос звучит как женский
                    if (!femaleVoice && (voiceName.includes('natalie') || voiceName.includes('ava') || voiceName.includes('emma'))) {
                        femaleVoice = voice;
                    }
                }
            }
            
            // Если нашли женский голос - используем его
            if (femaleVoice) {
                utterance.voice = femaleVoice;
                console.log('Используется женский голос:', femaleVoice.name);
            } else if (voices.length > 0) {
                // Если женский голос не найден, используем первый доступный
                utterance.voice = voices[0];
                console.log('Женский голос не найден, используется:', voices[0].name);
            }
            
            gameState.speechSynthesis.speak(utterance);
            
            const speakBtn = document.getElementById('speak-btn');
            const speakerIcon = document.querySelector('.speaker-icon');
            
            speakBtn.classList.add('letter-correct');
            speakerIcon.style.animation = 'pulse 0.5s';
            
            setTimeout(() => {
                speakBtn.classList.remove('letter-correct');
                speakerIcon.style.animation = 'pulse 2s infinite';
            }, 800);
        }

        // Запуск таймера
        function startTimer() {
            if (gameState.gamePaused) return;
            
            gameState.timer = gameState.voiceSettings.timeLimit;
            document.getElementById('timer').textContent = gameState.timer;
            document.getElementById('timer').style.background = 'linear-gradient(135deg, #ff6b6b, #ff4757)';
            document.getElementById('timer').style.animation = '';
            
            if (gameState.timerInterval) {
                clearInterval(gameState.timerInterval);
            }
            
            gameState.timerInterval = setInterval(() => {
                if (!gameState.gameActive || gameState.gamePaused) {
                    clearInterval(gameState.timerInterval);
                    return;
                }
                
                gameState.timer--;
                document.getElementById('timer').textContent = gameState.timer;
                
                if (gameState.timer <= 5) {
                    document.getElementById('timer').style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
                    document.getElementById('timer').classList.add('blink');
                } else {
                    document.getElementById('timer').classList.remove('blink');
                }
                
                if (gameState.timer <= 0) {
                    clearInterval(gameState.timerInterval);
                    showMessage('Время вышло!', 'error');
                    gameOver();
                }
            }, 1000);
        }

        // Обновление UI игры
        function updateGameUI() {
            document.getElementById('score').textContent = gameState.score;
            document.getElementById('correct-count').textContent = gameState.correctCount;
            document.getElementById('high-score').textContent = gameState.highScore;
        }

        // Обработка клика по букве
        function handleLetterClick(letterData) {
            if (!gameState.gameActive || gameState.gamePaused) return;
            
            gameState.choiceLetters.forEach(letter => {
                letter.element.style.pointerEvents = 'none';
                letter.element.style.animation = '';
            });
            
            if (letterData.isCorrect) {
                handleCorrectLetter(letterData);
            } else {
                handleIncorrectLetter(letterData);
            }
        }

        // ВОСПРОИЗВЕДЕНИЕ ЗВУКА ПРАВИЛЬНОГО ОТВЕТА
        function playCorrectSound() {
            // Пробуем использовать HTML5 Audio
            const audio = document.getElementById('correct-sound');
            if (audio) {
                audio.currentTime = 0;
                audio.play().catch(e => {
                    console.log('Не удалось воспроизвести аудио файл:', e);
                    // Если не удалось, используем генерацию звука
                    playGeneratedCorrectSound();
                });
            } else {
                // Если нет аудио элемента, генерируем звук
                playGeneratedCorrectSound();
            }
        }

        // Генерация звука правильного ответа (если нет файла)
        function playGeneratedCorrectSound() {
            if (!gameState.audioContext) {
                console.log('AudioContext не инициализирован');
                return;
            }
            
            try {
                // Создаем более приятный звук для детей
                const oscillator1 = gameState.audioContext.createOscillator();
                const oscillator2 = gameState.audioContext.createOscillator();
                const gainNode = gameState.audioContext.createGain();
                
                oscillator1.connect(gainNode);
                oscillator2.connect(gainNode);
                gainNode.connect(gameState.audioContext.destination);
                
                // Первый осциллятор - основная частота
                oscillator1.frequency.setValueAtTime(523.25, gameState.audioContext.currentTime); // Нота C5
                oscillator1.frequency.exponentialRampToValueAtTime(1046.50, gameState.audioContext.currentTime + 0.3); // Нота C6
                
                // Второй осциллятор - гармоника
                oscillator2.frequency.setValueAtTime(659.25, gameState.audioContext.currentTime); // Нота E5
                oscillator2.frequency.exponentialRampToValueAtTime(1318.51, gameState.audioContext.currentTime + 0.25); // Нота E6
                
                gainNode.gain.setValueAtTime(0.2, gameState.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, gameState.audioContext.currentTime + 0.4);
                
                oscillator1.type = 'sine';
                oscillator2.type = 'triangle';
                
                oscillator1.start();
                oscillator2.start();
                
                setTimeout(() => {
                    oscillator1.stop();
                    oscillator2.stop();
                }, 400);
                
                // Добавляем короткий звук "победы" через небольшой промежуток
                setTimeout(() => {
                    const oscillator3 = gameState.audioContext.createOscillator();
                    const gainNode2 = gameState.audioContext.createGain();
                    
                    oscillator3.connect(gainNode2);
                    gainNode2.connect(gameState.audioContext.destination);
                    
                    oscillator3.frequency.setValueAtTime(783.99, gameState.audioContext.currentTime); // Нота G5
                    oscillator3.frequency.exponentialRampToValueAtTime(1567.98, gameState.audioContext.currentTime + 0.15); // Нота G6
                    
                    gainNode2.gain.setValueAtTime(0.15, gameState.audioContext.currentTime);
                    gainNode2.gain.exponentialRampToValueAtTime(0.01, gameState.audioContext.currentTime + 0.2);
                    
                    oscillator3.type = 'sine';
                    oscillator3.start();
                    
                    setTimeout(() => {
                        oscillator3.stop();
                    }, 200);
                }, 100);
                
            } catch (e) {
                console.log('Ошибка генерации звука:', e);
            }
        }

        // Обработка правильной буквы с улучшенными эффектами
        function handleCorrectLetter(letterData) {
            gameState.score += 10;
            gameState.correctCount++;
            
            if (gameState.score > gameState.highScore) {
                gameState.highScore = gameState.score;
                saveHighScore();
            }
            
            // Воспроизводим звук правильного ответа
            playCorrectSound();
            
            // Анимация правильной буквы
            letterData.element.classList.add('enhanced-correct');
            
            // Создаем улучшенные эффекты
            createEnhancedCelebration(letterData.element);
            
            showMessage(`Правильно! Это буква ${gameState.currentLetter.letter}! +10 очков`, 'success');
            updateGameUI();
            
            // Сброс таймера
            gameState.timer = gameState.voiceSettings.timeLimit;
            document.getElementById('timer').textContent = gameState.timer;
            document.getElementById('timer').style.background = 'linear-gradient(135deg, #ff6b6b, #ff4757)';
            document.getElementById('timer').classList.remove('blink');
            
            setTimeout(() => {
                selectRandomLetter();
                createChoiceLetters();
                speakLetter();
            }, 2000);
        }

        // Создание улучшенной анимации праздника
        function createEnhancedCelebration(element) {
            const rect = element.getBoundingClientRect();
            
            // Эффект увеличения и подсветки буквы
            element.style.transform = 'scale(1.3)';
            element.style.boxShadow = '0 0 40px rgba(46, 204, 113, 0.9)';
            element.style.zIndex = '100';
            
            // Создаем кольцо света вокруг буквы
            const lightRing = document.createElement('div');
            lightRing.style.position = 'absolute';
            lightRing.style.width = '150px';
            lightRing.style.height = '150px';
            lightRing.style.left = `${rect.left - 15}px`;
            lightRing.style.top = `${rect.top - 15}px`;
            lightRing.style.borderRadius = '50%';
            lightRing.style.background = 'radial-gradient(circle, rgba(46, 204, 113, 0.3) 0%, transparent 70%)';
            lightRing.style.zIndex = '99';
            lightRing.style.animation = 'pulse 0.8s ease-out';
            document.body.appendChild(lightRing);
            
            // Частицы конфетти разных форм и цветов
            const confettiColors = [
                '#FF6B6B', '#4ECDC4', '#FFCC00', '#9B59B6', 
                '#3498DB', '#2ECC71', '#E74C3C', '#F39C12'
            ];
            
            const confettiShapes = ['circle', 'rect', 'triangle', 'star'];
            
            for (let i = 0; i < 50; i++) {
                setTimeout(() => {
                    const confetti = document.createElement('div');
                    const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
                    const shape = confettiShapes[Math.floor(Math.random() * confettiShapes.length)];
                    
                    confetti.style.position = 'fixed';
                    confetti.style.left = `${rect.left + rect.width / 2}px`;
                    confetti.style.top = `${rect.top + rect.height / 2}px`;
                    confetti.style.zIndex = '1500';
                    confetti.style.pointerEvents = 'none';
                    
                    // Разные формы конфетти
                    if (shape === 'circle') {
                        confetti.style.width = '10px';
                        confetti.style.height = '10px';
                        confetti.style.borderRadius = '50%';
                    } else if (shape === 'rect') {
                        confetti.style.width = '12px';
                        confetti.style.height = '6px';
                        confetti.style.borderRadius = '2px';
                    } else if (shape === 'triangle') {
                        confetti.style.width = '0';
                        confetti.style.height = '0';
                        confetti.style.borderLeft = '6px solid transparent';
                        confetti.style.borderRight = '6px solid transparent';
                        confetti.style.borderBottom = `10px solid ${color}`;
                        confetti.style.background = 'transparent';
                    } else if (shape === 'star') {
                        confetti.innerHTML = '⭐';
                        confetti.style.fontSize = '12px';
                        confetti.style.background = 'transparent';
                    }
                    
                    if (shape !== 'star' && shape !== 'triangle') {
                        confetti.style.backgroundColor = color;
                    }
                    
                    if (shape !== 'triangle') {
                        confetti.style.background = color;
                    }
                    
                    confetti.style.boxShadow = '0 0 5px rgba(255,255,255,0.8)';
                    
                    document.body.appendChild(confetti);
                    
                    // Анимация разлета конфетти
                    const angle = Math.random() * Math.PI * 2;
                    const velocity = 2 + Math.random() * 3;
                    const distance = 50 + Math.random() * 100;
                    const rotation = Math.random() * 360;
                    
                    const animation = confetti.animate([
                        {
                            transform: `translate(0, 0) rotate(0deg)`,
                            opacity: 1
                        },
                        {
                            transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) rotate(${rotation}deg)`,
                            opacity: 0
                        }
                    ], {
                        duration: 1000 + Math.random() * 500,
                        easing: 'cubic-bezier(0.1, 0.8, 0.2, 1)'
                    });
                    
                    animation.onfinish = () => confetti.remove();
                    
                }, i * 20);
            }
            
            // Эффект вспышки
            const flash = document.createElement('div');
            flash.style.position = 'fixed';
            flash.style.top = '0';
            flash.style.left = '0';
            flash.style.width = '100%';
            flash.style.height = '100%';
            flash.style.backgroundColor = 'rgba(255, 255, 255, 0.7)';
            flash.style.zIndex = '98';
            flash.style.pointerEvents = 'none';
            flash.style.animation = 'flashEffect 0.3s ease-out';
            document.body.appendChild(flash);
            
            // Лучи света
            for (let i = 0; i < 8; i++) {
                const ray = document.createElement('div');
                ray.className = 'light-ray';
                ray.style.left = `${rect.left + rect.width / 2}px`;
                ray.style.top = `${rect.top + rect.height / 2}px`;
                ray.style.setProperty('--ray-rotate', `${i * 45}deg`);
                document.body.appendChild(ray);
                
                setTimeout(() => {
                    ray.remove();
                }, 600);
            }
            
            // Блестки
            for (let i = 0; i < 15; i++) {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle';
                sparkle.style.left = `${rect.left + Math.random() * rect.width}px`;
                sparkle.style.top = `${rect.top + Math.random() * rect.height}px`;
                sparkle.style.setProperty('--sparkle-x', `${(Math.random() - 0.5) * 100}px`);
                sparkle.style.setProperty('--sparkle-y', `${(Math.random() - 0.5) * 100}px`);
                document.body.appendChild(sparkle);
                
                setTimeout(() => {
                    sparkle.remove();
                }, 800);
            }
            
            setTimeout(() => {
                flash.remove();
                lightRing.remove();
                element.style.transform = '';
                element.style.boxShadow = '';
                element.style.zIndex = '';
                element.classList.remove('enhanced-correct');
                
                // Восстанавливаем возможность клика по буквам
                gameState.choiceLetters.forEach(letter => {
                    letter.element.style.pointerEvents = 'auto';
                });
            }, 800);
        }

        // Обработка неправильной буквы
        function handleIncorrectLetter(letterData) {
            letterData.element.classList.add('letter-incorrect');
            
            const correctLetterElement = gameState.choiceLetters.find(letter => letter.isCorrect).element;
            correctLetterElement.classList.add('letter-correct');
            
            showMessage(`Ошибка! Это буква ${letterData.letter}, а нужно было найти букву, которая звучит как "${gameState.currentLetter.pronunciation}"`, 'error');
            
            setTimeout(() => {
                gameOver();
            }, 1500);
        }

        // Завершение игры
        function gameOver() {
            gameState.gameActive = false;
            gameState.gamePaused = false;
            
            if (gameState.timerInterval) {
                clearInterval(gameState.timerInterval);
                gameState.timerInterval = null;
            }
            
            document.getElementById('final-score').textContent = gameState.score;
            document.getElementById('final-correct').textContent = gameState.correctCount;
            document.getElementById('final-record').textContent = gameState.highScore;
            
            setTimeout(() => {
                showScreen('game-over');
            }, 1000);
        }

        // Перемешивание массива
        function shuffleArray(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }

        // Показать сообщение
        function showMessage(text, type) {
            const existingMessage = document.querySelector('.message');
            if (existingMessage) {
                existingMessage.remove();
            }
            
            const messageElement = document.createElement('div');
            messageElement.className = `message ${type}`;
            messageElement.textContent = text;
            
            document.body.appendChild(messageElement);
            
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 3000);
        }

        // Настройка обработчиков событий
        function setupEventListeners() {
            document.getElementById('play-btn').addEventListener('click', () => showScreen('game'));
            document.getElementById('alphabet-btn').addEventListener('click', () => showScreen('alphabet'));
            document.getElementById('how-to-play-btn').addEventListener('click', () => {
                showMessage('Нажми "Играть", слушай букву и нажимай на неё среди шести ярких букв на экране!', 'info');
            });
            
            document.getElementById('restart-btn').addEventListener('click', () => {
                if (confirm('Начать новую игру?')) {
                    restartGame();
                }
            });
            
            document.getElementById('pause-btn').addEventListener('click', pauseGame);
            
            document.getElementById('menu-btn').addEventListener('click', () => {
                if (confirm('Вернуться в меню? Текущий прогресс будет потерян.')) {
                    showScreen('menu');
                }
            });
            
            document.getElementById('speak-btn').addEventListener('click', speakLetter);
            
            document.getElementById('alphabet-back-btn').addEventListener('click', () => {
                showScreen('menu');
            });
            
            document.getElementById('game-over-restart-btn').addEventListener('click', () => {
                showScreen('game');
            });
            
            document.getElementById('game-over-menu-btn').addEventListener('click', () => {
                showScreen('menu');
            });
            
            document.getElementById('voice-slow').addEventListener('click', function() {
                document.getElementById('voice-slow').classList.add('active');
                document.getElementById('voice-normal').classList.remove('active');
                gameState.voiceSettings.speechRate = 0.6;
                gameState.voiceSettings.speechPitch = 1.1;
                showMessage('Голос установлен: медленно и чётко', 'info');
            });
            
            document.getElementById('voice-normal').addEventListener('click', function() {
                document.getElementById('voice-normal').classList.add('active');
                document.getElementById('voice-slow').classList.remove('active');
                gameState.voiceSettings.speechRate = 0.9;
                gameState.voiceSettings.speechPitch = 1.0;
                showMessage('Голос установлен: обычная скорость', 'info');
            });
            
            document.addEventListener('keydown', function(e) {
                if (e.key === 'r' || e.key === 'R') {
                    if (gameState.currentScreen === 'game' && gameState.gameActive) {
                        restartGame();
                    }
                }
                
                if (e.key === ' ' && gameState.currentScreen === 'game' && gameState.gameActive) {
                    e.preventDefault();
                    speakLetter();
                }
                
                if (e.key === 'p' || e.key === 'P') {
                    if (gameState.currentScreen === 'game' && gameState.gameActive) {
                        e.preventDefault();
                        pauseGame();
                    }
                }
                
                if (e.key === 'Escape') {
                    if (gameState.currentScreen === 'game') {
                        if (confirm('Вернуться в меню? Текущий прогресс будет потерян.')) {
                            showScreen('menu');
                        }
                    } else if (gameState.currentScreen === 'game-over') {
                        showScreen('menu');
                    } else if (gameState.currentScreen === 'alphabet') {
                        showScreen('menu');
                    }
                }
            });
            
            // Разрешаем воспроизведение звуков при первом клике пользователя
            document.addEventListener('click', function initAudio() {
                if (gameState.audioContext && gameState.audioContext.state === 'suspended') {
                    gameState.audioContext.resume();
                }
                document.removeEventListener('click', initAudio);
            }, { once: true });
        }

        window.addEventListener('DOMContentLoaded', initGame);