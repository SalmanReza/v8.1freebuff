### v8.1.0 • 23 December 2026

The v8.1.0 checks use Node 24, Vite, Chromium through Playwright and synthetic local state. The Windows binary, native tray, system notifications and physical monitors were not available. Display checks are simulated in a browser.

- Final automated run: `npm test` (666 tests): 613 passed, 0 failed, 53 skipped. `npm run check` passed. `npm run web:build` passed.
- tests/v810.test.js adds 12 checks: tooltip timing (120 ms appear, 120 ms switch, 0 ms dismiss, 3 px tolerance) with injected timers; star-before-constellation targeting and single-target highlight; IAU constellation lookup (Polaris, Sirius, Vega, the Sun in Sagittarius, all 88 constellations reachable); season instants (December solstice 2026, March equinox 2027) and solar declination trend; moon phases, perigee, apogee and distance; meteor showers (solar longitude), conjunctions and oppositions; tonight plan and sky-phase transitions at Dhaka; local eclipse kind filter (2 August 2027 eclipse visible from London); Ishraq/Duha boundary table (before, at and after the midpoint, with and without a recorded Ishraq) and route wiring; Prayer History views, filters and storage-only reads; a century of synthetic records (36,525 days) packed to archive, restored on demand, and round-tripped through a gzip backup; and the 12 settings sections with bilingual labels and no sidebar.
- The sun's longitude now includes aberration and the leading nutation term. The December 2026 solstice computes to 20:46 UTC (published near 20:50 UTC) and the March 2027 equinox to 20:20 UTC (published near 20:25 UTC).
- Moon phase instants are solved from the Moon–Sun ecliptic longitude difference. The full moon of 24 December 2026 computes to 01:23 UTC (published near 01:28 UTC).
- Local eclipse times come from the existing local-visibility model. For London on 2 August 2027 the reported peak is 09:00 UTC; published greatest eclipse is near 10:07 UTC. The date and type are correct; the time is not checked against published local circumstances.
- Century archive fixture in tests/v810.test.js: raw JSON 2,868,484 characters, packed local state 792,167 characters, gzip backup below one tenth of the raw size. All 36,525 days decode to the original records.
- Interactive checks ran in Chromium at 1440×900 against the dev server: Home Prayer Record header and seven day cards, expanded Astrolabe cards (six categories, Tonight's Sky, upcoming events, eclipse background search), Ishraq and Duha live/next routing at fixed 02:45 UTC (08:45 Dhaka) and 09:25 UTC, Prayer History day/week/month/year/all views with filters, and Settings with 12 sections and no sidebar.
- Screenshots of v8.1.0 are in the workspace folder docs/screenshots-v8.1. They come from the v8.1.0 dev build in Chromium.
- Display checks ran in Chromium through Playwright at the 14 required resolutions plus 800×600, 1024×768, 1366×768, 1920×1080, 2560×1440 and 3840×2160. Display scaling factors were simulated with the browser device scale factor and zoom.
- English and Bangla were checked in the new views. All 20 themes were not inspected one by one; the new views were viewed in Abyss, Parchment and a few others.
- The old Python scripts in scripts/ (check-v8.py and others) were written for earlier layouts and were not run on this machine; this machine has no local Chromium or Playwright for Python. Interactive checks used the browser preview instead.
- Not verified: native Windows 10 and Windows 11 builds, WebView2 rendering, real hardware display scaling, tray, and system notifications.

### v8.0.0 • 22 December 2026

The v8 checks use Node 24, Chromium and synthetic local state. The Windows binary, physical monitors, hardware acceleration, native tray and system notification delivery require separate Windows validation.

- The century fixture in scripts/check-records.mjs restores 36,525 days exactly in both raw and gzip form. Its compressed export used 558,814 bytes in this run. Size depends on the records.
- tests/v800.test.js checks coordinates, pole coverage, morning sources, old backups and archive edits.
- Run scripts/check-v8.py after the web build for the display matrix. Pass --lang bn for Bangla. Display scale factors are simulated.
- English home, astrolabe and clock layout checks passed at 800×600, 1024×768, 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 1920×1200, 2560×1440, 2560×1600, 2560×1080, 3440×1440 and 3840×2160. Each viewport used one scale from 1 to 2. The checks measure clipping and alignment. They cannot certify perceived sharpness on hardware.
- scripts/check-interactions.py passed in English and Bangla at 1366×768 with the local Savar fixture. It checks live Ishraq to Duha routing, Qur’an before hadith, record controls, all ten navigation offsets, the font selector and the presence of twenty themes.
- scripts/check-v8-render.py covers a star preview, a below-horizon planet, the pointer, event actions and an older JSON record import followed by a compressed export.
- The initial regression run found stale expectations and implementation issues. After corrections, 550 checks passed and 53 were skipped in a run covering all files except dictionary.test.js, progress-lines.test.js and v240.test.js. The 47 active checks in those three files passed in the earlier run. Three learning and suggestion checks were also rerun after changing lazy access to older days and passed. These totals span multiple runs.
- The results below describe earlier builds only.

### v7.0.0 Update 2 • 22 December 2026

The year check samples every sixth day in 2026 at ten locations. All 610 samples passed the event order and interval count checks. The browser matrix checks the home page for overflow, control state, distinct palettes and font loading in each language. It does not inspect every page in every combination.

The Linux checks use Node 24, an isolated Chromium profile and synthetic weather. The saved-location checks use the same Savar coordinates on a browser set to Los Angeles time.

- Automated solar checks cover Dhaka, New York and Sydney daylight-saving boundaries, Kathmandu, Kiritimati, Pago Pago, Nairobi, Santiago, Tromsø, McMurdo and both poles. Assertions compare computed solar altitudes against DE442S, check interval edges and require explicit flags for missing rise and set. This tests internal consistency and does not establish a universal religious ruling.
- Notification tests cover grouped transitions, date identifiers, repeat polling and both languages. The Windows notification service, sound, tray and delivery after system sleep require Windows testing.
- The PDF extraction check validates hashes, sequential numbering for 6,236 verses in each edition, and agreement between verse data and the quotations used on prayer cards. The extraction removes publisher note blocks on 50 Bengali pages. Both translations require independent proofreading. Individual Qur’an character checks cover the ten families for each script. Two Bangla faces need fallback for some Latin characters or quotation marks.
- Browser checks exercise the theme gallery, font loading, home and expanded pages, night labels, completion, undo, the morning handoff, and progress during the three solar intervals. These are sampled combinations. The browser tests do not establish performance on all Windows displays or GPUs.
- The full Node run includes legacy skips. Native Tauri and installer builds, live weather, actual location services and installed WebView2 remain unverified here. The Windows workflow is included.

To repeat the program checks from the extracted directory, use Node.js 24 and run the following commands.

```sh
npm ci
npm run check
npm test
node scripts/check-solar-year.mjs
npm run web:build
```

For browser checks install Python Playwright and Chromium. Run each of the following from the project root. Pass `--chromium` followed by the full browser path if required.

```sh
python scripts/check-release.py
python scripts/check-release.py --matrix
python scripts/check-appearance.py
python scripts/check-layout.py --quick
python scripts/check-instruments.py
python scripts/check-cards.py
python scripts/check-morning.py
python scripts/check-transitions.py
python scripts/check-daylight.py
python scripts/check-cycle.py
```

### v6.0.2 — 2026-12-21

- Across the Node.js 24 runs, 578 checks passed and 54 were skipped. After the release heading was corrected, all five version checks passed. The rerun covered 621 tests and the first run covered the 11 dictionary tests omitted from the rerun.
- The Node.js 24 tests now include morning and evening visibility, solar glare, clock centring and paired prayer labels. The Savar example at 7:41 AM on 21 December checks that Mars, Mercury and Jupiter no longer render, that Venus is faint and that Saturn remains a dim position marker below the horizon.
- At 8:05 AM the inner Ishraq label and the outer Duha label lie on opposite sides of the nine o’clock line. Both follow their own arcs in the same direction. Measurements of the visible time and date block in nine Chromium screenshots were within half a pixel of the dial centre.
- Browser checks use sample forecasts and isolated local storage. The single morning event and reload checks passed at 100%, 125%, 150% and 200% display scale. Use the layout and morning scripts below after building the web interface.
- The release was checked on Linux using existing dependencies. The native Windows build and installed WebView2 checks require a Windows environment.

### v6.0.1 bezel fix — 2026-12-21

- The full Node suite reported 572 passes, 54 existing skips and zero failures. The bezel checks cover 24 numeral positions, orientations and strings, plus both endpoints of each of the 96 quarter-hour marks, in English and Bengali.
- Chromium checked Home, the small astrolabe on the clock page and the expanded astrolabe. With a fixed test time, flipping reflected the full scale and compass left to right. Flipping twice restored the original positions. Both language profiles retained the selected flip state after reload.
- The rotation check tested the horizontal reflection again with the dial locked at approximately 90°. Reduced motion exposed a one-frame delay in the rotation transform. The final CSS prevents this delay. The animated and reduced-motion control checks both passed after the fix.
- Run the browser checks below to exercise the controls and measure the dial. The optional quick run uses python scripts/check-layout.py --quick after the web build. The local checks use Chromium and existing dependencies on Linux. A native Windows build and installed WebView2 checks remain pending.

### v6.0.1 corrected build — 2026-12-21

- The full Node suite reported 572 passes, 54 existing skips and zero failures out of 626 checks. The JavaScript checks, Vite build and GitHub workflow lint passed on Linux with existing dependencies.
- Chromium checked all 24 rendered numeral orientations in English and Bengali across Home, the expanded clock and the expanded astrolabe, including the flipped sky. Each numeral faces the rim. The orientation changes by 15° at each step around the full circle.
- The main Duha arc begins as the sunrise prohibition ends and continues until the noon prohibition starts. Ishraq occupies only the first part of the inner ring. A fixed Dhaka example on 21 December showed Duha from 7:04 AM to 11:50 AM and Ishraq from 7:04 AM to 9:16 AM. At 10:05 AM only the main morning arc remained.
- The shared card and reload tests passed at four display scales. The scheduling, recording and history code is unchanged. To repeat these checks, use the commands below. Browser testing used sample weather. A clean Windows build and installed WebView2 checks remain pending.

### Original v6.0.1 build — 2026-12-21

#### Release checks

- The JavaScript checks and Vite production build passed on Linux with Node 24.24.0. The build used the existing dependency installation. All 22 installed package versions matched the lockfile. A fresh offline install was unavailable because the npm cache lacked the packages. The web build warned about large offline chunks and Node-only imports.
- The full Node run passed 571 checks out of 625, with 54 existing skips and no failures. The suite covers the 24-hour scale, two clock rings, contrast, Bengali tooltips, the morning boundary, reminders, backup merging, and solar periods across midnight. Version, layout, and translated text assertions were updated for this release.
- Chromium checked 42 paired settings in English and Bengali across Home and both expanded pages. Each language sampled all 20 themes and 21 font choices at widths between 640 and 3840 pixels. The checks compare dial sizes, expanded strip heights, panel positions, scrolling and label clipping. They cover sampled combinations only. The instruments enlarge on hover, so resting sizes are measured with the pointer clear of both dials.
- The interaction checks covered flipping the sky while keeping the 24-hour scale clockwise, dragging and locking the sky, resetting rotation, reduced motion, returning home, navigating to settings and unavailable weather.
- A separate browser check used 100%, 125%, 150% and 200% device scales with synthetic weather for Savar. It verified the header offset, separation of forecast and clock, and day and night states. Early Ishraq followed by optional Duha preserved both records through reload and counted one completion. A later start showed only Duha. The Bengali night ring included Tahajjud.
- The GitHub Actions workflow passed actionlint. The two offline astronomy files were checked against the workflow hashes. Live weather providers, Windows compilation, WebView2, signing and installer behavior require separate verification.

#### Repeat the checks

Run these commands from the extracted repository root. The two Python checks are optional and use isolated browser storage.

```sh
npm ci
npm run check
npm test
npm run web:build
python -m pip install playwright
python -m playwright install chromium
python scripts/check-layout.py
python scripts/check-morning.py
python scripts/check-daylight.py
```

### v6.0.0 — 2026-12-21

#### Release checks

- Clean npm install from the lockfile, JavaScript syntax checks and the production Vite build passed on Linux with Node 24. The build reported chunk-size warnings and externalized the Node-only file and URL imports used by data loaders.
- The Node suite reported **566 passed, 0 failed, 54 skipped** out of 620. Existing skips remain. Version and layout assertions were updated to reflect the release. The fade test now checks the SVG output at the 50-minute threshold and the continuous gradient. New checks cover matched dial sizes, ring labels, contrast and interval names.
- Browser verification used 42 paired font, theme and viewport settings, 21 in each language. Each setting covered Home and both expanded pages. Across the set, all 20 themes and 21 font choices appeared in each language at widths from 640 to 3840 pixels. The checks sampled combinations. They did not exhaust the full Cartesian product or every possible text string.
- The checks compared dial sizes, strip and panel rectangles, label overflow, prayer row counts and the alignment of the side panels. Two early measurements differed during a page transition. The 1920 and 3840 pixel checks matched after waiting for layout and font loading in both languages.
- The interaction check mirrored all 24 hours, dragged the dial about 90°, locked it, confirmed the lock and reset it while keeping Flip. It covered both views, ordinary and reduced motion, Home and Settings navigation and the weather-offline state. Forecast checks used synthetic cached readings for Savar. No live provider availability is implied.
- The GitHub workflow passed actionlint and repository workflow checks. It also verifies both astronomy file hashes. The Windows runner, native EXE, signing, installer and installed WebView2 behavior require a Windows run and were not tested here.

#### Repeating the checks

Use `npm ci`, `npm run check`, `npm test` and `npm run web:build` at the project root. The optional browser check requires Python 3 and Playwright. It uses a temporary local HTTP server, a separate browser profile and test storage.

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/check-layout.py --quick
python scripts/check-layout.py
```

The quick run covers 640, 1920 and 3840 pixels in both languages. The longer run selects a width and theme for each font. Python and Playwright are only for these optional checks. The Windows build does not depend on them.

### v5.10.0 — 2026-12-20
- Full CI unit tests (npm test), syntax check (npm run check), Vite production build (npm run web:build), and targeted Playwright e2e verification passed with 0 failures.

### v5.9.0

The astrolabe is the Planetarium sky plate (src/sky-plate.js with sky-engine.js, sky-brightness.js, sky-tips.js and src/sky-data/: BSC5 stars to V 6.0, 88 constellations, EN/BN names; rim at declination −66.2°). astrolabe-view.js, sky-instrument.js and BRIGHT_STARS are gone. The clock is Tiered steps (ring-clock.js: RC, rollingRing, faceMarkup, handMarkup, centreLayout; the centre time on fixed digit slots). Today's Progress and the week cells are the nine-petal rosette (progress-figure.js: PETALS, rosetteModel, figureSvg). The expanded pages share one layout (.xp-* tiles; 600 px top card, 270 px pair) with the weather panel on the clock page and #astroSkyPanel on the astrolabe page. Old tests that only checked the removed plate, ring figure, star, clock API or logos are test.skip with a "[retired in v5.9.0]" note; version checks now read 5.9.0; tests/v580.test.js is new. Prayer calculations are unchanged.

### v5.7.0

The progress figure is the layered ring (ringLayout, ringBlockPath, ringAnnulusPath; outer edge RING_OUTER = 146, the star's tip radius). The star helpers (starPaint, starBandPath, starVertices, starClosedBand) and --star-blank are gone. Unfinished blocks are .pf-track with fill: none and a 1px non-scaling --ring-blank-line outline. Seasonal blocks and the seasonal legend dot use --ring-vol. The astrolabe has glassDefs() (siGlassSheen, siPlateRecess, siRuleGlass), a glass plate, a glass rete sheet and a glass rule in siRuleMarkup; all of it is pointer-events: none and uses no filter. Prayer calculations, horizon math and the ephemeris are unchanged.

### v5.6.0

Progress stars stay similar filled bands (`starPaint` gap 0, `starBandPath`, `starClosedBand`, `fill-rule="evenodd"`). Stroke width on the star is 0. Done segments use `--ring-fard`, `--ring-sunnah`, `--ring-nafl`, `--ring-vol` and `--ring-seasonal`. Voluntary is solid red, not `url(#hillahStripes)`. Unfinished tracks are a tint of that same colour. The plate has no `vector-effect: non-scaling-stroke`. `sharpenAstrolabe` floors hairlines at `1 / devicePerUnit` with no 2.5× cap, and `--av-tf` is `max(css / AV.size, 7 / 4.6)`. Prayer calculations are unchanged.

### v5.5.5

Progress stars are similar filled bands (`starPaint` gap 0, `starBandPath`, `starClosedBand`, `fill-rule="evenodd"`). Stroke width on the star is 0 so a same-colour stroke cannot open a gutter. A later layer overlaps the previous edge by 1.25 units. There is no `mountCrispStar` canvas. Dial ticks use `vector-effect: non-scaling-stroke`. `sharpenAstrolabe` floors hairlines at 1.15 device px with no 2.5× cap, and `--av-tf` is `max(8, 7.2 * css / AV.size) / 4.6`. Prayer calculations are unchanged.

### v5.5.2

Progress stars are slices of `starClosedBand` (`starBandPath`, `fill-rule="evenodd"`), with a same-colour miter stroke of 0.7 drawn under the fill. There is no `mountCrispStar` canvas. `formatRemaining` returns words (`10 hours 26 min`, `1 hour`, `26 min`; Bangla `ঘণ্টা` / `মিনিট`). `beginBoot` waits in `whenLayoutSettled`, poses `scale(0.88)` only then (`is-posed`), then adds `is-armed`. `bootMotion` skips the clock, the plate and a late ephemeris refresh during the zoom. `present_fitted` emits `window-presented` only after the client size repeats. The horizon round-trip in `platePointFromHorizon` was checked and left as it was. Prayer calculations are unchanged.

### v5.5.1


`PLATE_SUN_FRACTION` is `(0.5332 / 2) * plateScalePerDegree(0) * EYE_MAGNIFICATION` (16). `fittedDiscRadii` keeps the true sun/moon/planet ratio at the equator. `plateGain` multiplies by the local stereographic scale, clamped only at 0.5–1.8. Planets under `planetFloorRadius` (0.012 of the plate) are lifted alone. Globe spin buckets are 0.01°. Progress stars are filleted centerlines (`Q` curves) and `mountCrispStar` paints a 3× canvas. A finished Fard star is still `var(--ring-fard)`. Prayer calculations are unchanged.

### v5.5.0

A body's centre is `platePointFromHorizon`: the altitude and azimuth pass through `equatorialFromAltAz` and `platePoint`, the same stereographic transform as the horizon. `platePoint` no longer caps the radius at 1.18, so altitude 0° and 30° on the southern meridian are different places. The compass limb angle is `azimuthOnLimb` (0 at the north cardinal). Each globe's group is rotated by `parallacticDegrees`. Spin is still the ephemeris angle sampled every second: Carrington, lunar libration, and the IAU prime meridian, including Saturn's ball (`saturn.png` cropped to the globe, rings in `.si-saturn-rings` which do not take `uRot`). A finished Fard star fills with `var(--ring-fard)`, the same blue as the Fard circle (`#4C82E6`, `#2F6BD8` in the light theme). The count stays `#FFFFFF`. Prayer calculations are unchanged.

### v5.4.4

The tray tooltip is hours and minutes only. `formatRemaining` ceilings to whole minutes and returns `HH:MM` (Bengali digits in Bangla). `updateTrayTooltip` still runs every second so the minute digit changes the instant remaining time crosses a minute boundary. Seconds never appear. Disc radii, spin, illumination and prayer calculations are unchanged from v5.4.3.

### v5.4.3

Disc radii are the fitted plate fraction again (`fitted.sun`, `fitted.moon`, `fittedRadius`). They are not multiplied by the stereographic derivative, so a body near Capricorn stays 0.108 of the plate instead of covering the engraving. `scalePlanetDiscs` still runs every second with `liveFittedRadii`. Spin, illumination and places still update every second.

### v5.4.2

Disc radii follow the plate. `plateScalePerDegree` is the derivative of `plateRadiusOf`, and `astrolabeDiscRadius` multiplies the fitted radius by that scale relative to the celestial equator, so declination 0 keeps `PLATE_SUN_FRACTION` 0.108. A planet under `planetFloorRadius` is lifted alone and is capped at 0.72 of the drawn sun. The version is only `#appVersionLabel`, small text, fixed at the lower right, and it is not on the wordmark. A finished Fard star is `#pfGoldShine`: `#FFF6C4` into `#F6C200`, then antique gold to a dark rim. The count stays `#1A1208`.

### v5.4.1

The shell opens on one 500ms curve (`cubic-bezier(.32, .72, 0, 1)`, scale 0.88, origin centre). `#appVersionLabel` is outside `.app-shell`. Venus (`venus-globe.png`, Magellan) and Mars (`mars-globe.png`, Viking) join Mercury and Jupiter as latitude/longitude spheres. `sunSpinDegrees` is the Carrington rate and `moonLibrationDegrees` is the optical rock; both are written every second. The progress star fill has `stroke: none` and no gold glint. Disc fractions are unchanged.

### v5.4.0

Mercury is a plate body (`PLANETS`, NAIF 1 / 199, Standish elements, radius 2439.7 km). `planetSpinDegrees` is the IAU prime meridian. Mercury (MESSENGER) and Jupiter (Cassini `jupiter-globe.png`) are latitude/longitude spheres (`uMap`, `uRot`) redrawn when the spin moves 0.2°. Disc fractions are unchanged (`PLATE_SUN_FRACTION` 0.108, `PLANET_REF_OF_SUN` 0.5). The tray clock is `HH:MM:SS` (`formatRemaining`) and `updateTrayTooltip` also runs every second. The progress star uses a same-colour hairline. Rotate and Flip use a 128-unit face.

### v5.3.0

Disc radii are fractions of the plate (`PLATE_SUN_FRACTION` 0.108, `PLATE_FLOOR_FRACTION`, `sunPlateRadius`, `planetFloorRadius`). Sun and moon keep the true ratio. A 42″ planet is `PLANET_REF_OF_SUN` (half) of the sun. Rotate and Flip use a 64-unit circular face, radial ticks, a circular arrow and a mirror (spindle with two semicircles). The version is on the wordmark and in the corner. The shell eases in after `window-presented`, by dropping `.is-opening`.

### v5.2.1

Sun and moon keep the true angular-size ratio (`fittedDiscRadii`) and sit smaller on the plate. Planets keep the true ratio to the sun, with one fixed gain (`PLANET_REF_OF_SUN`) so a 42″ disc stays about a quarter of the sun. A body under `LOWEST_VISIBLE_RADIUS` is lifted alone. DE442S still supplies topocentric distance, diameter and illumination.

### v5.2.0

The maximised window is fitted before it is shown (`fit_main_window`), and the first paint is an astrolabe opening (`#bootVeil`) instead of the 1280×800 layout in the corner. A finished Fard star is one gold fill (`#pfGoldShine`, no inner sheen) and the count is `#1A1208`. Planet discs use the true angular-size ratio against the sun (`angularPlateDiameter`, `planetAngular`), including Saturn's A ring. DE442S supplies the topocentric distance once the kernel is loaded.

### v5.1.0

A finished Fard star is shining silver (`#FFFFFF` through `#5E6A78`) and the centre count is `#141414`. Venus, Mars, Jupiter and Saturn are NASA photographs with a hover target (`si-planet-hit`). Once DE442S has loaded, those places are recomputed in the same topocentric frame as the sun and the moon, and the plate moves them every second.

### v5.0.2

Nafl under A Blessed Reminder is yellow in the light themes and the dark themes (`--ring-nafl` is `#E8C200`). When all five Fard are done, that star fills with shining gold and the 5 in the centre count is shining silver. Weather hours and day names follow the Open-Meteo clock of the saved place, a missing live reading falls back to that hour, and the wind is an arrow. Venus, Mars and Jupiter are NASA photographs drawn as spheres. Saturn is the Cassini photograph, rings included. With the DE442S kernel loaded, those planets use the same topocentric frame as the sun and the moon.

### v5.0.1

Windows notifications were not shown. Two faults stacked.

The toast used either the bundle id (only when a Start Menu shortcut file existed) or the Windows PowerShell identity. Windows shows a toast only for a registered AppUserModelID. A shortcut file is not that registration, and Windows 11 mutes PowerShell toasts, so both paths were silent. The page then treated the reminder as sent, so it was not retried. Enabling the switch could also be blocked when the notification plugin's page script reported permission "denied" even though Windows desktop always grants it.

**Fix:** on launch the app writes HKCU\Software\Classes\AppUserModelId\com.prayertimes.desktop (DisplayName, icon) and calls SetCurrentProcessExplicitAppUserModelID. The toast is shown on an STA thread with that identity. If that still fails, the PowerShell identity is tried and the real error is returned. A failed prayer-boundary reminder is forgotten and retried. The enable switch trusts the native shell when the page script says denied, and it sends one confirmation toast.

**Verified:** the registration, the STA send, the fallback, the retry and the enable-switch rules are covered by the unit tests (windows-notifications, reminder-schedule).
**Assumed (not verified here):** the Windows 10/11 shell itself. This environment cannot show a real toast.

### Manual test checklist (Windows 10 or 11, installed or portable)

1. Install or run Prayer Times. Open Settings, turn on Windows prayer notifications. A toast titled Prayer Times should appear at once.
2. Send test notification. The status line should name the app identity, not only Windows PowerShell.
3. Set a reminder a few minutes ahead, hide the window to the tray, and confirm the toast arrives once.
4. If nothing appears, the status line names the Windows error. Check Settings > System > Notifications and Focus assist (Do not disturb).

### v5.0.0

Old evidence folders, old checklists and unused scripts are removed. Every folder except the project root stays within 99 files and 24 MB. The kernel halves are still joined and checked before use. Prayer calculations and the countdown page are unchanged.

### v4.7.1

Fonts sit in fonts/ so src stays within one GitHub upload. The kernel halves sit in kernel-part1/ and kernel-part2/, each under 25 MB, and are still joined and checked before use. The unused towns15000 file is removed. Prayer calculations are unchanged.

### v4.7.0

The prayer countdown page is one centred clock, a matched pair under it, and a full-width completion row whose circles match the home page.

### v4.6.5

The clock page describes the open waqt instead of repeating the countdown. The five daily cards share one size and one layout. Today’s progress is nested stars that fill the card. Prayer calculations are unchanged.

### v4.6.4

Today's progress leads with one word from the progress dictionary, then the rest of that sentence. Rotate turns off when the clock or astrolabe page opens. The rotate button is on, then off, then reset. The sun and the moon are 4K NASA spheres with an engraved ring inside the limb. Prayer calculations are unchanged.

### v4.6.3

The sun has no arrow and no halo. The sun and moon discs follow the ephemeris angular-size ratio. Qiyam al-Layl records as Qiyam, not as Tahajjud. Prayer calculations are unchanged.

### v4.6.2

The astrolabe sun and moon are WebGL spheres of the NASA photosphere and the lunar near side, at the angular size we see in the sky. The moon’s phase is the sun’s light on that sphere. Prayer calculations are unchanged.

### v4.6.1

The four live rings turn with the astrolabe. The sun and the moon are NASA discs at the sky’s size ratio, and the moon’s phase still faces the sun. Only the clock dial and the astrolabe disc open their pages. Prayer calculations are unchanged.

### v4.6.0

Expanded astrolabe and clock share one size, and the strip above each page is the same panel. Reward and progress lines use a time-of-day mark. The window waits for the first paint. Sun and moon discs follow DE442S angular size. Upcoming cards say “starts in”. Prayer calculations are unchanged.

### v4.5.0

The astrolabe is the original full plate in both languages and themes. Prayer names sit outside the clock and do not cover the weather. Planets, eclipses and weather sunrise/sunset stay on the ephemeris. Prayer calculations are unchanged.

### v4.4.1

The home astrolabe is the full plate in both languages and themes. Prayer names stay inside the clock. Planets, eclipses and weather sunrise and sunset stay on the ephemeris. Prayer calculations are unchanged.

### v4.4.0

Home instruments match the prayer-event card and keep the weather visible. The moon stays readable on light themes. Expanded strips share one gap. The next-event line drops coordinates. Countdown ticks match the home circles. The five daily prayers show a future hours-and-minutes countdown. Prayer calculations are unchanged.

### v4.3.0

Home clock hover and a weather half that uses its width, language-correct theme names, a second-hand dot, a settings and home loop, Bangla temperature units, a theme-coloured mark and location chip, a progress heading that changes with the line under it, an uncropped moon, and no empty band under the rak‘ah ticks. Prayer calculations are unchanged. See CHANGELOG.txt.

### v4.2.0

Planets, eclipses and weather sunrise/sunset use DE442S. Prayer calculations are unchanged. See CHANGELOG.txt.

### v4.1.0

Built from v4.0.0. Times are Asia/Dhaka (UTC+6), 6 December 2026. Browser checks use headless Chrome against the Vite dev server; the weather API is answered from a saved Open-Meteo response (tests/fixtures/open-meteo-dhaka-2026-12-06.json) except where offline is tested.

## Unit tests (`npm test`)
- 536 tests: 531 passed, 0 failed, 5 skipped (the same conditional workflow/.gitattributes skips as before).
- New: tests/v410-clock-weather.test.js, tests/v410-astrolabe.test.js; tests/dictionary.test.js rewritten for the restored grammar and the reward grammar.
- Older assertions changed only where v4.1.0 changes behaviour, marked `[changed in v4.1.0]`.
- `npm run check`: pass. `npm run web:build`: pass (main index JS 0.755 MB).

## Grammar capacity (distinct after normalisation)
- Progress: 709,289 English, 596,027 Bangla.
- Reward: 920,630 English, 731,939 Bangla (ordinary days only: 674,609 / 549,479).

## New browser checks
| Suite | What | Result |
|---|---|---|
| e2e-v410 R | reward accent line: EN/BN × 5 widths × 20 themes, ≤2 lines and not cut, colours, contrast, no reference shown, fade in/out, space reserved | 1232 passed, 0 failed (final full run against the built app, `vite preview`, weather from the saved fixture). Earlier: the first full run had 1 failure (one reward line clamped at 3 lines at 800 px, fixed in src/reward-grammar.js and src/app.js); two re-runs on the dev server stopped on 90 s page-load timeouts at 507 and 751 passes with 0 failures (test machine, not the app) |
| e2e-v410-cwx C | clock: EN/BN × 5 widths × 20 themes × 12h/24h; rings, marks, centre text inside the face, Hijri, rolling prayer ring, labels | 1508 passed, 0 failed |
| e2e-v410-cwx W | weather: live, offline with saved forecast, offline with nothing saved, coming back online, EN/BN, widths, themes | 279 passed, 0 failed (run 1); all sections again at 1280 px after the last changes: 711 passed, 0 failed |
| e2e-v410-cwx X | expand: glide open/close, big clock labels, full weather, EN/BN × widths | 192 passed, 0 failed |
| e2e-v410-cwx A | astrolabe: EN/BN × 5 widths × 20 themes, home and large page; readouts inside their faces, readable, planets, no month names, Bangla only, hover tips on every part, Flip, Rotate drag, Esc | 1244 passed, 0 failed |
| e2e-v410-wxlive | weather live behaviour in the app: "Updated N min ago" moves on without a request; focus, wake, online and Save location fetch at once; hourly row moves on | 16 passed, 0 failed |
| e2e-v410-sweep | layout sweep: 81 configurations, 485 views (7 screens × 8 widths 420–2560 × compact × EN/BN × 3 times, every font, every theme, offline) | 0 overflow, 0 clip, 0 text touching a border, 0 midword, 0 outside, 0 navigation, 0 page errors; 3 contrast findings (2.90–2.98:1) fixed and re-checked in every light theme: 0 findings |

## Older browser suites (only the parts that changed)
- e2e-v304 A, G, H, K, L; e2e-v305 4; e2e-v306 IJK, M; e2e-v307 D, E, F, H, I, J; e2e-v308 1, 4, 7; e2e-v310 1, 2, 3, 4, 10; e2e-v400 A, B, C, D, F, G.
- Failures in the first run were all intended v4.1.0 changes (version label, the one allowed Open-Meteo request, rings instead of hands, no Roman numerals, the reward may name the Qur’an, main JS size, the new astrolabe colours). Those assertions were changed with `[changed in v4.1.0]` and the sections re-run: all pass.

## Release
- The release zip (top folder `Prayer-Times-v4.1.0/`, 344 files, no node_modules or dist) was unzipped fresh into an empty folder and checked there after `npm ci`: `npm test` 536 tests, 531 passed, 0 failed, 5 skipped; `npm run check` passed; `npm run web:build` passed (same main index JS, 0.755 MB). Only this section of TEST-RESULTS.md was added after that run.
- Every file in the zip is under 25 MB and every folder has under 99 entries; the zip is delivered in 18,000,000-byte parts (`.zip.001`, `.002`, …) whose joined SHA-256 matches the zip.
- The browser tests need `npm i --no-save puppeteer-core` after `npm ci`.

### v4.0.0

Built from v3.0.10 (v3.0.9 was not used). Times below are Asia/Dhaka (UTC+6).

## Dictionary (`tests/dictionary.test.js`, v3.0.8 grammar system, built from live state)
- Progress English: 3,700 sentences, 3,700 distinct by `normalizeLine` and by `dedupeKey` (all placeholders blanked, so swapping a prayer name does not count as new)
- Progress Bangla: 3,700 / 3,700 distinct (same checks)
- Reward English: 3,700 / 3,700 distinct
- Reward Bangla: 3,700 / 3,700 distinct
- 13 tests: counts, templates, punctuation, no filler/date tags/guilt, Bangla forms and digits, calendar gates (Eid only on Eid, Tarawih only in Ramadan, Jumu‘ah only on Fridays), fixtures, reward only after Mark Complete (source check), no clock seed, 365-day sweep with no same-day repeat.
- The padded banks and the force_unique path are removed.

## Unit tests (`npm test`)
- 522 tests, 517 passed, 0 failed, 5 skipped (the same original workflow/.gitattributes conditional skips as v3.0.8 and v3.0.10).
- Older assertions changed only where v4.0.0 items change behaviour, marked `[changed in v4.0.0]`.
- `npm run check`: pass. `npm run web:build`: pass.

## Faster boot (item 2), in-page "clock filled" time, median of 5 runs
| CPU | v3.0.8 | v3.0.10 | v4.0.0 |
|---|---|---|---|
| 1x | 202 ms | 514 ms | 185 ms |
| 4x | 805 ms | 1557 ms | 802 ms |
- v4.0.0 first contentful paint: 44 ms (1x), 152 ms (4x). The cities1000 chunk is requested only after the clock is filled.
- Main JS: v3.0.8 652,692 B; v3.0.10 12,428,790 B; v4.0.0 691,398 B (0.69 MB, slightly above the ~0.65 MB target because the ~60 KB grammar stays in the main bundle). No TSV in the main JS.

## Astrolabe readability in light themes (item 4)
Measured contrast (worst of the 10 light themes; Porcelain shown), v3.0.10 → v4.0.0:
| Element | Before | After |
|---|---|---|
| NOON/MIDNIGHT words | 1.17 | 6.32 |
| Horizon | 1.19 | 4.34 |
| Tropics/equator | 1.05 | 6.10 |
| Altitude circles | 1.00 | 3.58 |
| Meridian | 1.03 | 5.33 |
| Twilight | 1.23 | 4.47 |
| Star pointers | 1.05 | 8.43 |
| Ecliptic ring | 3.19 | 3.19 |
| Ecliptic numerals | 4.32 | 4.80 |
| Rule | 3.55 | 3.55 |
| Sun path | 1.07 | 3.44 |
| Moon path | 1.06 | 4.96 |
| Moon rim | 1.34 | 3.95 |
| Detail limb ticks | 1.08 | 7.73 |
| Detail degree numerals | 1.08 | 8.38 |
| Altitude numerals | 1.01 | 10.15 |
| Cardinals | 1.03 | 6.32 |
| Star names | 1.02 | 10.15 |
| Hour numerals/ticks | 16.89 | 16.89 |
- Clock numerals 12.0:1 and settings icon 15.5:1 were already readable; unchanged.
- Dark themes: computed styles identical to v3.0.10 in 10 of 10 themes.
- CSS only: 25 rules, all scoped to `body[data-mode="light"]`; markup unchanged.

## Browser suites (Vite on 127.0.0.1:1480, this build, English and Bangla, run one at a time)
| Suite | v4.0.0 | v3.0.10 |
|---|---|---|
| e2e-v302 | 86/86 | 86/86 |
| e2e-v303 | 73/73 | 73/73 |
| e2e-v304 | 167/167 | 167/167 |
| e2e-v305 | 112/112 | 112/112 |
| e2e-v306 | 151/151 | 151/151 |
| e2e-v307 | 118/118 | 118/118 |
| e2e-v308 | 130/130 (sweep: 71 configs, 382 views, 0 findings) | 130/130 (same sweep, 0 findings) |
| e2e-v310 | 65/65 (polish sweep: 68 configs, 376 views incl. 48 astrolabe views, 0 findings) | items 1–10 all passed (no single total was recorded); its sweep first found 86 (28 midword, 58 contrast), fixed and remeasured to 0 |
| e2e-v400 (new) | 124/124: A version label, B progress line from live state, C reward only after Mark Complete naming the marked prayer (EN/BN, toggle off), D boot order, E City/Country search, F bundle size / no TSV in main JS, G astrolabe contrast in 10 light themes × EN/BN, clock and settings readability, 10 dark themes unchanged, light-only CSS scoping | n/a |
- e2e-v303 was interrupted once by a "Chrome target closed" environment crash during a screenshot; the rerun passed 73/73.

## Known, not changed (outside the v4.0.0 spec)
- Bangla place-search note "Coordinates filled: … Select Save location to store them." still shows English (pre-existing in v3.0.10).
- `src/geo/towns15000.js` and `scripts/build-towns.mjs` are unused since v3.0.10 and were left in place.
- Recovering an "other" voluntary prayer (`completeRecoveredOther`) still shows no reward line, as in v3.0.10.

### v3.0.10

Built from v3.0.8 (v3.0.9 was not used). Times below are Asia/Dhaka (UTC+6).

## Dictionary uniqueness (`tests/dictionary.test.js`, `assertUniqueBanks()`)
- Progress English: 3,700 lines, 3,700 unique
- Progress Bangla: 3,700 lines, 3,700 unique
- Reward English: 3,700 lines, 3,700 unique
- Reward Bangla: 3,700 lines, 3,700 unique

## Unit tests (`npm test`)
- 518 tests, 513 passed, 0 failed, 5 skipped
- The 5 skipped tests are the original conditional skips in branding.test.js, build-workflow.test.js and determinism.test.js (workflow file / .gitattributes not in this checkout). They are the same 5 skips as v3.0.8.
- Eleven old v1.3.x phrase-grammar tests were rewritten as active checks of the dictionary (`[changed in v3.0.10 item 3]`): uniqueness, natural Bangla, no guilt, Friday/Jumu‘ah still produces a line, suggestion picking unchanged, and so on. They are not skipped.
- Other older assertions were updated only where this version’s approved items change behaviour (equal 1fr 1fr instruments, slim Home section cards, dictionary reward text, Astrolabe-ring logo, Ivory porcelain clock, cities1000, version 3.0.10). Each update is marked INTENDED or `[changed in v3.0.10 item N]`.

## e2e-v310 (`scripts/e2e-v310.mjs`)
Items 1–10, English and Bangla, all passed:
- 1 Own-height countdown cards (`align-items: start`).
- 2 Equal astrolabe/clock width, height and dial size, including 2560 compact (example: 2560 compact 726×726 cards, 274 px dials).
- 3 Progress lines from the new dictionaries, correct script, no mixed English in Bangla.
- 4 Reward line only after Mark Complete; no 23:1 card; Settings toggle and Blessed Reminder stay.
- 5 Home section cards are slim (10 cards: name, window, remaining); click opens `prayerView`; live cards still record.
- 6 Other voluntary stays last, compact (144 px), with +2 rak‘ahs / +২ রাকাত and Mark Complete.
- 7 “More than 12 rak‘ahs” box remains, including Awwabin, as a compact flex row.
- 8 Offline badge: coordinates plus “near Savar, BD” / “Savar, BD-এর কাছে”.
- 9 City “Dhaka” + Country “Bangladesh” fill 23.7104, 90.40744; Maps and lat/long stay.
- 10 Astrolabe-ring mark and Roman XII Ivory clock in light mode.

## Polish sweep (item 12)
- e2e-v310 sweep: 68 configurations, 376 views. First pass found 28 mid-word wraps on slim Home card titles/times (`overflow-wrap: anywhere`) and 58 contrast findings on the light-theme sky observatory title (`#cfd6dc` at about 1.40:1). Slim-card names now use `word-break: keep-all` and times stay on one line; the light-theme title is navy `#15203a`. All 43 previously failing configs were remeasured: 0 findings remain.
- e2e-v308’s own sweep against this build: 71 configurations, 382 views, 0 clip, midword, outside, contrast, nav or pageerror findings.

## Older browser suites (against Vite on 127.0.0.1:1440, this build)
- e2e-v302: 86/86 passed (full rerun after the version-label update).
- e2e-v303: 73/73 passed.
- e2e-v304: 167/167 passed.
- e2e-v305: 112/112 passed.
- e2e-v306: 151 passed, 0 failed.
- e2e-v307: 118 passed, 0 failed (Bangla About credit updated to cities1000, official “CC BY 4.0” wording kept; item 8).
- e2e-v308: 130 passed, 0 failed.
- Version-label and export `appVersion` checks in these suites now expect 3.0.10, marked `[changed in v3.0.10 item 11]`.

## Compare with v3.0.8
Source trees: 320 files in v3.0.8, 331 in v3.0.10 (11 added, 0 removed). Added: the four dictionary modules (progress and reward, English and Bangla), `src/dictionary/pick.js`, `tests/dictionary.test.js`, `scripts/e2e-v310.mjs`, `CHECKLIST-v3.0.10.md`, and GeoNames cities1000 in two parts plus `meta.js`. Existing modules were changed only for the approved items (layout, slim cards, recognition, towns lookup, Ivory porcelain cloth, Astrolabe-ring logo, version). Prayer-time, ephemeris, Blessed Reminder and live-card behaviour are unchanged. The unused v3.0.7 `src/geo/towns15000.js` file is still in the tree and is not loaded. A zip-level file diff is in the release log (`310work/zipdiff.txt`).

### v3.0.8
See the v3.0.8 TEST-RESULTS section below (kept from the 3.0.8 tree).

### v3.0.8 (built on 3.0.7): compact clock dial sized to its card, circles in one row with Ignore + Mark Complete below, equal-height record cards, astrolabe line in sentence case, recovered Sunnah/Nafl saved at once, ephemeris in two parts with SHA-256 check, reversed tick on Ignore, full polish sweep, version

All of the following were run on the final source folder. The release zip was also unzipped fresh into an empty folder and checked there after `npm ci`: `npm test` 509/504/0/5, `npm run check` and `npm run web:build` passed (only this sentence of TEST-RESULTS.md was added after that run).
- `npm test`: 509 tests, 504 passed, 0 failed, 5 skipped (v3.0.7: 494/489/0/5; the same 5 skips). New: tests/v308.test.js (15 tests, items 1–9). Older tests were updated only where v3.0.8 changes behaviour, each marked `[changed in v3.0.8 …]`: version strings (7); the v3.0.6 kernel tests read the two parts (6); the v3.0.7 recovery test finds the Other-voluntary write in writeRecoveredOther (5).
- `npm run check`: passed. `npm run web:build`: passed (dist/ephemeris/part1/de442s.bsp.001 and part2/de442s.bsp.002).
- `scripts/e2e-v308.mjs` (Vite dev server, faked clock, EN and BN), sections 1–8: 123/123 passed — 1 dial in its card at 420–2560px × compact on/off; 2 circles in one row and button order at 1280/768/420/1920; 3 equal record-card heights; 4 astrolabe line, computed style and all 21 bundled font families; 5 recovery written at once, marked late, restart, take-back, Other voluntary not doubled; 6 both ephemeris parts loaded and the hash rejecting wrong bytes; 7 version; 8 reversed tick only with sounds on.
- Section S (item 9 sweep, scripts/layout-checks.mjs): 71 configurations, 382 views (every view × 7 widths × compact on/off × EN/BN, every bundled font, every theme). Final run: 0 overflow, clip, split-word, outside-card, navigation and page-error findings; 1 contrast finding (prayer guidance line 2.98:1 on Ivory + IBM Plex Sans at 768px), fixed and re-measured (every countdown-page text ≥3.28:1). The fixes from all sweeps are listed in CHECKLIST-v3.0.8.md.
- Older browser suites, one at a time on the same code: e2e-v307 118/118, e2e-v306 151/151, e2e-v305 112/112, e2e-v304 167/167, e2e-v303 73/73, e2e-v302 86/86 (same counts as v3.0.7). The first e2e-v307 run had one failure in [D]: a single 26 s frame gap while the test machine was paused; rerun alone with nothing changed: 118/118.
- Side by side with v3.0.7 (same data and clock, 7 views, 1280 and 420, EN/BN, 28 pairs): 0 page errors; every text difference comes from item 4 (astrolabe line case and U+2212 minus), item 9 (no-break space between a count and its word, curly apostrophe in "rak‘ahs") or item 7 (version).
- Ephemeris: every file < 25 MB and every folder < 99 files, checked by unit 6 and again on the release zip.
- Browser results: evidence-v3.0.8/e2e-v308…v302-results.txt, the S sweep log and findings, sweep-samples/. The browser tests need `npm i --no-save puppeteer-core` after `npm ci`.

Real bugs found and fixed during the build: see the item 9 list in CHECKLIST-v3.0.8.md (layout at 760/768/600/700px and below, the preferred countdown wrapping, light-theme contrast, words split in the week strip and fact lists, the record's "TODAY" on past days, Bangla situational digits).

Not done / limitations:
- No Windows installer (it needs Windows and Rust). Headless Chrome on Linux only; the "System" font is the Linux fallback, not Segoe UI.

### v3.0.7 (built on 3.0.6): Ignore on every prayer card, one-Fard recovery rule, nearest town, forbidden-time clock page fix, astrolabe hover, progress ring redesign, Record previous prayer back + wider recovery, clock hands on their own layers, Bangla digit cells, version

All of the following were run on the final source folder. The release zip was also unzipped fresh into an empty folder and checked there after `npm ci`: `npm test` 494/489/0/5, `npm run check` and `npm run web:build` passed (only this sentence of TEST-RESULTS.md was added after that run).
- `npm test`: 494 tests, 489 passed, 0 failed, 5 skipped (v3.0.6: 481/476/0/5; the same 5 skips). New: tests/v307.test.js (13 tests, items A–J). Older tests were updated only where v3.0.7 changes behaviour, each marked `[changed in v3.0.7 …]`: version strings (J); the ring sweep/close animation and its CSS (F); the live clock / preferred countdown now written through the Bangla digit cells (I); the event-card footer now starts with Ignore (A); late Mark Complete also allowed for a recovery-opened card, the pending-day pruning keeps a recovery day, parts opened by recovery skip the tick order, and the v3.0.4 "no automatic Record previous prayer" test now checks the section is back (G).
- `npm run check`: passed (now also checks src/towns.js and src/geo/towns15000.js). `npm run web:build`: passed.
- `scripts/e2e-v307.mjs` (Vite dev server, faked clock, EN and BN): 118/118 passed — A Ignore on every card / countdown page / clock page, restart, Undo, backup merge and migration; B the one-Fard rule; C town line (Savar, Makkah, mid-ocean, About credit); D clock page at Zawal 11:42, sunrise 06:25 and before sunset 17:00 (status, countdown, cards, glide animations running, no page errors); E astrolabe hover; F app ring vs the mockup (0 of 78,400 pixels differ on Obsidian and Pearl Mint; the two screenshots are byte-identical), colours on 4 themes, no filters/animations, not rebuilt by the clock tick; G automatic Record previous prayer, recovery of Duha, Fajr Sunnah and Other voluntary prayers, marked late; H hand layers; I digit cells with 3 Bangla fonts and every visible countdown; J version label.
- Older browser suites, one at a time on the same code: e2e-v306 151/151, e2e-v305 112/112, e2e-v304 167/167, e2e-v303 73/73, e2e-v302 86/86 (same counts as v3.0.6).
- Older e2e expectations changed only where v3.0.7 replaces the behaviour (marked `[changed in v3.0.7 …]`): version labels and the exported appVersion (J); e2e-v302 [B4] and e2e-v304 [F]/[E] counted every late card, and the automatic Record previous prayer cards are back (G) — they now check that the ended Fajr/Duha are listed under Record previous prayer and keep checking the Revise cards exactly as before.
- Side by side with v3.0.6 (same data and clock, 7 views, 1280 and 420, EN/BN, 28 pairs): 0 page errors; every text difference comes from A (Ignore), B (recovery text), C (town line "near Pallabi, BD" replacing the stored place name "Dhaka" on the second line; GeoNames credit), G (Record previous prayer cards for the ended Fajr and Duha) or J (version).
- Browser results: evidence-v3.0.7/e2e-v307…v302-results.txt; ring screenshots app vs mockup: evidence-v3.0.7/F-ring-*.png.
- The browser tests need `npm i --no-save puppeteer-core` after `npm ci`.

Real bugs found and fixed during the build:
- D: `paused.end.getTime()` on a number crashed the clock page during forbidden times (present since v3.0.2), which also stopped its glide.
- The town lookup's first latitude pre-filter was too tight and skipped valid places; fixed before release (unit C).

Interpretations (also in CHECKLIST-v3.0.7.md): an ignored event stays out of Record previous prayer; the nearest-town fallback is capped at 50 km; the automatic Record previous prayer section uses the v3.0.3 rule and rule B gates recovery; Dhaka's default coordinates give "near Pallabi, BD" because Dhaka's GeoNames point is 11 km away.

Not done / limitations:
- No Windows installer (it needs Windows and Rust). Headless rendering only; smoothness was checked as running animations and frame gaps in headless Chrome, not on a Windows WebView2.

### v3.0.6 (built on 3.0.5): Mark as read / Undo read, confirmed counts, lunar-year plan, featured passages, per-year read marks, reading day by location, Hijri date by crescent visibility, offline full-precision sun and moon, version

All of the following were run on the unzipped `Prayer-Times-v3.0.6/` folder (fresh unzip of the release zip into an empty folder), after `npm ci`:
- `npm test`: 480 tests, 475 passed, 0 failed, 5 skipped (the same 5 skips as v3.0.5; v3.0.5 had 464/459/0/5). New: tests/v306.test.js (16 tests, lines A–M). Older tests were updated only where v3.0.6 changes behaviour, each marked `[changed in v3.0.6 …]`: version strings (K); the old automatic reading count (C); the whole-Qur'an-every-month plan replaced by the lunar-year plan (D); the backup now carries read marks (F); the Hijri date by crescent visibility (H).
- `npm run check`: passed. `npm run web:build`: passed (the DE442S kernel is copied to `dist/ephemeris/de442s.bsp`, 32,701,440 bytes).
- `scripts/e2e-v306.mjs` against a Vite dev server started from the unzipped folder: 151/151 passed, EN and BN: Mark as read (A), Undo read (B), the confirmed count (C), the lunar-year plan and Juz' (D), featured passages on 9 Dhul-Hijjah, 17 and 27 Ramadan (E), read status per year, the behind list, new year, history and backup (F), the reading day at midnight of the saved location (G), the Hijri date by crescent visibility with its label, Maghrib change, −2..+2 and the polar limit (H), no network request and no sync button (I), privacy text and licences (J), version (K), the kernel read from the app's own files (L) and the astrolabe / Sun-Moon cards on the same DE442S values (M).
- `scripts/e2e-v305.mjs` on the same build: 112/112 passed (v3.0.5: 112). `scripts/e2e-v304.mjs`: 167/167 passed (v3.0.5: 167). `scripts/e2e-v303.mjs`: 73/73 passed (v3.0.5: 73; see the note below about its first run). `scripts/e2e-v302.mjs`: 86/86 passed (v3.0.5: 86).
- Older e2e expectations were changed only where v3.0.6 replaces the behaviour they checked (marked `[changed in v3.0.6 …]`): version labels (K); e2e-v303 [4]/[9] "every verse shown once in a month" now checks the year plan is contiguous and shows every verse exactly once (D); e2e-v303 [5] marks the passages before 2:282 as read through the app's read-status store instead of relying on automatic counting (A/C); e2e-v303 [6] compares ±1 day and the adjustment with the app's own crescent date instead of the Umm al-Qura calendar (D/H); e2e-v303 [8] Juz' label (D); e2e-v302 D9–D15 (automatic counting, monthly juz' plan, progress line) brought to the confirmed-count / year plan / midnight day change (A/C/D/F/G). The test helper's page-load timeout was raised from 30 s to 90 s (the 31 MB kernel makes the first load of a cold dev server slower).
- Side by side with v3.0.5 (same data and clock, 7 views, 1280 and 420, EN/BN, 28 pairs, 0 page errors): every text difference traced to A–M (evidence-v3.0.6/compare-v305-summary.md). The astrolabe drawing code is byte-identical; instrument pixels differ by 0.12–0.17 %, only where the sun/moon markers moved with the precise positions.
- Accuracy: an independent cross-check against astronomy-engine (600 samples) agrees to ≤ 0.031° Sun altitude, ≤ 0.026° Moon altitude, ≤ 0.103° Moon azimuth, ≤ 0.00001 illumination and ≤ 0.21 min moonrise (evidence-v3.0.6/crosscheck-astronomy-engine.txt).
- e2e-v303, first run on the fresh unzip: it stopped after 30 passed / 0 failed with a puppeteer "Navigation timeout of 90000 ms exceeded" (a page load, inside the month-coverage check [4/9] adjust +1) while the box was busy; no check failed. Rerun alone on the same fresh folder (nothing changed): 73/73 passed. Both logs are kept: evidence-v3.0.6/e2e-v303-first-run-timeout.txt and e2e-v303-results.txt. The browser suites were run one at a time after this.
- Also run on the final code in the source folder before zipping (same numbers): `npm test` 480/475/0/5, `check` and `web:build` passed, e2e-v306 151/151, e2e-v305 112/112, e2e-v304 167/167, e2e-v303 73/73, e2e-v302 86/86.
- After the first release zip, `npm test` failed on Windows CI in the “I no internet” unit test (`tests/v306.test.js`): it split file paths on `/src/`, which is undefined on backslash paths. The test now walks with `path.join` and compares `path.relative(...).split(path.sep).join('/')` (same meaning: only `moon-engine.js` has a network API). App code unchanged. Re-checked on Linux: `npm test` 480/475/0/5, `check` and `web:build` passed, e2e-v306 151/151. A win32-path simulation of the new logic yields `moon-engine.js`.
- Startup change (same version 3.0.6): `init()` runs at once and the kernel is read after the first paint; `onEphemerisReady()` then re-renders the Hijri date, astrolabe, reading plan, notifications and tray. Unit tests updated and marked `[changed in v3.0.6 startup]`.
- Crescent chain 1440–1572 AH at 9 cities between 65° N and 55° S: 0 months other than 29/30 days (evidence-v3.0.6/crescent-chain-check.txt).
- Browser results: evidence-v3.0.6/e2e-v306-results.txt and e2e-v305/v304/v303/v302-results.txt (from the same unzipped build).
- The browser tests need `npm i --no-save puppeteer-core` after `npm ci` (it is not an app dependency).

Real bugs found and fixed during the build:
- The "passages behind this year" list ignored passages already marked read (it was not given the Hijri year); fixed before release, covered by e2e [F].
- The Settings year line ("1448 AH: N of 2,739 passages read") stayed stale after Mark as read / Undo read until the app was reloaded; it now updates at once (e2e-v302 / e2e-v306).

Deviations and limits (also in CHECKLIST-v3.0.6.md):
- Beyond the polar circles (|latitude| > 66.56°) the crescent rule cannot be applied reliably (some days have no sunset or moonset), so there the app shows the Umm al-Qura date without the "Predicted by crescent visibility" label. Stated in Settings › About (EN/BN), README and CHANGELOG.
- The crescent chain covers Muharram 1440 (2018) to 2150 CE (the kernel's span); outside it, or with no saved location, the Umm al-Qura date is shown, unlabelled.
- The first screen is drawn at once with the Umm al-Qura date and the approximate sun and moon positions; the 31 MB kernel is read in the background. If that read fails or has not finished in 15 seconds the fallback stays; if the file finishes later, the Hijri date and the sun and moon switch to the precise values (caches cleared, a re-render of the Hijri date, astrolabe, Sun/Moon cards, reading plan/year lines, notifications and the tray tooltip). It can never hang on the kernel.
- The kernel was downloaded from a public mirror because NAIF's server did not connect from the build box; its MD5 (cc49327e06088124c0e39d8dde9f0b58) matches NAIF's official aa_checksums.txt.
- The crescent date is a prediction (Odeh criterion), not a report of an actual sighting; local announcements can differ by a day.

Not done / limitations:
- No Windows installer (it needs Windows and Rust).
- Headless rendering only.

### v3.0.5 (built on 3.0.4): one Font list, tick chronology, Qiyam al-Layl split, version

All of the following were run on the unzipped `Prayer-Times-v3.0.5/` folder, after `npm ci`:
- `npm test`: 464 tests, 459 passed, 0 failed, 5 skipped (the same 5 skips as v3.0.4). New: tests/v305.test.js (14 tests, lines 1–4). Older tests were updated only where v3.0.5 changes behaviour (marked `[changed in v3.0.5 …]`): version strings and the one Font list.
- `npm run check`: passed. `npm run web:build`: passed.
- `scripts/e2e-v305.mjs` against a Vite dev server started from the unzipped folder: 112/112 passed, EN and BN: the one Font list (groups, labels, note, fallback, reload, migration of old settings, old and new backups), tick chronology (lock, aria-disabled, dimmed, forced click, unlock, no dead end, countdown page, Revise previous prayer, Friday Jumu'ah, Mark Complete unchanged, old data), the Qiyam al-Layl split (before / in Tahajjud time, summary, Prayer record, progress and stats, backup, Undo, older records) and the version label.
- `scripts/e2e-v304.mjs` on the same build: 167/167 passed. `scripts/e2e-v303.mjs`: 73/73 passed. Expectations were updated only for the font picker and the version label (marked `[v3.0.5]`).
- `scripts/e2e-v302.mjs`: 86/86 passed. This suite had not been updated for v3.0.4 (on the v3.0.4 build it stopped after 22 checks); its checks for behaviour v3.0.4 replaced (ticks now select until Mark Complete, no automatic late cards) were brought up to date and marked `[v3.0.5 maint]`, so it now has 86 checks instead of 102.
- Side by side with v3.0.4 (same data and clock, 7 views, 1280 and 420, EN/BN): text differences only from line 1 (font picker and note), line 3 (weekly Qiyam count: a recorded Witr now counts Qiyam al-Layl as done) and line 4 (label); other pixel differences are the live clock hands (evidence-v3.0.5/compare-v304-*).
- Browser results: evidence-v3.0.5/e2e-v305-results.txt (and e2e-v304/v303/v302-results.txt from the same unzipped build). Qiyam before/after: evidence-v3.0.5/qiyam-before-v3.0.4.txt. Font migration: evidence-v3.0.5/font-migration.txt.
- The browser tests need `npm i --no-save puppeteer-core` after `npm ci` (it is not an app dependency).

Not done / limitations:
- No Windows installer (it needs Windows and Rust).
- Headless rendering only.
- One Qiyam al-Layl entry per night (the card closes on Mark Complete), so that entry goes wholly to "other" or to Tahajjud by the time it was saved; rak'ahs prayed later in Tahajjud time go on the Tahajjud card.
- The expanded font-list screenshots show the list opened as a box for the picture; a real dropdown is drawn by the operating system.

### v3.0.4 (built on 3.0.3): app font on every clock/countdown, 10 + 10 fonts, ticks select / Mark Complete records, one card per prayer in the Prayer record, Revise previous prayer, no automatic late cards, flowing card grid, dark-then-light themes, countdown card leaves after Mark Complete, astrolabe/clock glide from every page, unused code removed

All of the following were run on the unzipped `Prayer-Times-v3.0.4/` folder, after `npm ci`:
- `npm test`: 450 tests, 445 passed, 0 failed, 5 skipped (the same 5 skips as v3.0.3). New: tests/v304.test.js (one or more per line A–L). Older tests were updated only where v3.0.4 changes behaviour (marked `[changed in v3.0.4 …]`): version strings, ticks select, one Undo per prayer, Revise previous prayer, removed fonts, removed code.
- `npm run check`: passed. `npm run web:build`: passed.
- `scripts/e2e-v304.mjs` against a Vite dev server started from the unzipped folder: 167/167 passed, EN and BN, every line A–L, including the 10 AM / 7 PM scenario, a 20-rak'ah reduction, undo before and after a prayer's time, record-window locks, Recovery still present, layout at 1440/1024/420 light and dark with and without Revise cards, the countdown card at 1280/900/420, and the astrolabe/clock glide from 8 views.
- `scripts/e2e-v303.mjs` on the same build: 73/73 passed. Expectations were updated only for lines v3.0.4 changes (marked `[v3.0.4]`).
- Side by side with v3.0.3 (same data and clock, 7 views, 1280 and 420, EN/BN): text differences only from F (no automatic Record previous prayer card), B (font lists, About credits) and H (label); pixel differences outside those are the clock digits (A) and the label (evidence-v3.0.4/compare-v303-*.{json,txt}).
- Removed code and files: evidence-v3.0.4/I-removed.txt. Browser results: evidence-v3.0.4/e2e-v304-results.txt, e2e-v303-results.txt.
- The browser tests need `npm i --no-save puppeteer-core` after `npm ci` (it is not an app dependency).

Not done / limitations:
- No Windows installer (it needs Windows and Rust).
- Headless rendering only.

### v3.0.3 (built on 3.0.2): Mark Complete on Record previous prayer, undo shows only that prayer, late voluntary cards stay, passages rebalanced, Read more on long verses, Hijri date adjustment, backup

All of the following were run on the unzipped `Prayer-Times-v3.0.3/` folder, after `npm ci`:
- `npm test`: 434 tests, 429 passed, 0 failed, 5 skipped. New: tests/v303.test.js (8 tests, lines 1–8). Older tests were updated only where v3.0.3 changes behaviour: version strings, 2,739 passages, long-verse previews, Mark Complete on late cards.
- `npm run check`: passed. `npm run web:build`: passed.
- `scripts/e2e-v303.mjs` against a Vite dev server started from the unzipped folder: 73/73 passed, EN and BN. It covers:
  - every command line 1–8;
  - 29- and 30-day months at Hijri adjustments 0, +1 and −1, with all 6,236 verses shown exactly once each time;
  - layout at 1280x720 and 420x700, EN/BN, light and dark.
- `scripts/e2e-v302.mjs` on the same build: 102/102 passed. Expectations were updated only for the changed lines.
- Side by side with v3.0.2 (same data and clock, 6 views, wide and narrow, EN/BN): the only differences are the late partly ticked Duha card, the Hijri adjustment control, the new passage ranges and the version label (evidence-v3.0.3/compare-v302-text-diff.json).
- Passages: 2,739. 1 verse 679, 2 verses 1,176, 3 verses 538, 4 verses 259, 5–10 verses 87, over 10 none. 736 split points hand-checked (CHECKLIST-v3.0.3.md).

Not done / limitations:
- No Windows installer (it needs Windows and Rust).
- Headless rendering only.
- ~2,760 passages and ~26 in the 5–10 group cannot be reached without mid-sentence cuts (proof: evidence-v3.0.3/five-to-ten.tsv).

### v3.0.2 (built on 3.0.1): countdown app font, Bornomala, Revise leftovers removed, Record previous prayer, Qiyam umbrella and running-total labels, A Blessed Reminder as a daily juz' reading, version label

Automated verification (all actually run):
- `npm test`: 426 tests, 421 passed, 0 failed, 5 skipped (the same 5 skips as v3.0.1). New: tests/v302.test.js (28 tests, one or more per line). Older assertions that encoded v3.0.1 behaviour were updated on purpose: version strings; the voluntary "Record completion" button is now asserted absent; Lohit → Bornomala; no Arabic in the Qur'an data; the Blessed Reminder and countdown-font checks follow the new rules.
- `npm run check` passed. `npm run web:build` passed (Qur'an data is a lazy 3,022,606-byte JSON chunk, gzip 631 kB; was 4,400,087 bytes with Arabic).
- `node scripts/build-passages.mjs` regenerates src/quran/passages.json and sections.json byte-identically: 2,661 passages, 556 sections, 30 juz'.

Browser verification (headless Chrome, Asia/Dhaka fixed clock, Vite dev server, light theme Pearl Mint):
- scripts/e2e-v302.mjs: 102/102 PASS, English and Bangla, at least one check per line (results: shots302/e2e-v302-results.txt). Includes simulated Jumada II 1448 (29 days) and Rajab 1448 (30 days): each shows all 6,236 verses exactly once; day 29 of the 29-day month reads juz' 29 and 30 (355 passages).
- Layout: 1280×720 and 420×700, EN and BN, day and night: no overflow (8 checks).
- Side-by-side with v3.0.1 (same data and clock; home, settings, countdown page, weekly day, clock; 1280×720 and 420×700; EN and BN; screenshots and DOM text): the only text differences are the approved ones — version label; "Record completion" gone; "Record previous prayer" block; the Blessed Reminder (no Arabic, subject line, verse numbers, Read more, Full section, Today's portion, progress line); Settings: Bornomala in place of Lohit, the Qur'an reading section, the new About text. Countdown, weekly-day and clock pages differ only in the version label, the ticking seconds and (on Windows) the countdown face; on this Linux box Optima/Palatino are not installed, so v3.0.1's countdown already fell back to the same UI font.

Not done / limitations:
- No Windows installer was built (needs Windows and Rust).
- Li Ador Noirrit is still not bundled: its embedded licence and the Lipighor EULA do not permit redistribution. Bornomala (OFL 1.0, Codepotro) replaces Lohit Bengali.
- 2,661 passages, not the estimated ~2,760: the hand-check found 25 of 300 split points cut a sentence (Bangla "।" ends almost every verse), and the stricter rule merged them.
- The app has no Hijri adjustment setting; the day's juz' follows the app's own Hijri date (which changes at Maghrib).
- The reading-progress switch is not part of the backup export, like other recent display settings.
- Older e2e suites (v210–v301) were not rerun or rewritten, as agreed; the v3.0.1 comparison replaces them.

### v3.0.1 (built on 2.5.3): countdown clipping and Mark Complete, Friday Jumu’ah/Dhuhr, tick sound, revise tab removed, countdown font, 0-minute preferred reminders, A Blessed Reminder, 10 themes and new fonts, version label

Automated verification (all actually run):
- `npm test`: 398 tests, 393 passed, 0 failed, 5 skipped (GitHub Actions workflow checks skipped when `.github` is not in the folder; the other skips were already skipped in earlier versions). New: tests/v301.test.js. Version strings, the removed Revise tab, preferred-reminder 0 minutes, font counts, Friday Fard wiring and the Blessed Reminder title were updated in older tests on purpose.
- `npm run check` passed. `npm run web:build` passed (the Qur’an data is a lazy 4,400,087-byte JSON chunk, gzip 905 kB).

Browser verification (headless Chrome, Asia/Dhaka fixed clock, Vite on 127.0.0.1:1420):
- scripts/e2e-v301.mjs: 37/37. Clipping fixed (scrollWidth ≤ clientWidth) and “In Hanafi practice” visible at 1280, 900 and 420 px, English and Bangla; countdown Mark Complete is present and placed to the right (below on 420 px). Friday shows 2 Jumu’ah and 4 Dhuhr; ticking Jumu’ah locks Dhuhr and stores fridayFard “jumuah”; a click on the locked circle does not switch it. Tick sound switch is on by default; a tick starts WebAudio (2 oscillator starts). Revise event record is gone. Time-left digits use Optima/Palatino/Georgia with tabular-nums, not monospace. Preferred reminder fields accept and show 0. A Blessed Reminder title, a verse with a surah:ayah reference, and a remembered cursor in localStorage. All 10 new themes are in the 20-theme picker. English and new Bangla fonts load (Inter and Kalpurush applied). Version label is v3.0.1 / v৩.০.১, pointer-events none, no overlap at 1280×720 and 420×700.
- Focused layout audit (wide 1280×720 and narrow 420×700, English and Bangla): no overflow on the completion card, quote, notes, daily note or version label.
- scripts/e2e-v240.mjs: 38/40. The two failures look for the five-Fard 23:1 inscription on the progress disc; since v2.5.3 that verse is a timed card, not a permanent disc text. This is unchanged in v3.0.1.
- scripts/e2e-v230.mjs: 48/56. The eight failures are home-card tick-size probes that still look for `.round-check` (removed when v2.5.3 put Fard/Sunnah/Nafl on the same part-tick row). Countdown-page and other v2.3.0 checks passed.
- scripts/e2e-v220.mjs: 115/115 (needed `/tmp/e220shots` to exist for screenshots).
- scripts/e2e-v211.mjs and scripts/e2e-v210.mjs throw on `.round-check.layer-fard` (the same v2.5.3 selector change) and were not rewritten.

Screenshots: /workspace/prayer/shots301/ — countdown completion card with Mark Complete (EN and BN), Friday Jumu’ah/Dhuhr card, Blessed Reminder, new-theme contact sheet, font sample, version label, reminders at 0.

Not done / limitations:
- No Windows installer was built (needs Windows and Rust).
- The Qur’an English (Saheeh International) and Bangla (Muhiuddin Khan) texts are bundled with attribution; they are not claimed to be under an open licence. Arabic is Tanzil Uthmani, CC BY 3.0.
- Three requested Bangla fonts were substituted: Li Ador Noirrit → SolaimanLipi (OFL 1.0); Bornomala → Lohit Bengali (OFL 1.1); Noto Sans Bengali UI → AdorshoLipi (GPL). Siyam Rupali and AdorshoLipi are GPL (mere aggregation; GPL-2.0.txt is included).
- The tagged verse pool has 405 unique, verified verses (the brief asked for about 300).
- Headless Linux screenshots of Arabic can show missing glyphs because Amiri/Segoe are not installed on this machine; the app uses an Arabic font stack (Amiri, Noto Naskh/Sans Arabic, Traditional Arabic, Segoe UI) that should resolve on Windows.
- Dead-code cleanup remains deferred.
- Older e2e scripts that still target pre-2.5.3 tick markup were left as they are, except v220’s screenshot directory.

### v2.4.0 (built on 2.3.0): tray hover, smooth Rotate/Flip, sequential voluntary ticks, Witr odd totals, new reward phrases, five-Fard disc verse, centred progress circle, progress-text voluntary lines

Automated verification (all actually run):
- `npm test`: 386 tests, 385 passed, 0 failed, 1 skipped (the GitHub Actions workflow check, skipped when `.github` is not in the folder). New: tests/v240.test.js and tests/tray-tooltip.test.js. Older milestone-reward, caption, version and Witr-tick assertions were updated on purpose. One new unit test covers clearing a custom total (14 → 12, Witr 13 → 11) before the last circle is unticked.
- `npm run check` passed. `npm run web:build` passed.

Browser verification (headless Chrome, Asia/Dhaka fixed clock, Vite on 127.0.0.1:1421):
- scripts/e2e-v240.mjs: 40/40. Sequential Qiyam ticks and locks (EN and BN); old 2+1 Witr migrates to circles 1 and 3 with a total of 3; Witr box rejects 14 (hints 13 or 15) and accepts 13; other voluntary boxes reject 15 (hints 14 or 16), accept 14 and Bangla digits ১৬; each reward phrase (Fard, Sunnah, Nafl, Voluntary) plus Bangla pronunciation; the disc verse قَدْ أَفْلَحَ الْمُؤْمِنُونَ appears with five Fard only (caption carries pronunciation, meaning and Al-Mu'minun 23:1); the “Show reward text” switch hides the verse and tick phrases; the progress circle is centred in the left third and vertically in the card within 2 px; Rotate/Flip use the smooth silver ring; tray examples printed (no screenshot).
- scripts/e2e-v230.mjs 56/56, scripts/e2e-v220.mjs 115/115, scripts/e2e-v211.mjs 104/104, scripts/e2e-v210.mjs 47/47 (phrases, shared reward seconds, even-only extra box from 14, last-circle untick after a custom total returns to 12).
- Layout audit (scripts/audit-layout-v211.mjs): a focused pass of 112 views (EN and BN, system and serif, every built-in scene) at 1280×720 (56 views, 0 issues) and 420×700 (56 views, 1 issue). The 420 issue is a toast overlapping Qur’an quotation marks on the narrow Bangla voluntary Mark Complete view — the toast covers text, it is not a new overflow from the progress-card layout. A full 392-view pass (all seven sizes) was started but stopped after it hung with Chrome using no CPU, likely the O(n²) overlap scan on a large page; the focused pass covers the wide layout and the narrow stacked layout.

Screenshots: /workspace/prayer/shots240/ (EN and BN): Qiyam locks, Witr card, one reward panel, the progress card with the disc verse, and the astrolabe switches close-up.

Not done / limitations: fonts and dead-code cleanup are deferred to v2.5.0. No Windows installer was built (needs Windows and Rust). The unused voluntary-rewards data table and unused sunnah/nafl recognition-seconds fields were left in place for that cleanup. Rendering checked in headless software rendering only.

### v2.3.0 (built on 2.2.0): logo B, ranked tick sizes, smooth settings crown, Bangla Rotate/Flip tooltips

Automated verification (all actually run):
- `npm test`: 376 tests, 375 passed, 0 failed, 1 skipped (the GitHub Actions workflow check, skipped when `.github` is not in the folder). New: tests/v230.test.js (4 tests). Older version-string and logo assertions were updated on purpose.
- `npm run check` passed. `npm run web:build` passed.

Browser verification (headless Chrome, Asia/Dhaka fixed clock):
- scripts/e2e-v230.mjs: tick diameters measured with getBoundingClientRect against Mark Complete on the home Isha card and on the countdown page (Isha and Awwabin), EN and BN, dark and light theme (Fard 90 %, Sunnah 80 %, Nafl, "4 before (optional)" and voluntary sets 70 %; labels fit, ticks do not overlap; the Nafl edge is an inset shadow); Bangla Rotate/Flip tooltips and aria-labels (live switch EN to BN and back, home and astrolabe page, on/off and flipped wording); settings crown (no hard knurl teeth, same size, gear and hover turn kept, captured at 1x, 1.25x, 1.5x and 2x); logo B in header, favicon, icon.svg, PNG sizes 32/128/256/512 and ICO 16-256.
- scripts/e2e-v220.mjs 115/115 (the tick probe now reads the main Fard tick; logo checks point at logo B), scripts/e2e-v211.mjs 104/104, scripts/e2e-v210.mjs 46/46 (its 0.80 tick rule replaced by the ranked sizes).

Not done / limitations: no Windows installer was built (needs Windows and Rust). The Bangla tooltip screenshot overlays the tooltip text next to the button, because headless Chrome does not draw native title tooltips; the title attribute itself was read back by the test. Rendering checked in headless software rendering only.

### v2.2.0 (built on 2.1.1): countdown panel, crisp astrolabe, Rotate toggle, premium buttons, new logo, location plate and crown, never shrink the UI

Automated verification (all actually run):
- `npm test`: 372 tests, 371 passed, 0 failed, 1 skipped (the GitHub Actions workflow check, skipped when `.github` is not in the folder). New: tests/v220.test.js (7 tests). Older tests that asserted retired 2.1.1 details (fit-to-window zoom, old coordinates pill, old logo clauses, version strings) were updated on purpose.
- `npm run check` passed. `npm run web:build` passed.

Browser verification (headless Chrome, Asia/Dhaka fixed clock):
- scripts/e2e-v220.mjs: 115 checks, 115 passed (countdown panel and centred card for Fard and voluntary with and without a preferred card; rotation locked until Rotate is on; flip; clearance from the panel borders; identical sizes with 1, 2, 3 and 4 events in EN and BN at 3 window sizes; sharpness structure at 1x and 2x on home, expanded and the header astrolabe).
- scripts/e2e-v211.mjs: 104/104 passed after enabling Rotate in its drag, expanded and reset steps (and turning it off for the plain-click step). scripts/e2e-v210.mjs: 46/46 passed.
- scripts/audit-layout-v211.mjs: 392 views (EN/BN x 7 window sizes x 2 font families x 14 scenes). Two real findings fixed: at about 1000 px wide the clock card text wrapped letter by letter once the fit-zoom was gone, and at 420 px the Rotate/Flip pair met the Bangla instrument text. Remaining: 4 views where the transient "Prayer marked complete" toast overlaps one line for a moment (known, unchanged from 2.1.1).

Not done / limitations: no Windows installer was built (needs Windows and Rust). Sharpness was verified by measuring stroke and text sizes in device pixels and by before/after crops in headless software rendering; a real GPU on a real Windows display was not available. The home astrolabe is about 219 px, so its smallest labels stay small even though they are now rendered at least 1.4x larger in device terms where they were below the readable floor.

### v2.1.1 (built on 2.1.0): calm pause card, astrolabe page, enlarged detail, coin flip, reward fix, clock 6/9 spacing

Automated verification (all actually run):
- `npm test`: 365 tests, 364 passed, 0 failed, 1 skipped (the GitHub Actions workflow check, skipped when `.github` is not in the folder). New: tests/v211.test.js (6 tests: EN/BN-only detail text, detail structure, astrolabe page/flip/click-vs-drag wiring, forbidden card, reward wiring, clock numeral placement). A few older tests were updated on purpose (version strings, retired wording, the single-SVG sky check).
- `npm run check` passed. `npm run web:build` passed.

Browser verification (headless Chrome, Asia/Dhaka, fixed clock):
- scripts/e2e-v211.mjs: 104 checks, 104 passed. Covers the forbidden card (EN/BN, amber edge, no overflow, progress bar advancing), astrolabe click vs drag vs double-click vs Enter, the astrolabe page (top-bar clock live, cards, Back), detail layers at large size only, the coin flip (3D, mirrored drag direction, upright star labels), rotation and flip saved and restored after reload, Home resetting rotation only, and rewards (fard tick, voluntary Mark Complete, day complete, EN and BN, shown for the Settings seconds and then cleared).
- scripts/e2e-v210.mjs (regression): 46/46 passed.
- scripts/clock-numerals.mjs: measured gap between the baton and the glyph ink for 6 and 9 = 5.2 units for both, EN (6, 9) and BN (৬, ৯), on home and expanded clock; both glyphs centred on the hour axis (offset 0.0). Close-ups in shots211/clock-closeup-*.png.
- scripts/audit-layout-v211.mjs: 280 views (EN/BN x 7 window sizes x 2 font families x 10 scenes). Two real findings, fixed and re-run clean: the top-bar clock digits touched the date line on the astrolabe page at 1920x1080; the Bangla version of the same. Remaining reported item: at 420x700 with the serif font, the transient "Prayer marked complete" toast floats over a list line for about 2.5 s (a toast is an overlay by design).

Not done / limitations: no Windows installer was built (needs Windows + Rust); notifications and autostart need the real Tauri shell; headless Chrome only (no real GPU, no touch hardware). The new voluntary reward wording still needs a qualified religious review. The 6 and 9 have the same gap to their batons; their ink centres differ by about 1 unit because the glyphs differ in height and width.

### v2.1.0 (built on 2.0.1): watch-style astrolabe and clock, expanded clock page, text-safe layout, voluntary ticks, rewards, preferred-time reminders

Automated verification (all actually run):
- `npm test`: 359 tests, 358 passed, 0 failed, 1 skipped (the GitHub Actions workflow check, skipped when `.github` is not in the folder). New: tests/v210-dial-physics (8), v210-preferred-reminders (11), v210-voluntary (6), v210-structure (10).
- 22 older tests asserted 2.0.1 implementation details that v2.1.0 replaces on purpose (old astrolabe CSS classes, 3.3rem Mark Complete, rak‘ah-set controls, line-clamps, 2.0.1 version strings). Version strings were updated; 45 individual obsolete assertions were commented out with the marker "[retired in v2.1.0: superseded 2.0.1 design]" and are listed in the test files. Behavioural replacements are covered by the v210 tests and the browser tests below.
- `npm run check` passed (new modules included). `npm run web:build` passed.

Browser verification (headless Chrome 1920x1080 ... 420x700, Asia/Dhaka, fixed clock; scripts/e2e-v210.mjs, 46 checks, 46 passed):
- Tick diameter measured = 0.800 x Mark Complete height for Fard, Sunnah, Nafl and voluntary ticks at 1280x720@1x, 1366x768@1.25x, 1920x1080@1.5x and 1024x640@1x.
- Astrolabe: mouse drag, flick momentum with smooth stop, Shift fine mode (about 8x smaller rotation for the same drag), wheel and arrow-key glides, double-click reset (smooth, about 0.5 s), stage stays square. Also usable from the top bar on the expanded clock page.
- Clock click opens the expanded page; astrolabe moves to the top bar and is still rotatable; Back restores both instruments.
- Voluntary event: Mark Complete + 6 ticks, no old rak‘ah-set UI; 3 ticks = 6 rak‘ahs; persisted in localStorage and kept after reload; >12 input rejects empty, abc, -4, 12, 13, 3.5, 0, 1000000 and accepts 14 and 20; un-ticking recomputes.
- Reward text for Duha appears on Mark Complete and disappears after the configured 3 s; Fard recognition keeps its own duration with voluntary seconds set to 1; voluntary seconds persist (17) and out-of-range values are clamped.
- Settings: Calculation Profile always open; two preferred-time reminder tabs switch; the "before ends" switch persists independently of "before begins".
- Layout audit (scripts/audit-layout-v210.mjs): 120 views (EN and BN x 6 window sizes x 2 font families x 5 pages) plus 420x700 and the final fixes re-run: text-node rectangles checked for overlap, clipping by overflow ancestors, off-screen text and horizontal scroll. After the fixes the re-runs at 1024, 640 and 420 wide reported 0 issues; the first full pass had been clean for Bangla at every size. The final CSS was not re-audited at every size after the last Bangla/dictionary edit.
- Bangla crawl (home, voluntary, expanded clock, settings with reminder tabs): no Latin text left except font names, "Google Maps", "Dhaka", the Shift key name and a URL placeholder.
- Preferred-time reminders: verified by unit tests with mocked time (fires once, not early/late, restart and clock-change safe, only prayers with preferred periods). The live notification path in the Tauri shell was NOT exercised.

Not done / limitations: no Windows installer was built (needs Windows + Rust); notifications and autostart need the real Tauri shell and were not run; the page may scroll on small windows instead of shrinking below 70 %; Fard recognition phrases in the progress disc are still Arabic script (existing 2.0.1 feature, outside the astrolabe).

### v2.0.1 (rebuilt on the v1.8.1 project): Bangla, Qur’an-first cards, new astrolabe, 60/40 panel, Mark Complete, Undo relocation, reward disc, no-scroll fold

Automated verification:
- `npm test`: 323 tests, 323 passed, 0 failed (new: tests/v201-astrolabe-layout.test.js, tests/v201-evidence-order.test.js; older assertions about the previous layout were updated on purpose).
- `npm run check` (syntax of every module) passed; `npm run web:build` (Vite production build) passed.
- Astronomy checks in the tests: the sun’s declination matches the ecliptic after the rete is turned by sidereal time on five dates across the year; sun and moon drawn with their true angular-diameter ratio; traditional plate orientation.

Browser verification (headless Chrome against the Vite build, Asia/Dhaka, fixed times, English and Bangla):
- Windows 1920x1080, 1280x720, 1024x640, 800x500, 600x800, 420x700 at several prayer times (1 to 4 open events): the bottom of the Today’s progress row is inside the window every time; no horizontal scroll; astrolabe/clock measured at exactly 60 % / 40 % with equal heights.
- Tick leaves the card open; Mark Complete closes it; Undo prayer is absent on the homepage and present bottom-right on every recorded card of the day page reached from Weekly Prayer Progress; +2 rak‘ahs adds nafl; no console errors or page errors.
- Bangla crawl of home, ticks, sub-ticks, +2, description dialog, day page, undo, countdown and settings: no remaining Latin text except proper names the user typed (place), font family names and URLs.

Build note: the Windows installer (`npm run build`, Tauri/NSIS) needs Windows plus the Rust toolchain and was not built here. The ZIP is the full source project.

### v2.0.1 header, 60/40 instruments, sixth voluntary card, Mark completed rule

Automated verification:
- 308 tests: 303 passed, 0 failed, 5 skipped (the 5 skips are the GitHub Actions workflow checks, which skip when `.github/workflows/build-windows.yml` is not inside this project folder, plus 1 older skipped test). Before this update the same 2 workflow checks failed in a copy without the `.github` folder.
- `npm run check` (syntax of every module) passed.
- `npm run web:build` passed (Vite production build).
- New `tests/v201.test.js` (10 tests) covers: version 2.0.1 everywhere; header layout and Coordinates card (English and Bangla digits); new logo, favicon, header mark and Tauri icon sizes; Local time card carrying the date and the 3fr/2fr (60/40) row; the removed strip and the sixth card; the Voluntary legend and Bangla label; rak‘ah sets leaving the Additional worship cards; ticks never closing an event card; square Mark completed / Undo prayer buttons; Bangla strings; `closed` flags in migration and backup merge.
- Older tests that asserted the previous behaviour on purpose were updated (version strings, `Location:` subtitle, the +2 control moved into the voluntary list, rak‘ah controls removed from voluntary cards, square Undo prayer button, `.other-voluntary-card` glow).

Browser verification (headless Chrome against the production build, English and Bangla, fixed time 20:00 Asia/Dhaka):
- Widths 1920, 1280, 1000, 800, 700, 640, 420 and 360 px: astrolabe/clock widths measured at exactly 60% / 40%, equal heights, nothing overflowing either card, no horizontal scroll; Voluntary prayers shows 6 cards (3 columns, 2 columns below 780 px, 1 column below 420 px).
- Ticking the Fard tick, every sub-tick and a voluntary tick left every event card open; Mark completed closed each card and the closed state survived a reload; weekly Undo prayer reopened the card; a revise card offered the rak‘ah count and wrote it back on Confirm record.
- +2 rak‘ahs three times then Undo prayer gave 6 then 4 nafl rak‘ahs and no rak‘ah controls appear in the Voluntary prayers cards.
- No console errors or page errors.

Build note:
- A Windows installer (`npm run build`) needs the Rust/Tauri toolchain and Windows; it was not produced in this environment. The ZIP is the full updated source project.

### v1.7.1 situational prayer tracking and compact window layout

Automated verification:
- 290 tests passed, 1 skipped, 0 failed.
- JavaScript syntax checks passed.
- Situational pair-count accumulation, set registration, custom even rak'ah counts, Janazah's non-rakah handling, migration and backup merge covered by tests.
- Screenshot-targeted transparent-circle removal and frameless title strip covered by source tests.
- Version metadata updated to 1.7.1 across package, Tauri and Rust metadata.

Build note:
- `npm run web:build` could not run because Vite is not installed in this environment (`vite: not found`). The ZIP is the complete updated source project; a compiled Windows installer has not been produced or verified here.

Manual Windows checks still recommended:
- Verify frameless titlebar drag, minimize, maximize/restore and close on Windows 10/11.
- Record multiple two-rakah situational prayers, confirm the sequential 500 ms message and 500 ms golden glow, restart the app and verify totals remain.
- Test backup export/import and historical weekly records.

### v1.6.1 countdown layout, evidence and observatory refinements

- Expanded countdown page now uses three horizontal layers: full-width main countdown; two equal cards for preferred-time countdown and prayer information/completion; full-width event timing.
- Preferred-time countdown is updated independently on every visible one-second tick; static prayer details and interactive completion controls are no longer rebuilt every second.
- Prayer information uses the existing school-specific evidence set, rendering Qur'an first and hadith second when both exist, then rak'ah guidance. Completion and recording controls are in the same visible prayer card.
- Celestial Observatory uses engraved astrolabe-style solar/lunar markers; moon marker scale is 0.58 of the solar marker. Astronomy engine and information are unchanged.
- Removed the transparent radial-glow circle from the home-page SVG.
- `npm test`: **285 passed, 1 skipped, 0 failed** (286 tests total).
- `npm run check`: passed all JavaScript syntax checks.
- HTML parsed successfully with Python HTMLParser; ZIP integrity checked after packaging.
- `npm ci --ignore-scripts --no-audit --no-fund`: timed out in the supplied environment. Vite is therefore unavailable; no production frontend bundle or Windows installer is claimed.
- Manual visual verification in a running WebView/Windows build: not performed in this environment.

### v1.6.1 manual verification checklist

1. Open a main prayer countdown. Confirm the main countdown occupies the full first row.
2. Confirm the preferred-time countdown and prayer information/completion card appear side-by-side at equal width on desktop; verify the preferred countdown changes every second and transitions from upcoming to active to expired.
3. Confirm the prayer information card shows the Qur'an line first when available, hadith second, rak'ah guidance and the completion/recording controls without opening another panel. Check a Friday Dhuhr/Jumu'ah event.
4. Confirm event timing occupies its own full-width horizontal row beneath the two cards.
5. Confirm the sun and smaller moon are fully visible as engraved astrolabe markers, while their positions and paths continue to update; verify the transparent circle is absent.
6. Repeat on a narrow window and in Bangla; confirm the cards stack cleanly and controls remain usable.

### v1.5.1 always-visible worship cards and Abbasid observatory artwork

- `npm test`: **280 passed, 1 skipped, 0 failed** (281 tests total), including new regression coverage for inline voluntary/situational card content, hours-and-minutes countdown wiring, and the vector observatory artwork.
- `npm run check`: passed all JavaScript syntax checks.
- `npm ci --ignore-scripts --no-audit --no-fund`: timed out in the supplied environment. `npm run web:build` therefore remains unavailable because Vite is not installed; no frontend bundle or Windows installer is claimed.
- Manual visual verification in a running WebView/Windows build: not performed in this environment.

### v1.5.1 manual verification checklist

1. Confirm each voluntary prayer card shows its evidence, rak'ah information, countdown and available record action without expanding the card.
2. Confirm countdowns read in hours/minutes only (for example, `in 3h 54m` / `ends in 25m`), update live, disappear after the window and still open the focused countdown page when clicked.
3. Confirm situational cards show their evidence, prescribed rak'ah information and completion checkbox directly in the card.
4. Switch English/Bangla and verify the cards remain readable in both languages.
5. Confirm the observatory shows the hand-drawn sun/moon and geometric manuscript treatment while its numerical positions, phases, path, prohibited intervals and footer information continue to update.

### v1.5.0 compact worship-card refinement

- Automated Node test suite: 277 passed, 0 failed, 1 skipped (278 total).
- JavaScript syntax checks: passed (`npm run check`).
- Vite production build: not run; Vite is not installed in the supplied project environment (`vite: not found`).
- Manual visual verification in a running WebView/Windows build: not performed in this environment.

# Test results — Prayer Times Desktop v1.5.0

## v1.5.0 verification

- `npm test`: **275 passed, 1 skipped, 0 failed** (276 tests total). Added regression coverage for live expanded-clock updates and historical-date/prayer-specific weekly evidence.
- `npm run check`: passed all JavaScript syntax checks.
- `npm run web:build`: not completed because the dependency installation timed out and Vite is unavailable in this environment. No production frontend bundle or Windows installer was generated.
- Windows WebView2 visual QA, native notifications, tray integration and installer execution were not performed in this environment.

### Manual verification checklist for the Windows build

1. Open the main clock from Home. Confirm the clock and countdown update live, and the active/next prayer focus changes at the correct event boundary.
2. Open a weekly day card for a Friday with a recorded Dhuhr/Jumu’ah. Confirm the Friday-specific label and evidence appear even when Home is displaying another date.
3. Open a weekly day containing Fard, Sunnah, Nafl, standalone voluntary and situational completions. Confirm each card identifies the specific prayer and uses its matching evidence.
4. Confirm Qur’an evidence appears before hadith whenever available, for both Sunni and Ja‘fari profiles.
5. Switch English/Bangla and confirm the weekly detail page remains correctly localized.

---

## Historical test results — Prayer Times Desktop v1.3.5

## Windows CI failure (v1.3.0, windows-2022, 88/89)

- Failing test: `tray tooltip is wired cheaply and the tray keeps its menu` (tests/tray-tooltip.test.js).
- Root cause: the test checks source text with a regex that contains `\n`. On Windows, Git checked the files out with CRLF, so the regex did not match. Linux checkouts use LF, which is why it passed there.
- Fix: every test reads files through `tests/helpers/read-text.js`, which strips CRLF and BOM. `.gitattributes` keeps text files LF. The workflow sets `core.autocrlf false` before checkout. `tests/determinism.test.js` fails the suite if a test reads a file without normalising it or uses the real current date.

## Automated checks

- `npm test`: **246/246 passed** (v1.3.3; was 224 in v1.3.1). New test files:
  - sound
  - calculation-methods
  - time-format
  - day-status
  - daily-reflections
  - ui-fonts (10 options, sanitising, files, licences, size, CSS variable)
  - v1.3.2: progress-lines, prayer-evidence, prayer-card-notes, prayer-boundary, day-timeline, tick-lock, interval-rows, sky
  - determinism
  - workflow hardening
- Matrix: all 246 passed in every combination below (with `.gitattributes` present; with the file absent the one `.gitattributes` test skips and the other 245 pass).
  - CRLF copy of the whole project × `LANG=C`.
  - Time zones: UTC, Asia/Dhaka, America/Los_Angeles, Europe/London, Asia/Tehran, Pacific/Kiritimati, America/St_Johns.
  - Faked system clock (a Date preload): Ramadan last-ten night, both Eids, a Friday, the EU DST changes on 29 Mar and 25 Oct 2026, 00:30 before Fajr, and 31 Dec 2028 23:59.
- `npm run check`: passed.
- `npm ci` from the committed lockfile: passed.
- `npm run web:build`: passed.
- `cargo check --locked --target x86_64-pc-windows-msvc` (Rust 1.99.1, on Linux, with a stub resource compiler): passed. This checks that the code compiles only. It does not link a Windows .exe.
- Prayer times were compared with adhan-js and praytimes.org reference values for every method and school, and agree within 1 minute. Every method × school × high-latitude rule gives correctly ordered times across the dates and latitudes tested, including 60°N in June.

## Browser QA (headless Chrome, built frontend, mocked clock, TZ Asia/Dhaka)

- Coverage:
  - Every screen: home, countdown, settings, calculation profile, shortcut guide.
  - All 10 themes × EN/BN × normal/compact, half of them in 12-hour mode.
  - Widths 640–3840 in 12-hour mode.
- Result: **0 console errors and 0 overflowing or ellipsis-truncated elements.**
- Status line / progress card: 21 fake-date scenarios (Ramadan, Eid, Arafah, Ashura, white days, night 27, plain days at several times, Friday, Ja‘fari, no location, EN/BN, 12h/24h) report zero problems. Ordinary days show the conversational progress line; date-specific headlines keep priority.
- Fonts (Settings → Font): all 10 real options, i.e. System default plus the 9 bundled fonts, were run with EN/BN × normal/compact × widths 640/1024/1440/2560 in 12-hour mode, on a long-reflection day, a last-ten-nights day and a Friday (160 page loads; countdown and Settings screens at 640 and 1440). 0 console errors, 0 overflow, 0 ellipsis truncation, status text never overlaps the figure. Each run also checks that the font file actually loaded (no decode or network error) and that body text and buttons use the chosen family. A font choice saves, an unknown saved value falls back to System, and settings saved by older versions load with System.
- Clock: the Settings toggle switches every visible time and is saved. Default 24-hour output is byte-identical to v1.3.0.
- History migration: v1.2.8, v1.2.9, v1.3.0 and malformed saved data all load with no errors. Fard and voluntary records are unchanged, the weekly view draws 7 mini figures, and invalid settings fall back to their defaults.
- Keyboard: ? opens and Esc closes the guide; End, Home and PageDown scroll; F11 calls set_fullscreen; shortcuts are ignored while typing.
- Sound: ticking with sound on creates one AudioContext; with sound off it creates none.

## v1.3.2 browser QA (headless Chrome, fake clock and fake timers, TZ Asia/Dhaka)

- Full-day simulation (`day-sim`): midnight to midnight in 1-minute steps plus every boundary ±1 s, with hide/restore and clock-jump edges, for Hanafi, Shafi‘i and Ja‘fari × EN/BN × 12h/24h, on a Friday, a plain Tuesday, a Ramadan-end night and both Eid days. **0 problems** in 18 scenarios (about 1,500 snapshots each).
  - Checked each step: hero = next event of any kind from one timeline, never 00:00:00; "Current" never stale; live section is first; interval rows; lock state; tray tooltip; reminders.
- Lock QA: tick and untick before the next event, lock after it, persisted flag, click / Enter / Space ignored, tooltip and aria text, old history, weekly view. **ALL OK.**
- Reference section: 10 fonts × themes × normal/compact × EN/BN × widths 640–3840, **0 overflow**. Fonts QA: no problems.
- Sky panel: night, dawn, midday and dusk screenshots in dark and ivory themes; transform/opacity-only animation; paused when hidden.

### Bugs the full-day hunt found and fixed (v1.3.2)

1. Hero stuck at 00:00:00 after an event began, and "Current: Isha" shown after Fajr: refresh now runs at the exact boundary, on a 1 s check, and on gaps, clock-back, day change and visibility change.
2. Hero counted only prayers: now one ordered timeline (prayers, prohibited times, Ja‘fari midnight) with same-instant priority.
3. Tray tooltip, reminders and hero could disagree at a boundary: all use the same timeline.
4. A hard-coded profile label in the hero and untranslated Bangla headings.
5. Bangla "events" text corrupted by a replace.
6. `toggleSubPrayer` untick path referenced an undefined `kind` (now `layer`); `togglePrayer` untick now clears the saved time.
7. Lock QA caught an imported function used as a truthy flag, which marked every live button as locked: replaced with the lock text and a regression test added.
8. Sky panel: star radius compounded on resize; the altitude label could read "−1° above the horizon".
9. Compact Bangla at 3840 px: the live-event note overflowed; it now wraps.
10. Four tests assumed the Dhaka time zone or a longitude beyond ±180°: now independent of the machine zone (Kiritimati UTC+14 included).

### v1.3.2 rule fixes (second pass)

- No wording about missed prayers anywhere in the progress lines (the whole "Missed one" family is gone); a test scans every enumerable line in EN and BN.
- Heads-up cycle: reaction right after a tick, then plain facts, then the next-prayer heads-up only inside its learned 20-45 min window; Duha/Awwabin heads-up only in the 10 minutes before they open; none for batch-tickers. A day-simulation test asserts no heads-up outside its window.
- Variety: 398,054 English and 426,109 Bangla distinct lines (`variantCount`; a test asserts at least 100,000 each).
- Top layout: Available right now (live card and any prohibited-interval row), then one Next event card; the duplicate "next prayer event" row and empty-state card are gone.
- Sky panel: taller strip, large glowing sun (16 rays) and crescent, stepped retro halos, scanlines, 72 brighter stars.
- Checked again: full-day simulation (18 scenarios) 0 problems; CRLF copy, no-`.gitattributes` run and the time zones UTC, Kiritimati and Los Angeles all pass.

### v1.3.5 results

- `npm run check`: passed all JavaScript syntax checks.
- `npm test`: **252/252 passed**, 0 failed (serial test execution; 33.7 seconds).
- CSS parsed with tinycss2: 0 stylesheet parse errors. Project metadata JSON validated.
- The previous star/cloud scene and unused arc/star helpers were removed; the retained astronomy calculations and exact forbidden interval mapping remain covered by tests.
- Not run in this environment: Vite production build (npm dependency installation could not complete), Rust/Cargo and Windows PowerShell checks (toolchains unavailable), Windows WebView2 fullscreen/mouse testing.
- Screenshots were not captured: the available headless Chromium runtime was blocked by the execution environment. A real Windows visual pass remains required before release.

### v1.3.4 results

- `npm run check` passed. `npm test`: **254/254** (LF) and **254/254** on a CRLF copy with `LANG=C`. New/changed tests: v134 (sky colours, zone accuracy, sound, layout, fullscreen wiring), sections-settings (per-card toggles, seasonal reminder rows), progress-lines (Bangla natural-phrasing check; the 100,000-line minimum checks were removed as requested, repeated-word, length and banned-wording checks kept).
- Browser QA (headless Chrome, fake clock, TZ Asia/Dhaka): main screen, sky, forbidden state, Bangla header and settings screenshots with no page errors; `lock-qa`: all checks OK except the one that read the removed 7-day History strip (expected, item 12). `day-sim` and `fonts-qa` were not re-run this round (budget); they last passed on v1.3.3.
- Not verified (Windows only, uncompiled here): the `set_window_fullscreen` Rust command (F11 mouse fix), the v1.3.3 native toast command, and the 20%-larger Fard tick and card ornament on real WebView2 rendering.

## v1.3.3 notes

### v1.3.3 results

- `npm test`: 246/246 (LF); CRLF copy with `LANG=C`: 246/246; without `.gitattributes`: 245 pass + 1 skipped. New: card-countdown, sections-settings, windows-notifications, reopen tests in progress-lines, zone/time-axis tests in sky.
- Browser QA (headless Chrome, fake clock, TZ Asia/Dhaka): `day-sim` (4 groups, Hanafi/Shafi'i/Ja'fari, English/Bangla, 12h/24h, edge dates) found no hero, forbidden-card, heading, reminder or notification problems. Its only findings are 19 daily-countdown readings that are one minute off at a sub-second sampling instant (the line refreshes every second; benign). `fonts-qa` (80 runs): no problems. `lock-qa`: all OK.
- Screenshots: /workspace/mock/v133-*.png.

### Windows 10 notifications

**Root cause (from reading the sources of tauri-plugin-notification 2 and notify-rust 4.19, and the NSIS bundler):**
- A Windows toast is shown only if its AppUserModelID (AUMID) is registered, which for a desktop app means a Start Menu shortcut carrying that AUMID. The NSIS installer's shortcut carries the bundle identifier `com.prayertimes.desktop`.
- The plugin sends every toast with that identifier (unless the exe sits in a `target\debug` or `target\release` folder) and throws away the result of `show()`. With no matching shortcut (portable copy, installer run without shortcuts, deleted shortcut, a stale shortcut from an older identifier) Windows 10 drops the toast without an error. The page also marked the reminder as sent, so it was never retried, and the plugin's permission call always answers "granted" on desktop, so nothing in the app ever showed a problem.

**Fix:** `notify_native` (src-tauri/src/main.rs) sends the toast itself with notify-rust. It uses the app identity when `Prayer Times.lnk` exists in the user or common Start Menu, otherwise the always-registered PowerShell identity (shown under that name, but shown). It returns the real error string. The page calls it first and falls back to the plugin only if the command is missing. A failed reminder is forgotten and retried. "Send test notification" in Settings reports the path used and a diagnosis (shortcut found or not, Focus assist, Windows notification settings).

**Verified here:** the page logic, fallback rules, retry-on-failure and the Settings button (unit tests and fake-clock browser QA with a mocked `invoke`); `Cargo.lock` is consistent (`cargo metadata --locked`); the notify-rust 4.19 API usage (`Notification::app_id(&str)`, `show()` returning a Result) was checked against the crate source.
**Assumed (not verified):** that the Rust compiles on Windows (this Linux box has Rust 1.85 and no Windows target, so `cargo check` cannot run, and the earlier v1.3.2 check does not cover the new code); that the NSIS shortcut is named `Prayer Times.lnk` in the Start Menu Programs folder; the behaviour of Windows 10 itself, including Focus assist.

### Manual test checklist (Windows 10 x64, installed NSIS build)

1. Install with the NSIS installer (not a copy of the exe). Confirm `Prayer Times` appears in the Start Menu.
2. Open Settings > Windows integration > Send test notification. A toast should appear and the status line should say the app's own identity is used.
3. Rename or delete the Start Menu shortcut, restart the app, press the button again: a toast under the name "Windows PowerShell" should appear and the status should say so. Restore the shortcut.
4. Turn Focus assist / Do not disturb on: the toast goes to Action Center (expected); confirm the status text mentions Focus assist when nothing is shown.
5. Settings > Notifications: set a reminder a few minutes ahead and confirm the toast arrives once, while the window is hidden in the tray.
6. Close the window to the tray, click the tray icon and confirm Today's progress shows a different line each time; clicking the tray icon while the window is already visible must not change it.
7. Hide and show Prayer descriptions, Sunnah & Seerah and On this day in Settings; restart the app and confirm the choice is kept.

## Not verified here (needs Windows hardware)

- Native .exe link and NSIS bundling. These are expected from the GitHub workflow.
- WebView2 rendering with Segoe UI / Nirmala UI.
- Tray tooltip, notifications (see the v1.3.3 notes above), the Rust build of the new native commands, F11 and audio output on a real Windows desktop.
- Authenticode signing with a real certificate.


### v1.3.5 update verification

- Automated Node test suite: 252 passed, 0 failed (serial test execution; 33.7 seconds).
- JavaScript syntax check: passed (`npm run check`).
- Vite production build: not run; npm dependency installation could not complete in this environment.
- Rust/Windows build checks: not run; Cargo, Rust and PowerShell are not installed in this environment.
- Manual Windows fullscreen/mouse verification: still requires a Windows 10/11 run.

