let settings = padly.settings;
let devices = [];
let sent = {};

const text = (key) => String(settings[key] || "").trim();
const ready = () => text("url") && text("token");

async function api(path, body) {
  if (!text("url")) throw new Error("Adresse fehlt in den Plugin-Einstellungen.");
  if (!text("token")) throw new Error("Zugriffstoken fehlt in den Plugin-Einstellungen.");
  const response = await padly.host.fetch(text("url").replace(/\/+$/, "") + "/api/" + path, {
    method: "POST",
    headers: { Authorization: "Bearer " + text("token"), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 401 || response.status === 403) throw new Error("Home Assistant lehnt den Token ab (Administrator nötig).");
  if (response.status < 200 || response.status > 299) throw new Error("Home Assistant antwortet mit " + response.status + ".");
  return JSON.parse(response.body || "null");
}

const kinds = {
  light: "Licht", switch: "Schalter", fan: "Ventilator", cover: "Rollladen/Tor", lock: "Schloss", climate: "Heizung",
  media_player: "Medien", vacuum: "Sauger", scene: "Szene", script: "Skript", automation: "Automation",
  button: "Taster", input_button: "Taster", input_boolean: "Helfer", humidifier: "Luftbefeuchter",
  sensor: "Sensor", binary_sensor: "Melder",
};

// Eine einzige Abfrage liefert alle Geräte samt Zustand.
const template = "{% set out = namespace(items=[]) %}"
  + "{% for s in states if s.domain in " + JSON.stringify(Object.keys(kinds)).replace(/"/g, "'") + " %}"
  + "{% set out.items = out.items + [[s.entity_id, s.name, s.state, s.attributes.unit_of_measurement or '']] %}"
  + "{% endfor %}{{ out.items | tojson }}";

const kind = (id) => kinds[id.split(".")[0]] || "Gerät";

function words(device) {
  const { id, state, unit } = device;
  if (state === "unavailable" || state === "unknown") return "offline";
  if (unit) return state + " " + unit;
  if (/^(scene|script|button|input_button)\./.test(id)) return "";
  const map = { on: "An", off: "Aus", open: "Offen", closed: "Zu", opening: "Öffnet", closing: "Schließt",
    locked: "Zu", unlocked: "Offen", playing: "Läuft", paused: "Pause", idle: "Bereit", docked: "Lädt" };
  return map[state] || state;
}

// Jede Taste mit diesem Gerät zeigt seinen Namen und Zustand.
function show(device) {
  const status = words(device);
  const title = (status ? device.name.slice(0, Math.max(0, 39 - status.length)) + " " + status : device.name).slice(0, 40);
  const off = ["off", "closed", "unavailable", "unknown"].includes(device.state);
  const symbol = off ? "moon.fill" : device.id.startsWith("light.") ? "lightbulb.fill" : "power";
  if (sent[device.id] === title + symbol) return;
  sent[device.id] = title + symbol;
  padly.setState("device", { title, symbol, parameters: { entity: device.id } });
}

let loading = null;

function load() {
  loading = loading || (async () => {
    const result = await api("template", { template });
    devices = (Array.isArray(result) ? result : [])
      .map(([id, name, state, unit]) => ({ id, name: String(name), state: String(state), unit }))
      .sort((a, b) => kind(a.id).localeCompare(kind(b.id), "de") || a.name.localeCompare(b.name, "de"));
    const count = {};
    for (const d of devices) count[kind(d.id) + d.name] = (count[kind(d.id) + d.name] || 0) + 1;
    if (padly.setOptions) {
      padly.setOptions("entity", devices.map((d) => ({
        value: d.id,
        title: kind(d.id) + ": " + d.name + (count[kind(d.id) + d.name] > 1 ? " (" + d.id + ")" : ""),
      })));
    }
    devices.forEach(show);
    padly.setState("scan", { title: devices.length + " Geräte" });
  })().finally(() => { loading = null; });
  return loading;
}

async function refresh() {
  if (!ready()) return;
  try {
    await load();
  } catch (error) {
    sent = {};
    padly.setState("scan", { title: "HA offline", symbol: "xmark" });
    for (const d of devices) padly.setState("device", { title: d.name.slice(0, 32) + " offline", symbol: "xmark", parameters: { entity: d.id } });
    padly.log(error.message);
  }
}

function serviceFor(id, state) {
  const domain = id.split(".")[0];
  switch (domain) {
    case "light": case "switch": case "fan": case "input_boolean": case "cover": case "climate": case "humidifier":
      return "toggle";
    case "scene": case "script": return "turn_on";
    case "button": case "input_button": return "press";
    case "automation": return "trigger";
    case "media_player": return "media_play_pause";
    case "lock": return state === "locked" ? "unlock" : "lock";
    case "vacuum": return state === "cleaning" ? "return_to_base" : "start";
    default: return null;
  }
}

padly.register({
  onStart() {
    padly.every(5000, refresh);
    refresh();
  },
  onSettings(next) {
    settings = next;
    devices = [];
    sent = {};
    refresh();
  },
  actions: {
    async device(parameter) {
      const id = String((parameter && parameter.entity) || "");
      if (!id) return { ok: false, message: "In der Taste ist noch kein Gerät ausgewählt." };
      // Sensoren lassen sich nicht schalten: Tastendruck liest nur neu.
      if (/^(sensor|binary_sensor)\./.test(id)) {
        await load();
        return { ok: true };
      }
      // Schloss und Sauger brauchen den aktuellen Zustand.
      if (/^(lock|vacuum)\./.test(id)) await load();
      const known = devices.find((d) => d.id === id);
      const service = serviceFor(id, known && known.state);
      if (!service) return { ok: false, message: "Dieser Gerätetyp lässt sich nicht schalten." };
      await api("services/" + id.split(".")[0] + "/" + service, { entity_id: id });
      await refresh();
      return { ok: true };
    },
    async scan() {
      sent = {};
      await load();
      return { ok: true };
    },
  },
});
