const blocksContainer = document.querySelector('.block-container');
const checkButton = document.getElementById('checkButton');
const feedback = document.querySelector('.feedback-container');
const timeLabel = document.querySelector('#timeLabel');
const scoreLabel = document.querySelector('#scoreLabel');
const newRoundButton = document.querySelector("#newRoundButton");

function getRandomNum(min, max) {
    return Math.floor(Math.random() * (max - min+1)) + min;
}

function sortedArray(arr) {
    return arr.toSorted((a,b) => a - b);
}

let totalBlocks = 7;
let numRangeMin = 1;
let numRangeMax = 15;
let timeLimit = 40; // in seconds
let timeRemaining = timeLimit;
let numArray = [];
let sortedNumArray = [];
let selectedIndex = null;
let score = 0;
let bestScore = 0;
let timer10;

let isPlaying = false;
let isGameOver = false;

// Setelah game over tile atau tombol gabisa dipencet
function guardGame(action) {
    return function(...args) {
        // Guard Game Over
        if (isGameOver) return;
        action(...args);
    }
}

function arrayMatch(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;

    return arr1.every((value, index) => value === arr2[index]);
}

function scoreCalc() {
    score = Number((((timeRemaining*10)/(timeLimit*10))*1000).toFixed(0));
    scoreLabel.textContent = `${score}`;
}

function renderGame() {
    
    // Inisialisasi Text Score
    scoreLabel.textContent = `${score}`;

    // Inisialisasi Text Timer
    timeLabel.textContent = `${((timeLimit*10)/10).toFixed(1)}s`

    // 1. Inisialisasi data awal (hanya mengisi array, belum membuat elemen HTML)
    for (let i = 0; i < totalBlocks; i++) {
        numArray.push(getRandomNum(numRangeMin, numRangeMax));
    }
    
    sortedNumArray = sortedArray(numArray);

    function renderBoard() {
        blocksContainer.innerHTML = '';
        
        numArray.forEach((num, i) => {
            const block = document.createElement('button');
            block.classList.add('block-num');
            block.textContent = num;
            
            // Jika indeks ini sedang dipilih, tambahkan class 'selected'
            if (selectedIndex === i) {
                block.classList.add('selected');
            }
            
            block.addEventListener('click', guardGame(() =>{

                // Guard Timer Game
                if (!isPlaying) {
                    TimerFunction(timeLimit);
                    isPlaying = true;
                }

                // Kasus 1: Mengklik blok yang sama (batalkan pilihan)
                if (selectedIndex === i) {
                    selectedIndex = null;
                    renderBoard(); // Render ulang untuk menghilangkan efek 'selected'
                    return;
                }

                // Kasus 2: Belum ada blok yang dipilih (pilih blok ini)
                if (selectedIndex === null) {
                    selectedIndex = i;
                    renderBoard(); // Render ulang untuk menampilkan efek 'selected'
                }
                
                else {
                    [numArray[selectedIndex],numArray[i]] = [numArray[i],numArray[selectedIndex]];
                    selectedIndex = null;
                    renderBoard();
                }
            }));

            blocksContainer.append(block);
        });
        
    }
    
    // Timer Function
    function TimerFunction(timeLimit) {
        let secLeft = timeLimit*10;
        timer10 = setInterval(() =>{
            timeRemaining = secLeft/10;
            if(isGameOver) {clearInterval(timer10); return;}; // if game over, timer stops
            console.log((secLeft/10).toFixed(1));
            let timeLeft = `${(secLeft/10).toFixed(1)}s`;
            secLeft--;
            timeLabel.textContent = timeLeft;
            if (secLeft === 0) {
                clearInterval(timer10);
                console.log('done');
                timeLabel.textContent = '0.0s';
                isGameOver = true;
                isPlaying = false;
            }
        }, 100);
    }
    
    renderBoard();
}

function resetGame() {
    numArray = [];
    timeLimit = 40; // in seconds
    timeRemaining = timeLimit;
    selectedIndex = null;
    score = 0;
    clearInterval(timer10);
    isPlaying = false;
    isGameOver = false;
}

renderGame();

checkButton.addEventListener('click', guardGame(()=>{
    
    let filteredArr = sortedNumArray.filter((num, index) => num === numArray[index]); 

    feedback.className = 'feedback-container';
    if (arrayMatch(numArray, sortedNumArray)) {
        timeSolved = (timeLimit-timeRemaining).toFixed(1);
        feedback.classList.add('correct');
        feedback.textContent = `Correct! solved in ${timeSolved}s`;
        scoreCalc();
        isGameOver = true;
        isPlaying = false;
        if(isGameOver) {clearInterval(timer10); return;}
    } else {
        feedback.classList.add('incorrect');
        feedback.textContent = `Incorrect: ${filteredArr.length}/${sortedNumArray.length} correct position`;
    }
}));

newRoundButton.addEventListener('click', () => {
    resetGame();
    renderGame();
});
