let board = Array(9).fill("");
let currentPlayer = "X";
let mode = "";
let isGameOver = false;
let score = { X: 0, O: 0 };

const modeScreen = document.getElementById("mode-screen");
const gameScreen = document.getElementById("game-screen");
const cellsContainer = document.getElementById("cells");
const statusText = document.getElementById("status");

const scoreX = document.getElementById("score-x");
const scoreO = document.getElementById("score-o");
const playAgainBtn = document.getElementById("play-again-btn");

function startGame(selectedMode) {
  mode = selectedMode;
  modeScreen.style.display = "none";
  gameScreen.style.display = "block";
  resetBoard();
}

function resetToMenu() {
  mode = "";
  score = { X: 0, O: 0 };
  updateScores();
  gameScreen.style.display = "none";
  modeScreen.style.display = "block";
  document.body.className = "";
  cellsContainer.innerHTML = "";
}

function resetBoard() {
  board = Array(9).fill("");
  isGameOver = false;
  currentPlayer = "X";
  updateBackground();
  renderBoard();
  statusText.textContent = `${currentPlayer}'s Turn`;
  playAgainBtn.style.display = "none";
}

function renderBoard() {
  cellsContainer.innerHTML = "";
  board.forEach((val, idx) => {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.index = idx;
    cell.dataset.symbol = val;

    if (val) cell.classList.add(val.toLowerCase());

    cell.addEventListener("click", handleCellClick);
    cellsContainer.appendChild(cell);
  });
}

function handleCellClick(e) {
  const index = e.target.dataset.index;

  if (board[index] !== "" || isGameOver) return;

  board[index] = currentPlayer;
  e.target.classList.add(currentPlayer.toLowerCase());
  e.target.dataset.symbol = currentPlayer;

  if (checkWin(currentPlayer)) {
    statusText.textContent = `${currentPlayer} Wins!`;
    updateScores(currentPlayer);
    isGameOver = true;
    playAgainBtn.style.display = "inline-block";
    return;
  }

  if (board.every(cell => cell !== "")) {
    statusText.textContent = "It's a Draw!";
    isGameOver = true;
    playAgainBtn.style.display = "inline-block";
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateBackground();
  statusText.textContent = `${currentPlayer}'s Turn`;

  if (mode === "computer" && currentPlayer === "O") {
    setTimeout(computerMove, 500);
  }
}

function computerMove() {
  if (isGameOver) return;

  const makeMistake = Math.random() < 0.2;
  let move;
  if (makeMistake) {
    const emptyIndices = board.map((val, idx) => val === "" ? idx : null).filter(i => i !== null);
    move = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  } else {
    move = getBestMove();
  }

  const cell = document.querySelector(`.cell[data-index="${move}"]`);
  board[move] = "O";
  cell.classList.add("o");
  cell.dataset.symbol = "O";

  if (checkWin("O")) {
    statusText.textContent = `Computer Wins!`;
    updateScores("O");
    isGameOver = true;
    playAgainBtn.style.display = "inline-block";
    return;
  }

  if (board.every(cell => cell !== "")) {
    statusText.textContent = "It's a Draw!";
    isGameOver = true;
    playAgainBtn.style.display = "inline-block";
    return;
  }

  currentPlayer = "X";
  updateBackground();
  statusText.textContent = `${currentPlayer}'s Turn`;
}

function getBestMove() {
  let bestScore = -Infinity;
  let move;

  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      board[i] = "O";
      let score = minimax(board, 0, false);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(boardState, depth, isMaximizing) {
  if (checkWinnerStatic("O", boardState)) return 10 - depth;
  if (checkWinnerStatic("X", boardState)) return depth - 10;
  if (boardState.every(cell => cell !== "")) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < boardState.length; i++) {
      if (boardState[i] === "") {
        boardState[i] = "O";
        let score = minimax(boardState, depth + 1, false);
        boardState[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < boardState.length; i++) {
      if (boardState[i] === "") {
        boardState[i] = "X";
        let score = minimax(boardState, depth + 1, true);
        boardState[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function checkWinnerStatic(player, boardState) {
  const winPatterns = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];
  return winPatterns.some(pattern =>
    pattern.every(i => boardState[i] === player)
  );
}

function checkWin(player) {
  const winPatterns = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];

  for (let pattern of winPatterns) {
    if (pattern.every(i => board[i] === player)) {
      pattern.forEach(i => {
        const cell = document.querySelector(`.cell[data-index="${i}"]`);
        cell.classList.add("win");
      });
      return true;
    }
  }
  return false;
}

function updateScores(winner) {
  if (winner) score[winner]++;
  scoreX.textContent = score.X;
  scoreO.textContent = score.O;
}

function updateBackground() {
  document.body.className = currentPlayer === "X" ? "x-turn" : "o-turn";
}

playAgainBtn.addEventListener("click", () => {
  resetBoard();
});