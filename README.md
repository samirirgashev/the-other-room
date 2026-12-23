# The Other Room

The history of artificial intelligence, told like a film. A graphic novel in seven reels, from a boy hiding in a Detroit library in 1935 to December 2026, with the drama left in.

![A figure in a long coat stands before a single closed door under a sky full of stars](panels/t0.webp)

79 inked panels, an optional musical score, end credits and sources. It reads in ten languages: English, Chinese, Hindi, Spanish, Arabic, French, Bengali, Portuguese, Indonesian and Russian.

## Read it

The translations are loaded as files, so open it through a small web server rather than by double-clicking `index.html`:

```sh
python3 -m http.server 8000
```

Then go to <http://localhost:8000>. Fonts come from Google Fonts, so they need a connection.

## What's here

| Path | What it is |
| --- | --- |
| `index.html`, `style.css` | The comic, in English |
| `language.js`, `lang/` | The language menu and nine translations |
| `score.js` | The score, synthesised in the browser |
| `panels/` | The finished artwork |
| `studio/` | Everything that makes the above |

## Change it

`index.html` and `lang/*.json` are generated. Edit the script in `studio/build.py` or a translation in `studio/tr/`, then run:

```sh
studio/build.sh
```

`style.css`, `language.js` and `score.js` are edited directly.

The panels are 3D scenes modelled and inked in code (`engine.js`, `props.js`, and scenes in `s0.js` to `s7.js`). Drawing them again needs Node 22 or later and Google Chrome; the scripts expect Chrome in its usual place on a Mac.

```sh
cd studio
npm install
node render.mjs out 1 c1      # one panel
./rall.sh out 1 all           # all of them
node check.mjs .. 1361 shots es   # layout check: width, output folder, language
```

## What's true

Anything in quotation marks was really said, written or typed by whoever it's credited to. Most quotes were checked against news reports rather than original recordings. The pictures are imagined and the faces are cartoons. The credits list what was compressed, what is disputed, and the sources.

The translations, including the quotes, were made by Claude and haven't been reviewed by native speakers.

Written, drawn, lettered and translated by Claude, December 2026.
