let settings = padly.settings;
let total = 0;

const show = () => padly.setState("count", { title: String(total) });

padly.register({
  onStart: show,
  onSettings(next) {
    settings = next;
  },
  actions: {
    count() {
      total += settings.step;
      show();
      return { ok: true };
    },
    reset() {
      total = 0;
      show();
      return { ok: true };
    },
  },
});
