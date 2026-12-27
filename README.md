# Tonlinge 2: Der Tag, an dem das Lied zerbrach

Ein gemaltes 3D-Abenteuer im Browser. Gebaut mit three.js, ohne fertige Modelle: Landschaft, Figuren, Tonlinge, Wolken und Oberfläche entstehen aus Code.

## Starten

`public/` ist das fertige Spiel und kann von jedem Webserver ausgeliefert werden (bei Cloudflare über `wrangler.jsonc`).

## Bauen

```
npm install
npm run bau        # src/ zu public/spiel.js bündeln
npm run welt       # Hauptwelt und Wolkenmeer neu rechnen
npm run modelle    # Figuren, Tonlinge, Häuser neu rechnen
npm run klang      # Klangpaket aus den Aufnahmen bauen (Ordner mit VCSL und VSCO-2-CE angeben)
```

| Ordner | Inhalt |
| --- | --- |
| `src/malen` | Malstil: Licht, Farbstimmungen, Oberflächen, Bildaufbau |
| `src/welt` | Weltplan, Karten, Landschaft, Pflanzen |
| `src/modell` | geformte Figuren, Tonlinge, große Stimmen, Dinge |
| `src/klang` | Klänge und Musik |
| `src/inhalt` | Arten, Orte, Aufgaben, Geschichte |
| `src/spiel` | Spielablauf |
| `src/ui` | Oberfläche |
| `server` | kleiner Raum-Server zum Zusammenspielen (Cloudflare Durable Object, speichert nichts) |
| `werkzeug` | Rechenwerkzeuge für Welt, Modelle, Klang |

## Klänge und Schriften

* Instrumente: echte Aufnahmen aus der Versilian Community Sample Library und VSCO 2 Community Edition (Versilian Studios), beide CC0
* Lieder auf der Bühne: gemeinfreie Melodien. Das Urlied und alle übrigen Stücke sind für dieses Spiel geschrieben
* Schriften: Milonga und Alegreya Sans (SIL Open Font License)
* Technik: three.js, fflate, meshoptimizer (MIT)
