# The team on Home and References (20 December 2026)

## Why

Visitors should come away knowing two things: five real people built this, and who to credit for which part.
Mockups A–F were built from the real pages (`spike/`, not committed); the owner chose E for Home and D's cards for References.

## Decided by the owner

- **Home: direction E.** Under the video, a two-column section. Left: the DUCKS logo large, the course line, and the
  name's meaning set big as the heading (**D**igital / **U**sers / **C**oncerned with / **K**eeping / **S**tandards).
  Right: the five members as an editorial list, each row a circle, the full name and their main work.
- **No centred layout, no slogan** ("Five members, one video…" was dropped), and no "Group" before DUCKS.
- **Order: alphabetical by surname**, not the video order; no "Part 1–5" labels.
- **The line under each name is their main work**, drawn only from their lines in `js/team.js`.
- **Circles**, founders-page style. Photos where a member sent one; initials otherwise.
- **References: D's cards.** One wide card per member: circle, name, main work, then every contribution line.
- **Photos:** 400 px crops, no metadata, files named by surname (the originals carried student numbers).
  `noimageindex` on the pages that show them, and the photos are drawn as CSS backgrounds so the browser offers no
  "Save image" on right-click (a deterrent only, not protection). No note about the photos on the page (owner: unnecessary); consent is recorded in PRODUCT.md.
- **Main work: two items per member**, each naming one of their own contribution labels, so it carries that label's
  icon. **Lucide icons on both pages** (owner): one icon per kind of work (`js/people.js` WORK_ICONS), copied from the
  lucide-react package by `scripts/icons.mjs` into `js/icons.js`, not loaded from a CDN: the site promises no
  dependencies or third-party requests, and `test/site.test.js` refuses external scripts.
- **Proportions redrawn** (owner asked whether the first pass was patchwork): the list is only as wide as a row needs
  (36rem), the name block takes the rest; the logo and course sit at the top and the acronym, in ink and sized to its
  column, is anchored to the bottom, so both columns end on one line. The References link is the list's last row.
  Below 75rem the name block becomes a band above the list (logo beside course and name); on a phone, one column.
- **Member rows are cards** (owner: the rows looked raw; redone with the agreed design skills, taste-skill and
  emil-design-eng): the site's card surface, the circle, the name and the two work items, and an arrow disc. Each
  card opens that member's own card on References (`#member-<surname>`, js/people.js memberId). On a real pointer
  the card lifts 2px, the photo zooms 1.03 inside its circle and the arrow nudges; a press settles it; under reduced
  motion only the colours change.
- **Restructured to the founders row** (owner: still raw; the cards were then rebuilt to the taste skill's
  references/cards.md, read in full this time): the identity as a left-aligned band (logo beside the course and the
  name), then all five members as one full row of cards, photograph leading, name held at two lines so the row lines
  up, work items 16px in the ink, a hairline and no shadow at rest. Below 75rem each card becomes a full-width row
  (a 3 + 2 row would leave a hole); on a phone the band stacks. The link's accessible name replaces hidden text, so
  copying the section copies only what is on screen.
- **The band redrawn as the type moment** (owner: the band had been left out): the course labels it, DUCKS is set
  large in ink, its meaning runs on one line under it with the green capitals, and the logo closes the band at the
  right edge, level with the last card.
- **The logo locked up with the word** (owner: a big logo parked on the right was settling): the logo now sits right
  after DUCKS at the letters' height, and its own scan line (--scan, the cyan line through the duck's eye) runs on
  out of the eye to the band's right edge, fading as it goes: the camera's line across the page.
- **The lake scene** (owner: a graphic, closing the page the way the gate opens it): Figma AI (gpt-image-2.5-flare,
  DUCKS brand file node 16:3, version B of two) painted the campus lake at evening with five Philippine ducks, one
  per member. It is a panel on the wrap's lines; the name sits on its shaded left in light ink with the logo locked
  up; the cards overlap its lower edge by 7.5rem. The scan line is gone (no visible scanning light in painted
  scenes). On a phone the whole painting shows, then the name in ink, then the cards. Declared under Figma AI on
  References. A looping Veo film from this still (first and last frame the same) was approved at 90 Weave credits
  but refused for low credits; the markup notes how the still becomes a looping video with a pause button.
- **The lake film made** (owner subscribed to Weave): Veo 3.1 Fast, 8 s, 1080p, no audio, painting B as first and
  last frame, 90 Weave credits. Encoded to video/lake-ducks-1600.mp4 and -960.mp4 (H.264, no audio, faststart).
  js/home.js lays it over the painting when motion is allowed, loads it as the scene nears the screen, plays it only
  on screen, and adds a pause button (Lucide pause/play) in the scene's top-right corner; a visitor's pause holds.
  Without script or under reduced motion the painting stands still. Declared under Veo on References.
- **The lake loop replaced** (owner, 2026-12-20): the Veo loop's ducks only flapped in place in the sky, so the
  still was edited (Gemini Nano Banana through Weave, a masked edit) to put the five ducks on the water by reeds,
  one feeding, the rest of painting B untouched. A Veo arrival clip (ducks flying down) was rejected for poor flight
  quality; ChatGPT attempts were rejected by the owner. The backdrop is now Kling 4.0 Standard, 15 s, 1080p, the
  edited still as first and last frame, ducks on the water only (300 Weave credits). Measured before use: five
  ducks in every frame, tree and clouds moving, loop join smaller than one frame step. Kling adds sound with no
  option to turn it off; the web encodes drop the audio track. New names (img/lake-water-*.webp, video/lake-water-*.mp4)
  so no browser keeps the old clip from its cache.
- **The lake runs edge to edge** (owner: "bigger on screen", 2026-12-20): the scene leaves the wrap and spans the
  window, close to the film's 16:9 (min(56.25vw, the screen's height), at least 36rem), so the whole lake shows; the
  name, pause button and cards stay on the wrap's lines (.hp-crew is a size container, --bleed = 50vw - 50cqw); the
  section clips sideways so the scrollbar adds no sideways scroll. On a phone the painting runs edge to edge too.
- **The members over the water** (owner, 2026-12-20: "the cards can go over the video and make them transparent"):
  on wide screens (over 75rem) the cards sit inside the scene in one row along its foot, see-through dark glass
  (clear glass after the owner found the tinted, blurred glass dimmed the video: lake teal at 14%, no blur, a light
  hairline, the text carrying its own soft shadow), photo with the way in across from it, the name set
  surname then given names on two lines so all five cards match, then the work. The heavy left shade is gone; a
  soft one rises from the foot. Narrower, the scene comes first and the name and solid cards follow on the page.
  Sharpness: the video is now the full 1920 px Kling output (CRF 19, 8.7 MB; phones 1280 px, 3.4 MB) and the still
  1920/1280 webp, instead of 1600/960, which a 2x screen had to stretch.
- **Later:** the work-table graphic (owner, 2026-12-20).
- **All five photos in** (2026-12-20): Charm's and Joshua's arrived; Joshua's cropped to the others' framing; all
  400 px squares, no metadata, named by surname. The initials fallback stays in the code for any future member.
- **Not pushed** until the owner approves the final design.

## Approaches considered

A roster beside the video; B a who-did-what grid (needs all five to agree on every dot); C credits in a dark panel;
D centred founders row; E the name, then the people; F one letter per person (pairs people with words by accident).
E won: it credits each person, shows the name's meaning, and is not centred by default.

## Builder's calls

- Members without a photo get initials on one shared colour (the duck's orange family, `--roof-deep`), so the five
  read as one set next to the orange ID backgrounds.
- `js/team.js` gains `role` (the main-work line) and `photo` (a path, or none). Home's `<ul id="members">` keeps the
  plain names in the HTML (the existing test, and names without JavaScript); `js/home.js` upgrades each row.
- `PRODUCT.md`'s "no real faces anywhere" becomes "no real faces in the simulator; members' own photos, with consent".
