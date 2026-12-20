<div align="center">

<img src="docs/icon.png" width="96" alt="App-Symbol von Padly">

# Padly-Plugins

**Fertige, signierte Plugins für Padly, das Tastenfeld für den Mac im Browser.**

<img src="docs/querformat.png" width="720" alt="Padly-Tasten im Browser">

</div>

## Installieren

In Padly unter „Plugins“ → „Bibliothek…“.

| | Plugin | Zweck | Rechte |
|---|---|---|---|
| <img src="images/uhr.png" width="48" alt="Symbol"> | Uhr | Uhrzeit, Kurzzeitwecker, Wiedergabetaste | Mitteilungen, Medien |
| <img src="images/zaehler.png" width="48" alt="Symbol"> | Zähler | Tastendrücke zählen | keine |
| <img src="images/medien.png" width="48" alt="Symbol"> | Medien | Wiedergabe und Lautstärke | Medien |

## Plugin hinzufügen

1. Ordner unter `plugins/` anlegen, mit `manifest.json` ohne `files` und dem Skript.
2. Optional ein Bild als `images/<name>.png` ablegen (256×256, höchstens 200 KB).
3. Pakete und Verzeichnis neu bauen und signieren:

```bash
swift tools/plugin.swift library .
```

Der private Signierschlüssel liegt im Schlüsselbund des Macs unter `de.janluca.padly.signing` und gehört nicht ins Repository. Padly installiert aus der Bibliothek nur Pakete mit diesem Schlüssel.

Ein neues Plugin schreiben lassen: [padly-plugin-builder](https://github.com/janluca22467/padly-plugin-builder).
