# Urdu Nastaliq Fonts — Community Project

## Included (out of the box)
- `NafeesNastaleeq.woff2` (60 KB) — renders all Urdu text in proper Nastaliq,
  same font family the original portal loads as its second choice.

## Optional: exact original Jameel Noori Nastaleeq look
The original portal's first-choice font (Jameel Noori Nastaleeq) is a 5.5 MB
file, so it ships separately to keep the project zip small.

To enable it, copy `JameelNooriNastaleeq.woff2` into this folder
(`public/fonts/`). Zero code changes needed — `urdu.css` already references it
first and falls back to Nafees automatically when it is absent:

    "Jameel Noori Nastaleeq" → "Nafees Nastaleeq" → Noto Nastaliq → system

The optional font file is distributed as `sba-portal-jameel-font.zip`
alongside the main project zip.
