document.addEventListener('DOMContentLoaded', () => {
    const num1El = document.getElementById('num1');
    const num2El = document.getElementById('num2');
    const scoreEl = document.getElementById('score');
    const streakEl = document.getElementById('streak');
    const inputEl = document.getElementById('answer-input');
    const submitBtn = document.getElementById('submit-btn');
    const feedbackEl = document.getElementById('feedback');

    // Start Screen Elements
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const nameInput = document.getElementById('player-name-input');
    const startBtn = document.getElementById('start-game-btn');

    // New Feature Elements
    const mistakeList = document.getElementById('mistake-list');
    const pokemonGrid = document.getElementById('pokemon-grid');
    const pokemonCountEl = document.getElementById('pokemon-count');
    const pokeballAnim = document.getElementById('pokeball-animation');
    const revealScreen = document.getElementById('pokemon-reveal');
    const revealImg = document.getElementById('reveal-img');
    const revealName = document.getElementById('reveal-name');

    // Settings Elements
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const thresholdInput = document.getElementById('threshold-input');
    const saveSettingsBtn = document.getElementById('save-settings-btn');

    // KPOP Idol Data (KPOP HUNTRIX & Saja Boys)
    const idolData = [
        { name: "Rumi (KPOP HUNTRIX)", img: "assets/Rumi.png" },
        { name: "Mira (KPOP HUNTRIX)", img: "assets/Mira.png" },
        { name: "Zoey (KPOP HUNTRIX)", img: "assets/Zoey.png" },
        { name: "Jinu (Saja Boys)", img: "assets/Jinu.png" },
        { name: "Abby (Saja Boys)", img: "assets/Abby.png" },
        { name: "Mystery (Saja Boys)", img: "assets/Mystery.png" },
        { name: "Romance (Saja Boys)", img: "assets/Romance.png" },
        { name: "Baby (Saja Boys)", img: "assets/Baby.png" }
    ];

    let score = 0;
    let streak = 0;
    let currentAnswer = 0;
    let currentNum1 = 0;
    let currentNum2 = 0;
    let playerName = '';
    let praiseIndex = 0;
    let totalCorrect = 0;
    let collectedIdolCount = 0;

    // Settings Variables
    let catchThreshold = 10;
    let isProcessing = false; // Bug Fix: Prevent Enter spam

    function startGame() {
        const name = nameInput.value.trim();
        if (name) {
            playerName = name;
            startScreen.classList.add('hidden');
            gameScreen.classList.remove('hidden');
            generateQuestion();
        } else {
            alert('請輸入名字喔！');
        }
    }

    startBtn.addEventListener('click', startGame);
    nameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') startGame();
    });

    // Settings Event Listeners
    settingsBtn.addEventListener('click', () => {
        thresholdInput.value = catchThreshold;
        settingsModal.classList.remove('hidden');
    });

    saveSettingsBtn.addEventListener('click', () => {
        const val = parseInt(thresholdInput.value);
        if (val > 0) {
            catchThreshold = val;
            settingsModal.classList.add('hidden');
        } else {
            alert('請輸入大於 0 的數字！');
        }
    });

    function generateQuestion() {
        // Refinement: Exclude '1' from questions (Range 2-9)
        const n1 = Math.floor(Math.random() * 8) + 2;
        const n2 = Math.floor(Math.random() * 8) + 2;

        currentNum1 = n1;
        currentNum2 = n2;
        currentAnswer = n1 * n2;

        num1El.textContent = n1;
        num2El.textContent = n2;

        inputEl.value = '';
        inputEl.focus();
    }

    function updateScore(isCorrect) {
        if (isCorrect) {
            score += 10;
            streak++;
            totalCorrect++;
            feedbackEl.textContent = getPraiseMessage();
            feedbackEl.className = 'feedback-message feedback-correct';
            praiseIndex = (praiseIndex + 1) % 3;

            // Check for Idol Collection (Configurable Threshold)
            if (totalCorrect % catchThreshold === 0) {
                catchIdol();
            }
        } else {
            streak = 0;
            feedbackEl.textContent = '再試一次！';
            feedbackEl.className = 'feedback-message feedback-wrong';

            // Record Mistake
            addMistake(currentNum1, currentNum2, inputEl.value);
        }

        scoreEl.textContent = score;
        streakEl.textContent = streak;
    }

    function getPraiseMessage() {
        const praises = [
            `答對了!! ${playerName}真棒!`,
            `答對了!! ${playerName}是陽光美女!`,
            `答對了!! ${playerName}是超級大美女!`
        ];
        return praises[praiseIndex];
    }

    function addMistake(n1, n2, wrongAns) {
        const li = document.createElement('li');
        li.textContent = `${n1} × ${n2} = ${n1 * n2} (你答: ${wrongAns || '空'})`;
        mistakeList.prepend(li);
    }

    function catchIdol() {
        // 1. Show Pokeball Animation (Maybe change to Card Reveal later, but keep for now)
        pokeballAnim.classList.remove('hidden');

        // Prepare Idol Data
        const randomId = Math.floor(Math.random() * idolData.length);
        const idol = idolData[randomId];
        const imageUrl = idol.img;
        const name = idol.name;

        setTimeout(() => {
            // 2. Hide Pokeball, Show Large Reveal
            pokeballAnim.classList.add('hidden');
            revealScreen.classList.remove('hidden');
            revealImg.classList.remove('shrink-to-grid'); // Reset animation
            revealImg.src = imageUrl;
            revealName.textContent = name;

            setTimeout(() => {
                // 3. Trigger Shrink Animation
                revealImg.classList.add('shrink-to-grid');

                setTimeout(() => {
                    // 4. Hide Reveal, Add to Grid
                    revealScreen.classList.add('hidden');

                    const img = document.createElement('img');
                    img.src = imageUrl;
                    img.className = 'pokemon-img'; // Keep class for styling
                    img.title = name;
                    img.alt = name;

                    pokemonGrid.prepend(img);

                    collectedIdolCount++;
                    pokemonCountEl.textContent = collectedIdolCount;

                    inputEl.focus();
                    isProcessing = false; // Unlock after animation
                }, 800); // Wait for shrink animation (0.8s)
            }, 1500); // Show large image for 1.5 seconds before shrinking
        }, 2000); // Show pokeball for 2 seconds
    }

    function checkAnswer() {
        if (isProcessing) return; // Bug Fix: Ignore input if processing

        const userAnswer = parseInt(inputEl.value);

        if (isNaN(userAnswer)) return;

        isProcessing = true; // Lock input

        if (userAnswer === currentAnswer) {
            updateScore(true);
            setTimeout(() => {
                generateQuestion();
                // Only unlock if NOT catching an Idol (catchIdol handles its own unlock)
                if (totalCorrect % catchThreshold !== 0) {
                    isProcessing = false;
                }
            }, 1000); // Wait 1s before next question
        } else {
            updateScore(false);
            inputEl.value = '';
            inputEl.focus();
            isProcessing = false; // Unlock immediately for wrong answer
        }
    }

    submitBtn.addEventListener('click', checkAnswer);

    inputEl.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
});
