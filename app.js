// ============================================================
//  NAGHAM — the app.
//  This file draws the music player and calls the functions in script.js.
//  You do not need to change or understand this file yet.
//
//  Your functions only get LISTS (one value per song, in playlist order):
//    titles     ["Desert Rain", "Blue Medina", ...]
//    artists    ["Nour Ensemble", "Medina Sound", ...]
//    genres     ["Gnawa", "Chaabi", ...]
//    durations  [215, 180, ...]      seconds
//    plays      [42, 18, ...]        how many times each song was played
//    liked      [true, false, ...]
//
//  Where each function shows (click "Show functions", top right, to see them on the page):
//    formatTime          every m:ss time (the list, the player)
//    formatLongTime      "47 min" in the header, the road under it, "to go"
//    getProgressPercent  the bar in the player
//    getNextIndex        the Next button, "Next up", and what plays when a song ends
//    getTotalDuration    the header and the road
//    getTotalPlays       "Most played" card, next to the title
//    getTimeLeft         the road under the header ("... to go")
//    getLongestSong      "Longest song", and the green "longest" next to its time
//    countLongSongs      "Songs over ... min"
//    countLiked          "Liked", and "Liked songs" in the sidebar
//    getMostPlayed       "Most played" card, and the green bar
//    hasSong             "Add to Coast road" refuses a song that is already there
//    searchSongs         the search box at the top
//    getSongsByGenre     the genre tabs above the list
//    getArtistList       "Artists in this playlist" in the sidebar   (bonus)
// ============================================================

const START = [
  { title: "Desert Rain", cover: "desert-rain", artist: "Nour Ensemble", genre: "Gnawa", seconds: 215, plays: 42, liked: true },
  { title: "Blue Medina", cover: "blue-medina", artist: "Medina Sound", genre: "Chaabi", seconds: 180, plays: 18, liked: false },
  { title: "Night Train", cover: "night-train", artist: "Tidal Room", genre: "Jazz", seconds: 242, plays: 67, liked: true },
  { title: "Atlas Road", cover: "atlas-road", artist: "Atlas Trio", genre: "Acoustic", seconds: 305, plays: 25, liked: false },
  { title: "Slow Morning", cover: "slow-morning", artist: "The Ferry Hours", genre: "Lo-fi", seconds: 198, plays: 91, liked: true },
  { title: "Ocean Letters", cover: "ocean-letters", artist: "Blue Kasbah", genre: "Pop", seconds: 261, plays: 33, liked: false },
  { title: "Mint and Smoke", cover: "mint-and-smoke", artist: "Tidal Room", genre: "Jazz", seconds: 287, plays: 12, liked: false },
  { title: "Kasbah Lights", cover: "kasbah-lights", artist: "Blue Kasbah", genre: "Pop", seconds: 203, plays: 58, liked: true },
  { title: "Old Port", cover: "old-port", artist: "The Ferry Hours", genre: "Lo-fi", seconds: 176, plays: 9, liked: false },
  { title: "Saffron Hour", cover: "saffron-hour", artist: "Nour Ensemble", genre: "Gnawa", seconds: 334, plays: 27, liked: false },
  { title: "Rooftops", cover: "rooftops", artist: "Medina Sound", genre: "Chaabi", seconds: 229, plays: 15, liked: false },
  { title: "Last Ferry", cover: "last-ferry", artist: "The Ferry Hours", genre: "Acoustic", seconds: 248, plays: 40, liked: true },
];
// The numbers the mentor's check table relies on.
console.assert(START.reduce((a, s) => a + s.seconds, 0) === 2878, "total time should be 2878 s (47 min)");
console.assert(START.reduce((a, s) => a + s.plays, 0) === 437, "total plays should be 437");

const GENRES = ["Gnawa", "Chaabi", "Jazz", "Acoustic", "Lo-fi", "Pop"];
// One pale tint per artist (identity, not data).
const TINTS = { "Nour Ensemble": "#e9c98f", "Medina Sound": "#e6b3a8", "Tidal Room": "#a9c9d6", "Atlas Trio": "#bcd3a4", "The Ferry Hours": "#d6cfc2", "Blue Kasbah": "#a7d1c4" };

let songs = START.map((s) => ({ ...s }));
let current = 0;      // the song in the player
let position = 0;     // seconds into that song
let playing = false;
let repeat = false;
let genre = "All";

// Fresh lists for his functions, so his code can't change the app's data.
const list = (key) => songs.map((s) => s[key]);

// ---------- calling his functions ----------

// undefined = not written yet (or it returns nothing).
function call(name, ...args) {
  if (typeof window[name] !== "function") return undefined;
  try {
    return window[name](...args);
  } catch (e) {
    console.error(name + " crashed:", e);
    return { crashed: e.message };
  }
}
const isCrash = (v) => v !== null && typeof v === "object" && "crashed" in v;

function esc(text) {
  const span = document.createElement("span");
  span.textContent = String(text);
  return span.innerHTML;
}

// What a function returned. Nothing returned: its name in an orange box.
function show(name, value) {
  if (value === undefined) return `<code class="todo">${name}()</code>`;
  if (isCrash(value)) return `<code class="todo crash" title="${esc(value.crashed)}">${name}() crashed</code>`;
  if (typeof value === "number" && isNaN(value)) return "—";
  return esc(value);
}

// Seconds shown with his formatTime / formatLongTime. "from" = the function that gave the seconds.
function clock(seconds, from) {
  if (from && (typeof seconds !== "number" || isNaN(seconds))) return show(from, seconds);
  return show("formatTime", call("formatTime", seconds));
}
function longClock(seconds, from) {
  if (from && (typeof seconds !== "number" || isNaN(seconds))) return show(from, seconds);
  return show("formatLongTime", call("formatLongTime", seconds));
}

// ---------- cover art: a photo, or the first letter for a song added by hand ----------

function cover(s) {
  if (s.cover) return `<img src="covers/${s.cover}.jpg" alt="" loading="lazy">`;
  return esc(s.title[0] || "?");
}

// ---------- drawing ----------

function render() {
  if (current >= songs.length) current = songs.length - 1;
  renderHeader();
  renderTabs();
  renderRows();
  renderRail();
  renderSidebar();
  renderPlayer();
}

function renderHeader() {
  const total = call("getTotalDuration", list("seconds"));
  document.getElementById("facts").innerHTML = `By you · <b class="num">${songs.length} songs</b>, <span data-fn="getTotalDuration">${longClock(total, "getTotalDuration")}</span>`;
  renderRoad(total);
}

// The road: each song is a stretch as long as the song. Played part in green.
function renderRoad(total) {
  document.getElementById("road").innerHTML = songs
    .map((s, i) => {
      const done = i < current ? 100 : i === current ? (position / s.seconds) * 100 : 0;
      return `<span style="flex:${s.seconds}"><i style="width:${done}%"></i></span>`;
    })
    .join("");
  const left = songs.length === 0 ? 0 : call("getTimeLeft", list("seconds"), current, position);
  const start = document.getElementById("road-start");
  const end = document.getElementById("road-left");
  if (typeof left === "number" && typeof total === "number") {
    start.innerHTML = `<b>${longClock(total - left)}</b> played`;
    end.innerHTML = `<b>${longClock(left)}</b> to go`;
  } else {
    start.innerHTML = "";
    end.innerHTML = typeof total === "number" ? show("getTimeLeft", left) : show("getTotalDuration", total);
  }
}

function renderTabs() {
  const genres = list("genre");
  const has = typeof window.getSongsByGenre === "function";
  const names = ["All", ...GENRES];
  document.getElementById("tabs").innerHTML = names
    .map((g) => {
      let count = "";
      if (has) {
        const r = call("getSongsByGenre", genres, g);
        count = Array.isArray(r) ? `<small class="num">${r.length}</small>` : "";
      }
      return `<button type="button" role="tab" data-genre="${g}" class="${g === genre ? "on" : ""}" aria-selected="${g === genre}">${g}${count}</button>`;
    })
    .join("");
}

// Positions of the songs to show, after the genre tab and the search box.
function visible() {
  const notes = [];
  let shown = songs.map((s, i) => i);

  const byGenre = call("getSongsByGenre", list("genre"), genre);
  if (Array.isArray(byGenre)) shown = shown.filter((i) => byGenre.includes(i));
  else if (byGenre === undefined) notes.push(`Genre tabs work when you write ${show("getSongsByGenre", undefined)}`);
  else notes.push(isCrash(byGenre) ? show("getSongsByGenre", byGenre) : "getSongsByGenre() should return a list of positions");

  const text = document.getElementById("search").value;
  const found = call("searchSongs", list("title"), text);
  if (Array.isArray(found)) shown = shown.filter((i) => found.includes(songs[i].title));
  else if (found === undefined) notes.push(`Search works when you write ${show("searchSongs", undefined)}`);
  else notes.push(isCrash(found) ? show("searchSongs", found) : "searchSongs() should return a list");

  return { shown, notes, text };
}

function renderRows() {
  const { shown, notes, text } = visible();
  document.getElementById("showing").textContent = shown.length === songs.length ? `${songs.length} songs` : `Showing ${shown.length} of ${songs.length} songs`;
  document.getElementById("filter-note").innerHTML = notes.join(" · ");

  const longest = call("getLongestSong", list("seconds"));
  const body = document.getElementById("rows");
  if (songs.length === 0) {
    body.innerHTML = `<tr><td colspan="7" class="empty">This playlist is empty. Add a song, or click Reset playlist.</td></tr>`;
    return;
  }
  if (shown.length === 0) {
    body.innerHTML = `<tr><td colspan="7" class="empty">No song here matches${text ? ` "${esc(text)}"` : ""}${genre !== "All" ? ` in ${genre}` : ""}.</td></tr>`;
    return;
  }
  body.innerHTML = shown
    .map((i) => {
      const s = songs[i];
      const tag = s.seconds === longest ? `<span class="pill" data-fn="getLongestSong">longest</span>` : "";
      return `
      <tr class="${i === current ? "playing" : ""}">
        <td class="n num">${i === current && playing ? '<span class="eq" aria-label="Playing"><i></i><i></i><i></i></span>' : i + 1}</td>
        <td><button class="song" type="button" data-play="${i}" aria-label="Play ${esc(s.title)}">
          <div class="art">${cover(s)}</div><span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span>
        </button></td>
        <td class="g genre">${esc(s.genre)}</td>
        <td class="num p plays">${s.plays}</td>
        <td><button class="like ${s.liked ? "on" : ""}" type="button" data-like="${i}" aria-pressed="${s.liked}" aria-label="Like ${esc(s.title)}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="${s.liked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.5"><path d="M8 13.5S2 10 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.5-6 7.5z"/></svg>
        </button></td>
        <td class="num"><span class="len">${tag}${clock(s.seconds)}</span></td>
        <td><button class="remove" type="button" data-remove="${i}" aria-label="Remove ${esc(s.title)}">
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.5"><path d="m3 3 8 8M11 3l-8 8"/></svg>
        </button></td>
      </tr>`;
    })
    .join("");
}

function renderRail() {
  const plays = list("plays");
  const total = call("getTotalPlays", plays);
  document.getElementById("plays-total").innerHTML = typeof total === "number" ? `${total} plays` : show("getTotalPlays", total);

  // Most played: his function gives a POSITION in the list.
  const top = call("getMostPlayed", plays);
  const box = document.getElementById("top-song");
  const valid = Number.isInteger(top) && top >= 0 && top < songs.length;
  if (valid) {
    const s = songs[top];
    box.innerHTML = `<div class="art">${cover(s)}</div><div><b>${esc(s.title)}</b><small class="num">${s.plays} plays · ${esc(s.artist)}</small></div>`;
  } else if (top === -1 && songs.length === 0) {
    box.innerHTML = `<small>No songs, so nothing played yet.</small>`;
  } else if (typeof top === "number") {
    box.innerHTML = `<small>getMostPlayed() gave ${esc(top)}. That is not a position in the list (0 to ${songs.length - 1}).</small>`;
  } else {
    box.innerHTML = show("getMostPlayed", top);
  }

  // The 6 most played, biggest first. The one his function picked is green.
  const max = Math.max(1, ...plays);
  const ranked = songs.map((s, i) => i).sort((a, b) => songs[b].plays - songs[a].plays).slice(0, 6);
  document.getElementById("bars").innerHTML = ranked
    .map((i) => `<div class="bar ${valid && i === top ? "lead" : ""}"><span>${esc(songs[i].title)}</span><div class="track"><i style="width:${(songs[i].plays / max) * 100}%"></i></div><span class="num">${songs[i].plays}</span></div>`)
    .join("");

  const longest = call("getLongestSong", list("seconds"));
  const longSong = songs.find((s) => s.seconds === longest);
  document.getElementById("longest").innerHTML = clock(longest, "getLongestSong") + (longSong ? ` <em>· ${esc(longSong.title)}</em>` : "");
  const limit = Number(document.getElementById("limit").value);
  document.getElementById("over").innerHTML = show("countLongSongs", call("countLongSongs", list("seconds"), limit));
  const liked = call("countLiked", list("liked"));
  document.getElementById("liked").innerHTML = typeof liked === "number" ? `${liked} of ${songs.length}` : show("countLiked", liked);
}

function renderSidebar() {
  document.getElementById("side-count").textContent = songs.length;
  document.getElementById("side-liked").innerHTML = show("countLiked", call("countLiked", list("liked")));
  const artists = call("getArtistList", list("artist"));
  const ul = document.getElementById("artists");
  if (Array.isArray(artists)) {
    ul.innerHTML = artists.map((a) => `<li><span class="dot" style="background:${TINTS[a] || "#d6d6d6"}">${esc(String(a)[0] || "?")}</span>${esc(a)}</li>`).join("");
  } else {
    ul.innerHTML = `<li>${show("getArtistList", artists)}</li>`;
  }
}

function renderPlayer() {
  const s = songs[current];
  const now = document.getElementById("now");
  const playBtn = document.getElementById("play");
  playBtn.innerHTML = playing
    ? '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 2h3v10H3zM8 2h3v10H8z"/></svg>'
    : '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3.5 1.5v11l9-5.5z"/></svg>';
  playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  if (!s) {
    now.innerHTML = `<small>Nothing to play</small>`;
    document.getElementById("pos").innerHTML = "";
    document.getElementById("dur").innerHTML = "";
    document.getElementById("seek").innerHTML = "<div></div>";
    document.getElementById("left").innerHTML = "";
    return;
  }
  now.innerHTML = `<div class="art">${cover(s)}</div><div style="min-width:0"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></div>`;
  document.getElementById("pos").innerHTML = clock(position);
  document.getElementById("dur").innerHTML = clock(s.seconds);

  const pct = call("getProgressPercent", position, s.seconds);
  const seek = document.getElementById("seek");
  if (typeof pct === "number" && !isNaN(pct)) {
    seek.innerHTML = `<div><i id="bar" style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
  } else {
    seek.innerHTML = show("getProgressPercent", pct);
  }

  const next = call("getNextIndex", current, songs.length, repeat);
  const left = document.getElementById("left");
  if (Number.isInteger(next) && songs[next]) left.innerHTML = `Next up<b>${esc(songs[next].title)}</b>`;
  else if (next === -1) left.innerHTML = `Next up<b>End of playlist</b>`;
  else left.innerHTML = `Next up<b>${show("getNextIndex", next)}</b>`;
}

// ---------- the player ----------

function goNext(finished) {
  if (finished) songs[current].plays += 1;
  const next = call("getNextIndex", current, songs.length, repeat);
  position = 0;
  if (Number.isInteger(next) && songs[next]) current = next;
  else playing = false; // -1 (end), or not written yet
  render();
}

setInterval(() => {
  if (!playing || !songs[current]) return;
  position += 1;
  if (position >= songs[current].seconds) goNext(true);
  else {
    renderPlayer();
    renderRoad(call("getTotalDuration", list("seconds")));
  }
}, 1000);

function playAt(i) {
  current = i;
  position = 0;
  playing = true;
  render();
}

// ---------- events ----------

document.getElementById("rows").addEventListener("click", (e) => {
  const play = e.target.closest("[data-play]");
  const like = e.target.closest("[data-like]");
  const remove = e.target.closest("[data-remove]");
  if (play) playAt(Number(play.dataset.play));
  if (like) {
    const s = songs[Number(like.dataset.like)];
    s.liked = !s.liked;
    render();
  }
  if (remove) {
    const i = Number(remove.dataset.remove);
    songs.splice(i, 1);
    if (i < current) current -= 1;
    else if (i === current) { position = 0; playing = false; }
    if (current < 0) current = 0;
    render();
  }
});
document.getElementById("tabs").addEventListener("click", (e) => {
  const tab = e.target.closest("[data-genre]");
  if (!tab) return;
  genre = tab.dataset.genre;
  render();
});
document.getElementById("search").addEventListener("input", render);
document.getElementById("limit").addEventListener("change", render);
document.getElementById("play").addEventListener("click", () => {
  if (!songs[current]) return;
  playing = !playing;
  render();
});
document.getElementById("play-all").addEventListener("click", () => songs.length && playAt(0));
document.getElementById("next").addEventListener("click", () => songs[current] && goNext(false));
document.getElementById("prev").addEventListener("click", () => {
  if (position > 3 || current === 0) position = 0;
  else current -= 1, position = 0;
  render();
});
document.getElementById("repeat").addEventListener("click", (e) => {
  repeat = !repeat;
  e.currentTarget.setAttribute("aria-pressed", repeat);
  renderPlayer();
});
const seekEl = document.getElementById("seek");
seekEl.addEventListener("click", (e) => {
  const s = songs[current];
  if (!s) return;
  const r = seekEl.getBoundingClientRect();
  position = Math.max(0, Math.min(s.seconds - 1, Math.round(((e.clientX - r.left) / r.width) * s.seconds)));
  renderPlayer();
  renderRoad(call("getTotalDuration", list("seconds")));
});
seekEl.addEventListener("keydown", (e) => {
  const s = songs[current];
  if (!s || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
  position = Math.max(0, Math.min(s.seconds - 1, position + (e.key === "ArrowRight" ? 5 : -5)));
  renderPlayer();
});
document.getElementById("reset").addEventListener("click", () => {
  songs = START.map((s) => ({ ...s }));
  current = 0; position = 0; playing = false; genre = "All";
  document.getElementById("search").value = "";
  document.getElementById("add-msg").textContent = "";
  render();
});

document.getElementById("genre").innerHTML = GENRES.map((g) => `<option>${g}</option>`).join("");
document.getElementById("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = document.getElementById("add-msg");
  const title = document.getElementById("title").value.trim();
  const artist = document.getElementById("artist").value.trim() || "Unknown artist";
  const seconds = (Number(document.getElementById("min").value) || 0) * 60 + (Number(document.getElementById("sec").value) || 0);
  msg.className = "msg";
  if (title === "") { msg.classList.add("bad"); msg.textContent = "Type a title first."; return; }
  if (seconds <= 0) { msg.classList.add("bad"); msg.textContent = "A song needs a length."; return; }

  const exists = call("hasSong", list("title"), title);
  if (exists === true) { msg.classList.add("bad"); msg.textContent = `"${title}" is already in Coast road.`; return; }
  if (isCrash(exists)) { msg.innerHTML = show("hasSong", exists); return; }

  songs.push({ title, artist, genre: document.getElementById("genre").value, seconds, plays: 0, liked: false });
  document.getElementById("title").value = "";
  document.getElementById("artist").value = "";
  msg.innerHTML = exists === false ? `Added "${esc(title)}".` : `Added "${esc(title)}" without checking: ${show("hasSong", exists)}`;
  render();
});
document.getElementById("dev-toggle").addEventListener("click", () => {
  const on = document.body.classList.toggle("dev");
  document.getElementById("dev-toggle").textContent = on ? "Hide functions" : "Show functions";
});

render();
