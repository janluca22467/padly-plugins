<div align="center">

<img src="docs/icon.png" width="96" alt="App-Symbol von Padly">

# Padly-Plugins

**Fertige, signierte Plugins für Padly, das Tastenfeld für den Mac im Browser.**

<img src="docs/querformat.png" width="720" alt="Padly-Tasten im Browser">

</div>

## Installieren

In Padly unter „Plugins“ → „Bibliothek…“.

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

Ein neues Plugin schreiben lassen: [padly-plugin-builder](https://github.com/janluca22467/padly-plugin-builder).
