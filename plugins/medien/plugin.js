const send = (command) => () => padly.host.media(command).then(() => ({ ok: true }));

padly.register({
  actions: {
    toggle: send("playPause"),
    next: send("nextTrack"),
    previous: send("previousTrack"),
    quieter: send("volumeDown"),
    louder: send("volumeUp"),
  },
});
