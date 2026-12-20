let shown = null;
let progressSent = null;
let failures = 0;

const provider = () => padly.settings.provider || "appleMusic";

function idle(title) {
  padly.setState("nowPlaying", { title, symbol: "music.note" });
  padly.setState("toggle", { title: "Play", symbol: "play.fill" });
  shown = null;
  progressSent = null;
}

function drifted(track) {
  if (!progressSent || progressSent.playing !== track.playing) return true;
  const expected = progressSent.position + (track.playing ? (Date.now() - progressSent.at) / 1000 : 0);
  return Math.abs(expected - track.position) > 2;
}

function show(track) {
  const key = [track.title, track.artist, track.album, track.artwork, track.playing, padly.settings.cover].join("\u0001");
  if (key === shown && !drifted(track)) return;
  shown = key;
  progressSent = { position: track.position, playing: track.playing, at: Date.now() };
  const state = {
    title: track.title || "Unbekannter Titel",
    subtitle: track.artist || track.album || "",
    symbol: track.playing ? "music.note" : "pause.fill",
  };
  if (track.duration > 0) state.progress = { position: track.position, duration: track.duration, playing: track.playing };
  if (padly.settings.cover !== false && track.artwork) state.image = track.artwork;
  padly.setState("nowPlaying", state);
  padly.setState("toggle", track.playing ? { title: "Pause", symbol: "pause.fill" } : { title: "Play", symbol: "play.fill" });
}

function refresh() {
  padly.host.nowPlaying(provider()).then((track) => {
    failures = 0;
    if (!track) idle("Musik");
    else show(track);
  }, (error) => {
    failures += 1;
    if (failures === 1) padly.log(error && error.message ? error.message : String(error));
    idle("Musik");
  });
}

const send = (command) => () => padly.host.media(command).then(() => {
  refresh();
  return { ok: true };
});

padly.register({
  onStart() {
    refresh();
    padly.every(1500, refresh);
  },
  onSettings() {
    shown = null;
    refresh();
  },
  actions: {
    nowPlaying: send("playPause"),
    toggle: send("playPause"),
    next: send("nextTrack"),
    previous: send("previousTrack"),
  },
});
