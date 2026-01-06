/* =======================
   GAME STATE
======================= */

const gridEl = document.getElementById("grid");
const queueEl = document.getElementById("queue");
const keepSlotEl = document.getElementById("keepSlot");
const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const trashBtn = document.getElementById("trashBtn");
const trashCountEl = document.getElementById("trashCount");

let grid = Array(16).fill(null);
let queue = [];
let keepTile = null;

let score = 0;
let level = 1;
let trashUses = 3;
let hintsOn = true;

/* =======================
   INIT
======================= */

initGrid();
initQueue();
renderAll();

/* =======================
   GRID
======================= */

function initGrid() {
  gridEl.innerHTML = "";
  for (let i = 0; i < 16; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    
    cell.ondragover = e => e.preventDefault();
    cell.ondrop = e => handleDrop(e, i);
    
    gridEl.appendChild(cell);
  }
}

function renderGrid() {
  for (let i = 0; i < 16; i++) {
    const cell = gridEl.children[i];
    cell.innerHTML = "";
    cell.classList.remove("hint");
    
    if (grid[i] !== null) {
      cell.appendChild(createTile(grid[i]));
    }
  }
}

/* =======================
   QUEUE
======================= */

function initQueue() {
  queue = [randomTile(), randomTile(), randomTile()];
}

function renderQueue() {
  queueEl.innerHTML = "";
  
  queue.forEach((val, index) => {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.textContent = val;
    
    if (index === 0) {
      tile.draggable = true;
      tile.ondragstart = e => {
        e.dataTransfer.setData("text/plain", val);
        showHints(val);
      };
      tile.ondragend = clearHints;
    }
    
    queueEl.appendChild(tile);
  });
}

/* =======================
   TILE
======================= */

function createTile(value) {
  const tile = document.createElement("div");
  tile.className = "tile";
  tile.textContent = value;
  tile.draggable = false;
  return tile;
}

/* =======================
   DROP LOGIC
======================= */

function handleDrop(e, index) {
  e.preventDefault();
  
  if (grid[index] !== null) return;
  
  const value = parseInt(e.dataTransfer.getData("text/plain"));
  if (!value) return;
  
  grid[index] = value;
  applyMerge(index);
  nextTurn();
}

/* =======================
   MERGE LOGIC
======================= */

function applyMerge(i) {
  const dirs = [-1, 1, -4, 4];
  
  for (let d of dirs) {
    const n = i + d;
    if (n < 0 || n >= 16 || grid[n] === null) continue;
    
    const a = grid[i];
    const b = grid[n];
    
    // Equal → vanish
    if (a === b) {
      grid[i] = null;
      grid[n] = null;
      score += 2;
      return;
    }
    
    // Division
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    
    if (big % small === 0) {
      const result = big / small;
      if (result === 1) {
        grid[i] = null;
      } else {
        grid[i] = result;
      }
      grid[n] = null;
      score += result;
      return;
    }
  }
}

/* =======================
   HINT SYSTEM
======================= */

function showHints(tileValue) {
  if (!hintsOn) return;
  
  for (let i = 0; i < 16; i++) {
    if (grid[i] !== null) continue;
    
    const neighbors = [-1, 1, -4, 4];
    for (let d of neighbors) {
      const n = i + d;
      if (n < 0 || n >= 16 || grid[n] === null) continue;
      
      const a = tileValue;
      const b = grid[n];
      
      if (a === b || a % b === 0 || b % a === 0) {
        gridEl.children[i].classList.add("hint");
      }
    }
  }
}

function clearHints() {
  for (let i = 0; i < 16; i++) {
    gridEl.children[i].classList.remove("hint");
  }
}

/* =======================
   TRASH SYSTEM
======================= */

trashBtn.onclick = () => {
  if (trashUses <= 0) return;
  
  trashUses--;
  queue.shift();
  queue.push(randomTile());
  renderAll();
};

/* =======================
   TURN FLOW
======================= */

function nextTurn() {
  queue.shift();
  queue.push(randomTile());
  
  scoreEl.textContent = score;
  level = Math.floor(score / 10) + 1;
  levelEl.textContent = level;
  
  renderAll();
  checkGameOver();
}

/* =======================
   GAME OVER
======================= */

function checkGameOver() {
  if (grid.includes(null)) return;
  
  alert("GAME OVER!\nScore: " + score);
  location.reload();
}

/* =======================
   HELPERS
======================= */

function randomTile() {
  return Math.floor(Math.random() * 8) + 2;
}

function renderAll() {
  renderGrid();
  renderQueue();
  trashCountEl.textContent = trashUses;
}