# Musicology

A music theory, aural and teaching app for preparing to teach Years 7–12 and VCE Music in Australia.

## What's inside

- **Learn**: 37 topics grouped into **Years 7–9**, **Years 10–12** and **Teaching craft**, across 10 areas (Foundations; Scales & keys; Intervals & chords; Harmony; Notation & instruments; Structure & style; Aural & analysis; Creating; VCE Music; Teaching craft). The VCE Music area covers Unit 1 (Organisation of music), Unit 2 (Effect in music), all four Units 3–4 studies (Contemporary Performance, Repertoire Performance, Inquiry, Composition), music language and the aural exam, interpretation and personal voice, and performance preparation. Each topic has:
  - a **lesson** (big idea, what to know, how to explain it, worked examples, misconceptions, a classroom activity, piano tasks and a quick check)
  - a **60-minute lesson plan** (learning intention, success criteria, timed sequence, support, extension, assessment), with a copy button
  - a **10-question test**, plus a "copy class test" with an answer key
- **Lessons** are written as articles: introduction, one short section per key idea with "Check yourself" questions, an interactive "See it and hear it" demo (scale and chord explorers, interval and transposition tools, cadence pads, a rhythm builder, an expression player, ear quizzes), common mistakes, how to teach it, a practice routine with timer and piano challenge, a success-criteria checklist, and next lessons and resources.
- **AI tutor** ("Ask the tutor"): a music theory expert chat that can play and show notes on the piano and fact-check any answer against web sources. It works when the app is opened inside Claude (it uses Claude's artifact `sample` capability); a self-hosted copy would need its own AI backend.
- **Area tests** (20 questions), a **mock test** (20) and a **full exam** (40), weighted towards your weakest topics
- **Practice**: unlimited generated questions on notation, keys, intervals, chords, cadences, modes, modulation, extended chords, transposition and more, plus "play it on the piano" tasks
- **Ear training**: intervals, chord qualities, cadences, scales and modes, melodic dictation (solfa) and rhythmic dictation (with count-in)
- **Piano lab**: a playable Rhodes suitcase-style electric piano (FM synthesis with stereo tremolo). It has glissando, multi-touch, sustain, computer-keyboard input (A W S E D F T G Y H U J K), letter, solfa or scale-degree labels, scale overlays, chord pads, and a live chord detector that names chords and inversions and shows them on a grand staff
- **Progress**: topic readiness (accuracy, confidence and test scores), levels and XP, a daily goal and streaks
- **Guide**: curriculum overview, the pathway into teaching, and recommendations

Progress is saved in the browser (localStorage).

## Run it

It's a static site with no build step. Open `index.html` through any static server, for example:

```
npx serve .
```

Or deploy the folder to Cloudflare Pages or GitHub Pages (framework preset: none; output directory: `/`).

Music notation is drawn with [VexFlow](https://www.vexflow.com/) from the jsDelivr CDN, with a built-in fallback renderer.

## Files

- `index.html`: layout and static content
- `app.css`: styles
- `js/engine.js`: music theory engine (notes, intervals, scales, chords) and question generators
- `js/topics.js`, `js/content.js`, `js/vce.js`: topic content, areas, lesson plans, test banks, piano tasks and recommendations
- `js/audio.js`: the Rhodes-style synth
- `js/app.js`: the app

## Note

Curriculum details reflect the Victorian Curriculum F–10 Version 2.0 and the VCE Music Study Design accredited from 2023. Always check the current documents on the VCAA website.
