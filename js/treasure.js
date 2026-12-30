// treasure.js: the Treasure page.
// Players spend cowries to uncover tiles of a mystery picture, then guess what it is
// (the earlier they guess right, the more cowries they win). Cowries also unlock board themes.

// how much things cost
let tilePrice = 4;

// the mystery pictures: 12×12 pixel art. Each letter in rows is one pixel, colours says what colour it is
let pictures = [
    {
        name: "Pineapple",
        colours: { ".": "#BEE3F8", "g": "#2F9E44", "G": "#1E7A33", "y": "#F5B83D", "o": "#D9822B" },
        rows: [
            "....g..g....",
            "..g.gGgg.g..",
            "...gGggGg...",
            "....gGGg....",
            "....yyyy....",
            "...yoyyoy...",
            "..yyyoyyyy..",
            "..yoyyoyyo..",
            "..yyyoyyyy..",
            "..yoyyoyyo..",
            "...yyyoyy...",
            "....yyyy...."
        ]
    },
    {
        name: "Coconut tree",
        colours: { ".": "#BEE3F8", "g": "#2F9E44", "G": "#1E7A33", "b": "#8B5A2B", "c": "#6B3E1E", "s": "#F2D49B", "w": "#4DABF7" },
        rows: [
            "..gg....gg..",
            ".g..gggg..g.",
            "g..gGGGGg..g",
            "..g.gccg.g..",
            ".g...cc...g.",
            ".....bb.....",
            "......b.....",
            "......bb....",
            "......bb....",
            ".....bb.....",
            "ssssssbbssss",
            "wwwwwwwwwwww"
        ]
    },
    {
        name: "Football",
        colours: { ".": "#8CE99A", "w": "#FFFFFF", "k": "#212529", "l": "#ADB5BD" },
        rows: [
            "............",
            "....kkkk....",
            "..kkwwwwkk..",
            ".kwwwkkwwwk.",
            ".kwwkkkkwwk.",
            "kwkwwkkwwkwk",
            "kkkwwwwwwkkk",
            "kwkwwwwwwkwk",
            ".kwwkwwkwwk.",
            ".kwkkwwkkwk.",
            "..kkwwwwkk..",
            "....kkkk...."
        ]
    },
    {
        name: "Ice cream",
        colours: { ".": "#FFE3EC", "p": "#F783AC", "P": "#E64980", "m": "#FFFFFF", "c": "#D9A35B", "C": "#B07A3A", "r": "#E03131" },
        rows: [
            ".....rr.....",
            "....pppp....",
            "...ppmppp...",
            "..ppppppPp..",
            "..pmppppPp..",
            "..PPPPPPPP..",
            "..cCcCcCcC..",
            "...CcCcCc...",
            "...cCcCcC...",
            "....CcCc....",
            "....cCcC....",
            ".....cc....."
        ]
    },
    {
        name: "Fish",
        colours: { ".": "#74C0FC", "o": "#FF922B", "O": "#E8590C", "w": "#FFFFFF", "k": "#212529", "b": "#A5D8FF" },
        rows: [
            "............",
            "..b.........",
            ".b..oooo....",
            "...ooOOooo..",
            "O.oooOOoooo.",
            "OOooooooowko",
            "OOOooooooooo",
            "OOooOOoooooo",
            "O.oooOOoooo.",
            "...ooooooo..",
            "....oooo..b.",
            "..........b."
        ]
    },
    {
        name: "Tro-tro",
        colours: { ".": "#BEE3F8", "y": "#FCC419", "Y": "#E67700", "w": "#D0EBFF", "k": "#212529", "g": "#868E96", "r": "#E03131", "s": "#ADB5BD" },
        rows: [
            "............",
            "...ssssss...",
            ".yyyyyyyyyy.",
            ".ywwywwywwy.",
            ".ywwywwywwyy",
            ".yyyyyyyyyyy",
            ".yYYYYYYYYry",
            ".yyyyyyyyyyy",
            ".ykkyyyykkyy",
            "..kgk..kgk..",
            "...k....k...",
            "gggggggggggg"
        ]
    }
];

// wrong answers mixed in with the right one when guessing
let decoys = ["Football", "Pineapple", "Coconut tree", "Ice cream", "Fish", "Tro-tro", "Banana", "Bird", "Boat", "Star", "Mango", "Drum"];

// the board themes. colours are only for the preview dots; the real colours are in style.css (.theme-...)
let themes = [
    { id: "purple", name: "Royal purple", price: 0 },
    { id: "kente", name: "Kente gold", price: 60 },
    { id: "ocean", name: "Ocean", price: 100 },
    { id: "forest", name: "Forest", price: 100 },
    { id: "sunset", name: "Sunset", price: 150 }
];

let user = null;

// getMystery: the player's current mystery picture (starts a new one if there isn't one)
function getMystery() {
    if (user.mystery == undefined) {
        newMystery();
    }
    return user.mystery;
}

// newMystery: picks the next picture and 4 answers to choose from
function newMystery() {
    let picture = (user.picturesSolved || 0) % pictures.length;
    let answer = pictures[picture].name;
    let options = shuffle(decoys.filter(d => d != answer)).slice(0, 3);
    options.push(answer);
    shuffle(options);
    user.mystery = { picture: picture, revealed: [], wrong: [], options: options, solved: false };
    updateUser(user);
}

// drawCowries: shows how many cowries the player has
function drawCowries() {
    document.getElementById("cowrieChip").innerHTML = icons.cowrie + getCowries(user) + " cowries";
}

// drawMystery: the picture with its tiles, and the guess buttons
function drawMystery() {
    let m = getMystery();
    let pic = pictures[m.picture];

    document.getElementById("mysteryTitle").textContent = "Mystery picture #" + ((user.picturesSolved || 0) + 1);

    // the 12×12 pixels
    let pixels = "";
    for (let row of pic.rows) {
        for (let ch of row) {
            pixels += '<span style="background: ' + pic.colours[ch] + '"></span>';
        }
    }
    document.getElementById("pixels").innerHTML = pixels;

    // 36 tiles on top (6×6), each covers 2×2 pixels
    let tiles = document.getElementById("tiles");
    tiles.innerHTML = "";
    for (let i = 0; i < 36; i++) {
        let tile = document.createElement("button");
        let open = m.solved || m.revealed.includes(i);
        tile.className = open ? "tile open" : "tile press";
        if (!open) {
            tile.innerHTML = "?";
            tile.onclick = function () {
                buyTile(i);
            };
        }
        tiles.appendChild(tile);
    }

    // guess buttons
    let box = document.getElementById("guesses");
    box.innerHTML = "";
    for (let name of m.options) {
        let btn = document.createElement("button");
        btn.textContent = name;
        btn.className = "btn btn-outline press guess";
        if (m.wrong.includes(name)) {
            btn.classList.add("wrong-guess");
            btn.disabled = true;
        }
        if (m.solved && name == pic.name) {
            btn.classList.add("right-guess");
        }
        if (m.solved) {
            btn.disabled = true;
        }
        btn.onclick = function () {
            guess(name);
        };
        box.appendChild(btn);
    }

    drawMysteryText();
    document.getElementById("nextMystery").style.display = m.solved ? "flex" : "none";
}

// drawMysteryText: how much a right guess would win right now
function drawMysteryText() {
    let m = getMystery();
    let hidden = 36 - m.revealed.length;
    if (m.solved) {
        document.getElementById("mysteryText").textContent = "Solved! Start the next one whenever you're ready.";
    } else {
        document.getElementById("mysteryText").textContent = "Tap a tile to uncover it for " + tilePrice + " cowries. Guess right now and win " + (10 + hidden * 3) + " cowries. Fewer tiles uncovered = bigger prize!";
    }
}

// buyTile: uncovers tile i if the player has enough cowries
function buyTile(i) {
    let m = getMystery();
    if (getCowries(user) < tilePrice) {
        showMessage("You need " + tilePrice + " cowries. Solve a puzzle or take the quiz to earn more!", "bad");
        return;
    }
    addCowries(user, -tilePrice);
    m.revealed.push(i);
    updateUser(user);
    showMessage("", "");
    drawCowries();

    // fade this tile away (without redrawing the others)
    let tile = document.getElementById("tiles").children[i];
    tile.className = "tile open";
    tile.onclick = null;
    drawMysteryText();
}

// guess: checks the player's guess
function guess(name) {
    let m = getMystery();
    let answer = pictures[m.picture].name;
    if (name == answer) {
        let prize = 10 + (36 - m.revealed.length) * 3;
        addCowries(user, prize);
        m.solved = true;
        user.picturesSolved = (user.picturesSolved || 0) + 1;
        updateUser(user);
        showMessage("Yes! It's " + answer + ". You won " + prize + " cowries!", "good");

        // fade every tile away, then redraw
        for (let tile of document.getElementById("tiles").children) {
            tile.className = "tile open";
        }
        drawCowries();
        drawThemes();
        setTimeout(drawMystery, 500);
        return;
    } else {
        m.wrong.push(name);
        updateUser(user);
        showMessage("Not " + name + ". Try another guess, or uncover more tiles.", "bad");
    }
    drawCowries();
    drawMystery();
    drawThemes();
}

function showMessage(text, kind) {
    let box = document.getElementById("mysteryMessage");
    box.textContent = text;
    box.className = "feedback " + kind;
    box.style.display = (text == "") ? "none" : "block";
}

// drawThemes: a card for each board theme, with a mini board preview
function drawThemes() {
    let owned = user.themes || ["purple"];
    let current = user.theme || "purple";
    let box = document.getElementById("themes");
    box.innerHTML = "";

    for (let t of themes) {
        let card = document.createElement("div");
        card.className = "theme-card";

        let preview = '<div class="theme-preview theme-' + t.id + '">';
        for (let i = 0; i < 9; i++) {
            preview += (i == 4) ? '<span class="pick"><i></i></span>' : (i % 2 == 0 ? '<span class="zone"></span>' : '<span></span>');
        }
        preview += '</div>';

        let button;
        if (t.id == current) {
            button = '<button class="btn btn-primary" disabled>In use</button>';
        } else if (owned.includes(t.id)) {
            button = '<button class="btn btn-outline press">Use</button>';
        } else {
            button = '<button class="btn btn-gold press">' + icons.cowrie + t.price + '</button>';
        }

        card.innerHTML = preview + '<b>' + t.name + '</b>' + button;
        card.querySelector("button").onclick = function () {
            chooseTheme(t);
        };
        box.appendChild(card);
    }
}

// chooseTheme: buys the theme if needed, then switches to it
function chooseTheme(t) {
    let owned = user.themes || ["purple"];
    if (!owned.includes(t.id)) {
        if (getCowries(user) < t.price) {
            alertTheme("You need " + t.price + " cowries for " + t.name + ". Keep playing!");
            return;
        }
        addCowries(user, -t.price);
        owned.push(t.id);
        user.themes = owned;
    }
    user.theme = t.id;
    updateUser(user);

    // swap the theme class on the page straight away
    for (let th of themes) {
        document.documentElement.classList.remove("theme-" + th.id);
    }
    document.documentElement.classList.add("theme-" + t.id);

    alertTheme("");
    drawCowries();
    drawThemes();
}

function alertTheme(text) {
    let box = document.getElementById("themeMessage");
    box.textContent = text;
    box.style.display = (text == "") ? "none" : "block";
}

// setupTreasure: runs once when treasure.html opens
function setupTreasure() {
    user = requireLogin();
    drawNav("treasure");
    document.getElementById("nextMystery").onclick = function () {
        newMystery();
        showMessage("", "");
        drawMystery();
    };
    drawCowries();
    drawMystery();
    drawThemes();
}
