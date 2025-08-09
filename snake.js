const gameBoard = document.querySelector("#gameBoard");
const board = gameBoard.getContext("2d");
const scoreText = document.querySelector("#score");
const resetBtn = document.querySelector("#resetBtn");
const gameWidth = gameBoard.width;
const gameHeight = gameBoard.height;
const snakeColor = "green";
const boardColor = "#0a0a0a";
const snakeBorder = "black";
const foodColor = "red";
const unitSize = 15;
let running = false;
let xVelocity = unitSize;
let yVelocity = 0;
let foodX;
let foodY;
let score = 0;
let snake = [ 
    {x:unitSize * 3, y:0},
    {x:unitSize * 2, y:0},
    {x:unitSize, y:0},
    {x:0, y:0}
];


const BEST_SCORES_KEY = 'snakeBestScores';
let bestScores = {
  easy: 0,
  medium: 0,
  hard: 0
};

function updateBestScoresDisplay() {
  document.getElementById('easyScore').textContent = `Easy: ${bestScores.easy}`;
  document.getElementById('mediumScore').textContent = `Medium: ${bestScores.medium}`;
  document.getElementById('hardScore').textContent = `Hard: ${bestScores.hard}`;
}

//  Load existing scores when game starts
function loadBestScores() {
  const saved = localStorage.getItem(BEST_SCORES_KEY);
  if (saved) {
    bestScores = JSON.parse(saved);
    updateBestScoresDisplay();
  }
}

loadBestScores();


window.addEventListener("keydown", changeDirection);
resetBtn.addEventListener("click", resetGame);

const difficulty = localStorage.getItem('snakeDifficulty');
gameSpeed = difficulty === 'easy' ? 150 :
            difficulty === 'medium' ? 75 : 
            40;

gameStart();

function gameStart(){
    running = true;
    scoreText.textContent = "Score:" + score;
    createFood();
    // dropFood();
    nextTick();
};

function nextTick(){
    if(running){
        setTimeout(()=>{
            clearBoard();
            dropFood();
            moveSnake();
            drawSnake();
            checkGameOver();
            nextTick();
        }, gameSpeed); 
    }
    else{
        displayGameOver();
    }
};








function clearBoard(){
    board.fillStyle = boardColor;
    board.fillRect(0,0, gameWidth, gameHeight);
};

function createFood(){
    function randomFood(min, max){
        const randNum = Math.round((Math.random() * (max - min) + min) /  unitSize) * unitSize;
        return randNum;
    }
    foodX = randomFood(0, gameWidth - unitSize);
    foodY = randomFood(0, gameHeight - unitSize);
};

function dropFood(){
    board.fillStyle = foodColor;
    board.fillRect(foodX, foodY, unitSize, unitSize);
};

function moveSnake(){
const head = {x: snake[0].x + xVelocity, y: snake[0].y + yVelocity};

snake.unshift(head);

// after food is eaten

if(snake[0].x == foodX && snake[0].y == foodY){
    score+=1;
    scoreText.textContent = "Score:" + score;
    createFood();
} else{
    snake.pop();
}
};

function drawSnake(){
    board.fillStyle = snakeColor;
    board.strokeStyle = snakeBorder;
    snake.forEach(snakeBody => {
        board.fillRect(snakeBody.x, snakeBody.y, unitSize, unitSize);
    })
};

function changeDirection(e){
    const keyPressed = e.keyCode;

    const LEFT = 37;
    const UP = 38;
    const RIGHT = 39;
    const DOWN = 40;


    const goingUp = (yVelocity == -unitSize);
    const goingRight = (xVelocity == unitSize);
    const goingDown = (yVelocity == unitSize);
    const goingLeft = (xVelocity == -unitSize);


    switch(true){
    case(keyPressed == LEFT && !goingRight):
    xVelocity = -unitSize;
    yVelocity = 0;
    break;

    case(keyPressed == UP && !goingDown):
    xVelocity = 0;
    yVelocity = -unitSize;
    break;

    case(keyPressed == RIGHT && !goingLeft):
    xVelocity = unitSize;
    yVelocity = 0;
    break;
    
    case(keyPressed == DOWN && !goingUp):
    xVelocity = 0;
    yVelocity = unitSize;
    break;
    }
};


function checkGameOver(){
  
    // Check wall collision
    switch(true){
        case (snake[0].x < 0):
            running = false;
            break;

        case (snake[0].x >= gameWidth):
            running = false;
            break;
        
        case (snake[0].y < 0):
            running = false;
            break;

        case (snake[0].y >= gameWidth):
            running = false;
            break;
    }
    
    // Check self collision
    for(let i=1; i < snake.length; i+=1){
        if(snake[i].x == snake[0].x && snake[i].y == snake[0].y){
            running = false;
        }
    }

    //best score
    if (!running) {
    const difficulty = localStorage.getItem('snakeDifficulty') || 'medium';
    if (score > bestScores[difficulty]) {
      bestScores[difficulty] = score;
      localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(bestScores));
    }
    displayGameOver();
  }

};

let deathOpacity = 0;

function displayGameOver(){

      board.fillStyle = "rgba(0, 0, 0, 0.5)"; // black with 50% opacity
    board.fillRect(0, 0, gameWidth, gameHeight);

    // 2️⃣ Optional "glass" blur effect simulation
    // True blur is not natively in canvas without filters, but we can apply a filter
    board.filter = "blur(3px)"; // works in most modern browsers
    // Clear and reset filter after
    board.filter = "none";


    board.font = "40px 'Orbitron', 'Arial Black', sans-serif";
    board.fontSize = "40px";
    board.fillStyle = "white";
    board.textAlign = "center";
    board.fillText ("YOU DIED!" , gameWidth / 2, gameHeight /2);
    running = false;
};



function resetGame(){
    score=0;
    xVelocity = unitSize;
    yVelocity = 0;
    snake = [
        {x:unitSize * 3, y:0},
        {x:unitSize * 2, y:0},
        {x:unitSize, y:0},
        {x:0, y:0}
    ];
    gameStart();
};
