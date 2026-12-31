// app.js: shared code loaded on every page.
// Holds the list of symbols, light/dark mode, the menu, saving and loading players
// from localStorage, and helpers for working out the player's level and streak.

// All the symbols in the game. level tells us when the symbol unlocks.
// Every 3 levels is a chapter with a new culture: levels 1-3 are Adinkra, levels 4-6 are Ga Samai.
let symbols = [
    // Adinkra symbols (Akan)
    { name: "Gye Nyame", meaning: "Except God - the supremacy of God", image: "gye_nyame.png", level: 1, culture: "adinkra" },
    { name: "Sankofa", meaning: "Go back and get it - learning from the past", image: "sankofa.png", level: 1, culture: "adinkra" },
    { name: "Dwennimmen", meaning: "Ram's horns - humility and strength", image: "dwennimmen.png", level: 1, culture: "adinkra" },
    { name: "Akoma", meaning: "The heart - patience and tolerance", image: "akoma.png", level: 1, culture: "adinkra" },
    { name: "Adinkrahene", meaning: "Chief of Adinkra symbols - greatness and leadership", image: "adinkrahene.png", level: 2, culture: "adinkra" },
    { name: "Eban", meaning: "Fence - love, safety and security", image: "eban.png", level: 2, culture: "adinkra" },
    { name: "Nkyinkyim", meaning: "Twisting - initiative, dynamism and versatility", image: "nkyinkyim.png", level: 3, culture: "adinkra" },
    { name: "Mate Masie", meaning: "What I hear, I keep - wisdom and knowledge", image: "mate_masie.png", level: 3, culture: "adinkra" },
    { name: "Bese Saka", meaning: "Sack of cola nuts - abundance and togetherness", image: "bese_saka.png", level: 3, culture: "adinkra" },

    // Ga Samai symbols (Ga). Images go in images/symbols/ga/
    // short is shown instead of the picture if the images can't load (many Ga names start with "A")
    { name: "Abui", meaning: "Needle - self-control", image: "ga/abui.png", level: 4, culture: "ga", short: "AB" },
    { name: "Akpokpolonto", meaning: "Tortoise - patience and peace", image: "ga/akpokpolonto.png", level: 4, culture: "ga", short: "AK" },
    { name: "Ashinɔ", meaning: "Beads - unity and cooperation", image: "ga/ashino.png", level: 4, culture: "ga", short: "SH" },
    { name: "Atoobi", meaning: "Tiny bird - respect everyone, big or small", image: "ga/atoobi.png", level: 4, culture: "ga", short: "TO" },
    { name: "Asamankama", meaning: "Thorny plant - be careful of the company you keep", image: "ga/asamankama.png", level: 5, culture: "ga", short: "SA" },
    { name: "Asrafoi", meaning: "Army - vigilance and unity of purpose", image: "ga/asrafoi.png", level: 5, culture: "ga", short: "SR" },
    { name: "Atswa", meaning: "Rifle - deal with problems early", image: "ga/atswa.png", level: 6, culture: "ga", short: "TS" },
    { name: "Abobonua", meaning: "Boastful bird - boasting leads to disappointment", image: "ga/abobonua.png", level: 6, culture: "ga", short: "BO" },
    { name: "Adashi", meaning: "Gratitude and appreciation", image: "ga/adashi.png", level: 6, culture: "ga", short: "AD" }
];

// the cultures, in the order they unlock
let cultures = {
    adinkra: { name: "Adinkra", people: "Akan" },
    ga: { name: "Ga Samai", people: "Ga" }
};

// the highest level in the game (6 for now)
let maxLevel = 0;
for (let s of symbols) {
    if (s.level > maxLevel) {
        maxLevel = s.level;
    }
}

// "welcome" in different Ghanaian languages, one is picked at random
let greetings = [
    { word: "Akwaaba", language: "Twi" },
    { word: "Woezɔ", language: "Ewe" },
    { word: "Barka da zuwa", language: "Hausa" }
];

// randomGreeting: picks one of the greetings
function randomGreeting() {
    return greetings[Math.floor(Math.random() * greetings.length)];
}

// ---------- levels and chapters ----------

// getGridSize: each chapter goes 4×4, then 6×6, then 9×9
function getGridSize(level) {
    return [4, 6, 9][(level - 1) % 3];
}

// getLevelCulture: which culture a level belongs to
function getLevelCulture(level) {
    return symbols.find(s => s.level == level).culture;
}

// getLevelSymbols: the symbols used in a level (its culture's symbols unlocked so far)
function getLevelSymbols(level) {
    return symbols.filter(s => s.culture == getLevelCulture(level) && s.level <= level);
}

// ---------- daily puzzle ----------

// seed 0 means normal random numbers. The daily puzzle sets a seed,
// so the "random" numbers come out the same for everyone and they all get the same puzzle.
let seed = 0;

// random: a number from 0 to 1, like Math.random()
function random() {
    if (seed == 0) {
        return Math.random();
    }
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
}

// getDailyNumber: today's daily puzzle number (Daily #1 was 1 December 2026, Ghana time)
function getDailyNumber() {
    return Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 86400000) + 1;
}

// getDailyGame: the player's result for today's daily puzzle, or null
function getDailyGame(user) {
    for (let g of user.games) {
        if (g.daily == getDailyNumber()) {
            return g;
        }
    }
    return null;
}

// ---------- light and dark mode ----------

// this runs straight away (app.js is loaded in the <head>) so the page never flashes the wrong colours
if (localStorage.getItem("theme") == "light") {
    document.documentElement.classList.add("light");
}

// the board theme the player picked on the Treasure page (e.g. "ocean")
let themePlayer = getCurrentUser();
if (themePlayer != null && themePlayer.theme) {
    document.documentElement.classList.add("theme-" + themePlayer.theme);
}

// toggleTheme: switches between light and dark mode and remembers the choice


function toggleTheme() {
    let html = document.documentElement;
    if (html.classList.contains("light")) {
        html.classList.remove("light");
        localStorage.setItem("theme", "dark");
    } else {
        html.classList.add("light");
        localStorage.setItem("theme", "light");
    }
}

// ---------- symbol images ----------

// if the first image can't load, show the symbol's first letters instead
let testImage = new Image();
testImage.onerror = function () {
    document.documentElement.classList.add("no-images");
};
testImage.src = "images/symbols/" + symbols[0].image;

// returns the html for one symbol picture
// (the black PNG is used as a mask, so CSS can paint it gold, purple or red)

// symbolHtml: returns the HTML for one symbol picture (the image is used as a mask so it can be recoloured)

function symbolHtml(s) {
    let url = "url(images/symbols/" + s.image + ")";
    return '<span class="sym" title="' + s.name + '">' +
        '<span class="sym-img" style="-webkit-mask-image: ' + url + '; mask-image: ' + url + '"></span>' +
        '<span class="sym-alt">' + (s.short || s.name.slice(0, 2)) + '</span></span>';
}

// ---------- icons ----------

let icons = {
    home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 12h16M12 4v16"/></svg>',
    symbols: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>',
    quiz: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/></svg>',
    rules: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    logout: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>',
    moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    lock: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>',
    treasure: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9C10 5 6 4.5 6 7s4 2 6 2zm0 0c2-4 6-4.5 6-2s-4 2-6 2z"/></svg>',
    cowrie: '<svg width="18" height="18" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="7" ry="9.5" fill="#F3E3C3" stroke="#B08A4E" stroke-width="1.5"/><path d="M12 5v14" stroke="#7A5A2E" stroke-width="2" stroke-linecap="round"/><path d="M10 8H9M10 11H8.8M10 14H9M14 8h1M14 11h1.2M14 14h1" stroke="#7A5A2E" stroke-width="1.2" stroke-linecap="round"/></svg>',
    trophy: '<svg width="34" height="34" viewBox="0 0 24 24" fill="#F5B83D"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3V3z"/></svg>',
    flame: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4.5 6 6 6 11.5a6 6 0 0 1-12 0c0-3 1.8-4.3 2.4-6 1.2 1.8 2.4 2.4 3.6 2.4C10.8 6.4 12 4.6 12 2z"/></svg>',
    undo: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    erase: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M16.5 3.5l4 4L10 18H6l-2-2 12.5-12.5z"/></svg>',
    notes: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
    sound: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    mute: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
    numbers: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/></svg>'
};

// ---------- navigation ----------

// draws the sidebar (desktop) and the tab bar (phone).
// active is the page we are on, e.g. "play"

// drawNav: builds the sidebar (desktop) and bottom tab bar (phone), highlighting the current page

function drawNav(active) {
    let pages = [
        { id: "home", label: "Home", href: "dashboard.html" },
        { id: "play", label: "Play", href: "play.html" },
        { id: "symbols", label: "Symbols", href: "learn.html" },
        { id: "quiz", label: "Quiz", href: "quiz.html" },
        { id: "treasure", label: "Treasure", href: "treasure.html" },
        { id: "rules", label: "Rules", href: "rules.html" }
    ];

    let side = '<a class="logo" href="dashboard.html">Adin<span>Kraze</span></a>';
    let tabs = "";

    for (let p of pages) {
        let on = (p.id == active) ? " active" : "";
        side += '<a class="nav-link' + on + '" href="' + p.href + '">' + icons[p.id] + p.label + '</a>';
        tabs += '<a class="tab' + on + '" href="' + p.href + '">' + icons[p.id] + p.label + '</a>';
    }

    // the player's card at the bottom of the sidebar
    let player = getCurrentUser();
    side += '<div class="side-bottom">';
    if (player != null) {
        let lvl = getCurrentLevel(player);
        let lvlText = (lvl > maxLevel) ? "All levels done" : "Level " + lvl;
        side += '<div class="player-card"><div class="avatar small" id="sideAvatar"></div>' +
            '<div><b id="sideName"></b><small>' + lvlText + ' · ' + getCowries(player) + ' cowries</small></div></div>';
    }
    side += '<a class="nav-link" href="#" onclick="toggleTheme(); return false;">' + icons.moon + 'Light / dark</a>' +
        '<a class="nav-link" href="#" onclick="logout(); return false;">' + icons.logout + 'Switch player</a>' +
        '</div>';

    document.getElementById("sidebar").innerHTML = side;
    if (player != null) {
        // names are set with textContent so any symbols in a name show as plain text
        document.getElementById("sideName").textContent = player.name;
        document.getElementById("sideAvatar").textContent = player.name[0].toUpperCase();
    }
    document.getElementById("tabbar").innerHTML = tabs;

    // on phones the sidebar is hidden, so show the logo at the top of the page
    document.querySelector(".main").insertAdjacentHTML("afterbegin",
        '<a class="logo mobile-logo" href="dashboard.html">Adin<span>Kraze</span></a>');
}

// ---------- saving and loading users ----------
// getUsers / saveUsers: read and write the list of all players in localStorage

function getUsers() {
    let users = localStorage.getItem("users");
    if (users == null) {
        return [];
    }
    return JSON.parse(users);
}


function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}
// getCurrentUser: finds the player who is logged in right now
function getCurrentUser() {
    let username = localStorage.getItem("currentUser");
    if (username == null) {
        return null;
    }
    let users = getUsers();
    for (let u of users) {
        if (u.username == username) {
            return u;
        }
    }
    return null;
}
// updateUser: saves changes to one player (e.g. after a game or quiz)


function updateUser(user) {
    let users = getUsers();
    for (let i = 0; i < users.length; i++) {
        if (users[i].username == user.username) {
            users[i] = user;
        }
    }
    saveUsers(users);
}

// send people who are not logged in to the login page
// requireLogin: sends anyone who isn't logged in to the login page
function requireLogin() {
    let user = getCurrentUser();
    if (user == null) {
        window.location.href = "login.html";
        throw new Error("Not logged in"); // stops the rest of the page's code
    }
    useSavers(user);   // cover any missed days if the player has streak savers
    return user;
}
// logout: forgets who is playing and goes back to the start page (to switch player)

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// ---------- progress ----------

// the player's level is one more than the highest level they have finished
// getCurrentLevel: the player's level is one more than the highest level they have finished

function getCurrentLevel(user) {
    let highest = 0;
    for (let g of user.games) {
        // games saved before cultures were added have no culture, so they count as Adinkra
        // daily puzzles don't unlock levels (mixed puzzles are saved as level 0)
        if (!g.daily && g.level > highest) {
            highest = g.level;
        }
    }
    return highest + 1;
}
// getUnlockedSymbols: the symbols the player can use, based on their level

function getUnlockedSymbols(user) {
    let level = getCurrentLevel(user);
    return symbols.filter(s => s.level <= level);
}

// today: today's date as text, e.g. "2026-12-30" (Ghana time)
function today() {
    return new Date().toISOString().slice(0, 10);
}

// dayBefore: the date one day before, e.g. "2026-12-29"
function dayBefore(day) {
    let d = new Date(day);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
}

// playedDays: every day the player solved a puzzle, plus days covered by a streak saver
function playedDays(user) {
    return user.games.map(g => g.date.slice(0, 10)).concat(user.savedDays || []);
}

// getStreak: how many days in a row the player has played.
// if they haven't played yet today, the streak from yesterday still counts
function getStreak(user) {
    let days = playedDays(user);
    let day = today();
    if (!days.includes(day)) {
        day = dayBefore(day);
    }
    let count = 0;
    while (days.includes(day)) {
        count++;
        day = dayBefore(day);
    }
    return count;
}

// useSavers: if the player missed some days and has enough streak savers, they cover those days
function useSavers(user) {
    if (user.games.length == 0 || !user.savers) {
        return;
    }
    let days = playedDays(user);
    let missed = [];
    let day = dayBefore(today());
    while (!days.includes(day)) {
        missed.push(day);
        if (missed.length > user.savers) {
            return;   // missed too many days, the streak is lost
        }
        day = dayBefore(day);
    }
    if (missed.length > 0) {
        user.savedDays = (user.savedDays || []).concat(missed);
        user.savers -= missed.length;
        updateUser(user);
    }
}

// ---------- cowries (the game's money) ----------

// getCowries: how many cowries the player has (new players start with 20)
function getCowries(user) {
    return (user.cowries == undefined) ? 20 : user.cowries;
}

// addCowries: gives the player cowries (or takes them away if n is negative). Remember to call updateUser after
function addCowries(user, n) {
    user.cowries = getCowries(user) + n;
}

// formatTime: shows seconds as mm:ss, e.g. 75 becomes "01:15"
function formatTime(total) {
    let m = Math.floor(total / 60);
    let s = total % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

// shuffle: mixes up an array into a random order

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        let j = Math.floor(random() * (i + 1));
        let temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
    }
    return arr;
}
