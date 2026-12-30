# AdinKraze - Sudoku-GH-SimpleEdition(HTML, CSS and JS version)
A sudoku game called AdinKraze that teaches Ghanaian symbols (Adinkra and Ga Samai) and their meanings. Every square is a symbol instead of a number.
# Features
Just type your name to play, no password (progress saved in the browser with localStorage)
A journey through Ghana: levels 1-3 are Adinkra (Akan) symbols, levels 4-6 unlock Ga Samai symbols, then Mixed puzzles use everything unlocked
The greeting is picked at random from different Ghanaian languages (add more in `greetings` in `js/app.js`)
Each chapter has 3 levels: 4×4, 6×6 and 9×9, each unlocking new symbols
Easy, Medium and Hard puzzles, generated with backtracking so each has exactly one solution
Tap a square, then a symbol. The row, column and box light up
Score, mistake limit, timer, undo, erase, notes (pencil marks) and a numbers option
Hints are earned by answering a symbol question (3 tries per puzzle)
A daily puzzle that is the same for everyone, with a shareable result
A kente strip that weaves in as you finish rows, columns and boxes, plus drum sounds (can be muted)
Symbols page with flip cards showing each meaning
Quiz on the symbols you've unlocked
Light and dark mode
Works on desktop (sidebar) and phones (bottom tab bar)
# Running it
Put the folder in your web server folder (e.g. AMPPS `www`) and open `http://localhost/<folder-name>`.
Or just open `index.html` in a browser.
# Symbol images
Black PNGs with transparent backgrounds go in `images/symbols/` (Adinkra) and `images/symbols/ga/` (Ga Samai), named as in `js/app.js`.
The game recolours them with CSS (`mask-image`), so the same image shows gold in dark mode and purple in light mode.
