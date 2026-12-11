# 0.7.0 · Contextual cues and dated goals

src/analysis.js supplies both the live matching rules and the copy vendored in Automatic Mood History 3.3.0. Cache version 4 recomputes derived statistics. Matched terms stay out of the cache. src/settings.js stores a dated goal map and src/history.js applies it to streaks. The optional dashboard integration reads getDayComparison on redraw and tolerates an absent companion plugin.

**RESUME HERE** Verify the day comparison in a disposable vault with both plugins enabled. No live provider required.

# 0.6.8 analysis character limits

RESUME HERE: Advanced settings store nullable inclusive limits. Live stats, history indexing, and historical vocabulary check the full Markdown string length before analysis. History records persist the length; applying a limit rebuilds older records that lack it. A blank setting disables that bound.

# 0.6.7 support footer

RESUME HERE. Morning Pages Analytics 0.6.7 is published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.6.7. Source commit e22fca8 is tagged 0.6.7. Codex verified CI and release assets. No release work remains.

The patch puts a shared footer after the active Settings panel in src/settings.js. The README supplies the creator URL. The official yellow PNG is embedded in styles.css so existing Obsidian release assets render it offline. The footer uses the singular wording because it has one link. The existing settings browser fixture now checks placement, destination, and bundled artwork. The initial fixture declaration-order error was corrected. Native Obsidian testing remains unverified.

# Verified release 0.6.5

100% complete. Published https://github.com/remriel/morning-pages-analytics/releases/tag/0.6.5 and verified SHA-256 digests of main.js, manifest.json and styles.css after installation in Remy. Browser checks passed. Native device responsiveness remains unmeasured. RESUME HERE for the next release.

# 0.6.5 dashboard update

Calendar navigation, range changes and chart controls reuse grouped daily statistics. Day detail shows each source folder beside the note and word count. Includes descriptive filename recognition from 0.6.4.

Local functional tests passed. Release verification is recorded in the release workflow.

# Current project state · 0.6.4

RESUME HERE: Automatic date matching in src/history.js now checks descriptive filenames for one unambiguous date when whole-title matching fails. Explicit filename formats and creation-time rules retain their existing behavior. Regression coverage lives in test/date-formats.test.cjs.

# Project state — 0.6.3 published (2026-11-17)

The 0.6.3 candidate yields during large history indexing, folder event updates, and vocabulary reads. Candidate scans yield after each 100 files; record indexing and event processing use groups of eight with event-loop yields. Empty event queues no longer redraw history, and redraws follow only changed records. Live note analysis is debounced to 300 ms and reuses computed stats for the same file, text, and analysis settings. Persisting a history range does not clear vocabulary results.

Relevant file: `src/plugin.js`; release output is rebuilt as `main.js`. No note content or saved analysis is intentionally changed. Release [0.6.3](https://github.com/remriel/morning-pages-analytics/releases/tag/0.6.3) is published from commit `4838a9c9f518074ddc46dbad695243c43fca0029`. Workflow [44155814773](https://github.com/remriel/morning-pages-analytics/actions/runs/44155814773) passed the required 29-test browser suite, build, version/release-note checks, ZIP packaging, and publication. SHA-256 digests match for all nine release assets. The four ZIP entries (`main.js`, `manifest.json`, `styles.css`, and `LICENSE`) match the standalone release assets; generated local text files match the remote plugin assets after normalizing Windows line endings.

The native Obsidian CPU and interaction effect remains unmeasured; the user plans to check the release in their vault. No personal vault was changed. Local build, `node --check main.js`, `git diff --check`, and version/release-note alignment checks passed before publication.

## RESUME HERE (0.6.3)

No release work remains. The user-owned follow-up is to install/reload 0.6.3 in Obsidian and check editing responsiveness and history refresh behavior in their vault; do not present native performance as verified before that check.

---

# Project state — 0.6.2 opening range candidate (2026-11-15)

The user requested a default opening range setting in both Morning Pages Analytics and Automatic Mood History. In Morning Pages Analytics, the existing numeric default remains valid for users who selected it; new installs use `defaultRange: null` (Last used). `preferences.lastHistoryRange` stores the last preset, navigation offset, or valid custom dates. `src/plugin.js` validates that saved state, applies a numeric default when opening a new Writing history view, and otherwise restores the last choice. Range interactions save the choice through the plugin's existing serialized persistence. `src/settings.js` adds Last used and limits the opening setting to newly opened views, so exploring in an already-open view is not reset. No note text or analysis data changes.

Relevant files: `src/plugin.js`, `src/settings.js`, `test/range-memory.test.cjs`, `test/fixtures/settings.html`, `README.md`, release metadata and `docs/RELEASE_NOTES_0.6.2.md`. The final build and `node --test` passed 29 tests, including browser settings and history controls, after version metadata and documentation were updated. PR #2 merged as `9b609d6f71833dc9a7e2371d94ce74518b7011c0`; release [0.6.2 is published](https://github.com/remriel/morning-pages-analytics/releases/tag/0.6.2). Release workflow 43751472429 succeeded; downloaded plugin asset hashes match GitHub's published digests. Native Obsidian remains unverified.

## RESUME HERE (0.6.2)

No release work remains. Update/reload Morning Pages Analytics 0.6.2 and verify preset/custom opening range in native Obsidian. The installed plugin and personal vault remain unchanged.

---

# Project state — release verification (2026-11-15)

Published 0.6.1: https://github.com/remriel/morning-pages-analytics/releases/tag/0.6.1. Release workflow succeeded; all downloaded asset SHA-256 digests and plugin source parity verified.

All 27 tests passed with MPA_REQUIRE_BROWSER=1 (no skips), including desktop/mobile-width browser fixtures, refresh concurrency and failed-save retry regressions.

Implementation: Queued refreshes retain force, survive an initial scan failure, and stop on unload. Failed cache writes retry on unchanged refreshes.

## RESUME HERE

No required release steps remain. Native Obsidian and live Groq calls were not tested; no personal vault was modified. This is a verified fix set, not a guarantee that no undiscovered bugs remain.

---

# Project state — release verification (2026-11-15)

Release candidate 0.6.1 verified locally; publication and remote asset verification remain.

All 27 tests passed with MPA_REQUIRE_BROWSER=1 (no skips), including desktop/mobile-width browser fixtures, refresh concurrency and failed-save retry regressions.

Implementation: Queued refreshes retain force, survive an initial scan failure, and stop on unload. Failed cache writes retry on unchanged refreshes.

## RESUME HERE

Push the reviewed commit, run the existing release workflow, monitor CI, then download and verify every release asset. Do not mark publication complete until verified.

---

# Project State

## 2026-11-14: excluded folders, 0.6.0 local release

- The previous release is 0.5.4. `manifest.json`, `package.json`, and `package-lock.json` now consistently identify the candidate as 0.6.0.
- Folders now has an **Excluded folders** multiline setting. Normalized vault-relative paths exclude Markdown files under those folders, including nested folders, Daily Notes and additional writing folders. Excluded files are pruned from loaded records, omitted from history indexing and word-cloud reads, and suppressed from active-note live analysis. Removing an exclusion makes matching files eligible again.
- `docs/RELEASE_NOTES_0.6.0.md` is the release copy. The README explains exclusion paths and their capitalization requirement. `.github/workflows/publish-release.yml` now requires a version-matched release notes file and passes it to `gh release create`; it keeps the existing direct files, screenshots, banner and installation ZIP assets.
- Local verification: `npm run build` exited 0. `npm test` exited 0; direct runs of the individual test files show 22 tests passed and the browser-only settings and history-scroll tests skipped because Chrome/Chromium is unavailable. Native Obsidian desktop/mobile behavior is unverified.
- **Release tag state:** the release commit is at local `HEAD`; local tags `v0.6.0` and `0.6.0` both point to it. The numeric tag matches `manifest.json` as required by the workflow and Obsidian's [release documentation](https://docs.obsidian.md/plugins/releasing/submit-plugin). Push only the numeric tag; the `v` tag is a local alias. Remote branch/tag/release state has not been queried, and nothing has been pushed or published.
- Scope note: the fallback/Groq changes described in the workspace-level `CHANGES.md` belong to the separate `automatic-mood-history` repository, not this release. That feature's fallback uses built-in word lists only (not custom lists), and “Grok” was interpreted as Groq there; it is not part of Morning Pages Analytics 0.6.0.

### Prepared release notes

Morning Pages Analytics 0.6.0 adds multiline excluded-folder paths under **Settings → Morning Pages Analytics → Folders**. Excluding a folder also excludes its descendants and applies to Daily Notes and additional writing folders. Excluded notes leave history totals and word clouds and do not display live stats when open. Removing the exclusion makes eligible notes available again. See [RELEASE_NOTES_0.6.0.md](RELEASE_NOTES_0.6.0.md).

## RESUME HERE (0.6.0 publication)

Follow `../../RELEASE_STEPS.md`. First query the remote `main` and numeric `0.6.0` tag and check whether the GitHub release already exists; reconcile unexpected targets before publishing. Push `main`, then push numeric tag `0.6.0` (do not push `v0.6.0`). Monitor the workflow: it runs tests/build, packages the install ZIP, and creates the release using `docs/RELEASE_NOTES_${VERSION}.md`. Verify the published tag target, release notes and assets. Local browser settings/history checks skipped because Chrome/Chromium was unavailable; native Obsidian desktop/mobile behavior remains unverified and is an optional follow-up.

## 2026-11-12: public documentation refresh

- Reconciled the clean local checkout with origin/main at e7831ee and confirmed 0.5.4 is the latest published release.
- Reorganized README around the product overview, download/install, first use, live/history features, customization, folder date modes, local data, and development. Documented preset-period arrows, folder autocomplete, exact matching, and the one-file/one-day limit. Removed the duplicate banner and repaired the settings-path text.
- GitHub repository description was updated and read back successfully: local writing analytics for Obsidian, live stats, word clouds, goal streaks, editable word lists, and history across Daily Notes and journal folders. No runtime or release-version changes are part of this task.
- Source references: src/plugin.js commands/index/preferences, src/settings.js labels and controls, src/history.js date matching/cache, src/dashboard.js ranges, manifest.json compatibility, and the release workflow's installation ZIP.

## RESUME HERE (documentation refresh)

Review the newest section in docs/PROGRESS.md for documentation verification/publication state. Plugin release remains 0.5.4. Native settings and real mobile behavior retain their existing verification limits; documentation work does not resolve them.

## 2026-11-10: folder autocomplete, 0.5.4

Folder path fields use a native datalist populated from loaded vault folders, including nested and empty folders. Lists refresh on focus, exclude the vault root and files, and retain manual path entry and existing persistence. Browser harness covers selection and refresh; native Obsidian and mobile are unverified.

## RESUME HERE (0.5.4)

0.5.4 is published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.5.4. All 22 tests, CI 42981816017, and nine asset digests passed. Verify the native suggestion popup in Obsidian and on mobile when possible.


## 2026-11-10: history ranges and navigation, 0.5.3

History and default settings include 14, 60 and 180 days. Finite ranges have previous/next buttons moving by their length; All and Custom disable those buttons. Changing the range resets the offset. Native Obsidian interaction remains unverified.

## RESUME HERE (0.5.3)

0.5.3 published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.5.3; CI 42975208872 and all 22 tests passed. Native Obsidian interaction remains unverified.


## 2026-11-10: settings width fix, 0.5.2

- The user reported truncated settings dropdown labels and requested a release. Obsidian 1.15.0 centers legacy plugin settings using a 700px maximum content width; the plugin also restricted controls to 52% of each setting row. `styles.css` now overrides the centering only for this plugin's desktop settings pane, retaining the host's phone safe-area behavior.
- `MorningPagesSettingsTab.dropdownSetting` in `src/settings.js` marks category group, category, history range, note order, and folder date-source settings. The associated controls stack below their labels and fill each row, independently of Obsidian's fitted-dropdown rules. Existing settings values and callbacks are unchanged.
- The browser settings fixture models Obsidian's centered column, native flex rules, and dropdown styling. It checks full pane usage and measures every dropdown option against the available text space across desktop, dark, 450px/690px panes, 320px/390px phone widths, and larger text. The regression failed on the previous layout and passes with the fix.
- `npm test` passes all 22 tests with Chrome required; build, bundle syntax, and diff checks pass. The settings test also passes against the locally installed Obsidian 1.15.0 stylesheet, loaded into the browser fixture. An isolated native Obsidian process started, but its hidden window could not be targeted; native interaction and real mobile hardware remain unverified.

## RESUME HERE (0.5.2)

0.5.2 is published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.5.2. GitHub Actions 42971601303 passed its tests, build and release packaging. All nine downloaded asset digests and all four ZIP entries matched; plugin files match source/build with normalized line endings. No required work remains. If checking the user's exact theme or device, verify the released settings directly in Obsidian; native UI interaction has not yet been verified.

## 2026-11-10: editable base word lists and settings UI, 0.5.1

- User expanded the category-word request to allow editing the default lists, then asked for a clearer settings UI and explicitly authorized publication when complete.
- `src/analysis.js` keeps shipped `GROUPS` word sets unchanged. Optional `wordListOverrides[group][category]` strings replace the base for that category; absent keys use shipped defaults, while an empty string intentionally disables the base. Separate `customWords` additions are unioned with the effective base, normalized using the note tokenizer, and deduplicated. `configureAnalysis` compiles live lists; explicit analyzer arguments let indexing use captured settings safely.
- `src/plugin.js` normalizes saved overrides without losing empty strings. Each history `analysisKey` includes both additions and base overrides, so edits/reset/restart invalidate stale counts. Preference writes now snapshot nested values. Cache schema stays 3; old analysis signatures trigger recount automatically. Existing additions are preserved.
- `src/settings.js` is a factory receiving Obsidian's native settings components. The build includes it as a fourth internal module. Navigation divides settings into Writing, Word lists, History and Folders. A single category editor exposes the base, extra words and per-category Restore defaults (extra words are kept). Folder settings use expandable cards and retain automatic/manual/creation date modes and multiple presets.
- CSS is scoped to `.mpa-settings`, uses theme colors for body fields and bold color accents for navigation. Media and container queries adapt phone screens and narrow desktop panes; fields have explicit accessible names, focus indicators and save/status messages.
- npm test passes all 22 checks with browser checks required; npm run build, bundle syntax and diff checks pass. Runtime tests cover default-word removal, empty lists, live/history changes, persisted reload and reset; unit tests cover every category, normalization and duplicate handling. A browser harness exercises all settings sections, category switching/reset, prior additions, folder controls and four layouts: desktop, phone-width, dark and narrow desktop pane. Screenshots were inspected locally in `.qa/settings` (ignored).
- Native Obsidian interaction and actual mobile hardware are still unverified. The browser harness uses native-component-compatible stubs and the production settings module, so do not describe these checks as a native-app test.

## RESUME HERE (0.5.1)

0.5.1 published: https://github.com/remriel/morning-pages-analytics/releases/tag/0.5.1. CI 42954591844 passed all 22 tests, build and packaging. Downloaded asset digests, all four ZIP entries and source/build content (normalized line endings) were verified. Work complete; native Obsidian/theme/hardware verification is optional. No monthly-note splitting was added.

## 2026-11-10: requested Reddit features, 0.5.0

- Only two product changes: configurable positive whole-number daily word goal (750 default), and additive custom words for every existing category. All processing remains local; no network calls were added.
- `configureAnalysis` sets the runtime goal and case-normalized extra word sets. `getWordGoal` is used throughout tracker, chart marks/guide, calendar thresholds/legend, completion totals and streaks. Custom words union with built-ins, counting exact tokens once per category; inflections must be entered separately.
- Settings persist `wordGoal` and `customWords`. History records store `analysisKey`; stale records reanalyze when word settings change, including after restart. Indexing captures its word settings independently so concurrent edits cannot mislabel cached analysis. Setting changes refresh history and the active note.
- npm test: 18 pass, including runtime history recount and browser regressions. npm run build and bundle syntax check pass. Native settings layout remains unverified.
- Previous 0.4.8 release was published successfully (CI 42921522984); its handoff was interrupted by this new request.

## RESUME HERE (0.5.0)

0.5.0 is published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.5.0, targeting 97288e0ac4f769c6d4ffd509ae699f5b8a28c49a. Workflow 42952753325 passed all eighteen tests, npm run build, syntax check and packaging. All nine downloaded release asset SHA-256 digests match GitHub; the four ZIP entries match the direct files. Plugin source/build content matches the released files after normalizing line endings. Native Obsidian settings layout remains unverified. No implementation steps remain for the two-feature release.

## Reddit follow-up observed 2026-11-10

- Latest comment when sorted by New was u/Separatennm asking about one running note per month and splitting word counts by day: https://www.reddit.com/r/ObsidianMD/comments/1xsy2o8/made_a_morning_pages_plugin_for_obsidian/?sort=new.
- Current history assigns a whole file to one calendar day. Per-day sections inside monthly notes are not supported. The user requested reading/summarizing this comment, not implementation; keep it outside the 0.5.0 scope.

## 2026-11-10: automatic and multiple filename formats, 0.4.8

- Per-folder source `auto` recognizes twelve common formats plus the Daily Notes format simultaneously. Includes full/short month names, with and without commas, numeric separators and compact dates. Recognition happens per title; no setup or prevalence scan is needed.
- Manual filename mode offers twelve preset toggles, inherited Daily Notes format, and newline-separated custom formats. `normalizeFolderRule` migrates old `format` strings to `formats` arrays; an empty array means no formats enabled. Existing sources remain unchanged.
- Multiple successful parsings must agree on one calendar day; conflicting dates are excluded rather than guessed or replaced by timestamps. Day/month ambiguity requires manual format choice.
- Sixteen tests pass including real Moment parsing of all presets, written-month dates, mixed-format folders, migration, ambiguous/invalid dates, and settings callbacks persisting multiple selections. Moment 2.31.0 is a dev-only test dependency; Obsidian supplies the runtime parser. CI runs npm ci. Build and browser regression pass; native settings layout remains unverified.

## RESUME HERE (0.4.8)

0.4.8 was published; workflow 42921522984 passed and assets were verified. For Ledger choose Automatic filename dates or manually enable its formats if numeric titles are ambiguous. Superseded by the 0.5.0 handoff above.

## 2026-11-10: per-folder date sources, 0.4.7

- User needs imported Ledger journal entries dated by titles rather than filesystem import times. Each additional folder now offers creation timestamp or formatted filename, with optional format (blank inherits Daily Notes format).
- `folderDateRules` persists rules keyed by normalized folder path. Existing folders default to creation mode; path edits carry their rule. Daily Notes keep precedence; the deepest matching additional folder wins. Filename mode never falls back to timestamps. Both relative-path formats and nested dated basenames are supported.
- All indexing paths pass the rules; switching source refreshes and changes cached dates. Twelve tests pass, including switch/rebuild persistence, nested folders, overlapping rules, and invalid-title exclusion. Build, syntax and browser regression pass.

## RESUME HERE (0.4.7)

0.4.7 published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.7. CI 42920698666 passed and release files/ZIP are present. Native settings UI remains unverified. For Ledger choose Formatted filename and supply its title format, or leave blank if it matches Daily Notes.

## 2026-11-10: creation-date folder history and settings (0.4.6)

- User clarified that additional folders must accept arbitrary filenames and use creation timestamps for calendar placement. Modification timestamps must never determine history dates. Daily Notes remain the default, matched by filename date; that matching takes precedence for overlapping folders.
- `includedDate` uses local calendar dates from Obsidian `file.stat.ctime` for Markdown files in additional folders. Missing/invalid creation times are skipped, with no modification-time fallback. Templates are excluded. Same-day order uses creation time.
- Cache schema 3 rebuilds the previous index and persists creation timestamps. Existing folder settings migrate. Modification times only invalidate analysis content, so ordinary edits do not move entries between days.
- Settings provide Daily Notes format override, include subfolders, default range, and creation-time order. Added-folder edits automatically refresh after 450 ms; settings save immediately to avoid losing a pending edit on unload.
- Eleven tests pass, including a plugin runtime test of migration, indexing arbitrary names, edit date stability, format override, subfolder filtering, and folder removal. Browser scroll checks, build, and syntax check pass. Native Obsidian settings UI remains unverified.
- Filesystem creation dates can be reset by copy/sync operations; original authored dates cannot be reconstructed from filenames with arbitrary names. Do not claim original creation-date recovery.

## RESUME HERE (0.4.6)

0.4.6 is published: https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.6. Workflow 42903207649 passed; direct files and installation ZIP are present. Native settings interaction remains an optional follow-up.

## 2026-11-10: timestamp ordering and folder refresh for 0.4.5

- `src/history.js` sorts each day's note entries by modification timestamp descending, with path as a stable tie break. Calendar days still use filename dates in chronological order.
- Added folder changes now refresh automatically after a 450 ms typing pause; removing a folder refreshes immediately. This avoids a full index rebuild on each keystroke.
- Fixed nested added-folder notes with ordinary dated basenames being skipped. Matching tries the full relative path first (for Daily Notes formats with subpaths), then the basename for nested notes.
- Nine tests, build, and syntax check passed locally. Release workflow 42901878803 passed and published the direct plugin files and installation ZIP at https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.5. Native Obsidian interaction remains unverified.

## RESUME HERE (0.4.5)

0.4.5 is published and verified through local tests and release CI. Check the setting with multiple folders in native Obsidian when available.

## 2026-11-10: multiple writing folders for 0.4.4

- Settings now has Add folder and Remove controls for any number of vault-relative writing folders. `src/plugin.js` persists `customFolders`; loading migrates the prior `customFolder` string. `src/history.js` normalizes and deduplicates folder paths before matching dated notes. Daily Notes remain included.
- All backfill, live note, and incremental history paths use the folder list. Empty settings rows are ignored in persisted data. Folder matching still uses the Daily Notes date format and includes subfolders when that format matches.
- Eight local tests, build, and syntax check passed. The 0.4.4 GitHub release workflow passed and published the installation ZIP and direct plugin files: https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.4. Native Obsidian interaction for multiple rows remains unverified.

## RESUME HERE (0.4.4)

0.4.4 is published. Next verification opportunity: add, remove, and migrate multiple folders in native Obsidian and confirm matching dated notes appear or disappear from history.

## 2026-11-10: additional writing folder for 0.4.3

- Writing history now includes an optional vault-relative custom folder alongside the configured Daily Notes folder. Both use the Daily Notes filename date format; custom subfolders follow the format too.
- `src/history.js` provides `includedDate`; `src/plugin.js` uses it for backfill, incremental updates, and the active note's history date. Plugin data persists `customFolder` with the existing numeric cache. Clearing the setting prunes custom records on rebuild.
- The settings control saves changes and refreshes history. Release 0.4.3 is published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.3. CI passed and the ZIP and direct plugin files are present. Native Obsidian interaction for this setting remains unverified.
- The older checkout at `C:\Users\Gev\work\morning-pages-analytics` remains dirty and stale. Continue in this worktree.

## RESUME HERE (0.4.3)

The 0.4.3 release is published. Next verification opportunity: set and clear the custom folder in native Obsidian, and confirm matching dated notes appear and disappear from history.

## 2026-11-09: dashboard scroll fix for 0.4.2

- The 0.4.1 history view rebuilt its entire DOM on each selection, resetting its scroll position. The asynchronous word cloud could also shift the calendar later.
- `WritingHistoryView.draw` in `src/plugin.js` saves and restores the scroll position for all history redraws. Calendar controls restore keyboard focus, including at a month boundary.
- `src/dashboard.js` reuses the existing cloud when the range is unchanged and reserves its height while a new range loads. `showWords` anchors the lower section when cloud height changes, based on the user's current position. A draw generation rejects stale async results.
- `test/dashboard-scroll.test.cjs` and `test/fixtures/dashboard-scroll.html` exercise the real dashboard in desktop and narrow Chrome layouts, including selects, calendar navigation, day selection, redraws, delayed content, and stale requests. The test skips without a browser locally; release CI requires one via `MPA_REQUIRE_BROWSER=1`.
- The regression test fails against 0.4.1 (a signal change moved scroll position from 357 to 0) and passes against the fix. All six tests and build/syntax checks passed on Windows.
- Version 0.4.2 is installed and enabled in the Remy vault. Native Obsidian testing retained position across a signal change and previous-month navigation, retained calendar focus, and reported no captured errors. Note content was not recorded.
- The older checkout at `C:\Users\Gev\work\morning-pages-analytics` has unrelated uncommitted work. The 0.4.2 fix was prepared in a separate worktree.
- Shared AI Brain was unavailable at both configured paths. Do not infer that memory was loaded or saved.
- 0.4.2 is published; its GitHub Actions release workflow passed. The three installed Remy files and installation ZIP were verified against the release asset SHA-256 digests. The released files use LF line endings, so the downloaded release files were installed after verification.

## Objective

Maintain **Morning Pages Analytics**, a standalone MIT licensed Obsidian plugin for local writing analysis and automatic Daily Notes history. The current release is 0.4.2.

## Current status

- [x] Implement active-note stats and chart groups for feelings, topics, four mindset pairs, time orientation, senses, and pronouns.
- [x] Implement a live note cloud and date-filtered range word clouds with exact word-frequency counts.
- [x] Implement automatic Daily Notes indexing, range dashboard, calendar, date inspection, and previous-period comparison.
- [x] Five unit tests pass.
- [x] GitHub upstream release workflow fast-forwarded and reconciled to the manifest's exact unprefixed `0.4.0` tag. Three direct assets and a ZIP are prepared.
- [x] Pass the synthetic integration harness and verify native installation by the rebuilt v2 Daily Notes cache.
- [x] Add synthetic screenshots, GitHub banner, and MIT license.
- [x] Publish and verify the public 0.4.1 release and install ZIP.

## Architecture

- `src/plugin.js` opens the active-note stats view and history dashboard. It reads the Obsidian Daily Notes configuration, backfills matching notes at layout readiness, watches note changes, and updates the local index. **Refresh daily history** rereads configuration.
- `src/analysis.js` extracts prose from Markdown and counts words, paragraphs, sentences, literal English cue groups, and keywords. Groups cover feelings, topics, mindset, time, senses, and pronouns.
- The language cues are exact English word lists. Results are literal counts, not semantic interpretation. Context, negation, sarcasm, and non-English text can produce misleading or missing signals.
- The stats pane measures added words per minute only when it observes sufficient edit activity. If there is not enough observed activity, no pace estimate is shown.
- `src/history.js` reads and validates daily dates, groups entries, calculates range and previous-period summaries, and serializes numeric records using cache schema version 2.
- `src/dashboard.js` renders summary metrics, trend and composition charts, custom date ranges, comparison with the preceding period, the calendar, date drilldown, and word clouds with exact word-frequency counts.
- Persistent plugin data stores note paths, dates, file metadata, and numeric counts. It does not store note text or keywords. Word-cloud counts are rebuilt from note text and cached in memory for up to four date ranges.
- `scripts/build.cjs` bundles the source into `main.js`. `test/writing.test.cjs` contains the five unit tests.

## Release and provenance

The GitHub release workflow validates exact manifest tags. The `0.4.1` release is stable. The repository includes the MIT license. The release includes the three plugin files, `LICENSE`, the install ZIP, two synthetic screenshots, and the banner. ZIP entries and visual assets were verified against committed files. [Release 0.4.1](https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.1)

A source ZIP linked in a prior chat could not be retrieved from this environment. The range word-cloud behavior was rebuilt from its specification. Public screenshots use synthetic Daily Notes.

## Known limits and verification

- Five unit tests pass, covering prose extraction and cue counts, keyword aggregation, configured Daily Notes matching, range and streak calculations, and cache validation.
- The synthetic Obsidian runtime verified the view commands, six analytic groups, four rings, timeline and composition charts, filtered word cloud, and automatic cache updates. Native Obsidian startup confirmed the v2 cache rebuild. Public screenshots render both views with synthetic data.
- Literal cue counts may not reflect meaning. Avoid claims of context-aware mood or topic understanding.
- Keep writing content and analytics local to the vault.

## RESUME HERE

0.4.2 is installed in Remy and published at https://github.com/remriel/morning-pages-analytics/releases/tag/0.4.2. The dashboard scroll fix passed browser and native desktop checks. Actual mobile Obsidian remains untested. Preserve automatic indexing, the note and range breakdowns, and MIT licensing in future releases.




## 0.6.6 audit

RESUME HERE: Future goal days could erase the current streak. Track the most recent qualifying streak through today separately from the all-history best. Clamp rolling ranges at year 0000. Publish GitHub artifact attestations for every downloadable release file (issue #3).
RESUME HERE - https://github.com/remriel/morning-pages-analytics/releases/tag/0.6.6 is published and verified. Native-device smoke testing remains outside the verified coverage.
