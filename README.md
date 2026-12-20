<div align="center">

<img src="docs/icon.png" width="96" alt="App-Symbol von Padly">

# Padly-Plugins

**Fertige, signierte Plugins für Padly, das Tastenfeld für den Mac im Browser.**

![macOS 14+](https://img.shields.io/badge/macOS-14%2B-35383D)
[![Padly laden](https://img.shields.io/badge/Padly-laden-C4356F)](https://github.com/janluca22467/Padly/releases/latest)

<img src="docs/bibliothek.png" width="520" alt="Die Plugin-Bibliothek in Padly mit Home Assistant, Medien, Uhr und Zähler">

</div>

## Installieren

In Padly unter „Plugins“ → „Bibliothek…“ auf „Installieren…“ klicken. Updates spielt Padly selbst ein, mit Sicherung; bei neuen Rechten fragt es vorher.

| | Plugin | Zweck | Rechte |
|---|---|---|---|
| <img src="images/uhr.png" width="48" alt="Symbol"> | Uhr | Uhrzeit, Kurzzeitwecker, Wiedergabetaste | Mitteilungen, Medien |
| <img src="images/zaehler.png" width="48" alt="Symbol"> | Zähler | Tastendrücke zählen | keine |
| <img src="images/home-assistant.png" width="48" alt="Symbol"> | Home Assistant | Geräte aus Home Assistant je Taste auswählen, schalten und Status sehen | Netzwerk |
| <img src="images/medien.png" width="48" alt="Symbol"> | Medien | Wiedergabe und Lautstärke | Medien |
| <img src="images/musik.png" width="48" alt="Symbol"> | Music Control | Cover, Titel, Interpret und Fortschritt des laufenden Songs, Wiedergabe steuern | Wiedergabe lesen, Medien |

### Music Control einrichten

Braucht Padly 1.4. Einer Taste „Music Control: Läuft gerade“ zuweisen. Beim ersten Mal fragt macOS, ob Padly „Musik“ steuern darf; ohne Erlaubnis bleibt die Taste bei „Musik“. Die Erlaubnis lässt sich unter Systemeinstellungen → Datenschutz & Sicherheit → Automation ändern. Anbieter: Apple Music.

### Home Assistant einrichten

1. In den Plugin-Einstellungen die Adresse eintragen (z. B. `http://192.168.x.x:8123`).
2. Einen langlebigen Zugriffstoken eines Administrators eintragen (in Home Assistant unter dem eigenen Profil).
3. Einer Taste „Home Assistant: Gerät“ zuweisen und das Gerät aus der Liste wählen.

Braucht ein Padly mit Auswahllisten aus Plugins. Bei `http://` läuft der Token unverschlüsselt durchs Netz.

## Plugin hinzufügen

1. Ordner unter `plugins/` anlegen, mit `manifest.json` ohne `files` und dem Skript.
2. Optional ein Bild als `images/<name>.png` ablegen (256×256, höchstens 200 KB).
3. Pakete und Verzeichnis neu bauen und signieren:

```bash
swift tools/plugin.swift library .
```

Der private Signierschlüssel liegt im Schlüsselbund des Macs unter `de.janluca.padly.signing` und gehört nicht ins Repository. Padly installiert aus der Bibliothek nur Pakete mit diesem Schlüssel.

Ein neues Plugin schreiben lassen: [padly-plugin-builder](https://github.com/janluca22467/padly-plugin-builder).
