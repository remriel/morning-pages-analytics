const { ItemView, MarkdownView, Plugin, PluginSettingTab, Setting, getFrontMatterInfo, moment, normalizePath } = require("obsidian");
const { analyzeWriting, keywordCounts, configureAnalysis, normalizeWordListOverrides } = analysis;
const { HISTORY_RANGE_OPTIONS, normalizeFolderRule, CACHE_VERSION, includedDate, isExcluded, normalizeFolders, recordStats, loadRecords, groupDays, combineKeywords, validDay } = history;
const { renderStats, renderHistory, renderVocabulary } = dashboard;

const STATS_VIEW = "morning-pages-analytics";
const HISTORY_VIEW = "morning-pages-history";
const DEFAULT_DAILY = { folder: "", format: "YYYY-MM-DD", template: "" };
const HISTORY_RANGE_VALUES = HISTORY_RANGE_OPTIONS.map(([value]) => value);

function savedHistoryRange(value) {
  if (!value || typeof value !== "object") return null;
  if (value.range === "custom" && validDay(value.custom?.start) && validDay(value.custom?.end) && value.custom.start <= value.custom.end) {
    return { range: "custom", custom: { start: value.custom.start, end: value.custom.end }, rangeOffset: 0, rangeChosen: true };
  }
  if (HISTORY_RANGE_VALUES.includes(value.range)) {
    const offset = Number.isSafeInteger(value.rangeOffset) && Math.abs(value.rangeOffset) <= 10000 ? value.rangeOffset : 0;
    return { range: value.range, rangeOffset: value.range ? offset : 0, rangeChosen: true };
  }
  return null;
}

function noteBody(markdown) {
  return markdown.slice(getFrontMatterInfo(markdown).contentStart);
}

class WritingStatsView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; }
  getViewType() { return STATS_VIEW; }
  getDisplayText() { return "Writing stats"; }
  getIcon() { return "bar-chart-3"; }

  async onOpen() {
    this.plugin.statsViews.add(this);
    this.draw();
    await this.plugin.inspect(this.app.workspace.getActiveFile());
  }

  async onClose() {
    this.plugin.statsViews.delete(this);
    this.contentEl.replaceChildren();
  }

  draw() {
    renderStats(this.contentEl, this.plugin.live, () => void this.plugin.openView(HISTORY_VIEW));
  }
}

class WritingHistoryView extends ItemView {
  state = { range: 30, signal: "feelings", composition: "feelings", day: null, month: null };
  disposeCharts = () => {};
  drawVersion = 0;

  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; }
  getViewType() { return HISTORY_VIEW; }
  getDisplayText() { return "Writing history"; }
  getIcon() { return "calendar-days"; }

  async onOpen() {
    this.plugin.historyViews.add(this);
    await this.plugin.ready;
    const configured = this.plugin.preferences.defaultRange;
    if (configured !== null) Object.assign(this.state, { range: configured, rangeOffset: 0, rangeChosen: true });
    else if (this.plugin.preferences.lastHistoryRange) Object.assign(this.state, this.plugin.preferences.lastHistoryRange);
    this.draw();
  }

  async onClose() {
    this.disposeCharts();
    this.plugin.historyViews.delete(this);
    this.contentEl.replaceChildren();
  }

  draw(reuseDays = false) {
    if (!reuseDays || !this.days) this.days = groupDays(this.plugin.records.values());
    const scrollTop = this.contentEl.scrollTop;
    const drawVersion = ++this.drawVersion;
    this.disposeCharts();
    this.disposeCharts = renderHistory(this.contentEl, {
      days: this.days,
      moodForDate: date => this.plugin.app?.plugins?.getPlugin?.("automatic-mood-history")?.getDayComparison?.(date),
      today: moment().format("YYYY-MM-DD"),
      loading: Boolean(this.plugin.refreshing),
      status: this.plugin.status,
      noteOrder: this.plugin.preferences.noteOrder,
    }, this.state, {
      refresh: () => void this.plugin.refreshHistory(true),
      words: (period, previous, target) => void this.showWords(period, previous, target, drawVersion),
      change: (update, selector) => {
        Object.assign(this.state, update);
        this.draw(true);
        if ("range" in update || "rangeOffset" in update || "custom" in update) this.plugin.rememberHistoryRange?.(this.state);
        if (selector) {
          let control = this.contentEl.querySelector(selector);
          if (control?.disabled && control.closest(".mpa-calendar-header")) {
            const header = control.closest(".mpa-calendar-header");
            control = header.querySelector("button:not(:disabled)") ?? header;
          }
          control?.focus({ preventScroll: true });
        }
      },
      openNote: (path) => {
        const file = this.app.vault.getAbstractFileByPath(path);
        if (file?.extension === "md") void this.app.workspace.getLeaf(true).openFile(file);
      },
    });
    this.contentEl.scrollTop = scrollTop;
  }

  async showWords(period, previous, target, drawVersion) {
    const [current, baseline] = await Promise.all([
      this.plugin.vocabulary(period), previous?.days.length ? this.plugin.vocabulary(previous) : null,
    ]);
    if (!target.isConnected || drawVersion !== this.drawVersion) return;
    if (this.renderedWords?.target === target && this.renderedWords.current === current && this.renderedWords.baseline === baseline) return;

    // A cloud above the viewport can change height after the async read. Keep
    // the calendar at the same screen position, using the current scroll
    // position rather than one captured before the user had time to scroll.
    const lower = this.contentEl.querySelector(".mpa-history-lower");
    const anchor = lower && target.getBoundingClientRect().top < this.contentEl.getBoundingClientRect().top ? lower : null;
    const before = anchor?.getBoundingClientRect().top;
    renderVocabulary(target, current, baseline);
    target.style.minHeight = "";
    if (anchor) this.contentEl.scrollTop += anchor.getBoundingClientRect().top - before;
    this.renderedWords = { target, current, baseline };
  }
}

const MorningPagesSettingsTab = settings.createSettingsTab(PluginSettingTab, Setting);

module.exports = class MorningPagesAnalytics extends Plugin {
  statsViews = new Set();
  historyViews = new Set();
  records = new Map();
  dirty = new Set();
  vocabularyCache = new Map();
  live = {};
  daily = DEFAULT_DAILY;
  customFolders = [];
  folderDateRules = {};
  preferences = { minCharacters: null, maxCharacters: null, wordGoal: 750, customWords: {}, wordListOverrides: {}, dateFormat: "", includeSubfolders: true, excludedFolders: [], defaultRange: null, lastHistoryRange: null, noteOrder: "newest" };
  folderTimer = null;
  activeFile = null;
  revision = 0;
  status = "";
  writeTail = Promise.resolve();

  onload() {
    const { workspace, vault } = this.app;
    this.ready = this.loadData().then((data) => {
      this.records = loadRecords(data);
      this.customFolders = normalizeFolders(data?.customFolders ?? data?.customFolder ?? []);
      this.folderDateRules = Object.fromEntries(this.customFolders.map((folder) => {
        const rule = data?.folderDateRules?.[folder];
        return [folder, normalizeFolderRule(rule)];
      }));
      const saved = data?.preferences || {};
      const maxCharacters = Number.isSafeInteger(saved.maxCharacters) && saved.maxCharacters >= 0
        ? saved.maxCharacters : null;
      this.preferences = {
        minCharacters: Number.isSafeInteger(saved.minCharacters) && saved.minCharacters >= 0 && (maxCharacters === null || saved.minCharacters <= maxCharacters) ? saved.minCharacters : null,
        maxCharacters,
        goalHistory: saved.goalHistory && typeof saved.goalHistory === "object" ? saved.goalHistory : {},
        wordGoal: Number.isSafeInteger(saved.wordGoal) && saved.wordGoal > 0 ? saved.wordGoal : 750,
        customWords: saved.customWords && typeof saved.customWords === "object" ? saved.customWords : {},
        wordListOverrides: normalizeWordListOverrides(saved.wordListOverrides),
        dateFormat: typeof saved.dateFormat === "string" ? saved.dateFormat.trim() : "",
        includeSubfolders: saved.includeSubfolders !== false,
        excludedFolders: normalizeFolders(saved.excludedFolders || []),
        defaultRange: HISTORY_RANGE_VALUES.includes(saved.defaultRange) ? saved.defaultRange : null,
        lastHistoryRange: savedHistoryRange(saved.lastHistoryRange),
        noteOrder: saved.noteOrder === "oldest" ? "oldest" : "newest",
      };
      for (const [path, entry] of this.records) {
        if (!this.isWithinCharacterLimits(entry.characters) || isExcluded({ path }, this.preferences.excludedFolders)) this.records.delete(path);
      }
      configureAnalysis(this.preferences.wordGoal, this.preferences.customWords, this.preferences.wordListOverrides, this.preferences.goalHistory);
    }, () => {});
    this.addSettingTab(new MorningPagesSettingsTab(this.app, this));
    this.registerView(STATS_VIEW, (leaf) => new WritingStatsView(leaf, this));
    this.registerView(HISTORY_VIEW, (leaf) => new WritingHistoryView(leaf, this));
    this.addCommand({ id: "open-stats", name: "Open writing stats", callback: () => void this.openView(STATS_VIEW) });
    this.addCommand({ id: "open-history", name: "Open writing history", callback: () => void this.openView(HISTORY_VIEW) });
    this.addCommand({ id: "refresh-history", name: "Refresh daily history", callback: () => void this.refreshHistory(true) });
    this.addRibbonIcon("bar-chart-3", "Open writing stats", () => void this.openView(STATS_VIEW));

    this.registerEvent(workspace.on("file-open", (file) => {
      if (file && this.statsViews.size) void this.inspect(file);
    }));
    this.registerEvent(workspace.on("editor-change", (editor, view) => {
      if (!this.statsViews.size || !view?.file || view.file !== this.activeFile) return;
      this.recordEdit();
      clearTimeout(this.statsTimer);
      this.statsTimer = setTimeout(() => void this.inspect(view.file, editor), 300);
    }));
    this.registerEvent(vault.on("create", (file) => this.queue(file.path)));
    this.registerEvent(vault.on("modify", (file) => {
      if (file === this.activeFile && this.statsViews.size) void this.inspect(file);
      if (includedDate(file, this.daily, this.customFolders, moment, this.preferences.includeSubfolders, this.folderDateRules, this.preferences.excludedFolders)) this.queue(file.path);
    }));
    this.registerEvent(vault.on("delete", (file) => {
      if (file === this.activeFile) void this.inspect(null);
      if (file.extension === "md") this.queue(file.path);
      else if (Array.isArray(file.children)) void this.refreshHistory();
    }));
    this.registerEvent(vault.on("rename", (file, oldPath) => {
      if (file === this.activeFile && this.statsViews.size) void this.inspect(file);
      if (file.extension === "md") {
        this.queue(oldPath);
        this.queue(file.path);
      } else if (Array.isArray(file.children)) void this.refreshHistory();
    }));
    workspace.onLayoutReady(() => { if (!this.stopped) void this.refreshHistory(); });
  }

  onunload() {
    this.stopped = true;
    this.revision++;
    this.lastInspection = null;
    clearTimeout(this.statsTimer);
    clearTimeout(this.historyTimer);
    clearTimeout(this.folderTimer);
    clearTimeout(this.analysisTimer);
    for (const view of this.historyViews) view.disposeCharts();
  }

  async openView(type) {
    const workspace = this.app.workspace;
    const file = workspace.getActiveFile();
    let leaf = workspace.getLeavesOfType(type)[0];
    if (!leaf) {
      leaf = (type === STATS_VIEW ? workspace.getRightLeaf(false) : null) ?? workspace.getLeaf(true);
      await leaf.setViewState({ type });
    }
    await workspace.revealLeaf(leaf);
    if (type === STATS_VIEW && file) await this.inspect(file);
    if (type === HISTORY_VIEW) void this.refreshHistory();
  }

  async inspect(file, editor) {
    clearTimeout(this.statsTimer);
    const revision = ++this.revision;
    await this.ready;
    if (revision !== this.revision || this.stopped) return;
    if (this.activeFile !== file) this.editSession = null;
    this.activeFile = file?.extension === "md" ? file : null;
    if (!this.activeFile) {
      this.lastInspection = null;
      this.live = {};
      this.drawStats();
      return;
    }
    if (isExcluded(file, this.preferences.excludedFolders)) {
      this.lastInspection = null;
      this.editSession = null;
      this.live = { name: file.basename, message: "This note is in an excluded folder." };
      this.drawStats();
      return;
    }
    if (this.live.name !== file.basename) {
      this.live = { name: file.basename, message: "Reading note…" };
      this.drawStats();
    }
    try {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      const activeEditor = view?.file === file && view.getMode() === "source" ? view.editor : null;
      const text = (editor ?? activeEditor)?.getValue() ?? await this.app.vault.cachedRead(file);
      if (revision !== this.revision) return;
      if (isExcluded(file, this.preferences.excludedFolders)) {
        this.editSession = null;
        this.live = { name: file.basename, message: "This note is in an excluded folder." };
        this.drawStats();
        return;
      }
      if (!this.isWithinCharacterLimits(text.length)) {
        this.lastInspection = null;
        this.editSession = null;
        const { minCharacters, maxCharacters } = this.preferences;
        const limit = minCharacters !== null && text.length < minCharacters
          ? `The minimum is ${minCharacters.toLocaleString()}.`
          : `The maximum is ${maxCharacters.toLocaleString()}.`;
        this.live = { name: file.basename, message: `Analysis skipped. This note has ${text.length.toLocaleString()} characters. ${limit}` };
        this.drawStats();
        return;
      }
      const analysisKey = JSON.stringify([this.preferences.wordGoal, this.preferences.customWords, this.preferences.wordListOverrides]);
      const cached = this.lastInspection;
      const stats = cached?.file === file && cached.text === text && cached.analysisKey === analysisKey
        ? cached.stats : analyzeWriting(noteBody(text));
      this.lastInspection = { file, text, analysisKey, stats };
      if (editor && this.editSession) this.editSession.current = stats.words;
      const session = this.editSession;
      const pace = session?.activeMs >= 3000 && session.current > session.start
        ? { minutes: session.activeMs / 60000, wordsPerMinute: (session.current - session.start) * 60000 / session.activeMs }
        : null;
      this.live = { name: file.basename, date: includedDate(file, this.daily, this.customFolders, moment, this.preferences.includeSubfolders, this.folderDateRules, this.preferences.excludedFolders), stats, pace };
    } catch {
      if (revision !== this.revision) return;
      this.live = { name: file.basename, message: "Could not read the open note." };
    }
    this.drawStats();
  }

  drawStats() { for (const view of this.statsViews) view.draw(); }
  drawHistory() { for (const view of this.historyViews) view.draw(); }

  rememberHistoryRange(state) {
    const range = savedHistoryRange(state);
    if (!range || JSON.stringify(range) === JSON.stringify(this.preferences.lastHistoryRange)) return;
    this.preferences.lastHistoryRange = range;
    void this.persist(false);
  }

  recordEdit() {
    const now = Date.now();
    const session = this.editSession;
    if (!session || now - session.latest > 30000) {
      const words = this.live.stats?.words ?? 0;
      this.editSession = { latest: now, activeMs: 0, start: words, current: words };
    } else {
      session.activeMs += Math.max(0, now - session.latest);
      session.latest = now;
    }
  }

  async dailySettings() {
    const vault = this.app.vault;
    const configPath = `${vault.configDir}/daily-notes.json`;
    const config = await vault.adapter.exists(configPath) ? JSON.parse(await vault.adapter.read(configPath)) : DEFAULT_DAILY;
    const path = (value) => typeof value === "string" && value.trim().replace(/^\/+|\/+$/g, "") ? normalizePath(value.trim()) : "";
    const template = path(config?.template);
    return { folder: path(config?.folder), format: this.preferences.dateFormat || config?.format?.trim() || DEFAULT_DAILY.format, template: template && !template.endsWith(".md") ? `${template}.md` : template };
  }

  refreshHistory(force = false) {
    if (this.stopped) return Promise.resolve();
    if (this.refreshing) {
      this.refreshRequested = true;
      this.forceRefreshRequested ||= force;
      return this.refreshing;
    }
    this.refreshing = (async () => {
      do {
        this.refreshRequested = false;
        this.forceRefreshRequested = false;
        try {
          await this.rebuildHistory(force);
        } catch {
          this.status = "Could not read Daily Notes settings. Refresh to retry.";
        }
        force = this.forceRefreshRequested;
      } while (this.refreshRequested && !this.stopped);
    })().finally(() => {
      this.refreshing = null;
      if (!this.stopped) {
        this.drawHistory();
        if (this.dirty.size) this.queue();
      }
    });
    this.drawHistory();
    return this.refreshing;
  }

  scheduleFolderRefresh() {
    clearTimeout(this.folderTimer);
    void this.persist();
    this.folderTimer = setTimeout(() => void this.applyFolderChange(), 450);
  }

  async applyFolderChange() {
    await this.persist();
    if (this.refreshing) await this.refreshing;
    if (!this.stopped) await this.refreshHistory();
  }

  async rebuildHistory(force) {
    await this.ready;
    if (this.flushing) await this.flushing;
    this.daily = await this.dailySettings();
    const candidates = [];
    const files = this.app.vault.getMarkdownFiles();
    for (let index = 0; index < files.length && !this.stopped; index++) {
      const file = files[index];
      const date = includedDate(file, this.daily, this.customFolders, moment, this.preferences.includeSubfolders, this.folderDateRules, this.preferences.excludedFolders);
      if (date) candidates.push([file, date]);
      if (index % 100 === 99) await new Promise(resolve => setTimeout(resolve, 0));
    }
    if (this.stopped) return;
    const eligible = new Set(candidates.map(([file]) => file.path));
    let changed = false;
    let failed = 0;
    for (const path of this.records.keys()) {
      if (!eligible.has(path)) changed = this.records.delete(path) || changed;
    }
    for (let index = 0; index < candidates.length && !this.stopped; index += 8) {
      const results = await Promise.allSettled(candidates.slice(index, index + 8).map(([file, date]) => this.indexFile(file, date, force)));
      for (const result of results) {
        if (result.status === "fulfilled") changed = result.value || changed;
        else failed++;
      }
      if (index + 8 < candidates.length) await new Promise(resolve => setTimeout(resolve, 0));
    }
    if (this.stopped) return;
    this.status = failed ? `${failed} daily ${failed === 1 ? "note could" : "notes could"} not be read.` : "";
    if (changed || this.cacheSaveFailed) await this.persist();
    if (this.activeFile && this.statsViews.size) void this.inspect(this.activeFile);
  }

  isWithinCharacterLimits(characters) {
    const { minCharacters, maxCharacters } = this.preferences;
    return (minCharacters === null || characters >= minCharacters) &&
      (maxCharacters === null || characters <= maxCharacters);
  }

  async indexFile(file, date, force) {
    const path = file.path;
    const { ctime, mtime, size } = file.stat;
    const before = this.records.get(path);
    const analysisKey = JSON.stringify({ customWords: this.preferences.customWords || {}, wordListOverrides: this.preferences.wordListOverrides || {} });
    if (!force && before && this.isWithinCharacterLimits(before.characters) && before.analysisKey === analysisKey && before?.ctime === ctime && before.mtime === mtime && before.size === size && before.date === date) return false;
    const text = await this.app.vault.cachedRead(file);
    if (this.stopped || isExcluded(file, this.preferences.excludedFolders) || this.app.vault.getAbstractFileByPath(path) !== file || file.stat.mtime !== mtime || file.stat.size !== size) return false;
    if (!this.isWithinCharacterLimits(text.length)) return this.records.delete(path);
    const wordSettings = JSON.parse(analysisKey);
    const next = { path, date, ctime, mtime, size, characters: text.length, analysisKey, ...recordStats(analyzeWriting(noteBody(text), wordSettings.customWords, wordSettings.wordListOverrides)) };
    if (before && JSON.stringify(before) === JSON.stringify(next)) return false;
    this.records.set(path, next);
    return true;
  }

  queue(path) {
    if (path) this.dirty.add(path);
    clearTimeout(this.historyTimer);
    this.historyTimer = setTimeout(() => this.flush(), 220);
  }

  flush() {
    if (this.refreshing || this.flushing || this.stopped) return;
    const paths = [...this.dirty];
    this.dirty.clear();
    if (!paths.length) return;
    let changed = false;
    this.flushing = this.updatePaths(paths).then(value => { changed = value; }).finally(() => {
      this.flushing = null;
      if (!this.stopped) {
        if (changed) this.drawHistory();
        if (this.dirty.size) this.queue();
      }
    });
  }

  async updatePaths(paths) {
    await this.ready;
    let changed = false;
    let failed = false;
    for (let index = 0; index < paths.length && !this.stopped; index += 8) {
      const results = await Promise.allSettled(paths.slice(index, index + 8).map((path) => {
        const file = this.app.vault.getAbstractFileByPath(path);
        const date = includedDate(file, this.daily, this.customFolders, moment, this.preferences.includeSubfolders, this.folderDateRules, this.preferences.excludedFolders);
        // Delivered events still force a read: sync can preserve timestamps.
        return date ? this.indexFile(file, date, true) : this.records.delete(path);
      }));
      failed ||= results.some(result => result.status === "rejected");
      changed ||= results.some(result => result.status === "fulfilled" && result.value);
      if (index + 8 < paths.length) await new Promise(resolve => setTimeout(resolve, 0));
    }
    if (failed) this.status = "Some daily notes could not be read. Refresh to retry.";
    if (!this.stopped && (this.cacheSaveFailed || changed)) await this.persist();
    return changed || failed;
  }

  async persist(invalidateVocabulary = true) {
    if (invalidateVocabulary) this.vocabularyCache.clear();
    const data = { version: CACHE_VERSION, preferences: JSON.parse(JSON.stringify(this.preferences)), folderDateRules: Object.fromEntries(normalizeFolders(this.customFolders).map((folder) => [folder, { ...this.folderDateRules[folder] }])), customFolders: normalizeFolders(this.customFolders), entries: [...this.records.values()].sort((a, b) => a.path.localeCompare(b.path)) };
    this.writeTail = this.writeTail.catch(() => {}).then(() => this.saveData(data));
    try {
      await this.writeTail;
      this.cacheSaveFailed = false;
    } catch {
      this.cacheSaveFailed = true;
      this.status = "The history cache could not be saved. Refresh to retry.";
    }
  }

  async applyAnalysisSettings() {
    await this.ready;
    if (this.refreshing) await this.refreshing;
    if (this.flushing) await this.flushing;
    for (const [path, entry] of this.records) {
      if (!this.isWithinCharacterLimits(entry.characters)) this.records.delete(path);
    }
    configureAnalysis(this.preferences.wordGoal, this.preferences.customWords, this.preferences.wordListOverrides, this.preferences.goalHistory);
    await this.persist();
    await this.refreshHistory();
    if (this.activeFile) await this.inspect(this.activeFile);
    for (const view of this.statsViews) view.draw();
  }

  vocabulary(period) {
    const key = `${period.start}/${period.end}`;
    if (this.vocabularyCache.has(key)) return this.vocabularyCache.get(key);
    const result = this.collectVocabulary(period.days.flatMap((day) => day.entries));
    this.vocabularyCache.set(key, result);
    if (this.vocabularyCache.size > 4) this.vocabularyCache.delete(this.vocabularyCache.keys().next().value);
    return result;
  }

  async collectVocabulary(entries) {
    const counts = new Map();
    let words = 0;
    let missing = 0;
    for (let index = 0; index < entries.length && !this.stopped; index += 8) {
      const results = await Promise.allSettled(entries.slice(index, index + 8).map(async (entry) => {
        const file = this.app.vault.getAbstractFileByPath(entry.path);
        if (!file || isExcluded(file, this.preferences.excludedFolders) || file.stat.mtime !== entry.mtime || file.stat.size !== entry.size) return false;
        const text = await this.app.vault.cachedRead(file);
        if (isExcluded(file, this.preferences.excludedFolders) || file.stat.mtime !== entry.mtime || file.stat.size !== entry.size) return false;
        if (!this.isWithinCharacterLimits(text.length)) return false;
        combineKeywords(counts, keywordCounts(noteBody(text)));
        words += entry.words;
        return true;
      }));
      missing += results.filter((result) => result.status === "rejected" || !result.value).length;
      if (index + 8 < entries.length) await new Promise(resolve => setTimeout(resolve, 0));
    }
    return { counts, words, missing };
  }
};
