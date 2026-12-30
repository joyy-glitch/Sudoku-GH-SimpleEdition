// sudoku.js: the game itself.
// Makes a puzzle with one solution, draws the board and symbol buttons, handles moves,
// mistakes, score, undo, hints and the timer, and saves the result when the puzzle is solved.

// game settings, set when a new puzzle starts
let size = 4;
let level = 1;
let difficulty = "easy";
let boxRows = 2;
let boxCols = 2;
let gameSymbols = [];

let solution = [];
let puzzle = [];
let grid = [];
let selectedRow = 0;
let selectedCol = 0;
let finished = false;
let showNumbers = false;

// score, mistakes, hints and undo
let score = 0;
let mistakes = 0;
let maxMistakes = 3;
let hintsLeft = 3;     // each hint needs a right answer to a symbol question
let hintsUsed = 0;
let hintAnswered = false;
let moveHistory = [];  // every move, so it can be undone
let scoredCells = [];
let cowriesEarned = 0;   // 1 cowrie for every square filled correctly  // cells that already gave points, so undo can't be used to farm points

// notes: small symbols you can pencil into a square while you think
let notes = [];
let notesMode = false;

// daily puzzle number (0 means a normal puzzle)
let dailyNumber = 0;

// kente weave and sounds
let unitsDone = 0;      // how many rows, columns and boxes are finished
let gained = false;     // true if the last move finished a row, column or box
let audio = null;
let lastPlaced = "";    // the square just filled correctly (it pops in)
let lastWrong = "";     // the square just filled wrongly (it shakes)
let flashCells = [];    // squares of a row, column or box just finished (they flash gold)
let soundOn = localStorage.getItem("sound") != "off";

// tips for new players, shown once
let tips = [
    { title: "Tap a square", text: "Pick an empty square on the board. Its row, column and box light up so you can see what's already there." },
    { title: "Then tap a symbol", text: "Choose a symbol from the buttons to place it. Every row, column and box needs each symbol exactly once." },
    { title: "Learn as you play", text: "Tap any symbol on the board to read what it means. Stuck? Answer a question about a symbol to earn a hint." }
];
let tipIndex = 0;

// facts shown after a win
let facts = [
    "Adinkra symbols were traditionally printed on cloth with carved calabash stamps and a dark dye made from tree bark.",
    "Ntonso, a town in the Ashanti Region, is well known for making Adinkra cloth.",
    "Adinkra cloth was traditionally worn at funerals and other important ceremonies.",
    "Gye Nyame is one of the most popular Adinkra symbols. You can spot it on buildings, cars and clothes all over Ghana.",
    "Sankofa is sometimes drawn as a bird looking backwards, carrying an egg in its mouth.",
    "Ga Samai symbols are a modern set of symbols made to share Ga proverbs and values.",
    "The Ga people live mainly in the Greater Accra Region. Their big harvest festival is Homowo, which means \"hooting at hunger\".",
    "Kente cloth is woven by the Asante and Ewe peoples, and its patterns and colours carry meanings.",
    "The name sudoku comes from Japanese. It is short for a phrase meaning \"the digits must stay single\".",
    "Puzzles like sudoku appeared in an American puzzle magazine in 1979, long before the game became a worldwide craze in 2005.",
    "A 9×9 sudoku needs at least 17 starting clues to have only one solution."
];

// timer
let seconds = 0;
let timer = null;

// how many squares to empty for each grid size and difficulty
let removeCounts = {
    4: { easy: 6, medium: 8, hard: 10 },
    6: { easy: 14, medium: 18, hard: 22 },
    9: { easy: 36, medium: 46, hard: 52 }
};

// bigger grids allow more mistakes
let mistakeLimits = { 4: 3, 6: 4, 9: 5 };

//Different functions and uses
// makeEmpty / copyGrid: create a blank grid, or a copy of one
// canPlace: checks if a symbol can go in a square (not already in its row, column or box)
// fillGrid: fills a full grid using backtracking (try a symbol, undo it if it leads to a dead end)
// countSolutions: counts how many ways a puzzle can be solved, stopping once it finds 2
// makePuzzle: makes a full grid, then removes squares one by one as long as there is still only 1 solution
// sameBox: checks if two squares are in the same box
// drawBoard: draws the grid, with highlights for the selected square, matching symbols and mistakes
// countPlaced: how many of one symbol are correctly placed
// drawPalette: draws the symbol buttons and fades out symbols that are fully placed
// drawInfo: shows the meaning of the symbol in the selected square
// drawStatus: updates the score, mistakes, hint count and numbers on/off
// drawAll: redraws everything after a change
// placeSymbol: puts a symbol (or 0 to erase) in the selected square and updates the score and mistakes
// undoMove: takes back the last move (mistakes still count)
// openHint / answerHint: ask a symbol question; a right answer earns the hint (3 tries per puzzle)
// makeNotes / toggleNote / clearNotes: the small pencil marks inside squares
// countDoneUnits / drawWeave: count finished rows, columns and boxes and weave the kente strip
// tone / drum / playSound: simple sounds made in the browser (no sound files needed)
// findFlashCells: the squares of any row, column or box finished by the last move
// celebrate: kente-coloured confetti when a puzzle is solved
// showFact: shows a random "Did you know?" fact in the win pop-up
// showTip / closeTips: the 3 tips shown the first time a player opens the game
// startDaily / shareDaily: the daily puzzle (same for everyone) and sharing the result
// useHint: fills the selected square with the right symbol
// checkWin: checks if every square is correct, adds bonus points and saves the game
// gameOver: ends the game when the player runs out of mistakes
// saveGame: saves the finished game, checks for new unlocks and shows the right message
// showEnd: shows the pop-up at the end of a game
// formatTime / startTimer: show and run the mm:ss timer
// startGame: sets up a new puzzle for the chosen level and difficulty
// fillLevelSelect: only lists the levels the player has unlocked
// newPuzzle: starts a new game with the level and difficulty chosen in the menu
// setupPage: runs once when play.html opens, connecting the buttons and starting the first game

// ---------- making the puzzle ----------

function makeEmpty() {
    let g = [];
    for (let r = 0; r < size; r++) {
        let row = [];
        for (let c = 0; c < size; c++) {
            row.push(0);
        }
        g.push(row);
    }
    return g;
}

function copyGrid(g) {
    return g.map(row => row.slice());
}

// check if symbol n can go at row r, column c
function canPlace(g, r, c, n) {
    for (let i = 0; i < size; i++) {
        if (g[r][i] == n || g[i][c] == n) {
            return false;
        }
    }
    let startRow = Math.floor(r / boxRows) * boxRows;
    let startCol = Math.floor(c / boxCols) * boxCols;
    for (let i = 0; i < boxRows; i++) {
        for (let j = 0; j < boxCols; j++) {
            if (g[startRow + i][startCol + j] == n) {
                return false;
            }
        }
    }
    return true;
}

// fill the whole grid using backtracking
function fillGrid(g) {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (g[r][c] == 0) {
                let nums = [];
                for (let n = 1; n <= size; n++) {
                    nums.push(n);
                }
                shuffle(nums);
                for (let n of nums) {
                    if (canPlace(g, r, c, n)) {
                        g[r][c] = n;
                        if (fillGrid(g)) {
                            return true;
                        }
                        g[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

// count solutions, stopping early once we find more than one
function countSolutions(g) {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (g[r][c] == 0) {
                let count = 0;
                for (let n = 1; n <= size; n++) {
                    if (canPlace(g, r, c, n)) {
                        g[r][c] = n;
                        count += countSolutions(g);
                        g[r][c] = 0;
                        if (count > 1) {
                            return count;
                        }
                    }
                }
                return count;
            }
        }
    }
    return 1;
}

// make a full grid, then remove cells while keeping one solution
function makePuzzle() {
    solution = makeEmpty();
    fillGrid(solution);
    puzzle = copyGrid(solution);

    let toRemove = removeCounts[size][difficulty];
    let cells = [];
    for (let i = 0; i < size * size; i++) {
        cells.push(i);
    }
    shuffle(cells);

    let removed = 0;
    for (let k of cells) {
        if (removed >= toRemove) {
            break;
        }
        let r = Math.floor(k / size);
        let c = k % size;
        let backup = puzzle[r][c];
        puzzle[r][c] = 0;

        if (countSolutions(copyGrid(puzzle)) != 1) {
            puzzle[r][c] = backup;
        } else {
            removed++;
        }
    }
    grid = copyGrid(puzzle);
    notes = makeNotes();
}

// an empty list of notes for every square
function makeNotes() {
    let n = [];
    for (let r = 0; r < size; r++) {
        let row = [];
        for (let c = 0; c < size; c++) {
            row.push([]);
        }
        n.push(row);
    }
    return n;
}

// ---------- drawing ----------

function sameBox(r1, c1, r2, c2) {
    return Math.floor(r1 / boxRows) == Math.floor(r2 / boxRows) &&
        Math.floor(c1 / boxCols) == Math.floor(c2 / boxCols);
}

function drawBoard() {
    let board = document.getElementById("board");
    board.innerHTML = "";
    board.style.gridTemplateColumns = "repeat(" + size + ", 1fr)";

    let selectedValue = grid[selectedRow][selectedCol];

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            let cell = document.createElement("button");
            cell.className = "cell";

            // thick lines between boxes
            if ((c + 1) % boxCols == 0 && c != size - 1) {
                cell.classList.add("box-right");
            }
            if ((r + 1) % boxRows == 0 && r != size - 1) {
                cell.classList.add("box-bottom");
            }
            if (c == size - 1) {
                cell.classList.add("last-col");
            }
            if (r == size - 1) {
                cell.classList.add("last-row");
            }

            // highlights: row, column and box of the chosen square, then matching symbols
            if (r == selectedRow || c == selectedCol || sameBox(r, c, selectedRow, selectedCol)) {
                cell.classList.add("zone");
            }
            if (selectedValue != 0 && grid[r][c] == selectedValue) {
                cell.classList.add("same");
            }
            if (puzzle[r][c] != 0) {
                cell.classList.add("given");
            } else if (grid[r][c] != 0 && grid[r][c] != solution[r][c]) {
                cell.classList.add("wrong");
            }
            if (r == selectedRow && c == selectedCol) {
                cell.classList.add("picked");
            }

            // animations for the move just made
            let key = r + "-" + c;
            if (key == lastPlaced) {
                cell.classList.add("pop");
            }
            if (key == lastWrong) {
                cell.classList.add("shake");
            }
            if (flashCells.includes(key)) {
                // a ripple: squares further from the move flash a little later
                cell.classList.add("flash");
                cell.style.animationDelay = (Math.abs(r - selectedRow) + Math.abs(c - selectedCol)) * 40 + "ms";
            }

            if (grid[r][c] != 0) {
                let html = symbolHtml(gameSymbols[grid[r][c] - 1]);
                if (showNumbers) {
                    html = '<span class="num">' + grid[r][c] + '</span>' + html;
                }
                cell.innerHTML = html;
            } else if (notes[r][c].length > 0) {
                // small pencil marks, laid out like the boxes (2 or 3 across)
                let html = '<div class="notes" style="grid-template-columns: repeat(' + boxCols + ', 1fr)">';
                for (let n = 1; n <= size; n++) {
                    html += notes[r][c].includes(n) ? symbolHtml(gameSymbols[n - 1]) : '<span></span>';
                }
                cell.innerHTML = html + '</div>';
            }

            cell.onclick = function () {
                selectedRow = r;
                selectedCol = c;
                drawAll();
            };
            board.appendChild(cell);
        }
    }
}

// how many of symbol n are correctly placed
function countPlaced(n) {
    let count = 0;
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (grid[r][c] == n && solution[r][c] == n) {
                count++;
            }
        }
    }
    return count;
}

function drawPalette() {
    let palette = document.getElementById("palette");
    palette.innerHTML = "";
    palette.className = notesMode ? "palette notes-on" : "palette";

    for (let n = 1; n <= size; n++) {
        let left = size - countPlaced(n);
        let key = document.createElement("button");
        key.className = "key press";

        let html = symbolHtml(gameSymbols[n - 1]);
        if (showNumbers) {
            html += '<div><b>' + n + ' · ' + gameSymbols[n - 1].name + '</b>';
        } else {
            html += '<div><b>' + gameSymbols[n - 1].name + '</b>';
        }
        html += '<small>' + (left == 0 ? "All placed" : left + " left") + '</small></div>';
        key.innerHTML = html;

        if (left == 0) {
            // every one of this symbol is placed, so it can't be picked
            key.classList.add("done");
            key.disabled = true;
        } else {
            key.onclick = function () {
                placeSymbol(n);
            };
        }
        palette.appendChild(key);
    }
}

function drawInfo() {
    let value = grid[selectedRow][selectedCol];
    if (value == 0) {
        document.getElementById("infoLabel").textContent = "Selected square";
        document.getElementById("infoTitle").textContent = "Empty square";
        document.getElementById("infoText").textContent = "Pick a symbol below to place it here.";
    } else {
        let s = gameSymbols[value - 1];
        document.getElementById("infoLabel").textContent = "This symbol means";
        document.getElementById("infoTitle").textContent = s.name;
        document.getElementById("infoText").textContent = s.meaning;
    }
}

function drawStatus() {
    document.getElementById("scoreText").textContent = score;
    let m = document.getElementById("mistakesText");
    m.textContent = mistakes + "/" + maxMistakes;
    m.style.color = mistakes > 0 ? "var(--wrong)" : "";

    document.getElementById("hintBadge").textContent = hintsLeft;

    let notesBadge = document.getElementById("notesBadge");
    notesBadge.textContent = notesMode ? "ON" : "OFF";
    notesBadge.className = notesMode ? "badge" : "badge off";

    document.getElementById("soundBtn").innerHTML = soundOn ? icons.sound : icons.mute;

    let numBadge = document.getElementById("numBadge");
    numBadge.textContent = showNumbers ? "ON" : "OFF";
    numBadge.className = showNumbers ? "badge" : "badge off";
}

function drawAll() {
    drawWeave();
    drawBoard();
    drawPalette();
    drawInfo();
    drawStatus();
}

// ---------- playing ----------

// put symbol n (or 0 to erase) in the selected square
function placeSymbol(n) {
    let r = selectedRow;
    let c = selectedCol;

    // in notes mode a symbol only pencils a note in
    if (notesMode && n != 0) {
        toggleNote(n);
        return;
    }
    // erasing an empty square clears its notes
    if (n == 0 && grid[r][c] == 0 && !finished) {
        notes[r][c] = [];
        drawAll();
        return;
    }
    if (finished || puzzle[r][c] != 0 || grid[r][c] == n) {
        return;
    }

    // remember the move so it can be undone
    moveHistory.push({ r: r, c: c, old: grid[r][c] });
    grid[r][c] = n;

    let sound = "";
    if (n != 0) {
        if (n == solution[r][c]) {
            // points only the first time a square is filled correctly
            let key = r + "-" + c;
            if (!scoredCells.includes(key)) {
                scoredCells.push(key);
                score += 10;
                cowriesEarned++;
            }
            clearNotes(r, c, n);
            sound = "right";
            lastPlaced = r + "-" + c;
            flashCells = findFlashCells(r, c);
        } else {
            mistakes++;
            score = Math.max(0, score - 5);
            sound = "wrong";
            lastWrong = r + "-" + c;
        }
    }

    drawAll();
    // the animations only play once, so forget the move
    lastPlaced = "";
    lastWrong = "";
    flashCells = [];
    if (sound == "right" && gained) {
        sound = "unit";   // finished a row, column or box
    }
    playSound(sound);

    if (mistakes >= maxMistakes) {
        gameOver();
    } else {
        checkWin();
    }
}

function undoMove() {
    if (finished || moveHistory.length == 0) {
        return;
    }
    let move = moveHistory.pop();
    grid[move.r][move.c] = move.old;
    selectedRow = move.r;
    selectedCol = move.c;
    drawAll();
}

// fill the selected square with the right symbol (no points for it)
function useHint() {
    let r = selectedRow;
    let c = selectedCol;
    if (finished || puzzle[r][c] != 0 || grid[r][c] == solution[r][c]) {
        return;
    }
    moveHistory.push({ r: r, c: c, old: grid[r][c] });
    grid[r][c] = solution[r][c];
    scoredCells.push(r + "-" + c);
    clearNotes(r, c, solution[r][c]);
    hintsUsed++;
    lastPlaced = r + "-" + c;
    flashCells = findFlashCells(r, c);
    drawAll();
    lastPlaced = "";
    flashCells = [];
    checkWin();
}

// ask which symbol matches a meaning (from the symbols in this puzzle)
function openHint() {
    let r = selectedRow;
    let c = selectedCol;
    if (finished || hintsLeft == 0 || puzzle[r][c] != 0 || grid[r][c] == solution[r][c]) {
        return;
    }
    hintAnswered = false;

    let q = gameSymbols[Math.floor(Math.random() * gameSymbols.length)];
    let options = shuffle(gameSymbols.filter(s => s.name != q.name)).slice(0, 3);
    options.push(q);
    shuffle(options);

    document.getElementById("hintQuestion").textContent = "“" + q.meaning + "”";
    let feedback = document.getElementById("hintFeedback");
    feedback.className = "feedback";
    feedback.textContent = "Get it right and the selected square is filled for you.";

    let box = document.getElementById("hintOptions");
    box.innerHTML = "";
    for (let opt of options) {
        let btn = document.createElement("button");
        btn.className = "option press";
        btn.innerHTML = symbolHtml(opt) + opt.name;
        btn.dataset.name = opt.name;
        btn.onclick = function () {
            answerHint(btn, opt, q);
        };
        box.appendChild(btn);
    }
    document.getElementById("hintOverlay").classList.add("show");
}

function answerHint(btn, opt, q) {
    if (hintAnswered) {
        return;
    }
    hintAnswered = true;
    hintsLeft--;   // a try is used up, right or wrong

    let feedback = document.getElementById("hintFeedback");
    if (opt.name == q.name) {
        btn.classList.add("right");
        feedback.className = "feedback good";
        feedback.textContent = "Correct! Here's your hint.";
        playSound("right");
        setTimeout(function () {
            document.getElementById("hintOverlay").classList.remove("show");
            useHint();
        }, 900);
    } else {
        btn.classList.add("wrong-answer");
        feedback.className = "feedback bad";
        feedback.textContent = "Not quite. That one is " + q.name + ". No hint this time.";
        for (let b of document.querySelectorAll("#hintOptions .option")) {
            if (b.dataset.name == q.name) {
                b.classList.add("right");
            }
        }
        playSound("wrong");
    }
    drawStatus();
}

// ---------- notes ----------

// add or remove note n in the selected square (only in empty squares)
function toggleNote(n) {
    let r = selectedRow;
    let c = selectedCol;
    if (finished || puzzle[r][c] != 0 || grid[r][c] != 0) {
        return;
    }
    if (notes[r][c].includes(n)) {
        notes[r][c] = notes[r][c].filter(x => x != n);
    } else {
        notes[r][c].push(n);
    }
    drawAll();
}

// when symbol n is placed correctly, clear that square's notes
// and remove n from the notes in the same row, column and box
function clearNotes(r, c, n) {
    notes[r][c] = [];
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (i == r || j == c || sameBox(i, j, r, c)) {
                notes[i][j] = notes[i][j].filter(x => x != n);
            }
        }
    }
}

// ---------- kente weave ----------

// how many rows, columns and boxes are completely correct
function countDoneUnits() {
    let count = 0;
    let boxesAcross = size / boxCols;
    for (let i = 0; i < size; i++) {
        let rowDone = true;
        let colDone = true;
        let boxDone = true;
        let boxRow = Math.floor(i / boxesAcross) * boxRows;
        let boxCol = (i % boxesAcross) * boxCols;

        for (let j = 0; j < size; j++) {
            if (grid[i][j] != solution[i][j]) {
                rowDone = false;
            }
            if (grid[j][i] != solution[j][i]) {
                colDone = false;
            }
            let r = boxRow + Math.floor(j / boxCols);
            let c = boxCol + (j % boxCols);
            if (grid[r][c] != solution[r][c]) {
                boxDone = false;
            }
        }
        if (rowDone) count++;
        if (colDone) count++;
        if (boxDone) count++;
    }
    return count;
}

function drawWeave() {
    let done = countDoneUnits();
    let before = unitsDone;
    gained = done > before;
    unitsDone = done;

    let html = "";
    for (let i = 0; i < size * 3; i++) {
        if (i < done) {
            // new strips slide in
            let fresh = (gained && i >= before) ? " fresh" : "";
            html += '<span class="k' + (i % 3) + fresh + '"></span>';
        } else {
            html += '<span></span>';
        }
    }
    document.getElementById("weave").innerHTML = html;
}

// the squares of the row, column and box of (r, c) that are now completely correct
function findFlashCells(r, c) {
    let rowDone = true;
    let colDone = true;
    let boxDone = true;
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            let right = grid[i][j] == solution[i][j];
            if (i == r && !right) rowDone = false;
            if (j == c && !right) colDone = false;
            if (sameBox(i, j, r, c) && !right) boxDone = false;
        }
    }

    let cells = [];
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if ((rowDone && i == r) || (colDone && j == c) || (boxDone && sameBox(i, j, r, c))) {
                cells.push(i + "-" + j);
            }
        }
    }
    return cells;
}

// ---------- celebration ----------

// drops pieces of confetti in kente colours over the screen, then removes them
function celebrate() {
    let colours = ["#F5B83D", "#1F7A4D", "#C0392B", "#8B5CF6"];
    let box = document.createElement("div");
    box.className = "confetti";
    for (let i = 0; i < 70; i++) {
        let piece = document.createElement("span");
        piece.style.left = Math.random() * 100 + "%";
        piece.style.background = colours[i % colours.length];
        piece.style.animationDuration = (2 + Math.random() * 2) + "s";
        piece.style.animationDelay = (Math.random() * 0.8) + "s";
        box.appendChild(piece);
    }
    document.body.appendChild(box);
    setTimeout(function () {
        box.remove();
    }, 5000);
}

// ---------- sounds ----------

// a short note: freq is the pitch, start and length are in seconds,
// type is the sound's shape ("sine" is soft, "triangle" is brighter)
function tone(freq, start, length, type) {
    let osc = audio.createOscillator();
    let gain = audio.createGain();
    let t = audio.currentTime + start;
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + length);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + length);
}

// a drum tap: the pitch drops quickly, like hitting a drum
function drum(freq, start) {
    let osc = audio.createOscillator();
    let gain = audio.createGain();
    let t = audio.currentTime + start;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq / 3, t + 0.15);
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.25);
}

function playSound(name) {
    if (!soundOn || name == "") {
        return;
    }
    if (audio == null) {
        audio = new AudioContext();
    }
    if (name == "right") {
        // a bright two-note "ding-ding" going up
        tone(880, 0, 0.12, "triangle");
        tone(1319, 0.07, 0.2, "triangle");
    } else if (name == "wrong") {
        drum(90, 0);
        drum(90, 0.12);
    } else if (name == "unit") {
        // a quick rising jingle for a finished row, column or box
        tone(988, 0, 0.1, "triangle");
        tone(1319, 0.08, 0.1, "triangle");
        tone(1568, 0.16, 0.1, "triangle");
        tone(1976, 0.24, 0.3, "triangle");
    } else if (name == "win") {
        drum(200, 0);
        drum(200, 0.15);
        drum(260, 0.3);
        tone(523, 0.45, 0.2);
        tone(659, 0.6, 0.2);
        tone(784, 0.75, 0.5);
    }
}

function checkWin() {
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (grid[r][c] != solution[r][c]) {
                return;
            }
        }
    }
    finished = true;
    clearInterval(timer);

    // bonus points for every mistake you didn't use
    score += (maxMistakes - mistakes) * 20;
    drawStatus();
    playSound("win");
    celebrate();
    saveGame();
    showFact();
}

function gameOver() {
    finished = true;
    clearInterval(timer);
    // you still keep the cowries for the squares you got right
    let user = getCurrentUser();
    addCowries(user, cowriesEarned);
    updateUser(user);
    showEnd("Out of mistakes", "Every master was once a beginner. You still earned " + cowriesEarned + (cowriesEarned == 1 ? " cowrie" : " cowries") + ". Try again.", "Read the rules", "rules.html");
}

// save the finished puzzle to the player's progress
function saveGame() {
    let user = getCurrentUser();
    let oldLevel = getCurrentLevel(user);
    let firstToday = !user.games.some(g => g.date.slice(0, 10) == today());

    user.games.push({
        level: level,
        size: size,
        difficulty: difficulty,
        daily: dailyNumber,
        score: score,
        time: seconds,
        date: new Date().toISOString()
    });
    updateUser(user);

    // cowries: 1 per correct square, plus a bonus for winning (bigger grids give more)
    let bonus = { 4: 5, 6: 10, 9: 20 }[size];
    if (dailyNumber > 0) {
        bonus += 10;
    }
    addCowries(user, cowriesEarned + bonus);
    updateUser(user);

    let text = "Solved in " + formatTime(seconds) + " with " + score + " points. +" + (cowriesEarned + bonus) + " cowries.";
    let title = "Ayekoo!";

    // every 7 days in a row earns a streak saver (you can hold 2)
    let streak = getStreak(user);
    if (firstToday && streak % 7 == 0 && (user.savers || 0) < 2) {
        user.savers = (user.savers || 0) + 1;
        updateUser(user);
        text += " " + streak + "-day streak! You earned a streak saver: it will cover a day you miss.";
    }

    if (dailyNumber > 0) {
        showEnd("Daily #" + dailyNumber + " solved!", text + " Share your result, then come back tomorrow for a new one.", "Share result", "#");
        document.getElementById("endLink").onclick = function () {
            shareDaily();
            return false;
        };
        return;
    }

    let newLevel = getCurrentLevel(user);
    if (newLevel > oldLevel) {
        let done = cultures[getLevelCulture(oldLevel)];
        if (newLevel > maxLevel) {
            // finished the very last level: every symbol is collected
            title = "Ayekoo, master!";
            text += " You've mastered every symbol in the game! New cultures are on the way. Keep your streak alive so you're ready.";
        } else if (oldLevel % 3 == 0) {
            // finished the last level of a chapter: the next culture unlocks
            let next = cultures[getLevelCulture(newLevel)];
            title = done.people + " chapter complete!";
            text += " You've mastered all 9 " + done.name + " symbols. The " + next.name + " symbols are now unlocked, and so are Mixed puzzles.";
        } else {
            text += " New level and symbols unlocked!";
        }
        fillLevelSelect();
    }
    showEnd(title, text, "Take the symbol quiz", "quiz.html");
}

function showFact() {
    document.getElementById("endFactText").textContent = facts[Math.floor(Math.random() * facts.length)];
    document.getElementById("endFact").style.display = "block";
}

function showEnd(title, text, linkText, linkHref) {
    document.getElementById("endFact").style.display = "none";   // only wins show a fact
    document.getElementById("endTitle").textContent = title;
    document.getElementById("endText").textContent = text;
    let link = document.getElementById("endLink");
    link.textContent = linkText;
    link.href = linkHref;
    link.onclick = null;
    document.getElementById("endOverlay").classList.add("show");
}

// ---------- timer ----------
// (formatTime is in app.js, because the home page uses it too)

function startTimer() {
    clearInterval(timer);
    seconds = 0;
    document.getElementById("timeText").textContent = "00:00";
    timer = setInterval(function () {
        seconds++;
        document.getElementById("timeText").textContent = formatTime(seconds);
    }, 1000);
}

// ---------- starting a game ----------

function startGame(newLevel, newDifficulty) {
    level = newLevel;
    difficulty = newDifficulty;
    if (level == 0) {
        // mixed: 9 random symbols from everything the player has unlocked
        size = 9;
        gameSymbols = shuffle(getUnlockedSymbols(getCurrentUser())).slice(0, 9);
    } else {
        size = getGridSize(level);
        gameSymbols = getLevelSymbols(level).slice(0, size);
    }
    boxRows = (size == 9) ? 3 : 2;
    boxCols = (size == 4) ? 2 : 3;

    finished = false;
    score = 0;
    mistakes = 0;
    maxMistakes = mistakeLimits[size];
    hintsLeft = 3;
    hintsUsed = 0;
    cowriesEarned = 0;
    notesMode = false;
    moveHistory = [];
    scoredCells = [];

    let names = { easy: "Easy", medium: "Medium", hard: "Hard" };
    let chapter = (level == 0) ? "All your symbols" : cultures[getLevelCulture(level)].name;
    document.getElementById("title").textContent = (level == 0) ? "Mixed" : "Level " + level;
    document.getElementById("subtitle").textContent = chapter + " · " + size + "×" + size + " · " + names[difficulty];
    document.getElementById("endOverlay").classList.remove("show");

    makePuzzle();
    unitsDone = countDoneUnits();   // so squares filled at the start don't play a sound

    // start on the first empty square
    selectedRow = 0;
    selectedCol = 0;
    for (let r = size - 1; r >= 0; r--) {
        for (let c = size - 1; c >= 0; c--) {
            if (puzzle[r][c] == 0) {
                selectedRow = r;
                selectedCol = c;
            }
        }
    }

    drawAll();
    startTimer();
}

// only show levels the player has unlocked
function fillLevelSelect() {
    let user = getCurrentUser();
    let current = getCurrentLevel(user);
    let select = document.getElementById("levelSelect");
    select.innerHTML = "";

    for (let l = 1; l <= Math.min(current, maxLevel); l++) {
        let option = document.createElement("option");
        let n = getGridSize(l);
        option.value = l;
        option.textContent = "Level " + l + " · " + cultures[getLevelCulture(l)].name + " (" + n + "×" + n + ")";
        if (l == level) {
            option.selected = true;
        }
        select.appendChild(option);
    }

    // after the first chapter, mixed puzzles use symbols from every culture unlocked
    if (current > 3) {
        let option = document.createElement("option");
        option.value = 0;
        option.textContent = "Mixed · all your symbols (9×9)";
        if (level == 0) {
            option.selected = true;
        }
        select.appendChild(option);
    }
}

function newPuzzle() {
    dailyNumber = 0;
    let chosenLevel = Number(document.getElementById("levelSelect").value);
    let chosenDifficulty = document.getElementById("difficultySelect").value;
    startGame(chosenLevel, chosenDifficulty);
}

// called once when play.html loads
function setupPage() {
    let user = requireLogin();
    drawNav("play");

    // best score so far
    let best = 0;
    for (let g of user.games) {
        if (g.score > best) {
            best = g.score;
        }
    }
    document.getElementById("bestText").textContent = best;

    level = Math.min(getCurrentLevel(user), maxLevel);
    fillLevelSelect();

    document.getElementById("newPuzzleBtn").onclick = newPuzzle;
    document.getElementById("endAgain").onclick = newPuzzle;
    document.getElementById("undoBtn").onclick = undoMove;
    document.getElementById("eraseBtn").onclick = function () {
        placeSymbol(0);
    };
    document.getElementById("hintBtn").onclick = openHint;
    document.getElementById("hintClose").onclick = function () {
        document.getElementById("hintOverlay").classList.remove("show");
    };
    document.getElementById("notesBtn").onclick = function () {
        notesMode = !notesMode;
        drawAll();
    };
    document.getElementById("soundBtn").onclick = function () {
        soundOn = !soundOn;
        localStorage.setItem("sound", soundOn ? "on" : "off");
        drawStatus();
    };
    document.getElementById("numbersBtn").onclick = function () {
        showNumbers = !showNumbers;
        drawAll();
    };

    // play.html?daily=1 opens today's daily puzzle
    if (window.location.search.includes("daily")) {
        startDaily();
    } else {
        startGame(level, "easy");
    }

    // first time playing: show the tips, and wait to start the timer until they're closed
    document.getElementById("tipNext").onclick = function () {
        tipIndex++;
        if (tipIndex < tips.length) {
            showTip();
        } else {
            closeTips();
        }
    };
    document.getElementById("tipSkip").onclick = closeTips;
    if (!user.tipsSeen) {
        clearInterval(timer);
        tipIndex = 0;
        showTip();
        document.getElementById("tipsOverlay").classList.add("show");
    }
}

// ---------- tips ----------

function showTip() {
    let tip = tips[tipIndex];
    document.getElementById("tipStep").textContent = "Tip " + (tipIndex + 1) + " of " + tips.length;
    document.getElementById("tipTitle").textContent = tip.title;
    document.getElementById("tipText").textContent = tip.text;
    document.getElementById("tipNext").textContent = (tipIndex == tips.length - 1) ? "Let's play" : "Next";

    let dots = "";
    for (let i = 0; i < tips.length; i++) {
        dots += (i == tipIndex) ? '<span class="on"></span>' : '<span></span>';
    }
    document.getElementById("tipDots").innerHTML = dots;
}

function closeTips() {
    document.getElementById("tipsOverlay").classList.remove("show");
    let user = getCurrentUser();
    user.tipsSeen = true;   // don't show them again
    updateUser(user);
    startTimer();
}

// ---------- daily puzzle ----------

// everyone gets the same 6×6 puzzle today, because the random numbers use the same seed.
// the culture changes each day (Adinkra one day, Ga Samai the next...)
function startDaily() {
    dailyNumber = getDailyNumber();
    let chapter = dailyNumber % Object.keys(cultures).length;
    seed = dailyNumber;
    startGame(chapter * 3 + 2, "medium");   // the 6×6 level of that chapter
    seed = 0;   // back to normal random numbers
    document.getElementById("title").textContent = "Daily #" + dailyNumber;
}

// shareDaily: copies (or shares on phones) a short result, like Wordle
function shareDaily() {
    let squares = "";
    for (let i = 0; i < maxMistakes; i++) {
        squares += (i < maxMistakes - mistakes) ? "🟨" : "⬛";
    }
    let text = "AdinKraze Daily #" + dailyNumber + " · " + cultures[getLevelCulture(level)].name + "\n" +
        squares + "\n" +
        "⏱ " + formatTime(seconds) + " · " + mistakes + " mistakes · " + hintsUsed + " hints\n" +
        window.location.href.split("play.html")[0];

    if (navigator.share) {
        navigator.share({ text: text });
    } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
        document.getElementById("endLink").textContent = "Copied!";
    } else {
        prompt("Copy your result:", text);
    }
}
