// ============================================================
//  NAGHAM — your file. A new app: a music player.
//  Today is a long day: 15 functions in 4 parts, plus a bonus.
//  Do them in order. After each part, save, refresh index.html and play with the app.
//
//  An orange box like  formatTime()  means: this function returned nothing.
//  "Show functions" (top right) shows where each function is used.
//
//  The app gives your functions LISTS, one value per song, in playlist order:
//    titles     ["Desert Rain", "Blue Medina", "Night Train", ...]
//    durations  [215, 180, 242, ...]          (seconds)
//    plays      [42, 18, 67, ...]             (how many times each song was played)
//    liked      [true, false, true, ...]
//    genres     ["Gnawa", "Chaabi", "Jazz", ...]
//    artists    ["Nour Ensemble", "Medina Sound", "Tidal Room", ...]
//
//  The rule for every loop today: the paper table first, then the code.
// ============================================================



// ############################################################
//  PART 1 — The player (no loop). About 1 hour.
//  Math.floor, % and if / else. When this part works, the player at the bottom works.
// ############################################################


// SHOWS IN THE APP: every m:ss time (each song in the list, the player).
// seconds: a number of seconds.
// Return: a text "minutes:seconds". The seconds always have 2 digits.
// Tip: Math.floor(215 / 60) -> 3     (the full minutes)
//      215 % 60             -> 35    (% gives what is left after the full minutes)
// Example: 215  ->  "3:35"
// Example: 305  ->  "5:05"     (not "5:5")
// Example: 0    ->  "0:00"
function formatTime(seconds) {
    let minutes = Math.floor(seconds/ 60);
    seconds = Math.floor(seconds % 60) ;
    let padsecond = String(seconds).padStart(2,"00");
    return `${minutes}:${seconds}`; 
}


// SHOWS IN THE APP: the header ("12 songs, 47 min") and the road under it.
// seconds: a number of seconds (a long one: a whole playlist).
// Return:
//   under 1 hour:              "47 min"
//   1 hour or more:            "1 h 23 min"
//   a full hour, 0 minutes:    "2 h"
// Seconds are dropped: 2878 seconds is 47 min and 58 s, so "47 min".
// Example: 2878  ->  "47 min"
// Example: 4980  ->  "1 h 23 min"
// Example: 7200  ->  "2 h"
// Example: 59    ->  "0 min"
function formatLongTime(seconds) {
    let TtlMinutes = Math.floor(seconds/60);
    let hours = Math.floor(TtlMinutes/60);
    let minutes = TtlMinutes % 60;

   if (hours === 0) { 
    return `${minutes} min`;
   } else if (minutes === 0) {
    return `${hours} h`;
   } else {
    return `${hours} h ${minutes} min`;  
   }
}


// SHOWS IN THE APP: the white bar in the player (click on the bar to jump).
// position: how many seconds of the song are already played.
// duration: how long the song is, in seconds.
// Return: how much is played, as a whole percent from 0 to 100.
// Tip: Math.round(33.49) -> 33.   Math.round(33.5) -> 34.
// If duration is 0, return 0 (you can't divide by 0).
// Example: 72, 215   ->  33     (72 * 100 / 215 = 33.48...)
// Example: 215, 215  ->  100
// Example: 0, 0      ->  0
function getProgressPercent(position, duration) {
    let x = (position * 100 / duration);
if (x === 0) {
        return 0;
    } else {
        return Math.round(x);
    }
}


// SHOWS IN THE APP: the Next button, "Next up" (bottom right), and what plays when a song ends.
// current: the position of the song playing now (the first song is 0).
// count: how many songs are in the playlist.
// repeat: true if the repeat button is on.
// Return: the position of the next song.
//   After the last song: 0 if repeat is on (start again), -1 if it is off (stop).
// Example: 2, 12, false   ->  3
// Example: 11, 12, false  ->  -1     (11 is the last song of 12)
// Example: 11, 12, true   ->  0
function getNextIndex(current, count, repeat) {
    if (current +1 >= count) {
        return repeat ? 0 : -1;
    }
    return current +1;
}



// ############################################################
//  PART 2 — Adding up (the loop from day 5). About 1 hour.
//  Do getTotalDuration and getTotalPlays WITHOUT looking at day 5.
// ############################################################


// SHOWS IN THE APP: "47 min" in the header, and the road.
// durations: the length of each song, in seconds.
// Return: all the lengths added up.
// Example: [215, 180, 242]  ->  637
// Example: []               ->  0
function getTotalDuration(durations) {
    let total = 0;
    for(let i=0 ; i < durations; i++){
        total += durations[i];
    }
    return total;
}


// SHOWS IN THE APP: "437 plays", next to "Most played".
// plays: how many times each song was played.
// Return: all the plays added up.
// Example: [42, 18, 67]  ->  127
// Example: []            ->  0
function getTotalPlays(plays) {
    let totalPlays = 0;
    for(let i=0 ; i <plays; i++){
        totalPlays += plays[i];
    }
    return totalPlays;
}


// SHOWS IN THE APP: the road under the header: "... played" and "... to go".
// durations: the length of each song.
// current: the position of the song playing now.
// position: how many seconds of that song are already played.
// Return: how many seconds are left until the end of the playlist.
//   = the length of the current song and every song after it, minus position.
// NEW: the loop does not start at 0. It starts at current.
// Example: [215, 180, 242], 0, 0    ->  637    (215 + 180 + 242 - 0)
// Example: [215, 180, 242], 1, 30   ->  392    (180 + 242 - 30)
// Example: [215, 180, 242], 2, 242  ->  0
function getTimeLeft(durations, current, position) {
    let total = 0;

    for (let i = current ; i < durations.length; i++) {
        total += durations[i];
    }
    return total - position;
}



// ############################################################
//  PART 3 — An "if" inside the loop. About 1.5 hours.
// ############################################################
//
// Day 5 loops added EVERY value. These loops CHECK each value first:
//
//     let scores = [12, 8, 15];
//     let best = 0;
//     for (let i = 0; i < scores.length; i++) {
//       if (scores[i] > best) {
//         best = scores[i];
//       }
//     }
//     // best is now 15
//
//     i  | scores[i] | scores[i] > best ?  | best after
//     ---+-----------+---------------------+-----------
//     0  |    12     |  12 > 0    yes      |   12
//     1  |     8     |   8 > 12   no       |   12   (nothing changes)
//     2  |    15     |  15 > 12   yes      |   15


// SHOWS IN THE APP: "Longest song", and the green "longest" next to its time.
// durations: the length of each song.
// Return: the biggest length.
// Example: [215, 180, 242]  ->  242
// Example: [305, 198, 334]  ->  334
// Example: []               ->  0
function getLongestSong(durations) {
    let longest =0;

    for (let i = 0; i < durations.length; i++) {
        if (longest < durations[i]) {
            longest = durations[i];
        }
    }
    return longest;
}


// SHOWS IN THE APP: "Songs over ... min" (change the minutes in the box).
// durations: the length of each song.
// limit: a number of seconds (180, 240 or 300).
// Return: how many songs are LONGER than limit. A song of exactly 180 is not over 180.
// Example: [215, 180, 242], 200  ->  2
// Example: [215, 180, 242], 180  ->  2
// Example: [], 240               ->  0
function countLongSongs(durations, limit) {
    let count =0;

    for (let i = 0; i < durations.length; i++){
        if (limit < durations[i] ){
            count ++;
        }
    }
    return count;
}


// SHOWS IN THE APP: "Liked", and "Liked songs" in the sidebar. Click a heart to change it.
// liked: true or false for each song.
// Return: how many are true.
// Example: [true, false, true]  ->  2
// Example: [false, false]       ->  0
// Example: []                   ->  0
function countLiked(liked) {
    let count =0;

    for (let i = 0; i < liked.length; i++) {
        if (liked[i]) {
            count ++;
        }
    }
    return count;
}


// SHOWS IN THE APP: "Most played", and the green bar under it.
// plays: how many times each song was played.
// Return: the POSITION of the most played song (not how many plays it has).
//   If two songs have the same plays, the first one wins.
//   If the list is empty, return -1.
// Tip: keep the position of the best one so far in a variable, and compare plays[i] with plays[best].
// Example: [42, 18, 67]  ->  2      (67 is at position 2)
// Example: [5, 9, 9]     ->  1
// Example: [7]           ->  0
// Example: []            ->  -1
function getMostPlayed(plays) {
    if (plays.length === 0) {
        return -1;
    }
    let best =0;
    for (let i = 1 ; i < plays.length; i++){
        if (plays[best] < plays[i] ) {
            best = i;
        }
    }
    return best;
}



// ############################################################
//  PART 4 — Looking for things, and building new lists. About 1.5 hours.
// ############################################################
//
// Look for one value:
//     for (let i = 0; i < names.length; i++) {
//       if (names[i] === "Sara") {
//         return true;           // found it: stop right now
//       }
//     }
//     return false;              // the loop checked ALL of them: not there
//
// Build a new list:
//     let found = [];            // an empty list
//     found.push("Night Train"); // found is now ["Night Train"]
//     found.push(4);             // found is now ["Night Train", 4]


// SHOWS IN THE APP: "Add to Coast road". If the title is already there, the app refuses it.
// titles: the title of each song.
// name: the title typed in the box.
// Return: true if name is in the list, false if it isn't.
// Example: ["Desert Rain", "Blue Medina"], "Blue Medina"  ->  true
// Example: ["Desert Rain", "Blue Medina"], "Sunset Call"  ->  false
// Example: [], "Sunset Call"                              ->  false
function hasSong(titles, name) {
    for (let i = 0; i < titles.length; i++) {
        if (titles[i] === name) {
            return true;
        }
    }
    return false;
}


// SHOWS IN THE APP: the search box at the top.
// titles: the title of each song.
// text: what is typed in the search box.
// Return: a NEW list with only the titles that contain text. Upper or lower case doesn't matter.
// Tip: "night train".includes("ra")   -> true
// Tip: "Night Train".toLowerCase()    -> "night train"
// Example: ["Desert Rain", "Night Train", "Atlas Road"], "ra"    ->  ["Desert Rain", "Night Train"]
// Example: ["Desert Rain", "Night Train", "Atlas Road"], "ROAD"  ->  ["Atlas Road"]
// Example: ["Desert Rain", "Night Train", "Atlas Road"], "xyz"   ->  []
function searchSongs(titles, text) {
    let found = []; 
    let lowerText = text.toLowerCase();
    
    for (let i = 0; i < titles.length; i++) {
        if (titles[i].toLowerCase().includes(lowerText)) {
            found.push(titles[i]); 
        }
    }
    return found;
}


// SHOWS IN THE APP: the genre tabs above the list (All, Gnawa, Chaabi, ...), with their counts.
// genres: the genre of each song.
// genre: the tab that was clicked.
// Return: a NEW list with the POSITIONS of the songs of that genre.
//   For "All", the positions of every song.
// Example: ["Jazz", "Pop", "Jazz"], "Jazz"  ->  [0, 2]
// Example: ["Jazz", "Pop", "Jazz"], "All"   ->  [0, 1, 2]
// Example: ["Jazz", "Pop", "Jazz"], "Gnawa" ->  []
function getSongsByGenre(genres, genre) {
    let positions = [];

    for (let i = 0; i < genres.length; i++) {
        if (genre === "ALL" || genres[i] === genre) {
            positions.push(i);
        }
    }
    return positions;
}


// ############################################################
//  BONUS — only when everything above works.
// ############################################################


// SHOWS IN THE APP: "Artists in this playlist", in the sidebar.
// artists: the artist of each song (the same artist can appear many times).
// Return: a NEW list where each artist appears only once, in the order they first appear.
// Tip: you already wrote a function that says if a name is in a list.
// Example: ["Tidal Room", "Blue Kasbah", "Tidal Room"]  ->  ["Tidal Room", "Blue Kasbah"]
// Example: ["Atlas Trio"]                               ->  ["Atlas Trio"]
// Example: []                                           ->  []
function getArtistList(artists) {
    let artistArray = [];





    for (let i = 0; i < artists.length; i++) {
        if (!artistArray.includes(artists[i])) {
            artistArray.push(artists[i]);
        }
    }
    return artistArray;
}

// udvycvychvyc



