# Padly-Plugins

Bibliothek für Padly. In der App unter „Plugins“ und „Bibliothek“ installierbar.

| Plugin | Zweck | Rechte |
|---|---|---|
| Uhr | Uhrzeit, Kurzzeitwecker, Wiedergabetaste | Mitteilungen, Medien |
| Zähler | Tastendrücke zählen | keine |
| Medien | Wiedergabe und Lautstärke | Medien |

## Plugin hinzufügen

1. Ordner unter `plugins/` anlegen, mit `manifest.json` ohne `files` und dem Skript.
2. Pakete und Verzeichnis neu bauen und signieren:

```bash
swift tools/plugin.swift library .
```

Der private Signierschlüssel liegt im Schlüsselbund des Macs unter `de.janluca.padly.signing` und gehört nicht ins Repository. Padly installiert aus der Bibliothek nur Pakete mit diesem Schlüssel.
