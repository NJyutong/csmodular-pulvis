(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // runtime-src/theme/currentTheme.js
  var fallbackTheme = {
    isLcd: false,
    getSurfaceColor: () => "#15181e"
  };
  function getCurrentTheme() {
    try {
      return globalThis.window?.__theme__?.get?.() || fallbackTheme;
    } catch {
      return fallbackTheme;
    }
  }

  // runtime-src/utils/locale.js
  var supported = /* @__PURE__ */ new Set(["zh", "ru", "en"]);
  function getUiLanguage(languages = void 0) {
    const preferences = languages ?? (typeof navigator !== "undefined" ? [...navigator.languages || [], navigator.language] : []);
    for (const preference of Array.isArray(preferences) ? preferences : [preferences]) {
      const code = String(preference || "").toLowerCase().split(/[-_]/, 1)[0];
      if (supported.has(code)) return code;
    }
    return "en";
  }
  function localize(text, language = getUiLanguage()) {
    if (!text || typeof text !== "object" || Array.isArray(text)) return text ?? "";
    return text[language] ?? text.en ?? text.zh ?? text.ru ?? "";
  }
  var preferenceKey = "pulvis-ui-language";
  var pulvisPreference = "auto";
  try {
    const saved = globalThis.window?.localStorage?.getItem(preferenceKey);
    if (supported.has(saved)) pulvisPreference = saved;
  } catch {
  }
  var getPulvisPreference = () => pulvisPreference;
  var getPulvisLanguage = () => pulvisPreference === "auto" ? "en" : pulvisPreference;
  var localizePulvis = (text) => localize(text, getPulvisLanguage());
  function setPulvisPreference(value) {
    if (value !== "auto" && !supported.has(value)) return;
    pulvisPreference = value;
    try {
      if (value === "auto") globalThis.window?.localStorage?.removeItem(preferenceKey);
      else globalThis.window?.localStorage?.setItem(preferenceKey, value);
    } catch {
    }
  }
  function localizeDefinition(definition, language) {
    definition.uiLanguage = language;
    if (definition.displayNameI18n) definition.displayName = localize(definition.displayNameI18n, language);
    if (definition.tooltipI18n) definition.tooltip = localize(definition.tooltipI18n, language);
    for (const item of definition.components || []) {
      if (item.itemsI18n) item.items = localize(item.itemsI18n, language);
      if (item.textI18n) item.text = localize(item.textI18n, language);
      if (item.connectorNameI18n) item.ConnectorName = localize(item.connectorNameI18n, language);
    }
  }

  // runtime-src/ui/PulvisPanel.js
  var UI_FONT = '"Microsoft YaHei UI", "PingFang SC", "Segoe UI", system-ui, Arial, sans-serif';
  var MONO_FONT = '"JetBrains Mono", "Cascadia Mono", "Consolas", "Segoe UI", monospace';
  var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  var OSC_SCOPE_SECONDS = 0.018;
  var GRAIN_WINDOW_MS = 500;
  var TEMPO_DIVISIONS = [0, 0.25, 0.5, 1, 2, 3, 4, 6, 8];
  var QUALITY_STORAGE_KEY = "pulvis.quality";
  var SAMPLE_ROOT_MIN = 24;
  var SAMPLE_ROOT_MAX = 96;
  var PULVIS_SYNCS = [
    { en: "Free (Hz)", zh: "\u81EA\u7531\uFF08Hz\uFF09", ru: "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u043E (\u0413\u0446)", tag: "" },
    { en: "1/1", zh: "1/1 \u5168\u97F3\u7B26", ru: "1/1", tag: "1/1" },
    { en: "1/2", zh: "1/2 \u4E8C\u5206\u97F3\u7B26", ru: "1/2", tag: "1/2" },
    { en: "1/4", zh: "1/4 \u56DB\u5206\u97F3\u7B26", ru: "1/4", tag: "1/4" },
    { en: "1/8", zh: "1/8 \u516B\u5206\u97F3\u7B26", ru: "1/8", tag: "1/8" },
    { en: "1/8T", zh: "1/8T \u4E09\u8FDE\u97F3", ru: "1/8T", tag: "1/8T" },
    { en: "1/16", zh: "1/16 \u5341\u516D\u5206", ru: "1/16", tag: "1/16" },
    { en: "1/16T", zh: "1/16T \u4E09\u8FDE\u97F3", ru: "1/16T", tag: "1/16T" },
    { en: "1/32", zh: "1/32 \u4E09\u5341\u4E8C\u5206", ru: "1/32", tag: "1/32" }
  ];
  var REL_INTERVALS = [
    { idx: 0, en: "Off (Free)", zh: "\u5173\u95ED\uFF08\u81EA\u7531\uFF09", ru: "\u0412\u044B\u043A\u043B. (\u0441\u0432\u043E\u0431.)" },
    { idx: 1, en: "Octaves", zh: "\u516B\u5EA6", ru: "\u041E\u043A\u0442\u0430\u0432\u044B" },
    { idx: 2, en: "Octaves + 5ths", zh: "\u516B\u5EA6 + \u7EAF\u4E94\u5EA6", ru: "\u041E\u043A\u0442\u0430\u0432\u044B + \u043A\u0432\u0438\u043D\u0442\u044B" },
    { idx: 3, en: "Major Pentatonic", zh: "\u5927\u8C03\u4E94\u58F0\u97F3\u7A0B", ru: "\u041C\u0430\u0436. \u043F\u0435\u043D\u0442\u0430\u0442\u043E\u043D\u0438\u043A\u0430" },
    { idx: 4, en: "Minor Pentatonic", zh: "\u5C0F\u8C03\u4E94\u58F0\u97F3\u7A0B", ru: "\u041C\u0438\u043D. \u043F\u0435\u043D\u0442\u0430\u0442\u043E\u043D\u0438\u043A\u0430" }
  ];
  var KEY_SCALES = [
    { idx: 5, en: "Major", zh: "\u81EA\u7136\u5927\u8C03", ru: "\u041C\u0430\u0436\u043E\u0440" },
    { idx: 6, en: "Natural Minor", zh: "\u81EA\u7136\u5C0F\u8C03", ru: "\u041C\u0438\u043D\u043E\u0440" },
    { idx: 3, en: "Major Pentatonic", zh: "\u5927\u8C03\u4E94\u58F0", ru: "\u041C\u0430\u0436. \u043F\u0435\u043D\u0442\u0430\u0442." },
    { idx: 4, en: "Minor Pentatonic", zh: "\u5C0F\u8C03\u4E94\u58F0", ru: "\u041C\u0438\u043D. \u043F\u0435\u043D\u0442\u0430\u0442." },
    { idx: 7, en: "Dorian", zh: "\u591A\u5229\u4E9A\u8C03\u5F0F", ru: "\u0414\u043E\u0440\u0438\u0439\u0441\u043A\u0438\u0439" }
  ];
  var pulvisShiftPressed = false;
  var pulvisAltPressed = false;
  globalThis.window?.addEventListener?.("keydown", (event) => {
    if (event.key === "Shift") pulvisShiftPressed = true;
    if (event.key === "Alt") pulvisAltPressed = true;
  });
  globalThis.window?.addEventListener?.("keyup", (event) => {
    if (event.key === "Shift") pulvisShiftPressed = false;
    if (event.key === "Alt") pulvisAltPressed = false;
  });
  globalThis.window?.addEventListener?.("blur", () => {
    pulvisShiftPressed = false;
    pulvisAltPressed = false;
  });
  function detectHardwareQuality() {
    const cores = Number(globalThis.navigator?.hardwareConcurrency) || 0;
    const memory = Number(globalThis.navigator?.deviceMemory) || 0;
    if (cores > 0 && cores <= 4 || memory > 0 && memory <= 4) return 1;
    if (cores >= 12 && (!memory || memory >= 8)) return 2;
    return 0;
  }
  function getPulvisQualityPreference() {
    try {
      const value = globalThis.localStorage?.getItem(QUALITY_STORAGE_KEY);
      return ["auto", "0", "1", "2"].includes(value) ? value : "auto";
    } catch {
      return "auto";
    }
  }
  function getPulvisQuality() {
    const preference = getPulvisQualityPreference();
    return preference === "auto" ? detectHardwareQuality() : Number(preference);
  }
  function activeSampleRoot(panel) {
    if (panel?.jsonName !== "GrainSample") return 0;
    const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
    const root = Number(panel.pulvisSlotRoots?.[slot]) || 0;
    return root > 0 ? root + (Number(panel.pulvisSlotDetunes?.[slot]) || 0) / 100 : 0;
  }
  function effectivePitchSettings(panel) {
    const sourceRoot = activeSampleRoot(panel);
    const scaleMode = panel.pulvisScaleMode === 1 && (panel.jsonName === "GrainOsc" || sourceRoot > 0) ? 1 : 0;
    const choices = scaleMode ? KEY_SCALES : REL_INTERVALS;
    const scale = choices.some((item) => item.idx === panel.pulvisScale) ? panel.pulvisScale : scaleMode ? 5 : 0;
    return { sourceRoot, scaleMode, scale };
  }
  function projectWaves(system) {
    return system?.wavetables instanceof Map && typeof system.addWavetable === "function" ? system.wavetables : null;
  }
  function validTableId(id) {
    return Number.isInteger(id) && id >= 1e3 && id <= 1127;
  }
  function selectedWave(panel) {
    const id = panel?.pulvisWavetable;
    return validTableId(id) && projectWaves(panel.parentSystem)?.has(id) ? id : 0;
  }
  function syncPulvisPanelChannels(panel) {
    const engine = panel?.parentSystem?.csoundEngine;
    if (!engine || engine.state !== "running") return;
    const key = `${panel.moduleId}:display`;
    const generator = panel.parentSystem?.csoundGen;
    const id = generator?._pulvisScopeTables?.get(key);
    if (!id || typeof engine.setChannel !== "function") return;
    const { sourceRoot, scaleMode, scale } = effectivePitchSettings(panel);
    const channels = {
      scale,
      scalemode: scaleMode,
      keyroot: panel.pulvisKeyRoot || 0,
      srcroot: sourceRoot,
      sync: panel.pulvisSync || 0,
      tone: panel.pulvisTone || 0
    };
    if (panel.jsonName === "GrainOsc" && projectWaves(panel.parentSystem)) {
      channels.wavetable = selectedWave(panel);
    }
    return Promise.all(Object.entries(channels).map(([key2, value]) => engine.setChannel(`pulvis_${id}_${key2}`, value)));
  }
  function clampOption(value, min, max) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : 0;
  }
  function restorePulvisSettings(panel, settings) {
    if (panel.jsonName === "GrainOsc") {
      const id = settings?.wavetable;
      panel.pulvisWavetable = validTableId(id) && projectWaves(panel.parentSystem)?.has(id) ? id : 0;
    }
    if (!settings || typeof settings !== "object") return;
    panel.pulvisScaleMode = panel.jsonName !== "GrainFreeze" && settings.scaleMode === 1 ? 1 : 0;
    const choices = panel.pulvisScaleMode ? KEY_SCALES : REL_INTERVALS;
    panel.pulvisScale = choices.some((item) => item.idx === settings.scale) ? settings.scale : panel.pulvisScaleMode ? 5 : 0;
    panel.pulvisKeyRoot = Math.round(clampOption(settings.keyRoot, 0, 11));
    panel.pulvisSync = Math.round(clampOption(settings.sync, 0, 8));
    panel.pulvisTone = clampOption(settings.tone, -1, 1);
    panel.pulvisSlotRoots = {};
    panel.pulvisSlotDetunes = {};
    for (let slot = 1; slot <= 8; slot++) {
      const root = Number(settings.slotRoots?.[slot]);
      if (Number.isInteger(root) && root >= SAMPLE_ROOT_MIN && root <= SAMPLE_ROOT_MAX) {
        panel.pulvisSlotRoots[slot] = root;
      }
      const cents = Math.round(clampOption(settings.slotDetunes?.[slot], -50, 50));
      if (cents) panel.pulvisSlotDetunes[slot] = cents;
    }
    panel.pulvisFft = settings.spectrum === true;
  }
  function applyPulvisEngineOption(panel, key, value) {
    const system = panel?.parentSystem;
    if (key === "quality") {
      const preference = ["auto", "0", "1", "2"].includes(String(value)) ? String(value) : "auto";
      try {
        globalThis.localStorage?.setItem(QUALITY_STORAGE_KEY, preference);
      } catch {
      }
      const engine = system?.csoundEngine;
      if (engine?.state === "running") engine.setChannel?.("pulvis_quality", getPulvisQuality());
    } else {
      const number = Number(value) || 0;
      if (key === "wavetable") {
        if (panel.jsonName !== "GrainOsc" || system?.locked) return;
        panel.pulvisWavetable = validTableId(number) && projectWaves(system)?.has(number) ? number : 0;
      } else if (key === "scale") panel.pulvisScale = Math.max(0, Math.min(7, Math.round(number)));
      else if (key === "scaleMode") {
        panel.pulvisScaleMode = number >= 1 ? 1 : 0;
        const choices = panel.pulvisScaleMode ? KEY_SCALES : REL_INTERVALS;
        if (!choices.some((item) => item.idx === panel.pulvisScale)) panel.pulvisScale = panel.pulvisScaleMode ? 5 : 0;
      } else if (key === "keyRoot") panel.pulvisKeyRoot = (Math.round(number) % 12 + 12) % 12;
      else if (key === "slotRoot") {
        const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
        panel.pulvisSlotRoots || (panel.pulvisSlotRoots = {});
        panel.pulvisSlotRoots[slot] = number > 0 ? Math.round(clampOption(number, SAMPLE_ROOT_MIN, SAMPLE_ROOT_MAX)) : 0;
      } else if (key === "slotDetune") {
        const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
        panel.pulvisSlotDetunes || (panel.pulvisSlotDetunes = {});
        panel.pulvisSlotDetunes[slot] = Math.round(clampOption(number, -50, 50));
      } else if (key === "sync") panel.pulvisSync = Math.round(clampOption(number, 0, 8));
      else if (key === "tone") panel.pulvisTone = clampOption(number, -1, 1);
      syncPulvisPanelChannels(panel);
    }
    panel?.setDirty?.(true);
    system?.forceRedraw?.();
  }
  function formatMidiNote(midi) {
    if (!midi || midi <= 0) return "";
    return `${NOTE_NAMES[(midi % 12 + 12) % 12]}${Math.floor(midi / 12) - 1}`;
  }
  function buildPulvisEngineMenu(system, panel, t) {
    const group = document.createElement("div");
    group.className = "pulvis-engine-group";
    group.style.cssText = "border-top:1px solid rgba(255,255,255,.08);margin-top:4px;padding-top:4px;";
    const addSelect = (caption, options, value, onChange) => {
      const row = document.createElement("label");
      row.className = "pulvis-engine-option";
      const captionElement = document.createElement("span");
      captionElement.className = "pulvis-engine-label";
      captionElement.textContent = t(caption);
      const select = document.createElement("select");
      for (const [optionValue, label] of options) select.add(new Option(label, String(optionValue)));
      select.value = String(value);
      select.onchange = () => onChange(select.value);
      row.append(captionElement, select);
      group.append(row);
      return select;
    };
    const sample = panel.jsonName === "GrainSample";
    const freeze = panel.jsonName === "GrainFreeze";
    const waves = panel.jsonName === "GrainOsc" && projectWaves(system);
    if (waves) {
      const options = [[0, t({ en: "Built-in (Wave)", zh: "\u5185\u7F6E\uFF08\u6CE2\u5F62\u65CB\u94AE\uFF09", ru: "\u0412\u0441\u0442\u0440\u043E\u0435\u043D\u043D\u0430\u044F (\u0412\u043E\u043B\u043D\u0430)" })]];
      for (const id of [...waves.keys()].filter(validTableId).sort((a, b) => a - b)) {
        const table = waves.get(id);
        options.push([id, `WT ${id} \xB7 GEN ${table.gen} \xB7 ${table.size || system.wavetableSize}`]);
      }
      const select = addSelect(
        { en: "Project table", zh: "\u5DE5\u7A0B\u6CE2\u8868", ru: "\u0422\u0430\u0431\u043B\u0438\u0446\u0430 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" },
        options,
        selectedWave(panel),
        (value) => applyPulvisEngineOption(panel, "wavetable", value)
      );
      select.disabled = Boolean(system.locked);
    }
    if (sample) {
      const slot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
      const roots = [[0, t({ en: "Unset (Relative)", zh: "\u672A\u6307\u5B9A\uFF08\u76F8\u5BF9\uFF09", ru: "\u041D\u0435 \u0437\u0430\u0434\u0430\u043D (\u043E\u0442\u043D.)" })]];
      for (let note = SAMPLE_ROOT_MIN; note <= SAMPLE_ROOT_MAX; note++) roots.push([note, formatMidiNote(note)]);
      addSelect(
        { en: `Slot #${slot} root`, zh: `\u69FD #${slot} \u539F\u97F3`, ru: `\u0422\u043E\u043D \u0441\u043B\u043E\u0442\u0430 #${slot}` },
        roots,
        panel.pulvisSlotRoots?.[slot] || 0,
        (value) => {
          applyPulvisEngineOption(panel, "slotRoot", value);
          system.moduleContextMenu?.updateMenuContent?.();
        }
      );
      if (panel.pulvisSlotRoots?.[slot] > 0) {
        const row = document.createElement("label");
        row.className = "pulvis-engine-option pulvis-engine-slider";
        const detune = Number(panel.pulvisSlotDetunes?.[slot]) || 0;
        const caption = document.createElement("span");
        const label = (value) => `${t({ en: "Fine", zh: "\u5FAE\u8C03", ru: "\u0422\u043E\u043D\u043A." })} (${value > 0 ? "+" : ""}${value}c)`;
        caption.textContent = label(detune);
        const slider = document.createElement("input");
        Object.assign(slider, { type: "range", min: "-50", max: "50", step: "1", value: String(detune) });
        slider.style.cssText = "width:82px;accent-color:#d6a45b;cursor:pointer;";
        slider.oninput = () => {
          caption.textContent = label(slider.value);
          applyPulvisEngineOption(panel, "slotDetune", slider.value);
        };
        slider.ondblclick = () => {
          slider.value = "0";
          caption.textContent = label(0);
          applyPulvisEngineOption(panel, "slotDetune", 0);
        };
        row.append(caption, slider);
        group.append(row);
      }
    }
    if (freeze) {
      addSelect(
        { en: "Interval quantize", zh: "\u79FB\u8C03\u97F3\u7A0B", ru: "\u0418\u043D\u0442\u0435\u0440\u0432\u0430\u043B\u044B" },
        REL_INTERVALS.map((item) => [item.idx, t(item)]),
        panel.pulvisScale || 0,
        (value) => applyPulvisEngineOption(panel, "scale", value)
      );
    } else {
      const canKeyLock = panel.jsonName === "GrainOsc" || activeSampleRoot(panel) > 0;
      const mode = canKeyLock && panel.pulvisScaleMode === 1 ? 1 : 0;
      if (canKeyLock) addSelect({ en: "Pitch quantize", zh: "\u97F3\u9AD8\u91CF\u5316", ru: "\u041A\u0432\u0430\u043D\u0442\u0438\u0437\u0430\u0446\u0438\u044F" }, [
        [0, t({ en: "Relative interval", zh: "\u76F8\u5BF9\u97F3\u7A0B", ru: "\u041E\u0442\u043D. \u0438\u043D\u0442\u0435\u0440\u0432\u0430\u043B" })],
        [1, t({ en: "Lock to key", zh: "\u9501\u5B9A\u5230\u8C03", ru: "\u0412 \u0442\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C" })]
      ], mode, (value) => {
        applyPulvisEngineOption(panel, "scaleMode", value);
        system.moduleContextMenu?.updateMenuContent?.();
      });
      if (mode === 1) {
        addSelect(
          { en: "Key root", zh: "\u4E3B\u97F3", ru: "\u0422\u043E\u043D\u0438\u043A\u0430" },
          NOTE_NAMES.map((name, i) => [i, name]),
          panel.pulvisKeyRoot || 0,
          (value) => applyPulvisEngineOption(panel, "keyRoot", value)
        );
        addSelect(
          { en: "Scale", zh: "\u97F3\u9636", ru: "\u041B\u0430\u0434" },
          KEY_SCALES.map((item) => [item.idx, t(item)]),
          panel.pulvisScale || 5,
          (value) => applyPulvisEngineOption(panel, "scale", value)
        );
      } else {
        addSelect(
          { en: "Interval", zh: "\u97F3\u7A0B", ru: "\u0418\u043D\u0442\u0435\u0440\u0432\u0430\u043B" },
          REL_INTERVALS.map((item) => [item.idx, t(item)]),
          panel.pulvisScale || 0,
          (value) => applyPulvisEngineOption(panel, "scale", value)
        );
      }
    }
    addSelect(
      { en: "Tempo sync", zh: "\u8282\u62CD\u540C\u6B65", ru: "\u0421\u0438\u043D\u0445\u0440. BPM" },
      PULVIS_SYNCS.map((item, i) => [i, t(item)]),
      panel.pulvisSync || 0,
      (value) => applyPulvisEngineOption(panel, "sync", value)
    );
    if (freeze) {
      const row = document.createElement("label");
      row.className = "pulvis-engine-option pulvis-engine-slider";
      const value = Number(panel.pulvisTone) || 0;
      const caption = document.createElement("span");
      const label = (amount) => `${t({ en: "Wet tone", zh: "\u6E7F\u58F0\u97F3\u8272", ru: "\u0422\u043E\u043D \u0432\u043B\u0430\u0436\u043D." })} (${amount > 0 ? "+" : ""}${Math.round(amount * 100)}%)`;
      caption.textContent = label(value);
      const slider = document.createElement("input");
      Object.assign(slider, { type: "range", min: "-100", max: "100", step: "5", value: String(Math.round(value * 100)) });
      slider.style.cssText = "width:82px;accent-color:#9e82c8;cursor:pointer;";
      slider.oninput = () => {
        const v = Number(slider.value) / 100;
        caption.textContent = label(v);
        applyPulvisEngineOption(panel, "tone", v);
      };
      slider.ondblclick = () => {
        slider.value = "0";
        caption.textContent = label(0);
        applyPulvisEngineOption(panel, "tone", 0);
      };
      row.append(caption, slider);
      group.append(row);
    }
    const qualityOptions = [
      ["auto", t({ en: "Auto (Device)", zh: "\u81EA\u52A8\uFF08\u6309\u8BBE\u5907\uFF09", ru: "\u0410\u0432\u0442\u043E (\u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u043E)" })],
      ["0", t({ en: "Balanced", zh: "\u5747\u8861\u6A21\u5F0F", ru: "\u0411\u0430\u043B\u0430\u043D\u0441" })],
      ["1", t({ en: "Eco (Low-CPU)", zh: "\u7701\u7535\uFF08\u4F4E\u6027\u80FD\uFF09", ru: "\u042D\u043A\u043E (CPU)" })],
      ["2", t({ en: "Studio HQ", zh: "\u5F55\u97F3\u5BA4\uFF08\u9AD8\u8D28\u91CF\uFF09", ru: "\u0421\u0442\u0443\u0434\u0438\u044F (HQ)" })]
    ];
    const quality = detectHardwareQuality();
    qualityOptions[0][1] += ` \u2192 ${["BAL", "ECO", "HQ"][quality]}`;
    addSelect(
      { en: "CPU mode", zh: "\u6027\u80FD\u6A21\u5F0F", ru: "\u0420\u0435\u0436\u0438\u043C CPU" },
      qualityOptions,
      getPulvisQualityPreference(),
      (value) => applyPulvisEngineOption(panel, "quality", value)
    );
    return group;
  }
  function configurePulvisPanelSettings(panel) {
    if (!panel || panel.__pulvisEngineSettings) return;
    panel.__pulvisEngineSettings = true;
    panel.pulvisScale ?? (panel.pulvisScale = 0);
    panel.pulvisScaleMode ?? (panel.pulvisScaleMode = 0);
    panel.pulvisKeyRoot ?? (panel.pulvisKeyRoot = 0);
    panel.pulvisSync ?? (panel.pulvisSync = 0);
    panel.pulvisTone ?? (panel.pulvisTone = 0);
    panel.pulvisSlotRoots || (panel.pulvisSlotRoots = {});
    panel.pulvisSlotDetunes || (panel.pulvisSlotDetunes = {});
    panel.syncPulvisChannels = () => syncPulvisPanelChannels(panel);
    panel.getPulvisSettings = () => ({
      ...panel.jsonName === "GrainOsc" && selectedWave(panel) ? { wavetable: panel.pulvisWavetable } : {},
      scale: panel.pulvisScale,
      scaleMode: panel.pulvisScaleMode,
      keyRoot: panel.pulvisKeyRoot,
      sync: panel.pulvisSync,
      tone: panel.pulvisTone,
      slotRoots: { ...panel.pulvisSlotRoots },
      slotDetunes: { ...panel.pulvisSlotDetunes },
      spectrum: Boolean(panel.pulvisFft),
      sampleManifest: panel.parentSystem?.csoundEngine?.grainSamples?.manifest?.() ?? null
    });
    panel.restorePulvisSettings = (settings) => restorePulvisSettings(panel, settings);
    attachPulvisPanelInteraction(panel);
  }
  function parseHexRgb(color, fallback = [108, 170, 210]) {
    if (typeof color !== "string") return fallback;
    const c = color.trim();
    const rgbMatch = c.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (rgbMatch) {
      return [
        Math.max(0, Math.min(255, Math.round(Number(rgbMatch[1])))),
        Math.max(0, Math.min(255, Math.round(Number(rgbMatch[2])))),
        Math.max(0, Math.min(255, Math.round(Number(rgbMatch[3]))))
      ];
    }
    const hslMatch = c.match(/^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/i);
    if (hslMatch) {
      const h2 = (Number(hslMatch[1]) % 360 + 360) % 360;
      const s = Math.max(0, Math.min(1, Number(hslMatch[2]) / 100));
      const l = Math.max(0, Math.min(1, Number(hslMatch[3]) / 100));
      const ch = (1 - Math.abs(2 * l - 1)) * s;
      const x = ch * (1 - Math.abs(h2 / 60 % 2 - 1));
      const m = l - ch / 2;
      const [r1, g1, b1] = h2 < 60 ? [ch, x, 0] : h2 < 120 ? [x, ch, 0] : h2 < 180 ? [0, ch, x] : h2 < 240 ? [0, x, ch] : h2 < 300 ? [x, 0, ch] : [ch, 0, x];
      return [
        Math.round((r1 + m) * 255),
        Math.round((g1 + m) * 255),
        Math.round((b1 + m) * 255)
      ];
    }
    let h = c.replace(/^#/, "");
    if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return fallback;
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16)
    ];
  }
  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  }
  function darkenHex(color, factor = 0.72) {
    const [r, g, b] = parseHexRgb(color);
    const k = Math.max(0, Math.min(1, 1 - factor));
    return rgbToHex(r * k, g * k, b * k);
  }
  function blendHex(baseColor, tintColor, tintRatio = 0.16) {
    const [br, bg, bb] = parseHexRgb(baseColor);
    const [tr, tg, tb] = parseHexRgb(tintColor);
    const a = Math.max(0, Math.min(1, tintRatio));
    return rgbToHex(
      br * (1 - a) + tr * a,
      bg * (1 - a) + tg * a,
      bb * (1 - a) + tb * a
    );
  }
  function hexToRgba(hex, alpha = 1) {
    const [r, g, b] = parseHexRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  function fillRoundedPath(ctx, x, y, w, h, r = 0) {
    ctx.beginPath();
    if (typeof ctx.roundRect === "function" && (Array.isArray(r) || r > 0)) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.fill();
  }
  function strokeRoundedPath(ctx, x, y, w, h, r = 0) {
    ctx.beginPath();
    if (typeof ctx.roundRect === "function" && (Array.isArray(r) || r > 0)) {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.stroke();
  }
  function getPulvisPalette(panel) {
    const custom = panel?.customColor || null;
    if (panel.pulvisPalette && panel.pulvisPalette.customColor === custom) return panel.pulvisPalette;
    const modName = panel.jsonName;
    const accent = modName === "GrainFreeze" ? "#a78ec9" : modName === "GrainSample" ? "#d1a25b" : "#6caad2";
    const accentDeep = modName === "GrainFreeze" ? "#654f85" : modName === "GrainSample" ? "#8a6731" : "#37688a";
    const accentSoft = modName === "GrainFreeze" ? "#c2afd9" : modName === "GrainSample" ? "#dfc08b" : "#94c3e0";
    const chassisTop = custom ? blendHex("#1e2128", custom, 0.36) : "#1e2128";
    const chassisBottom = custom ? blendHex("#15181e", custom, 0.28) : "#15181e";
    const headerBg = custom ? blendHex("#13161c", custom, 0.22) : "#13161c";
    const deckBg = custom ? blendHex("#171a21", custom, 0.18) : "#171a21";
    const footerBg = custom ? blendHex("#13161c", custom, 0.2) : "#13161c";
    return panel.pulvisPalette = {
      customColor: custom,
      accent,
      accentDeep,
      accentSoft,
      chassisTop,
      chassisBottom,
      chassisBorder: "rgba(255, 255, 255, 0.11)",
      chassisBevel: "rgba(255, 255, 255, 0.07)",
      headerBg,
      oledBg: "#0c0f14",
      oledGrid: "rgba(255, 255, 255, 0.045)",
      oledBorder: "rgba(255, 255, 255, 0.09)",
      deckBg,
      deckHeaderBg: "rgba(255, 255, 255, 0.028)",
      deckBorder: "rgba(255, 255, 255, 0.068)",
      footerBg,
      titleText: "#edf0f5",
      sectionText: "#cfd6e0",
      labelText: "#c5cdd8",
      mutedText: "#96a0b0",
      valueText: "#e1e7ef",
      sectionAccent: accent,
      pillBg: "#0e1116",
      pillBorder: "rgba(255, 255, 255, 0.09)",
      pillBorderActive: hexToRgba(accent, 0.65),
      controlBg: "#202530",
      controlBgHover: "#2a303e",
      controlBgActive: accentDeep,
      controlBorder: "rgba(255, 255, 255, 0.13)",
      knobTrack: "rgba(255, 255, 255, 0.11)",
      knobCapTop: "#2e3442",
      knobCapBottom: "#1b1f28",
      knobArc: accent,
      knobNeedle: "#f1f5f9",
      divider: "rgba(255, 255, 255, 0.05)"
    };
  }
  function pitchToNoteAndHz(semitones) {
    const midi = Math.round(57 + semitones);
    const note = NOTE_NAMES[(midi % 12 + 12) % 12];
    const octave = Math.floor(midi / 12) - 1;
    const hz = 220 * Math.pow(2, semitones / 12);
    return { note: `${note}${octave}`, hz: hz >= 1e3 ? `${(hz / 1e3).toFixed(2)}kHz` : `${hz.toFixed(1)}Hz`, rawHz: hz };
  }
  function formatPulvisKnobValue(knob, panel, detailed = false) {
    const v = Number(knob?.value) || 0;
    const key = knob?.csoundName || "";
    const lang = panel?.uiLanguage || getPulvisLanguage();
    const modName = panel?.jsonName || "";
    if (key === "Wave") {
      const table = validTableId(v) ? v : selectedWave(panel);
      if (table) return `WT ${table}`;
      const idx = Math.max(0, Math.min(3, Math.round(v)));
      const shortNames = lang === "zh" ? ["\u6B63\u5F26", "\u4E09\u89D2", "\u952F\u9F7F", "\u65B9\u6CE2"] : lang === "ru" ? ["\u0421\u0438\u043D", "\u0422\u0440\u0435\u0443\u0433", "\u041F\u0438\u043B\u0430", "\u041C\u0435\u0430\u043D\u0434\u0440"] : ["Sine", "Tri", "Saw", "Sq"];
      if (!detailed) return shortNames[idx];
      const fullNames = lang === "zh" ? ["0 \xB7 \u6B63\u5F26\u6CE2 (Sine)", "1 \xB7 \u4E09\u89D2\u6CE2 (Triangle)", "2 \xB7 \u952F\u9F7F\u6CE2 (Saw)", "3 \xB7 \u65B9\u6CE2 (Square)"] : lang === "ru" ? ["0 \xB7 \u0421\u0438\u043D\u0443\u0441\u043E\u0438\u0434\u0430", "1 \xB7 \u0422\u0440\u0435\u0443\u0433\u043E\u043B\u044C\u043D\u0438\u043A", "2 \xB7 \u041F\u0438\u043B\u0430", "3 \xB7 \u041C\u0435\u0430\u043D\u0434\u0440"] : ["0 \xB7 Sine wave", "1 \xB7 Triangle wave", "2 \xB7 Sawtooth wave", "3 \xB7 Square wave"];
      return fullNames[idx];
    }
    if (key === "Slot") {
      const slot = Math.max(1, Math.min(8, Math.round(v)));
      const entry = panel?.parentSystem?.csoundEngine?.grainSamples?.slots?.get?.(slot);
      if (!detailed) return `#${slot}${entry ? "\u25CF" : "\u25CB"}`;
      if (entry?.name) return `#${slot} \xB7 ${entry.name}`;
      return `#${slot} \xB7 ${localize({ en: "Empty", zh: "\u7A7A\u69FD", ru: "\u041F\u0443\u0441\u0442\u043E" }, lang)}`;
    }
    if (key === "Pitch") {
      const rounded = Math.round(v * 10) / 10;
      const sign = rounded > 0 ? "+" : "";
      const stText = `${sign}${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}st`;
      if (!detailed) return `${sign}${Math.round(v)}st`;
      if (modName === "GrainOsc") {
        const { note, hz } = pitchToNoteAndHz(v);
        return `${stText} \xB7 ${hz} (${note})`;
      }
      const ratio = Math.pow(2, v / 12).toFixed(2);
      return `${stText} (${ratio}\xD7)`;
    }
    if (key === "PitchJitter") return `\xB1${Math.round(v)}st`;
    if (key === "Density") return `${Math.round(v)}/s`;
    if (key === "Size") return `${Math.round(v)}ms`;
    if (key === "Position" || key === "PhaseWarp") {
      const pct = Math.round(v / 127 * 100);
      if (!detailed) return `${pct}%`;
      if (modName === "GrainFreeze") return `${pct}% (-${(v / 127 * 8).toFixed(2)}s / 8.0s)`;
      return `${pct}%`;
    }
    if (key === "PosJitter") return `\xB1${Math.round(v / 127 * 100)}%`;
    if (key === "Pan") {
      const p = Math.round(v);
      if (p === 64) return detailed ? lang === "zh" ? "C (\u5C45\u4E2D)" : lang === "ru" ? "C (\u0426\u0435\u043D\u0442\u0440)" : "C (Center)" : "C";
      if (p < 64) return `L${Math.round((64 - p) / 64 * 50)}`;
      return `R${Math.round((p - 64) / 63 * 50)}`;
    }
    if (key === "Spread" || key === "Mix") return `${Math.round(v / 127 * 100)}%`;
    if (key === "Level") {
      const db = Math.round(v * 10) / 10;
      const sign = db > 0 ? "+" : "";
      return detailed ? `${sign}${db.toFixed(1)} dB` : `${sign}${Math.round(v)}dB`;
    }
    if (key === "Feedback") return `${Math.round(v * 100)}%`;
    if (key === "TimeJitter") return `${Math.round(v)}%`;
    if (key === "Scan") {
      const sc = Math.round(v);
      const sign = sc > 0 ? "+" : "";
      return `${sign}${sc}%`;
    }
    if (key === "Seed") return `#${Math.round(v)}`;
    return knob.min >= 0 && knob.max <= 1 ? v.toFixed(2) : String(Math.round(v));
  }
  function readPanelVal(panel, id, fallback = 0) {
    const c = panel.components?.find((item) => String(item.id) === String(id));
    if (!c) return fallback;
    if (c.csoundName === "Slot" || String(id) === "14") return getPulvisSlotNumber(panel) || fallback;
    const v = c.getValue?.() ?? c.value ?? c.currentIndex ?? c.selectedIndex ?? (c.isActive ? 1 : 0);
    return Number.isFinite(Number(v)) ? Number(v) : fallback;
  }
  function getChoiceIndex(control) {
    const index = Number(control?.currentIndex);
    if (Number.isFinite(index)) return Math.round(index);
    const value = Number(control?.getValue?.() ?? control?.value ?? control?.selectedIndex);
    return Number.isFinite(value) ? Math.round(value) : 0;
  }
  function setChoiceIndex(control, requestedIndex) {
    const count = control?.items?.length;
    if (!Number.isInteger(count) || count < 1) return false;
    const index = (Math.round(requestedIndex) % count + count) % count;
    if (typeof control.setIndex === "function") {
      control.setIndex(index);
      return true;
    }
    if (typeof control.setValueDirect === "function") {
      const previous = getChoiceIndex(control);
      control.setValueDirect(index);
      if (previous !== index) {
        control.sendToCsound?.();
        control.callOnChange?.(previous);
      }
      return true;
    }
    if (typeof control.setValue === "function") {
      control.setValue(index);
      return true;
    }
    return false;
  }
  function applyPulvisDefinitionLanguage(panel, definition, language) {
    localizeDefinition(definition, language);
    panel.uiLanguage = language;
    panel.title = definition.displayName ?? panel.title;
    const specs = new Map((definition.components || []).map((item) => [String(item.id), item]));
    for (const comp of panel.components || []) {
      const spec = specs.get(String(comp.id)) || comp.csoundName && definition.components?.find((item) => item.csoundName === comp.csoundName);
      if (!spec) continue;
      if (spec.textI18n) comp.text = spec.text;
      if (spec.connectorNameI18n) comp.label = spec.ConnectorName;
      if (spec.itemsI18n) {
        const items = String(spec.items || "").split(",");
        if (!items.length || items.length === 1 && !items[0]) continue;
        const selected = Math.max(0, Math.min(items.length - 1, getChoiceIndex(comp)));
        comp.items = items;
        if ("currentIndex" in comp) comp.currentIndex = selected;
        if ("selectedIndex" in comp) comp.selectedIndex = selected;
        if ("currentItem" in comp) comp.currentItem = items[selected];
      }
    }
    panel.setDirty?.(true);
  }
  function getPulvisSlotNumber(panel) {
    const control = panel?.pulvisControls?.get("Slot");
    if (!control) return 0;
    const item = Number(control.currentItem);
    if (Number.isFinite(item) && item >= 1 && item <= 8) return Math.round(item);
    const index = Number(control.currentIndex);
    if (Array.isArray(control.items) && Number.isFinite(index)) {
      return Math.max(1, Math.min(8, Math.round(index) + 1));
    }
    const value = Number(control.getValue?.() ?? control.value);
    if (Number.isFinite(value)) return Math.max(1, Math.min(8, Math.round(value)));
    if (Number.isFinite(index)) return Math.max(1, Math.min(8, Math.round(index) + 1));
    return 0;
  }
  function editControl(panel, control, value) {
    const system = panel.parentSystem;
    if (system?.locked) return false;
    const bus = system?.commandBus;
    const parameter = control?.parameterId ?? control?.id;
    if (panel.jsonId != null && parameter != null && bus?.has?.("set") && typeof bus.execute === "function") {
      const addr = `${panel.jsonId}:${parameter}`;
      void bus.execute("set", { addr, value }).then((reply) => {
        if (!reply.ok) system.showNotification?.(reply.error);
      });
      return true;
    }
    if (control?.items?.length) return setChoiceIndex(control, value);
    if (typeof control?.setValue !== "function") return false;
    control.setValue(value);
    return true;
  }
  function setPulvisSlotNumber(panel, control, slot) {
    if (typeof control?.setValue === "function" && !Array.isArray(control.items)) {
      return editControl(panel, control, Math.max(1, Math.min(8, Math.round(slot))));
    }
    return editControl(panel, control, Math.max(0, Math.min(7, Math.round(slot) - 1)));
  }
  function cycleDisplayControl(panel, control, count) {
    const choices = control.items?.length || count;
    const next = (getChoiceIndex(control) + 1) % Math.min(choices, count);
    return editControl(panel, control, next);
  }
  function trace(ctx, points, x, width, yAt, color, lineWidth = 1.3) {
    ctx.beginPath();
    for (let i = 0; i < points; i++) {
      const px = x + i * width / (points - 1);
      const py = yAt(i);
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  function drawSpectrum(ctx, bins, rate, x, y, width, height, palette) {
    const binHz = rate / (2 * (bins.length - 1));
    const minHz = binHz, maxHz = Math.min(2e4, rate / 2);
    const ratio = maxHz / minHz;
    const bottom = y + height - 9;
    ctx.font = `500 8px ${MONO_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    for (const [hz, tick] of [[100, "100"], [1e3, "1k"], [1e4, "10k"]]) {
      const tx = x + width * Math.log(hz / minHz) / Math.log(ratio);
      ctx.fillStyle = palette.oledGrid;
      ctx.fillRect(tx, y, 1, bottom - y);
      ctx.fillStyle = palette.mutedText;
      ctx.fillText(tick, tx, y + height + 1);
    }
    trace(ctx, width, x, width, (i) => {
      const bin = ratio ** (i / (width - 1));
      const first = Math.floor(bin);
      const end = Math.min(bins.length - 1, Math.floor(ratio ** ((i + 1) / (width - 1))));
      let peak = bins[first] + (bin - first) * (bins[Math.min(first + 1, bins.length - 1)] - bins[first]);
      for (let j = first + 1; j <= end; j++) peak = Math.max(peak, bins[j]);
      const db = 20 * Math.log10(Math.max(peak, 1e-5));
      return bottom - Math.max(0, Math.min(1, (db + 72) / 72)) * (bottom - y);
    }, palette.accentSoft);
  }
  function drawOscGrains(ctx, frame, x, y, width, palette) {
    const pixelsPerMs = width / GRAIN_WINDOW_MS;
    const now = x + width / 2;
    ctx.fillStyle = hexToRgba(palette.accent, 0.24);
    ctx.fillRect(now, y, 1, 7);
    for (let i = 0; i < frame[1]; i++) {
      const size = frame[672 + i] * pixelsPerMs;
      if (!(size > 0)) continue;
      const age = frame[209 + 3 * i] * size;
      const onset = now - age;
      const left = Math.max(x, onset);
      const right = Math.min(x + width, onset + size);
      if (right <= left) continue;
      ctx.fillStyle = hexToRgba(palette.accent, 0.35 + frame[210 + 3 * i] * 0.55);
      ctx.fillRect(left, y + 2 * (i % 3), right - left, 1.5);
    }
  }
  function drawGrainWindows(ctx, frame, windowIndex, intervalMs, sizeMs, x, y, width, height, palette) {
    if (!Number.isFinite(intervalMs) || !(sizeMs > 0)) return;
    const grainWidth = width * sizeMs / GRAIN_WINDOW_MS;
    const spacing = width * intervalMs / GRAIN_WINDOW_MS;
    if (!(spacing > 0)) return;
    const steps = Math.max(4, Math.min(32, Math.ceil(grainWidth / 2)));
    const amplitude = (phase) => {
      if (frame) return frame[400 + Math.round(phase * 64)];
      if (windowIndex === 1) return 1 - Math.abs(2 * phase - 1);
      if (windowIndex === 2) return 0.42 - 0.5 * Math.cos(2 * Math.PI * phase) + 0.08 * Math.cos(4 * Math.PI * phase);
      return 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height + 1);
    ctx.clip();
    ctx.beginPath();
    for (let offset = 0; offset < width; offset += spacing) {
      for (let step = 0; step <= steps; step++) {
        const phase = step / steps;
        const px = x + offset + phase * grainWidth;
        const py = y + height - amplitude(phase) * (height - 3);
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    }
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  function drawSource(ctx, frame, output, mode, x, y, w, h, palette) {
    const osc = mode === "GrainOsc", live = mode === "GrainFreeze";
    const plotHeight = osc ? h - 8 : h;
    const mid = y + plotHeight / 2;
    const yAt = (value) => mid - Math.max(-1, Math.min(1, value)) * (plotHeight / 2 - 2);
    const wrap = (value) => value - Math.floor(value);
    const reverse = frame[8] >= 0.5;
    const scopeFrames = osc ? Math.min(4095, Math.round(frame[12] * OSC_SCOPE_SECONDS)) : 0;
    const cycles = osc ? 220 * 2 ** (frame[10] / 12) * scopeFrames / frame[12] : 0;
    const phaseAt = (t) => wrap((reverse ? -cycles : cycles) * t);
    const carrier = (phase) => frame[16 + Math.floor(phase * 192) % 192];
    if (osc) {
      trace(ctx, w, x, w, (i) => yAt(carrier(phaseAt(i / (w - 1)))), hexToRgba(palette.accent, 0.55));
      if (output?.length >= 4097) {
        const head = Math.round(output[4096]) % 4096;
        trace(ctx, w, x, w, (i) => {
          const index = (head + 4095 - scopeFrames + Math.round(i * scopeFrames / (w - 1))) % 4096;
          return yAt(4 * output[index]);
        }, palette.accentSoft, 1);
        ctx.font = `600 8px ${MONO_FONT}`;
        ctx.fillStyle = palette.accentSoft;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("\xD74", x + 2, y + 1);
      }
      drawOscGrains(ctx, frame, x, y + plotHeight + 1, w, palette);
    } else {
      const count = live ? 192 : Math.min(192, frame[14]);
      let peak = 0;
      for (let i = 0; i < count; i++) {
        peak = Math.max(peak, Math.abs(frame[16 + i]), live ? 0 : Math.abs(frame[465 + i]));
      }
      const gain = peak > 0 ? 2 ** Math.max(0, Math.min(5, Math.floor(-Math.log2(peak)))) : 1;
      ctx.fillStyle = hexToRgba(palette.accent, 0.58);
      for (let i = 0; i < count; i++) {
        const top = yAt(gain * frame[16 + i]);
        const bottom = yAt(gain * (live ? -frame[16 + i] : frame[465 + i]));
        if (bottom === top && frame[16 + i] === 0) continue;
        ctx.fillRect(x + i * w / 192, top, w / 192 + 0.3, Math.max(1, bottom - top));
      }
      const pos = live ? wrap(frame[4] - frame[2] * frame[5]) : frame[2];
      const radius = frame[3] * (live ? frame[5] : 1);
      ctx.fillStyle = hexToRgba(palette.accent, 0.13);
      for (const shift of live ? [-1, 0, 1] : [0]) {
        const lo = Math.max(0, pos + shift - radius);
        const hi = Math.min(1, pos + shift + radius);
        if (hi > lo) ctx.fillRect(x + lo * w, y, (hi - lo) * w, h);
      }
      ctx.fillStyle = palette.accentSoft;
      ctx.fillRect(x + pos * w, y, 1, h);
      if (live) {
        ctx.fillStyle = "#f8f8f8";
        ctx.fillRect(x + frame[4] * w, y, 1.5, h);
      }
      if (gain > 1) {
        ctx.font = `600 8px ${MONO_FONT}`;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        const label = `\xD7${gain}`;
        ctx.fillStyle = palette.oledBg;
        ctx.fillRect(x, y, ctx.measureText(label).width + 4, 10);
        ctx.fillStyle = palette.mutedText;
        ctx.fillText(label, x + 2, y + 1);
      }
    }
    for (let i = 0; i < frame[1]; i++) {
      const pos = frame[208 + 3 * i];
      if (pos < 0) continue;
      const progress = frame[209 + 3 * i];
      const amp = frame[210 + 3 * i];
      if (!osc) {
        const span = frame[672 + i];
        if (span) {
          const start = wrap(pos - progress * span);
          const end = start + span;
          ctx.fillStyle = hexToRgba(palette.accent, 0.14 + 0.2 * amp);
          for (const shift of [-1, 0, 1]) {
            const left = Math.max(0, Math.min(start, end) + shift);
            const right = Math.min(1, Math.max(start, end) + shift);
            if (right > left) ctx.fillRect(x + left * w, mid - 3, (right - left) * w, 6);
          }
        }
      }
      const px = osc ? wrap(reverse ? -pos : pos) / Math.max(cycles, 1e-9) : pos;
      if (px > 1) continue;
      const dotY = osc ? yAt(carrier(pos)) : mid;
      ctx.fillStyle = palette.accentSoft;
      ctx.beginPath();
      ctx.arc(x + px * w, dotY, 1.3 + 1.8 * amp, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  function drawPulvisStudioChassisAndOled(panel, ctx, palette) {
    const px = panel.pixelX;
    const py = panel.pixelY;
    const w = panel.width;
    const h = panel.height;
    const lang = panel.uiLanguage || getPulvisLanguage();
    const modName = panel.jsonName || "";
    const engine = panel.parentSystem.csoundEngine;
    const tr = (en, zh, ru) => localize({ en, zh, ru }, lang);
    const running = engine.state === "running" && !engine.isRecompiling;
    const data = running && engine.getScopeBuffer(panel.moduleId + ":display");
    const frame = data?.[0] === 1 ? data : null;
    const winIdx = frame ? frame[7] : Math.round(readPanelVal(panel, 7));
    ctx.save();
    const theme = getCurrentTheme();
    const baseSurface = panel.customColor || theme.isLcd && theme.getSurfaceColor() || "#15181e";
    ctx.fillStyle = darkenHex(baseSurface, 0.72);
    fillRoundedPath(ctx, px, py, w, h, 8);
    const grad = ctx.createLinearGradient(px, py, px, py + h);
    grad.addColorStop(0, hexToRgba(palette.chassisTop, 0.94));
    grad.addColorStop(1, hexToRgba(palette.chassisBottom, 0.98));
    ctx.fillStyle = grad;
    fillRoundedPath(ctx, px, py, w, h, 8);
    ctx.fillStyle = palette.headerBg;
    fillRoundedPath(ctx, px + 1, py + 1, w - 2, 26, [7, 7, 0, 0]);
    ctx.strokeStyle = palette.chassisBevel;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 9, py + 1.5);
    ctx.lineTo(px + w - 9, py + 1.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.beginPath();
    ctx.moveTo(px + 1, py + 27.5);
    ctx.lineTo(px + w - 1, py + 27.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + 15, py + 14.5, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(palette.accent, 0.16);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + 15, py + 14.5, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();
    ctx.fillStyle = palette.titleText;
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(panel.title, px + 26, py + 15, w - 40);
    const fft = Boolean(panel.pulvisFft);
    const ox = px + 10;
    const oy = py + 32;
    const ow = w - 20;
    const oh = 58;
    ctx.fillStyle = palette.oledBg;
    fillRoundedPath(ctx, ox, oy, ow, oh, 6);
    const oledShade = ctx.createLinearGradient(ox, oy, ox, oy + 12);
    oledShade.addColorStop(0, "rgba(0, 0, 0, 0.42)");
    oledShade.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = oledShade;
    fillRoundedPath(ctx, ox + 1, oy + 1, ow - 2, 12, [5, 5, 0, 0]);
    ctx.strokeStyle = palette.oledBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, ox + 0.5, oy + 0.5, ow - 1, oh - 1, 6);
    const envX = ox + ow - 134;
    ctx.strokeStyle = palette.oledGrid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = ox + 36; gx < envX - 8; gx += 36) {
      ctx.moveTo(gx + 0.5, oy + 5);
      ctx.lineTo(gx + 0.5, oy + oh - 5);
    }
    ctx.moveTo(ox + 8, Math.round(oy + 20 + (oh - 26) / 2) + 0.5);
    ctx.lineTo(envX - 10, Math.round(oy + 20 + (oh - 26) / 2) + 0.5);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.moveTo(envX - 6.5, oy + 7);
    ctx.lineTo(envX - 6.5, oy + oh - 7);
    ctx.stroke();
    const scopeX = ox + 10;
    const scopeY = oy + 20;
    const scopeW = envX - scopeX - 14;
    const scopeH = oh - 26;
    const activeSlot = Math.max(1, Math.min(8, Math.round(readPanelVal(panel, 14, 1))));
    const slotsMap = engine.grainSamples.slots;
    const activeEntry = slotsMap.get(activeSlot);
    const isSample = modName === "GrainSample";
    const oledHover = panel._pulvisOledHover || null;
    if (isSample) {
      const slotW = 19;
      const slotGap = 2;
      for (let s = 1; s <= 8; s++) {
        const sx = scopeX + (s - 1) * (slotW + slotGap);
        const sy = oy + 4;
        const isSel = s === activeSlot;
        const isLoaded = Boolean(slotsMap?.get?.(s));
        const isHovered = oledHover === `slot-${s}`;
        ctx.fillStyle = isSel ? hexToRgba(palette.accent, 0.24) : isHovered ? "#1e2430" : isLoaded ? "#172220" : "#161a22";
        fillRoundedPath(ctx, sx, sy, slotW, 13, 2.5);
        ctx.strokeStyle = isSel ? palette.accent : isHovered ? hexToRgba(palette.accent, 0.72) : isLoaded ? "#49997b" : "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = isSel ? 1.2 : 0.9;
        strokeRoundedPath(ctx, sx + 0.5, sy + 0.5, slotW - 1, 12, 2.5);
        ctx.fillStyle = isSel ? "#f4f7fa" : isLoaded ? "#86cfa8" : isHovered ? "#cbd5e1" : "#8590a2";
        ctx.font = `600 9px ${MONO_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`#${s}`, sx + slotW / 2, sy + 6.8);
      }
      ctx.font = `500 9.5px ${UI_FONT}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = activeEntry ? palette.valueText : palette.mutedText;
      const sampleInfo = frame && frame[659] === activeSlot && activeEntry ? `${activeEntry.name} \xB7 ${frame[657].toFixed(2)}s \xB7 ${(frame[658] / 1e3).toFixed(1)} kHz` : activeEntry?.name || tr("Empty", "\u7A7A\u69FD", "\u041F\u0443\u0441\u0442\u043E");
      ctx.fillText(sampleInfo, scopeX + scopeW, oy + 11, scopeW - 172);
    } else {
      const isOsc = modName === "GrainOsc";
      const source = isOsc ? formatPulvisKnobValue(frame ? { csoundName: "Wave", value: frame[659] } : panel.pulvisControls.get("Wave"), panel) : frame ? frame[11] ? tr("Snapshot", "\u5FEB\u7167", "\u0421\u043D\u0438\u043C\u043E\u043A") : tr("Live", "\u5B9E\u65F6", "\u0412\u0445\u043E\u0434") : panel.pulvisControls.get("Source").currentItem;
      ctx.font = `600 10px ${UI_FONT}`;
      ctx.fillStyle = oledHover === "source" ? "#ffffff" : palette.accentSoft;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const pitch = frame && pitchToNoteAndHz(frame[10]);
      const oscHarmonics = frame && frame[659] ? frame[664] > 0 ? Math.round(frame[664]) : [24, 12, 6, 3, 1][frame[660]] ?? 1 : 1;
      const harmonics = isOsc && frame && !validTableId(frame[659]) ? ` \xB7 ${oscHarmonics}H` : "";
      const detail = isOsc && frame ? ` \xB7 ${pitch.note} ${pitch.hz}${harmonics}` : "";
      ctx.fillText(source + detail, scopeX, oy + 11, scopeW * 0.56);
      if (frame) {
        const state = frame[9] >= 0.5 ? tr("Hold", "\u9501\u5B9A", "\u0423\u0434\u0435\u0440\u0436.") : isOsc ? tr("Warp", "\u626D\u66F2", "\u0418\u0437\u0433\u0438\u0431") : frame[11] ? tr("Position", "\u4F4D\u7F6E", "\u041F\u043E\u0437\u0438\u0446\u0438\u044F") : tr("Record", "\u5F55\u5165", "\u0417\u0430\u043F\u0438\u0441\u044C");
        ctx.textAlign = "right";
        ctx.fillText(
          `${state} \xB7 ${Math.round(frame[2] * 100)}% ${frame[8] ? "\u25C0" : "\u25B6"}`,
          scopeX + scopeW,
          oy + 11,
          scopeW * 0.44
        );
      }
    }
    if (isSample && !activeEntry) {
      const btnW = 160;
      const btnX = scopeX + Math.round((scopeW - btnW) / 2);
      const label = tr("Open WAV\u2026", "\u5BFC\u5165 WAV\u2026", "\u041E\u0442\u043A\u0440\u044B\u0442\u044C WAV\u2026");
      ctx.fillStyle = oledHover === "open-wav" ? hexToRgba(palette.accent, 0.2) : "#1b2029";
      fillRoundedPath(ctx, btnX, scopeY + 6, btnW, 20, 4);
      ctx.strokeStyle = oledHover === "open-wav" ? palette.accent : "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1;
      strokeRoundedPath(ctx, btnX + 0.5, scopeY + 6.5, btnW - 1, 19, 4);
      ctx.fillStyle = oledHover === "open-wav" ? "#ffffff" : palette.accentSoft;
      ctx.font = `600 9.5px ${UI_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, btnX + btnW / 2, scopeY + 16.5, btnW - 12);
    } else {
      const slotReady = !isSample || activeEntry && frame?.[659] === activeSlot;
      const bins = frame && fft && slotReady && engine.getScopeBuffer(panel.moduleId + ":spectrum");
      if (fft && bins?.length > 1) {
        drawSpectrum(ctx, bins, frame[12], scopeX, scopeY, scopeW, scopeH, palette);
      } else if (!fft && frame?.[6] && slotReady) {
        drawSource(ctx, frame, engine.getScopeBuffer(panel.moduleId), modName, scopeX, scopeY, scopeW, scopeH, palette);
      } else {
        const status = !running ? engine.state === "error" ? tr("Csound error", "Csound \u9519\u8BEF", "\u041E\u0448\u0438\u0431\u043A\u0430 Csound") : tr("Csound stopped", "Csound \u5DF2\u505C\u6B62", "Csound \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D") : frame && !frame[6] ? tr("No snapshot captured", "\u5C1A\u672A\u6355\u6349\u5FEB\u7167", "\u041D\u0435\u0442 \u0441\u043D\u0438\u043C\u043A\u0430") : tr("Waiting for Csound", "\u7B49\u5F85\u8BFB\u53D6 Csound", "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 Csound");
        ctx.fillStyle = palette.mutedText;
        ctx.font = `500 10px ${UI_FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(status, scopeX + scopeW / 2, scopeY + scopeH / 2);
      }
    }
    const winNames = lang === "zh" ? ["\u6C49\u5B81\u7A97", "\u4E09\u89D2\u7A97", "\u5E03\u83B1\u514B\u66FC"] : lang === "ru" ? ["\u0425\u0430\u043D\u043D", "\u0422\u0440\u0435\u0443\u0433.", "\u0411\u043B\u044D\u043A\u043C\u0430\u043D"] : ["Hann", "Triangle", "Blackman"];
    const ew = 122;
    const eh = 27;
    const ex = envX + 2;
    const ey = oy + 20;
    ctx.fillStyle = oledHover === "window" ? palette.accentSoft : palette.mutedText;
    ctx.font = `600 9px ${UI_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(winNames[winIdx], ex, oy + 11, 56);
    ctx.fillStyle = palette.accentSoft;
    ctx.font = `600 9px ${MONO_FONT}`;
    ctx.textAlign = "right";
    const densityKnob = panel.pulvisControls.get("Density")?.getValue?.() ?? panel.pulvisControls.get("Density")?.value ?? 0;
    const tempoDivision = TEMPO_DIVISIONS[panel.pulvisSync || 0];
    const bpm = panel.parentSystem.getBPM?.() || 120;
    const previewDensity = densityKnob > 0 && tempoDivision ? bpm * tempoDivision / 60 : densityKnob;
    const density = frame ? frame[662] : previewDensity;
    const sizeMs = frame ? frame[663] : panel.pulvisControls.get("Size")?.getValue?.() ?? panel.pulvisControls.get("Size")?.value ?? 80;
    const intervalMs = density > 0 ? 1e3 / density : Infinity;
    const formatMs = (value) => Math.round(value * 10) / 10;
    const intervalLabel = Number.isFinite(intervalMs) ? formatMs(intervalMs) : "\u2014";
    ctx.fillText(`${intervalLabel} / ${formatMs(sizeMs)} ms`, ex + ew, oy + 11, 69);
    drawGrainWindows(ctx, frame, winIdx, intervalMs, sizeMs, ex, ey, ew, eh, palette);
    [px + 10, px + 254].forEach((deckX, deckIdx) => {
      const deckY = py + 96;
      const deckW = 236;
      const deckH = 166;
      ctx.fillStyle = palette.deckBg;
      fillRoundedPath(ctx, deckX, deckY, deckW, deckH, 6);
      ctx.fillStyle = palette.deckHeaderBg;
      fillRoundedPath(ctx, deckX + 1, deckY + 1, deckW - 2, 19, [5, 5, 0, 0]);
      ctx.fillStyle = hexToRgba(palette.accent, 0.78);
      fillRoundedPath(ctx, deckX + 6, deckY + 5, 2.5, 11, 1.2);
      ctx.strokeStyle = palette.deckBorder;
      ctx.lineWidth = 1;
      strokeRoundedPath(ctx, deckX + 0.5, deckY + 0.5, deckW - 1, deckH - 1, 6);
      ctx.strokeStyle = palette.divider;
      ctx.beginPath();
      ctx.moveTo(deckX + 8, py + 115.5);
      ctx.lineTo(deckX + deckW - 8, py + 115.5);
      if (modName === "GrainOsc" && deckIdx === 1) {
        ctx.moveTo(deckX + 8, py + 188.5);
        ctx.lineTo(deckX + deckW - 8, py + 188.5);
      } else {
        ctx.moveTo(deckX + 8, py + 163.5);
        ctx.lineTo(deckX + deckW - 8, py + 163.5);
        ctx.moveTo(deckX + 8, py + 211.5);
        ctx.lineTo(deckX + deckW - 8, py + 211.5);
      }
      ctx.stroke();
    });
    ctx.fillStyle = palette.footerBg;
    fillRoundedPath(ctx, px + 10, py + 266, w - 20, 28, 5);
    ctx.strokeStyle = palette.deckBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, px + 10.5, py + 266.5, w - 21, 27, 5);
    ctx.strokeStyle = palette.chassisBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, px + 0.5, py + 0.5, w - 1, h - 1, 8);
    ctx.restore();
  }
  function drawTextLabel(ctx) {
    const panel = this.parent;
    const palette = getPulvisPalette(panel);
    const idNum = Number(this.id);
    ctx.save();
    if (idNum === 900 || idNum === 901) {
      ctx.restore();
      return;
    }
    if (idNum >= 910 && idNum <= 919) {
      ctx.fillStyle = palette.sectionText;
      ctx.font = `600 10px ${UI_FONT}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const cleanTitle = String(this.text || "").replace(/^0?[1-9]\s*[·•.]\s*/, "");
      ctx.fillText(cleanTitle, this.x + 5, panel.pixelY + 106.5, 214);
      ctx.restore();
      return;
    }
    if (idNum === 932) {
      ctx.fillStyle = palette.mutedText;
      ctx.font = `600 9.5px ${UI_FONT}`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(this.text, panel.pixelX + 402, panel.pixelY + 280.5, 230);
      ctx.restore();
      return;
    }
    if (idNum >= 600) {
      ctx.fillStyle = palette.titleText;
      ctx.font = `600 10px ${UI_FONT}`;
      ctx.textBaseline = "middle";
      if (idNum === 701) {
        ctx.textAlign = "right";
        ctx.fillText(this.text, panel.pixelX + 418, panel.pixelY + 280.5, 16);
      } else if (idNum === 702) {
        ctx.textAlign = "right";
        ctx.fillText(this.text, panel.pixelX + 460, panel.pixelY + 280.5, 16);
      } else {
        ctx.textAlign = "left";
        ctx.fillText(this.text, panel.pixelX + 20, panel.pixelY + 280.5, 76);
      }
      ctx.restore();
      return;
    }
    const maxW = panel.jsonName === "GrainFreeze" && idNum === 316 ? 136 : 68;
    ctx.font = `600 9.8px ${UI_FONT}`;
    ctx.fillStyle = palette.labelText;
    ctx.textAlign = this.align || "left";
    ctx.textBaseline = this.baseline || "top";
    ctx.fillText(this.text, this.x, this.y - 1, maxW);
    ctx.restore();
  }
  function drawInput(ctx) {
    const panel = this.parentModule || this.parent;
    const palette = getPulvisPalette(panel);
    const center = this.center;
    const isAudio = this.type === "audio";
    const r = isAudio ? 6 : 5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, r, 0, Math.PI * 2);
    ctx.fillStyle = isAudio ? hexToRgba(palette.accent, 0.16) : "#0e1116";
    ctx.fill();
    ctx.strokeStyle = this.connected || isAudio ? palette.accent : "rgba(182, 192, 206, 0.36)";
    ctx.lineWidth = isAudio ? 1.5 : 1.15;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(center.x, center.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = this.connected ? palette.accent : "#06080c";
    ctx.fill();
    ctx.restore();
  }
  function drawOutput(ctx) {
    const panel = this.parentModule || this.parent;
    const palette = getPulvisPalette(panel);
    const center = this.center;
    const sz = 11.5;
    ctx.save();
    ctx.fillStyle = hexToRgba(palette.accent, 0.18);
    fillRoundedPath(ctx, center.x - sz / 2, center.y - sz / 2, sz, sz, 3);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.4;
    strokeRoundedPath(ctx, center.x - sz / 2, center.y - sz / 2, sz, sz, 3);
    ctx.beginPath();
    ctx.arc(center.x, center.y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = this.connected ? "#f8fafc" : "#080b10";
    ctx.fill();
    ctx.restore();
  }
  function drawButtonIncDec(ctx) {
    const palette = getPulvisPalette(this.parent);
    const h = this.height;
    ctx.save();
    ctx.fillStyle = this.isPressed ? palette.controlBgActive : this.isHovered ? palette.controlBgHover : palette.controlBg;
    fillRoundedPath(ctx, this.x, this.y, this.width, h, 3.5);
    ctx.strokeStyle = this.isHovered ? palette.pillBorderActive : palette.controlBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, this.x + 0.5, this.y + 0.5, this.width - 1, h - 1, 3.5);
    const arrowColX = this.x + this.width - 11;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(arrowColX + 0.5, this.y + 2.5);
    ctx.lineTo(arrowColX + 0.5, this.y + h - 2.5);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.x + 2, this.y, this.width - 13, h);
    ctx.clip();
    ctx.fillStyle = palette.titleText;
    ctx.font = `600 10px ${UI_FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(this.currentItem ?? "", this.x + 4, this.y + h / 2 + 0.3, this.width - 16);
    ctx.restore();
    const ax = arrowColX + 3;
    ctx.fillStyle = palette.mutedText;
    ctx.beginPath();
    ctx.moveTo(ax + 2.5, this.y + 3.5);
    ctx.lineTo(ax + 5, this.y + 6.8);
    ctx.lineTo(ax, this.y + 6.8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ax, this.y + 9.2);
    ctx.lineTo(ax + 5, this.y + 9.2);
    ctx.lineTo(ax + 2.5, this.y + 12.5);
    ctx.closePath();
    ctx.fill();
    if (this.items?.length > 1) {
      const segW = (this.width - 11) / this.items.length;
      ctx.fillStyle = hexToRgba(palette.sectionAccent, 0.85);
      fillRoundedPath(ctx, this.x + this.currentIndex * segW + 1.5, this.y + h - 2, Math.max(4, segW - 3), 1.6, 0.8);
    }
    ctx.restore();
  }
  function drawButtonText(ctx) {
    const palette = getPulvisPalette(this.parent);
    const by = this.y;
    const bh = this.height;
    ctx.save();
    ctx.fillStyle = this.isActive || this.isPressed ? palette.controlBgActive : this.isHovered ? palette.controlBgHover : palette.controlBg;
    fillRoundedPath(ctx, this.x, by, this.width, bh, 4);
    ctx.strokeStyle = this.isActive || this.isHovered ? palette.sectionAccent : hexToRgba(palette.sectionAccent, 0.55);
    ctx.lineWidth = 1.1;
    strokeRoundedPath(ctx, this.x + 0.5, by + 0.5, this.width - 1, bh - 1, 4);
    const rawText = this.text || "";
    const btnText = rawText === "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0441\u043D\u0438\u043C\u043E\u043A" ? "\u0421\u043D\u0438\u043C\u043E\u043A" : rawText === "Capture snapshot" ? "Capture" : rawText;
    const innerW = this.width - 8;
    ctx.font = `600 10px ${UI_FONT}`;
    ctx.fillStyle = "#f1f5f9";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(btnText, this.x + this.width / 2, by + bh / 2 + 0.3, innerW);
    ctx.restore();
  }
  function drawKnob(ctx) {
    const panel = this.parent;
    const palette = getPulvisPalette(panel);
    const r = this.width / 2;
    const cx = this.x + r;
    const cy = this.y + r;
    const span = Math.max(1e-9, this.max - this.min);
    const norm = Math.max(0, Math.min(1, (this.value - this.min) / span));
    const active = this.isHovered || this.isDragging;
    ctx.save();
    const noCv = this.csoundName === "Seed";
    const pillX = this.x + this.width + 2;
    const pillY = this.y + 2.5;
    const pillW = noCv ? 42 : 31;
    const pillH = 15;
    ctx.fillStyle = palette.pillBg;
    fillRoundedPath(ctx, pillX, pillY, pillW, pillH, 3);
    ctx.strokeStyle = active ? palette.pillBorderActive : palette.pillBorder;
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, pillX + 0.5, pillY + 0.5, pillW - 1, pillH - 1, 3);
    const shortText = formatPulvisKnobValue(this, panel, false);
    ctx.fillStyle = active ? palette.accentSoft : palette.valueText;
    ctx.font = `600 9.5px ${MONO_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(shortText, pillX + pillW / 2, pillY + pillH / 2 + 0.4, pillW - 3);
    const aStart = -Math.PI * 1.25;
    const aEnd = aStart + Math.PI * 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 0.5, aStart, aEnd);
    ctx.strokeStyle = palette.knobTrack;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.stroke();
    const aVal = aStart + norm * Math.PI * 1.5;
    const aOrigin = this.min < 0 && this.max > 0 ? aStart + (0 - this.min) / span * Math.PI * 1.5 : aStart;
    if (Math.abs(aVal - aOrigin) > 0.03) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + 0.5, Math.min(aOrigin, aVal), Math.max(aOrigin, aVal));
      ctx.strokeStyle = palette.knobArc;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    if (this.showZeroIndicator) {
      const isZero = Math.abs(this.value) < 0.5;
      const zx = cx + Math.cos(aOrigin) * (r + 0.5);
      const zy = cy + Math.sin(aOrigin) * (r + 0.5);
      ctx.beginPath();
      ctx.arc(zx, zy, isZero ? 1.8 : 1.3, 0, Math.PI * 2);
      ctx.fillStyle = isZero ? palette.accentSoft : "rgba(255, 255, 255, 0.28)";
      ctx.fill();
    }
    const capGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    capGrad.addColorStop(0, palette.knobCapTop);
    capGrad.addColorStop(1, palette.knobCapBottom);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.fillStyle = capGrad;
    ctx.fill();
    ctx.strokeStyle = active ? palette.accent : "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1;
    ctx.stroke();
    const needleAngle = aVal + Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAngle);
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, -r + 2.4);
    ctx.strokeStyle = palette.knobNeedle;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  function drawTooltip(ctx) {
    const palette = getPulvisPalette(this.parent);
    const valueText = formatPulvisKnobValue(this, this.parent, true);
    ctx.save();
    ctx.font = `600 11px ${UI_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const padding = 9;
    const h = 23;
    const w = ctx.measureText(valueText).width + padding * 2;
    const tx = this.x + this.width / 2;
    const ty = this.y - h - 8;
    ctx.fillStyle = "rgba(15, 18, 24, 0.96)";
    fillRoundedPath(ctx, tx - w / 2, ty, w, h, 5);
    ctx.strokeStyle = hexToRgba(palette.accent, 0.65);
    ctx.lineWidth = 1;
    strokeRoundedPath(ctx, tx - w / 2 + 0.5, ty + 0.5, w - 1, h - 1, 5);
    ctx.fillStyle = "#f1f5f9";
    ctx.fillText(valueText, tx, ty + h / 2 + 0.3);
    ctx.restore();
  }
  function selectPulvisWav(system, slot, expectedHash = null) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".wav,audio/wav,audio/wave,audio/x-wav";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        await system.csoundEngine.loadGrainSample(
          slot,
          file,
          expectedHash ? { expectedHash } : void 0
        );
        const bank = system.csoundEngine.grainSamples;
        const entry = bank.slots.get(slot) || bank.pendingSlots?.get(slot);
        if (expectedHash) bank.missingSlots = bank.missingSlots.filter((item) => item.slot !== slot);
        system.showNotification(localizePulvis({
          en: entry?.pendingUntilStopped ? `${expectedHash ? "Original WAV restored" : "WAV checked"} for slot ${slot}. Stop playback to apply it${entry.persisted ? ". It is saved on this device." : ". It is available until the app closes."}` : expectedHash ? `Restored the original WAV for slot ${slot}${entry.persisted ? " and saved it on this device." : "; it is available until the app closes."}` : `Loaded ${file.name} into slot ${slot}${entry?.persisted ? ". Saved on this device." : ". Available until the app closes."}`,
          zh: entry?.pendingUntilStopped ? `\u91C7\u6837\u69FD ${slot} \u7684${expectedHash ? "\u539F WAV \u5DF2\u5339\u914D" : "WAV \u5DF2\u9A8C\u8BC1"}\uFF0C\u505C\u6B62\u64AD\u653E\u540E\u751F\u6548${entry.persisted ? "\uFF0C\u6587\u4EF6\u5DF2\u4FDD\u5B58\u5728\u6B64\u8BBE\u5907\u3002" : "\uFF0C\u6587\u4EF6\u4EC5\u5728\u672C\u6B21\u5E94\u7528\u8FD0\u884C\u671F\u95F4\u53EF\u7528\u3002"}` : expectedHash ? `\u5DF2\u6062\u590D\u91C7\u6837\u69FD ${slot} \u7684\u539F WAV${entry?.persisted ? "\uFF0C\u5E76\u4FDD\u5B58\u5728\u6B64\u8BBE\u5907\u3002" : "\uFF1B\u6587\u4EF6\u4EC5\u5728\u672C\u6B21\u5E94\u7528\u8FD0\u884C\u671F\u95F4\u53EF\u7528\u3002"}` : `\u5DF2\u5C06 ${file.name} \u5BFC\u5165\u91C7\u6837\u69FD ${slot}${entry?.persisted ? "\uFF0C\u5DF2\u4FDD\u5B58\u5728\u6B64\u8BBE\u5907\u3002" : "\uFF0C\u4EC5\u5728\u672C\u6B21\u5E94\u7528\u8FD0\u884C\u671F\u95F4\u53EF\u7528\u3002"}`,
          ru: entry?.pendingUntilStopped ? `${expectedHash ? "\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0439 WAV \u0434\u043B\u044F \u0441\u043B\u043E\u0442\u0430 " + slot + " \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D" : "\u0424\u0430\u0439\u043B \u0434\u043B\u044F \u0441\u043B\u043E\u0442\u0430 " + slot + " \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D"}. \u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C \u0435\u0433\u043E${entry.persisted ? ". \u0424\u0430\u0439\u043B \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435." : ". \u0424\u0430\u0439\u043B \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u0434\u043E \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F."}` : expectedHash ? `\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0439 WAV \u0434\u043B\u044F \u0441\u043B\u043E\u0442\u0430 ${slot} \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D${entry?.persisted ? " \u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435." : "; \u043E\u043D \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u0434\u043E \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F."}` : `${file.name} \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D \u0432 \u0441\u043B\u043E\u0442 ${slot}${entry?.persisted ? ". \u0421\u043E\u0445\u0440\u0430\u043D\u0451\u043D \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435." : ". \u0414\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u0434\u043E \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F."}`
        }));
      } catch (error) {
        system.showNotification(error.message);
      }
    };
    input.click();
  }
  var drawControl = {
    Knob: drawKnob,
    TextLabel: drawTextLabel,
    ButtonIncDec: drawButtonIncDec,
    ButtonText: drawButtonText,
    Input: drawInput,
    Output: drawOutput,
    Line() {
    }
  };
  function hitTestOled(panel, x, y) {
    const relX = x - panel.pixelX, relY = y - panel.pixelY;
    if (relX < 10 || relX > 490 || relY < 32 || relY > 90) return null;
    const controls = panel.pulvisControls;
    if (relX >= 356) return "window";
    if (relY < 52) {
      if (controls.has("Slot")) {
        const slotX = relX - 20;
        if (relY >= 36 && relY <= 49 && slotX >= 0 && slotX < 168 && slotX % 21 < 19) {
          return `slot-${Math.floor(slotX / 21) + 1}`;
        }
      } else if (relX < 200) return "source";
    } else if (relX >= 20 && relX <= 342) {
      const slot = getPulvisSlotNumber(panel);
      if (slot && !panel.parentSystem?.csoundEngine?.grainSamples?.slots?.has(slot)) {
        if (relY >= 58 && relY <= 78 && relX >= 101 && relX <= 261) return "open-wav";
      } else if (!panel.pulvisFft) return "waveform";
    }
    return null;
  }
  function attachPulvisPanelInteraction(panel) {
    if (!panel || panel.__pulvisMouseInteraction || typeof panel.handleMouseMove !== "function") return;
    panel.__pulvisMouseInteraction = true;
    const handleMouseMove = panel.handleMouseMove.bind(panel);
    panel.handleMouseMove = (x, y, ...args) => {
      const previous = panel.components?.map((comp) => (comp.isHovered ? 1 : 0) | (comp.showTooltip ? 2 : 0)) || [];
      const previousOled = panel._pulvisOledHover || null;
      const result = handleMouseMove(x, y, ...args);
      panel._pulvisOledHover = hitTestOled(panel, x, y);
      if (panel._pulvisOledHover !== previousOled || panel.components?.some((comp, i) => ((comp.isHovered ? 1 : 0) | (comp.showTooltip ? 2 : 0)) !== previous[i])) {
        panel.setDirty?.(true);
      }
      return result;
    };
  }
  function getDisplayInteraction(panel, x, y) {
    const relX = x - panel.pixelX, relY = y - panel.pixelY;
    if (panel.parentSystem?.locked) return null;
    if (relX < 10 || relX > 490 || relY < 32 || relY > 90) return null;
    const controls = panel.pulvisControls;
    if (relX >= 356) {
      const selector = controls.get("Window");
      if (!selector?.items?.length) return null;
      return { activate: () => cycleDisplayControl(panel, selector, selector.items.length) };
    } else if (relY < 52) {
      if (controls.has("Slot")) {
        const slotX = relX - 20;
        if (relY >= 36 && relY <= 49 && slotX >= 0 && slotX < 168 && slotX % 21 < 19) {
          const slot = controls.get("Slot");
          if (!slot) return null;
          return { activate: () => setPulvisSlotNumber(panel, slot, Math.floor(slotX / 21) + 1) };
        }
      } else if (relX < 200) {
        const selector = controls.get("Wave") || controls.get("Source");
        if (!selector) return null;
        return { activate: () => cycleDisplayControl(panel, selector, controls.has("Wave") ? 4 : 2) };
      }
    } else if (relY >= 52 && relX >= 20 && relX <= 342) {
      const system = panel.parentSystem;
      const slot = getPulvisSlotNumber(panel);
      const slots = system?.csoundEngine?.grainSamples?.slots;
      if (slot && !slots?.has?.(slot)) {
        if (relY >= 58 && relY <= 78 && relX >= 101 && relX <= 261) {
          return { activate: () => selectPulvisWav(system, slot) };
        }
      } else if (!panel.pulvisFft && (controls.has("Position") || controls.has("PhaseWarp"))) {
        return { waveform: true };
      }
    }
    return null;
  }
  function setDisplayWaveformPosition(panel, worldX) {
    const controls = panel.pulvisControls;
    const system = panel.parentSystem;
    const knob = controls.get("Position") || controls.get("PhaseWarp");
    if (!knob) return false;
    const pos = Math.max(0, Math.min(1, (worldX - panel.pixelX - 20) / (panel.width - 178)));
    const frame = system?.csoundEngine?.state === "running" && system.csoundEngine.getScopeBuffer?.(panel.moduleId + ":display");
    let value = pos;
    if (panel.jsonName === "GrainFreeze" && frame?.[5] > 0) {
      const age = (frame[4] - pos + 1) % 1;
      value = Math.min(1, age / frame[5]);
    }
    if (!editControl(panel, knob, Math.round(127 * value))) return false;
    panel.setDirty?.(true);
    return true;
  }
  function beginPulvisPanelDrag(panel, startX, startY, system, startPanelDrag) {
    const existingDrag = startPanelDrag(startX, startY, system);
    if (existingDrag && typeof existingDrag.handleDrag === "function") return existingDrag;
    const grid = system?.grid;
    if (!grid || typeof grid.snapToGrid !== "function" || typeof panel.handlePanelDrag !== "function") {
      return existingDrag;
    }
    const snapped = grid.snapToGrid(startX, startY);
    if (!snapped || !Number.isFinite(panel.gridX) || !Number.isFinite(panel.gridY)) return existingDrag;
    panel._dragStartGridX = panel.gridX;
    panel._dragStartGridY = panel.gridY;
    panel.isDragging = true;
    panel.dragOffsetGridX = snapped.gridX - panel.gridX;
    panel.dragOffsetGridY = snapped.gridY - panel.gridY;
    return {
      type: "drag",
      module: panel,
      handleDrag: (worldX, worldY) => panel.handlePanelDrag(worldX, worldY, system),
      endDrag: () => {
        panel.isDragging = false;
      }
    };
  }
  function createDisplayWaveformGesture(panel, startX, startY, system, startPanelDrag) {
    let moved = false;
    const panelDrag = beginPulvisPanelDrag(panel, startX, startY, system, startPanelDrag);
    return {
      type: "drag",
      module: panel,
      handleDrag(worldX, worldY) {
        const zoom = Math.max(0.25, Number(system?.scale) || 1);
        const deltaX = worldX - startX;
        const deltaY = worldY - startY;
        if (Math.hypot(deltaX, deltaY) < 6 / zoom) return;
        moved = true;
        panelDrag?.handleDrag?.(worldX, worldY);
      },
      endDrag() {
        panelDrag?.endDrag?.();
        if (!moved) setDisplayWaveformPosition(panel, startX);
      }
    };
  }
  function createDisplayClickGesture(panel, interaction, startX, startY, system, startPanelDrag) {
    let moved = false;
    const panelDrag = beginPulvisPanelDrag(panel, startX, startY, system, startPanelDrag);
    return {
      // Start through the stock panel API on pointer-down. The movement
      // threshold only decides whether the release also activates the click.
      type: "drag",
      module: panel,
      handleDrag(worldX, worldY) {
        const zoom = Math.max(0.25, Number(system?.scale) || 1);
        if (Math.hypot(worldX - startX, worldY - startY) < 6 / zoom) return;
        moved = true;
        panelDrag?.handleDrag?.(worldX, worldY);
      },
      endDrag() {
        panelDrag?.endDrag?.();
        if (!moved) interaction.activate();
        panel.setDirty(true);
      }
    };
  }
  function attachPulvisPanelDrag(panel) {
    if (!panel || panel.__pulvisDragGestureRuntime || typeof panel.startDrag !== "function") return false;
    const startDrag = panel.__pulvisOriginalStartDrag || panel.startDrag.bind(panel);
    panel.__pulvisOriginalStartDrag = startDrag;
    panel.__pulvisDragGestureRuntime = true;
    panel.startDrag = (x, y, system) => {
      const interaction = getDisplayInteraction(panel, x, y);
      if (!interaction) return startDrag(x, y, system);
      if (interaction.waveform) return createDisplayWaveformGesture(panel, x, y, system, startDrag);
      return createDisplayClickGesture(panel, interaction, x, y, system, startDrag);
    };
    return true;
  }
  function openPulvisNumericInput(panel, comp, spec) {
    const system = panel?.parentSystem;
    const canvas = system?.canvas;
    if (!canvas || typeof document === "undefined") return;
    document.getElementById("pulvis-inline-input")?.remove();
    const rect = canvas.getBoundingClientRect();
    const scale = Number(system.scale) || 1;
    const input = document.createElement("input");
    input.id = "pulvis-inline-input";
    input.type = "number";
    input.step = ["Wave", "Seed", "Pan"].includes(spec.csoundName) ? "1" : "0.1";
    input.min = String(comp.min);
    input.max = String(comp.max);
    input.value = String(Math.round(comp.value * 100) / 100);
    Object.assign(input.style, {
      position: "fixed",
      left: `${Math.round(rect.left + (comp.x + comp.width + 2) * scale + (system.offsetX || 0))}px`,
      top: `${Math.round(rect.top + (comp.y + 1) * scale + (system.offsetY || 0))}px`,
      width: "62px",
      height: "20px",
      padding: "0 4px",
      fontSize: "11px",
      fontFamily: MONO_FONT,
      color: "#f8fafc",
      background: "#11151c",
      border: "1px solid #60a5fa",
      borderRadius: "4px",
      outline: "none",
      zIndex: "20000",
      boxShadow: "0 4px 12px rgba(0,0,0,0.6)"
    });
    const commit = () => {
      const value = Number(input.value);
      if (Number.isFinite(value)) {
        const clamped = Math.max(comp.min, Math.min(comp.max, value));
        editControl(panel, comp, ["Wave", "Slot", "Seed"].includes(spec.csoundName) ? Math.round(clamped) : clamped);
        panel.setDirty(true);
        system.forceRedraw?.();
      }
      input.remove();
    };
    input.onkeydown = (event) => {
      event.stopPropagation();
      if (event.key === "Enter") commit();
      else if (event.key === "Escape") input.remove();
    };
    input.onblur = () => input.remove();
    document.body.appendChild(input);
    input.focus();
    input.select();
  }
  function configurePulvisPanel(panel, definition) {
    configurePulvisPanelSettings(panel);
    const language = getPulvisLanguage();
    localizeDefinition(definition, language);
    panel.jsonName = definition.type;
    applyPulvisDefinitionLanguage(panel, definition, language);
    panel.pulvisControls = /* @__PURE__ */ new Map();
    for (const comp of panel.components) {
      const spec = definition.components.find((item) => String(item.id) === comp.id);
      if (!spec) continue;
      if (spec.connectorNameI18n) comp.label = spec.ConnectorName;
      if (spec.csoundName) {
        comp.csoundName = spec.csoundName;
        panel.pulvisControls.set(spec.csoundName, comp);
        if (["Slot", "Wave"].includes(spec.csoundName) && !comp.__pulvisSourceSync) {
          comp.__pulvisSourceSync = true;
          const changed = () => {
            if (spec.csoundName === "Slot") panel.syncPulvisChannels();
            else if (panel.pulvisWavetable) applyPulvisEngineOption(panel, "wavetable", 0);
          };
          if (typeof comp.addChangeListener === "function") comp.addChangeListener(changed);
          else {
            const onChange = comp.onChange;
            comp.onChange = function(...args) {
              onChange?.apply(this, args);
              changed();
            };
          }
        }
      }
      if (drawControl[spec.componentType]) comp.draw = drawControl[spec.componentType];
      if (spec.componentType === "ButtonText" && spec.csoundName === "Capture" && typeof comp.setActive === "function") {
        comp.getValue ?? (comp.getValue = () => Number(comp.isActive));
        comp.setValue ?? (comp.setValue = (value) => comp.setActive(Number(value) >= 0.5));
      }
      if (spec.componentType === "ButtonIncDec") {
        comp.height = 16;
        comp.getValue = () => comp.currentIndex;
        comp.setValue ?? (comp.setValue = (value) => comp.setIndex(Math.round(Number(value))));
        if (!panel.parentSystem?.commandBus || !comp.setValueDirect) comp.setValueDirect = (value) => {
          comp.currentIndex = Math.max(0, Math.min(comp.items.length - 1, Math.round(Number(value))));
          comp.currentItem = comp.items[comp.currentIndex];
        };
        comp.handleClick = (x, y) => {
          if (!comp.isPointInside(x, y)) return false;
          if (x >= comp.x + comp.width - 11 && y >= comp.y + comp.height / 2) comp.decrement();
          else comp.increment();
          panel.setDirty(true);
          return { type: "component-click", component: comp };
        };
      }
      if (spec.componentType === "Knob") {
        comp.drawTooltip = drawTooltip;
        const click = comp.handleClick.bind(comp);
        comp.handleClick = (x, y) => {
          if (comp.isPointInside(x, y)) {
            if (pulvisAltPressed) {
              openPulvisNumericInput(panel, comp, spec);
              return { type: "component-drag", endDrag() {
              } };
            }
            const now = performance.now();
            if (now - (comp.lastPulvisClick ?? -Infinity) < 320) {
              comp.lastPulvisClick = -Infinity;
              editControl(panel, comp, spec.defaultValue);
              return { type: "component-drag", endDrag() {
              } };
            }
            comp.lastPulvisClick = now;
          }
          const drag = click(x, y);
          if (!drag) return drag;
          let rawValue = comp.value, previousY = y;
          drag.handleDrag = (_worldX, worldY, fine) => {
            const precise = fine === true || pulvisShiftPressed;
            const step = (comp.max - comp.min) * comp.verticalSensitivity / 400;
            rawValue = Math.max(comp.min, Math.min(comp.max, rawValue + (previousY - worldY) * step * (precise ? 0.2 : 1)));
            previousY = worldY;
            const discrete = ["Wave", "Slot", "Seed"].includes(spec.csoundName) || !precise && ["Pitch", "PitchJitter"].includes(spec.csoundName);
            comp.setValue(discrete ? Math.round(rawValue) : rawValue);
          };
          return drag;
        };
      }
    }
    attachPulvisPanelDrag(panel);
    attachPulvisPanelInteraction(panel);
    attachPulvisPanelRenderer(panel);
  }
  function attachPulvisPanelRenderer(panel) {
    if (!panel || panel.__pulvisRuntimeRenderer) return;
    panel.__pulvisRuntimeRenderer = true;
    panel.draw = function(ctx) {
      if (!this.dirty || this.pixelX === null || this.pixelY === null) return;
      ctx.save();
      ctx.globalAlpha = this.opacity;
      drawPulvisStudioChassisAndOled(this, ctx, getPulvisPalette(this));
      for (const control of this.components) control.draw(ctx);
      for (const control of this.pulvisControls.values()) {
        if (control.showTooltip || control.isDragging) control.drawTooltip?.(ctx);
      }
      ctx.restore();
      this.dirty = false;
    };
  }
  function switchPulvisLanguage(system, preference) {
    setPulvisPreference(preference);
    const language = getPulvisLanguage();
    const registry = system?.moduleFactory?.moduleRegistry || {};
    const definitions = Object.values(registry);
    for (const definition of Object.values(registry)) {
      if (definition?.pulvisStudio === true || definition?.library === "pulvis") {
        localizeDefinition(definition, language);
      }
    }
    for (const panel of system?.components || []) {
      if (!panel.pulvisControls) continue;
      const names = [panel.jsonName, panel.originalName, panel.type].filter(Boolean).map(String);
      const definition = names.map((name) => registry[name]).find(Boolean) || definitions.find((item) => item?.pulvisStudio === true && names.includes(String(item.type || item.originalName || "")));
      if (!definition) continue;
      applyPulvisDefinitionLanguage(panel, definition, language);
    }
    system?.forceRedraw?.();
  }

  // runtime-src/ui/module-menu.css
  if (!document.getElementById("pulvis-module-menu-runtime-css")) {
    const style = document.createElement("style");
    style.id = "pulvis-module-menu-runtime-css";
    style.textContent = "#module-context-menu {\n  display: none;\n  position: fixed;\n  z-index: 15000;\n  width: min(17rem, calc(100vw - 16px));\n  box-sizing: border-box;\n  padding: 6px;\n  color: #e7efeb;\n  background: #202a29;\n  border: 1px solid #50615c;\n  border-radius: 12px;\n  font: 13px/1.45 system-ui, sans-serif;\n  color-scheme: dark;\n}\n#module-context-menu .module-menu-title {\n  display: flex; justify-content: space-between; align-items: baseline; gap: 10px;\n  padding: 9px 9px 12px; border-bottom: 1px solid #47534f;\n  font-size: 15px; font-weight: 650; overflow-wrap: anywhere;\n}\n#module-context-menu .module-category { color: #adc3ba; font-size: 12px; font-weight: 450; white-space: nowrap; flex-shrink: 0; }\n#module-context-menu .module-action, #module-context-menu .module-layers button {\n  box-sizing: border-box; border: 0; border-radius: 6px; color: inherit; background: transparent;\n  cursor: pointer; font: inherit;\n}\n#module-context-menu .module-action { width: 100%; padding: 9px; text-align: start; font-weight: 580; }\n#module-context-menu button.module-action:hover, #module-context-menu .module-layers button:hover { background: #34443f; }\n#module-context-menu button:focus-visible { outline: 2px solid #aae0cb; outline-offset: -2px; }\n#module-context-menu .module-layers { display: flex; gap: 3px; align-items: center; margin: 5px 0; padding: 8px; border-block: 1px solid #47534f; }\n#module-context-menu .module-layers span { flex: 1; color: #becac5; }\n#module-context-menu .module-layers button { padding: 5px 9px; }\n#module-context-menu .module-layers button[aria-pressed=true] { color: #102720; background: #b0dbc7; font-weight: 650; }\n#module-context-menu .destructive { color: #ffb9ab; }\n\n#module-context-menu .pulvis-language { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 5px 9px; }\n#module-context-menu .pulvis-language select {\n  font: inherit;\n  padding: 4px 9px;\n  border: 1px solid #50615c;\n  border-radius: 7px;\n  background: #283432;\n  color: #e7efeb;\n  cursor: pointer;\n}\n#module-context-menu .pulvis-language select:hover { background: #31403d; border-color: #6b827b; }\n#module-context-menu .pulvis-language select:focus-visible { outline: 2px solid #aae0cb; outline-offset: -1px; }\n\n#module-context-menu .pulvis-engine-group {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n  overflow: hidden;\n}\n#module-context-menu .pulvis-engine-option {\n  box-sizing: border-box;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 45%);\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  padding: 5px 9px;\n  color: #becac5;\n  font: inherit;\n  line-height: 1.25;\n}\n#module-context-menu .pulvis-engine-label {\n  min-width: 0;\n  overflow-wrap: anywhere;\n}\n#module-context-menu .pulvis-engine-option select {\n  box-sizing: border-box;\n  width: 100%;\n  min-width: 0;\n  max-width: 100%;\n  padding: 4px 6px;\n  border: 1px solid #50615c;\n  border-radius: 6px;\n  background: #283432;\n  color: #e7efeb;\n  font: inherit;\n  text-overflow: ellipsis;\n}\n#module-context-menu .pulvis-engine-option select:focus-visible,\n#module-context-menu .pulvis-engine-option input[type=range]:focus-visible {\n  outline: 2px solid #aae0cb;\n  outline-offset: 1px;\n}\n#module-context-menu .pulvis-engine-slider {\n  grid-template-columns: minmax(0, 1fr) minmax(64px, 82px);\n}\n#module-context-menu .pulvis-engine-option input[type=range] {\n  box-sizing: border-box;\n  width: 100%;\n  min-width: 0;\n  max-width: 100%;\n  margin: 0;\n}\n@supports (appearance: base-select) {\n  #module-context-menu .pulvis-language select,\n  #module-context-menu .pulvis-language select::picker(select) {\n    appearance: base-select;\n  }\n  #module-context-menu .pulvis-language select {\n    align-items: center;\n    gap: 6px;\n    padding: 4px 10px;\n    border-radius: 7px;\n  }\n  #module-context-menu .pulvis-language select::picker(select) {\n    margin-top: 4px;\n    padding: 4px;\n    border: 1px solid #50615c;\n    border-radius: 9px;\n    background: #202a29;\n    color: #e7efeb;\n    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);\n  }\n  #module-context-menu .pulvis-language select option {\n    padding: 5px 10px;\n    border-radius: 6px;\n    background: transparent;\n    color: #e7efeb;\n  }\n  #module-context-menu .pulvis-language select option:hover { background: #34443f; }\n  #module-context-menu .pulvis-language select option:checked { background: #2d3d38; font-weight: 600; }\n}\n\n.pulvis-about-dialog {\n  position: fixed;\n  inset: 0;\n  margin: auto;\n  width: min(26rem, calc(100vw - 2rem));\n  max-height: calc(100dvh - 2rem);\n  overflow: auto;\n  box-sizing: border-box;\n  padding: 24px;\n  border: 1px solid #526861;\n  border-radius: 12px;\n  background: #192321;\n  color: #f1f6f3;\n  font: 14px/1.45 system-ui, sans-serif;\n  box-shadow: 0 12px 40px #0006;\n  color-scheme: dark;\n}\n.pulvis-about-dialog::backdrop { background: rgb(10 16 16 / 58%); }\n.pulvis-about-dialog img { float: right; border-radius: 8px; }\n.pulvis-about-dialog h2 { margin: 0; font-size: 21px; }\n.pulvis-about-dialog p { margin: 3px 0 16px; color: #bdcbc5; }\n.pulvis-about-dialog dl { clear: both; border-block: 1px solid #42534d; padding: 14px 0; margin: 0 0 14px; }\n.pulvis-about-dialog dt { color: #bdcbc5; font-size: 12px; }\n.pulvis-about-dialog dd { margin: 2px 0 12px; overflow-wrap: anywhere; }\n.pulvis-about-dialog dd:last-child { margin-bottom: 0; }\n.pulvis-about-dialog a { color: #b0e8d4; }\n.pulvis-about-dialog small { display: block; color: #bdcbc5; white-space: pre-line; }\n.pulvis-about-dialog button { display: block; margin: 16px 0 0 auto; border: 0; border-radius: 6px; padding: 6px 16px; color: #12241e; background: #b0dbc7; font: inherit; cursor: pointer; }\n";
    document.head.appendChild(style);
  }

  // runtime-src/ui/positionContextMenu.js
  function positionContextMenu(menu, x, y) {
    const inset = 8;
    const viewport = window.visualViewport;
    const viewportLeft = Number(viewport?.offsetLeft) || 0;
    const viewportTop = Number(viewport?.offsetTop) || 0;
    const viewportWidth = Number(viewport?.width) || document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = Number(viewport?.height) || document.documentElement.clientHeight || window.innerHeight;
    menu.style.position = "fixed";
    menu.style.zIndex = "15000";
    menu.style.maxWidth = `${Math.max(1, viewportWidth - inset * 2)}px`;
    menu.style.maxHeight = `${Math.max(1, viewportHeight - inset * 2)}px`;
    menu.style.overflowY = "auto";
    menu.style.display = "block";
    menu.scrollTop = 0;
    const { width, height } = menu.getBoundingClientRect();
    const left = Math.max(viewportLeft + inset, Math.min(x, viewportLeft + viewportWidth - width - inset));
    const top = Math.max(viewportTop + inset, Math.min(y, viewportTop + viewportHeight - height - inset));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  // runtime-src/ui/ColorPicker.js
  var ColorPicker = class {
    constructor(options = {}) {
      this.options = {
        columns: 8,
        rows: 4,
        cellSize: 16,
        // поменьше - 16px
        gap: 2,
        showReset: true,
        resetText: "\u21BA Reset",
        onSelect: null,
        onReset: null,
        initialColor: null,
        ...options
      };
      this.colors = this.generateSpectrumColors();
      this.element = null;
      this.selectedColor = this.options.initialColor;
      this.selectedCell = null;
    }
    // Генерация 32 цветов - спектр + яркость
    // В ColorPicker.js - правильная генерация 32 цветов (8x4)
    generateSpectrumColors() {
      const colors = [];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
          if (row === 3 && col === 7) {
            colors.push("#ffffff");
          } else if (row === 0 && col === 0) {
            colors.push("#606060");
          } else {
            const hue = col * 45 % 360;
            const saturation = 80;
            const lightness = 30 + row * 15;
            colors.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
          }
        }
      }
      return colors;
    }
    create() {
      const container = document.createElement("div");
      container.className = "color-picker";
      container.style.cssText = `
            display: grid;
            grid-template-columns: repeat(${this.options.columns}, ${this.options.cellSize}px);
            gap: ${this.options.gap}px;
            padding: 8px;
            background: #2a2a2a;
            border-radius: 4px;
        `;
      this.colors.forEach((color, index) => {
        const cell = this.createColorCell(color, index);
        container.appendChild(cell);
      });
      if (this.options.showReset) {
        const resetBtn = this.createResetButton();
        container.appendChild(resetBtn);
      }
      this.element = container;
      if (this.selectedColor) {
        this.setColor(this.selectedColor);
      }
      return container;
    }
    createColorCell(color, index) {
      const cell = document.createElement("div");
      cell.className = "color-cell";
      cell.dataset.color = color;
      cell.dataset.index = index;
      cell.style.cssText = `
            width: ${this.options.cellSize}px;
            height: ${this.options.cellSize}px;
            background: ${color};
            border-radius: 2px;
            cursor: pointer;
            transition: all 0.1s ease;
            border: 2px solid transparent;
            box-shadow: 0 1px 2px rgba(0,0,0,0.3);
        `;
      cell.onmouseenter = () => {
        cell.style.transform = "scale(1.2)";
        cell.style.boxShadow = "0 2px 6px rgba(0,0,0,0.5)";
        cell.style.zIndex = "2";
      };
      cell.onmouseleave = () => {
        cell.style.transform = "scale(1)";
        cell.style.boxShadow = "0 1px 2px rgba(0,0,0,0.3)";
        cell.style.zIndex = "0";
      };
      cell.onclick = (e) => {
        e.stopPropagation();
        this.selectColor(color, cell);
      };
      return cell;
    }
    createResetButton() {
      const resetBtn = document.createElement("button");
      resetBtn.className = "color-reset";
      resetBtn.textContent = this.options.resetText;
      resetBtn.style.cssText = `
            grid-column: span ${this.options.columns};
            margin-top: 6px;
            padding: 4px;
            background: #333;
            border: 1px solid #444;
            border-radius: 3px;
            color: #aaa;
            cursor: pointer;
            font-size: 10px;
            transition: all 0.1s;
        `;
      resetBtn.onmouseenter = () => {
        resetBtn.style.background = "#3a3a3a";
        resetBtn.style.borderColor = "#0af";
        resetBtn.style.color = "#fff";
      };
      resetBtn.onmouseleave = () => {
        resetBtn.style.background = "#333";
        resetBtn.style.borderColor = "#444";
        resetBtn.style.color = "#aaa";
      };
      resetBtn.onclick = (e) => {
        e.stopPropagation();
        this.resetColor();
      };
      return resetBtn;
    }
    // В ColorPicker.js - исправленный selectColor()
    selectColor(color, cell) {
      this.setSelection(color, cell);
      this.options.onSelect?.(color);
    }
    resetColor() {
      this.setSelection(null, null);
      this.options.onReset?.();
    }
    setSelection(color, cell) {
      if (this.selectedCell) this.selectedCell.style.borderColor = "transparent";
      this.selectedColor = color;
      this.selectedCell = cell;
      if (cell) cell.style.borderColor = "#fff";
    }
    setColor(color) {
      const cell = Array.from(this.element?.querySelectorAll(".color-cell") || []).find((item) => item.dataset.color === color);
      this.setSelection(color ?? null, cell ?? null);
    }
    getColor() {
      return this.selectedColor;
    }
    // Статические стили
    static injectStyles() {
      if (document.getElementById("color-picker-styles")) return;
      const style = document.createElement("style");
      style.id = "color-picker-styles";
      style.textContent = `
            .color-picker {
                background: #2a2a2a;
                border-radius: 4px;
            }

            .color-cell {
                transition: all 0.1s ease;
            }

            .color-cell:hover {
                transform: scale(1.2);
                box-shadow: 0 2px 6px rgba(0,0,0,0.5);
                z-index: 2;
            }

            .color-reset {
                transition: all 0.1s;
            }

            .color-reset:hover {
                background: #3a3a3a !important;
                border-color: #0af !important;
                color: white !important;
            }
        `;
      document.head.appendChild(style);
    }
  };

  // runtime-src/api/index.js
  var libraryStore = Object.freeze({
    async loadModule() {
      return null;
    }
  });

  // runtime-src/audio/SampleStore.js
  var DATABASE_NAME = "pulvis-samples-v1";
  var STORE_NAME = "samples";
  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("IndexedDB request failed."));
    });
  }
  function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = resolve;
      transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed."));
    });
  }
  async function sha256Hex(bytes) {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) throw new Error("Secure SHA-256 is unavailable in this browser.");
    const digest = await subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  var PulvisSampleStore = class {
    constructor(indexedDB = globalThis.indexedDB) {
      this.indexedDB = indexedDB;
      this.database = null;
    }
    async open() {
      if (!this.indexedDB) throw new Error("Persistent browser storage is unavailable.");
      if (this.database) return this.database;
      const request = this.indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: "hash" });
        }
      };
      this.database = await requestResult(request);
      return this.database;
    }
    async save(hash, bytes) {
      const database = await this.open();
      const transaction = database.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put({ hash, bytes: bytes.slice().buffer });
      await transactionDone(transaction);
    }
    async load(hash) {
      const database = await this.open();
      const transaction = database.transaction(STORE_NAME, "readonly");
      const record = await requestResult(transaction.objectStore(STORE_NAME).get(hash));
      await transactionDone(transaction);
      return record?.bytes ? new Uint8Array(record.bytes) : null;
    }
  };

  // runtime-src/audio/GrainSamples.js
  var MAX_FILE_BYTES = 256 * 1024 * 1024;
  var MAX_SESSION_BYTES = 512 * 1024 * 1024;
  var MAX_FILE_SECONDS = 300;
  var MAX_SESSION_FRAMES = 48e6;
  var MESSAGES = {
    slot: { en: "Sample slot must be 1 to 8.", zh: "\u91C7\u6837\u69FD\u5FC5\u987B\u662F 1 \u5230 8\u3002", ru: "\u041D\u043E\u043C\u0435\u0440 \u0441\u043B\u043E\u0442\u0430 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043E\u0442 1 \u0434\u043E 8." },
    file: { en: "Choose a valid WAV file.", zh: "\u8BF7\u9009\u62E9\u6709\u6548\u7684 WAV \u6587\u4EF6\u3002", ru: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u044B\u0439 \u0444\u0430\u0439\u043B WAV." },
    fileSize: { en: "Each WAV file must be no larger than 256 MiB.", zh: "\u5355\u4E2A WAV \u6587\u4EF6\u4E0D\u80FD\u8D85\u8FC7 256 MiB\u3002", ru: "\u0420\u0430\u0437\u043C\u0435\u0440 \u043E\u0434\u043D\u043E\u0433\u043E WAV \u043D\u0435 \u0434\u043E\u043B\u0436\u0435\u043D \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0442\u044C 256 \u041C\u0438\u0411." },
    sessionSize: { en: "This session supports up to 512 MiB of WAV files. Reload the app to clear samples.", zh: "\u5F53\u524D\u4F1A\u8BDD\u6700\u591A\u53EF\u8F7D\u5165 512 MiB \u7684 WAV \u6587\u4EF6\uFF0C\u8BF7\u5173\u95ED\u5E94\u7528\u540E\u91CD\u65B0\u9009\u62E9\u6587\u4EF6\u3002", ru: "\u0412 \u043E\u0434\u043D\u043E\u043C \u0441\u0435\u0430\u043D\u0441\u0435 \u043C\u043E\u0436\u043D\u043E \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0434\u043E 512 \u041C\u0438\u0411 WAV. \u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435, \u0447\u0442\u043E\u0431\u044B \u043E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u0441\u044D\u043C\u043F\u043B\u044B." },
    read: { en: "Could not read the complete file. Retry or choose a smaller WAV.", zh: "\u65E0\u6CD5\u5B8C\u6574\u8BFB\u53D6\u6587\u4EF6\uFF0C\u8BF7\u91CD\u8BD5\u6216\u9009\u62E9\u8F83\u5C0F\u7684 WAV \u6587\u4EF6\u3002", ru: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C \u0444\u0430\u0439\u043B \u043F\u043E\u043B\u043D\u043E\u0441\u0442\u044C\u044E. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u0438\u043B\u0438 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 WAV \u043C\u0435\u043D\u044C\u0448\u0435\u0433\u043E \u0440\u0430\u0437\u043C\u0435\u0440\u0430." },
    riff: { en: "Expected RIFF/WAVE. RF64 and big-endian WAV are not supported.", zh: "\u6587\u4EF6\u5FC5\u987B\u662F RIFF/WAVE \u683C\u5F0F\uFF1B\u6682\u4E0D\u652F\u6301 RF64 \u548C\u5927\u7AEF WAV\u3002", ru: "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F RIFF/WAVE. RF64 \u0438 WAV \u0441 \u043E\u0431\u0440\u0430\u0442\u043D\u044B\u043C \u043F\u043E\u0440\u044F\u0434\u043A\u043E\u043C \u0431\u0430\u0439\u0442\u043E\u0432 \u043D\u0435 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u044E\u0442\u0441\u044F." },
    damaged: { en: "WAV data is incomplete; the file may be damaged.", zh: "WAV \u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\u3002", ru: "\u0414\u0430\u043D\u043D\u044B\u0435 WAV \u043D\u0435\u043F\u043E\u043B\u043D\u044B; \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E, \u0444\u0430\u0439\u043B \u043F\u043E\u0432\u0440\u0435\u0436\u0434\u0451\u043D." },
    extensible: { en: "This WAV uses an unsupported extended audio encoding.", zh: "\u8BE5 WAV \u4F7F\u7528\u4E86\u4E0D\u652F\u6301\u7684\u6269\u5C55\u97F3\u9891\u7F16\u7801\u3002", ru: "\u042D\u0442\u043E\u0442 WAV \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u043D\u0435\u043F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u043C\u044B\u0439 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u043D\u044B\u0439 \u0444\u043E\u0440\u043C\u0430\u0442 \u0430\u0443\u0434\u0438\u043E." },
    hash: { en: "This is not the original WAV for this slot. Choose the matching file or explicitly replace the sample.", zh: "\u8BE5\u6587\u4EF6\u4E0E\u6B64\u91C7\u6837\u69FD\u8BB0\u5F55\u7684\u539F WAV \u4E0D\u5339\u914D\u3002\u8BF7\u9009\u62E9\u6B63\u786E\u6587\u4EF6\uFF0C\u6216\u660E\u786E\u66FF\u6362\u91C7\u6837\u3002", ru: "\u042D\u0442\u043E\u0442 WAV \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442 \u0441 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u043C \u0444\u0430\u0439\u043B\u043E\u043C \u0441\u043B\u043E\u0442\u0430. \u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0432\u0435\u0440\u043D\u044B\u0439 \u0444\u0430\u0439\u043B \u0438\u043B\u0438 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0437\u0430\u043C\u0435\u043D\u0443 \u0441\u044D\u043C\u043F\u043B\u0430." },
    format: { en: "Use mono/stereo WAV, 8\u2013192 kHz, PCM 8/16/24/32-bit or IEEE float32/64, with at least 2 audio frames.", zh: "\u8BF7\u4F7F\u7528 8\u2013192 kHz\u3001\u5355\u58F0\u9053\u6216\u7ACB\u4F53\u58F0 WAV\uFF0CPCM 8/16/24/32 \u4F4D\u6216 IEEE float32/64\uFF0C\u4E14\u81F3\u5C11\u5305\u542B 2 \u5E27\u97F3\u9891\u3002", ru: "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043C\u043E\u043D\u043E/\u0441\u0442\u0435\u0440\u0435\u043E WAV, 8\u2013192 \u043A\u0413\u0446, PCM 8/16/24/32 \u0431\u0438\u0442 \u0438\u043B\u0438 IEEE float32/64, \u043D\u0435 \u043C\u0435\u043D\u0435\u0435 2 \u043A\u0430\u0434\u0440\u043E\u0432." },
    duration: { en: "Each WAV may be up to 5 minutes long.", zh: "\u5355\u4E2A WAV \u6700\u957F\u652F\u6301 5 \u5206\u949F\u3002", ru: "\u0414\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u043E\u0434\u043D\u043E\u0433\u043E WAV \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u0430 \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0442\u044C 5 \u043C\u0438\u043D\u0443\u0442." },
    frames: { en: "Decoded samples exceed 48 million mono frames. Reload the app and load fewer or shorter samples.", zh: "\u91C7\u6837\u89E3\u7801\u603B\u91CF\u8D85\u8FC7 4800 \u4E07\u5355\u58F0\u9053\u5E27\uFF0C\u8BF7\u91CD\u542F\u5E94\u7528\u5E76\u51CF\u5C11\u91C7\u6837\u6570\u91CF\u6216\u65F6\u957F\u3002", ru: "\u041E\u0431\u044A\u0451\u043C \u0434\u0435\u043A\u043E\u0434\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0441\u044D\u043C\u043F\u043B\u043E\u0432 \u043F\u0440\u0435\u0432\u044B\u0448\u0430\u0435\u0442 48 \u043C\u043B\u043D \u043C\u043E\u043D\u043E\u0444\u043E\u043D\u0438\u0447\u0435\u0441\u043A\u0438\u0445 \u043A\u0430\u0434\u0440\u043E\u0432. \u041F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0438 \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u043C\u0435\u043D\u044C\u0448\u0435 \u0438\u043B\u0438 \u043A\u043E\u0440\u043E\u0447\u0435 \u0441\u044D\u043C\u043F\u043B\u044B." },
    nonfinite: { en: "This WAV contains NaN or infinite samples. Export it again with finite levels.", zh: "\u8BE5 WAV \u542B\u6709 NaN \u6216\u65E0\u7A77\u5927\u7684\u91C7\u6837\u503C\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u6709\u6548\u7535\u5E73\u7684\u6587\u4EF6\u3002", ru: "WAV \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u0442 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F NaN \u0438\u043B\u0438 \u0431\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u043E\u0441\u0442\u044C. \u042D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u0443\u0439\u0442\u0435 \u0435\u0433\u043E \u0441 \u043A\u043E\u043D\u0435\u0447\u043D\u044B\u043C\u0438 \u0443\u0440\u043E\u0432\u043D\u044F\u043C\u0438." },
    vfs: { en: "This CsModular Csound runtime does not expose its virtual file system, so the WAV cannot be loaded.", zh: "\u5F53\u524D CsModular Csound \u8FD0\u884C\u65F6\u672A\u5F00\u653E\u865A\u62DF\u6587\u4EF6\u7CFB\u7EDF\uFF0C\u65E0\u6CD5\u8F7D\u5165 WAV\u3002", ru: "\u0412 \u044D\u0442\u043E\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 Csound \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u0442 \u0434\u043E\u0441\u0442\u0443\u043F \u043A \u0432\u0438\u0440\u0442\u0443\u0430\u043B\u044C\u043D\u043E\u0439 \u0444\u0430\u0439\u043B\u043E\u0432\u043E\u0439 \u0441\u0438\u0441\u0442\u0435\u043C\u0435, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 WAV \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043D\u0435\u043B\u044C\u0437\u044F." }
  };
  function fail(key) {
    throw new Error(localizePulvis(MESSAGES[key]));
  }
  function readWav(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tag = (offset) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
    if (tag(0) !== "RIFF" || tag(8) !== "WAVE") fail("riff");
    const riffEnd = 8 + view.getUint32(4, true);
    if (riffEnd < 12 || riffEnd > bytes.length) fail("damaged");
    let format = null;
    let dataBytes = 0;
    const dataChunks = [];
    for (let offset = 12; offset + 8 <= riffEnd; ) {
      const size = view.getUint32(offset + 4, true);
      const start = offset + 8;
      const end = start + size;
      if (end > riffEnd || end > bytes.length) fail("damaged");
      if (tag(offset) === "fmt " && size >= 16) {
        let code = view.getUint16(start, true);
        if (code === 65534) {
          if (size < 40) fail("extensible");
          const extensionSize = view.getUint16(start + 16, true);
          const guidTail = [128, 0, 0, 170, 0, 56, 155, 113];
          const standardGuid = extensionSize >= 22 && extensionSize <= size - 18 && view.getUint16(start + 28, true) === 0 && view.getUint16(start + 30, true) === 16 && guidTail.every((value, index) => bytes[start + 32 + index] === value);
          if (!standardGuid) fail("extensible");
          code = view.getUint32(start + 24, true);
        }
        format = {
          code,
          channels: view.getUint16(start + 2, true),
          rate: view.getUint32(start + 4, true),
          align: view.getUint16(start + 12, true),
          bits: view.getUint16(start + 14, true)
        };
      }
      if (tag(offset) === "data") {
        dataBytes += size;
        dataChunks.push({ start, size });
      }
      offset = end + (size & 1);
      if (offset > riffEnd) fail("damaged");
    }
    if (!format || ![1, 3].includes(format.code) || ![1, 2].includes(format.channels) || ![8, 16, 24, 32, 64].includes(format.bits) || format.code === 3 && ![32, 64].includes(format.bits) || format.code === 1 && format.bits === 64 || format.align !== format.channels * format.bits / 8 || format.rate < 8e3 || format.rate > 192e3 || dataBytes % format.align !== 0 || dataChunks.some((chunk) => chunk.size % format.align !== 0) || dataBytes / format.align < 2) {
      fail("format");
    }
    if (format.code === 3) {
      for (const { start, size } of dataChunks) {
        for (let offset = start, end = start + size; offset < end; offset += format.bits / 8) {
          const sample = format.bits === 32 ? view.getFloat32(offset, true) : view.getFloat64(offset, true);
          if (!Number.isFinite(sample)) fail("nonfinite");
        }
      }
    }
    const frames = dataBytes / format.align;
    const seconds = frames / format.rate;
    if (seconds > MAX_FILE_SECONDS) fail("duration");
    return { ...format, frames, seconds };
  }
  var PulvisGrainSamples = class {
    constructor(sampleStore = new PulvisSampleStore()) {
      this.pulvisRuntime = true;
      this.slots = /* @__PURE__ */ new Map();
      this.revision = 0;
      this.uploaded = /* @__PURE__ */ new WeakMap();
      this.sampleStore = sampleStore;
      this.missingSlots = [];
      this.pendingSlots = /* @__PURE__ */ new Map();
    }
    async load(slot, file, activate = true, expectedHash = null) {
      if (!Number.isInteger(slot) || slot < 1 || slot > 8) fail("slot");
      if (!file || typeof file.arrayBuffer !== "function" || !Number.isFinite(file.size) || file.size < 44) fail("file");
      if (file.size > MAX_FILE_BYTES) fail("fileSize");
      const effectiveSlots = new Map(this.slots);
      for (const [pendingSlot, entry2] of this.pendingSlots) effectiveSlots.set(pendingSlot, entry2);
      const previous = effectiveSlots.get(slot);
      const sessionBytes = [...effectiveSlots.values()].reduce((sum, entry2) => sum + entry2.bytes.length, 0) - (previous?.bytes.length ?? 0);
      if (sessionBytes + file.size > MAX_SESSION_BYTES) fail("sessionSize");
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.length !== file.size) fail("read");
      const format = readWav(bytes);
      const hash = await sha256Hex(bytes);
      if (expectedHash && hash !== expectedHash) fail("hash");
      const sessionFrames = [...effectiveSlots.values()].reduce((sum, entry2) => sum + entry2.frames, 0) - (previous?.frames ?? 0);
      if (sessionFrames + format.frames > MAX_SESSION_FRAMES) fail("frames");
      const entry = {
        bytes,
        hash,
        sourceSize: file.size,
        frames: format.frames,
        rate: format.rate,
        channels: format.channels,
        seconds: format.seconds,
        name: String(file.name || `sample-${slot}.wav`),
        path: `pulvis-sample-${slot}-${++this.revision}.wav`
      };
      try {
        await this.sampleStore.save(hash, bytes);
        entry.persisted = true;
      } catch (error) {
        entry.persisted = false;
        entry.persistenceError = error;
      }
      if (activate) this.slots.set(slot, entry);
      return entry;
    }
    async prepare(slot, file, expectedHash = null) {
      return this.load(slot, file, false, expectedHash);
    }
    manifest() {
      const slots = new Map(this.slots);
      for (const [slot, entry] of this.pendingSlots) slots.set(slot, entry);
      return {
        schemaVersion: 1,
        slots: Array.from(slots, ([slot, entry]) => ({
          slot,
          name: entry.name,
          sha256: entry.hash,
          sampleRate: entry.rate,
          channels: entry.channels,
          frames: entry.frames
        })).sort((a, b) => a.slot - b.slot)
      };
    }
    async restoreManifest(manifest) {
      if (!manifest || manifest.schemaVersion !== 1 || !Array.isArray(manifest.slots)) {
        throw new Error("The Pulvis sample manifest is invalid or unsupported.");
      }
      const entries = /* @__PURE__ */ new Map();
      const missing = [];
      const seen = /* @__PURE__ */ new Set();
      let totalBytes = 0;
      let totalFrames = 0;
      for (const item of manifest.slots) {
        if (!Number.isInteger(item?.slot) || item.slot < 1 || item.slot > 8 || seen.has(item.slot) || !/^[a-f0-9]{64}$/.test(item.sha256) || typeof item.name !== "string") {
          throw new Error("The Pulvis sample manifest contains an invalid slot entry.");
        }
        seen.add(item.slot);
        const bytes = await this.sampleStore.load(item.sha256).catch(() => null);
        if (!bytes || await sha256Hex(bytes) !== item.sha256) {
          missing.push({ slot: item.slot, name: item.name, sha256: item.sha256 });
          continue;
        }
        const format = readWav(bytes);
        if (format.rate !== item.sampleRate || format.channels !== item.channels || format.frames !== item.frames) {
          missing.push({ slot: item.slot, name: item.name, sha256: item.sha256 });
          continue;
        }
        totalBytes += bytes.byteLength;
        totalFrames += format.frames;
        if (totalBytes > MAX_SESSION_BYTES) fail("sessionSize");
        if (totalFrames > MAX_SESSION_FRAMES) fail("frames");
        entries.set(item.slot, {
          bytes,
          hash: item.sha256,
          sourceSize: bytes.byteLength,
          frames: format.frames,
          rate: format.rate,
          channels: format.channels,
          seconds: format.seconds,
          name: item.name,
          path: `pulvis-sample-${item.slot}-${++this.revision}.wav`,
          persisted: true
        });
      }
      this.slots.clear();
      for (const [slot, entry] of entries) this.slots.set(slot, entry);
      this.pendingSlots.clear();
      this.missingSlots = missing;
      return missing;
    }
    clear() {
      this.slots.clear();
      this.pendingSlots.clear();
      this.missingSlots = [];
      this.revision++;
    }
    async upload(csound) {
      const fs = csound?.fs || csound?.constructor?.fs;
      if (!fs || typeof fs.writeFile !== "function") fail("vfs");
      let paths = this.uploaded.get(csound);
      if (!paths) {
        paths = /* @__PURE__ */ new Set();
        this.uploaded.set(csound, paths);
      }
      const activePaths = new Set(Array.from(this.slots.values(), (entry) => entry.path));
      for (const path of paths) {
        if (activePaths.has(path)) continue;
        try {
          await fs.unlink?.(path);
        } catch {
        }
        paths.delete(path);
      }
      for (const { path, bytes } of this.slots.values()) {
        if (paths.has(path)) continue;
        await fs.writeFile(path, bytes);
        paths.add(path);
      }
    }
    orchestra() {
      const tables = [];
      for (let slot = 1; slot <= 8; slot++) {
        const entry = this.slots.get(slot);
        tables.push(entry ? `giGrainSample${slot} ftgen 0, 0, 0, -1, "${entry.path}", 0, 0, 1` : `giGrainSample${slot} ftgen 0, 0, 2, -2, 0`);
      }
      tables.push(`giGrainSampleTables[] fillarray ${Array.from({ length: 8 }, (_, i) => `giGrainSample${i + 1}`).join(", ")}`);
      tables.push(`giGrainSampleFrames[] fillarray ${Array.from({ length: 8 }, (_, i) => `ftlen(giGrainSample${i + 1})`).join(", ")}`);
      tables.push(`giGrainSampleRates[] fillarray ${Array.from({ length: 8 }, (_, i) => this.slots.get(i + 1)?.rate ?? "sr").join(", ")}`);
      return tables.join("\n");
    }
  };

  // runtime-src/audio/PortableProject.js
  var MAGIC = new TextEncoder().encode("PULVIS01");
  var MAX_PACKAGE_BYTES = 512 * 1024 * 1024 + 1024 * 1024;
  function projectManifest(patch) {
    const manifests = (patch?.modules || []).filter((module) => module?.name === "GrainSample" && ["pulvis", "granular"].includes(module.library) && module.pulvisSettings?.sampleManifest).map((module) => module.pulvisSettings.sampleManifest);
    if (!manifests.length) return { schemaVersion: 1, slots: [] };
    const unique = new Set(manifests.map((manifest) => JSON.stringify(manifest)));
    if (unique.size !== 1) throw new Error("The project contains conflicting Pulvis sample manifests.");
    return manifests[0];
  }
  async function createPortableProject(system) {
    const patch = system.exportPatchToJson?.();
    if (!patch || !Array.isArray(patch.modules)) throw new Error("Save the current project before exporting it.");
    const manifest = projectManifest(patch);
    const bank = system.csoundEngine?.grainSamples;
    if (!bank?.sampleStore?.load) throw new Error("Pulvis sample storage is unavailable.");
    const assets = [];
    const byHash = /* @__PURE__ */ new Map();
    let offset = 0;
    for (const slot of manifest.slots) {
      if (byHash.has(slot.sha256)) continue;
      const liveEntry = bank.pendingSlots?.get(slot.slot) || bank.slots.get(slot.slot);
      const bytes = liveEntry?.hash === slot.sha256 ? liveEntry.bytes : await bank.sampleStore.load(slot.sha256);
      if (!bytes || await sha256Hex(bytes) !== slot.sha256) {
        throw new Error(`Cannot export slot ${slot.slot} (${slot.name}). Its WAV is missing from this device.`);
      }
      assets.push({ sha256: slot.sha256, name: slot.name, offset, size: bytes.byteLength, bytes });
      byHash.set(slot.sha256, assets.at(-1));
      offset += bytes.byteLength;
    }
    const header = new TextEncoder().encode(JSON.stringify({ schemaVersion: 1, patch, assets: assets.map(({ bytes, ...asset }) => asset) }));
    const prefix = new Uint8Array(MAGIC.length + 4 + header.length);
    prefix.set(MAGIC);
    new DataView(prefix.buffer).setUint32(MAGIC.length, header.length, true);
    prefix.set(header, MAGIC.length + 4);
    const blob = new Blob([prefix, ...assets.map((asset) => asset.bytes)], { type: "application/vnd.pulvis.project" });
    if (blob.size > MAX_PACKAGE_BYTES) throw new Error("The portable project exceeds the 512 MiB session limit.");
    return blob;
  }
  async function openPortableProject(system, file) {
    if (!file || file.size < 12 || file.size > MAX_PACKAGE_BYTES) throw new Error("The portable project file is invalid or exceeds 512 MiB.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!MAGIC.every((byte, index) => bytes[index] === byte)) throw new Error("This is not a Pulvis portable project.");
    const headerSize = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(MAGIC.length, true);
    const payloadStart = MAGIC.length + 4 + headerSize;
    if (!headerSize || headerSize > 1024 * 1024 || payloadStart > bytes.length) throw new Error("The portable project header is invalid.");
    let packageData;
    try {
      packageData = JSON.parse(new TextDecoder().decode(bytes.subarray(MAGIC.length + 4, payloadStart)));
    } catch {
      throw new Error("The portable project metadata is damaged.");
    }
    if (packageData?.schemaVersion !== 1 || !Array.isArray(packageData.assets) || !packageData.patch || !Array.isArray(packageData.patch.modules)) {
      throw new Error("This portable project version is unsupported.");
    }
    const manifest = projectManifest(packageData.patch);
    const bank = system.csoundEngine?.grainSamples;
    if (!bank?.sampleStore?.save) throw new Error("Pulvis sample storage is unavailable.");
    const assetHashes = /* @__PURE__ */ new Set();
    const checkedWavs = /* @__PURE__ */ new Map();
    const validator = new PulvisGrainSamples({
      async save(hash, wav) {
        checkedWavs.set(hash, Uint8Array.from(wav));
      },
      async load(hash) {
        return checkedWavs.get(hash) || null;
      }
    });
    let assetSlot = 1;
    for (const asset of packageData.assets) {
      if (!/^[a-f0-9]{64}$/.test(asset?.sha256) || assetHashes.has(asset.sha256) || !Number.isSafeInteger(asset.offset) || asset.offset < 0 || !Number.isSafeInteger(asset.size) || asset.size < 44 || asset.offset + asset.size > bytes.length - payloadStart || typeof asset.name !== "string" || assetSlot > 8) {
        throw new Error("The portable project contains an invalid WAV entry.");
      }
      const wav = bytes.subarray(payloadStart + asset.offset, payloadStart + asset.offset + asset.size);
      if (await sha256Hex(wav) !== asset.sha256) throw new Error(`The WAV ${asset.name} failed its SHA-256 check.`);
      const checked = await validator.prepare(assetSlot++, {
        name: asset.name,
        size: wav.byteLength,
        arrayBuffer: async () => wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.byteLength)
      });
      if (checked.hash !== asset.sha256) throw new Error(`The WAV ${asset.name} failed validation.`);
      assetHashes.add(asset.sha256);
    }
    for (const slot of manifest.slots) {
      if (!assetHashes.has(slot.sha256)) throw new Error(`The portable project is missing slot ${slot.slot} (${slot.name}).`);
    }
    if (assetHashes.size !== new Set(manifest.slots.map((slot) => slot.sha256)).size || (await validator.restoreManifest(manifest)).length) {
      throw new Error("The portable project sample manifest does not match its WAV files.");
    }
    for (const asset of packageData.assets) {
      const wav = bytes.subarray(payloadStart + asset.offset, payloadStart + asset.offset + asset.size);
      await bank.sampleStore.save(asset.sha256, wav);
    }
    return system.patchLoader.loadPatch(packageData.patch);
  }

  // runtime-src/ui/ModuleContextMenu.js
  var IS_DEV = false;
  var ModuleContextMenu = class {
    constructor(system) {
      this.system = system;
      this.menuElement = null;
      this.currentModule = null;
      this.createMenuElement();
      this.setupEventListeners();
      ColorPicker.injectStyles();
    }
    createMenuElement() {
      this.menuElement = document.createElement("div");
      this.menuElement.id = "module-context-menu";
      document.body.appendChild(this.menuElement);
    }
    show(module, x, y) {
      if (this.system?.locked && !module.pulvisControls) {
        this.system.showNotification?.(this.t({ "en": "\u{1F512} Patch is locked", "zh": "\u{1F512} \u8865\u4E01\u5DF2\u9501\u5B9A", "ru": "\u{1F512} \u041F\u0430\u0442\u0447 \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D" }));
        return;
      }
      this.anchor = { x, y };
      this.currentModule = module;
      this.updateMenuContent();
      positionContextMenu(this.menuElement, x, y);
      if (this.system.contextMenu?.hide) this.system.contextMenu.hide();
      if (this.system.jackContextMenu?.hide) this.system.jackContextMenu.hide();
    }
    hide() {
      if (this.menuElement) {
        this.menuElement.style.display = "none";
        this.currentModule = null;
      }
    }
    t(text) {
      return localize(text, this.currentModule?.pulvisControls ? this.currentModule.uiLanguage : void 0);
    }
    showPulvisAbout(definition) {
      const url = "https://github.com/NJyutong/csmodular-pulvis";
      const dialog = document.createElement("dialog");
      dialog.className = "pulvis-about-dialog";
      dialog.lang = definition.uiLanguage;
      dialog.setAttribute("aria-labelledby", "pulvis-about-title");
      const icon = document.createElement("img");
      icon.src = window.__PULVIS_ICON_DATA_URL__ || "/libraries/pulvis/assets/pulvis-icon.png";
      icon.alt = "";
      icon.width = icon.height = 44;
      const title = document.createElement("h2");
      title.id = "pulvis-about-title";
      title.textContent = this.t({ en: "About Pulvis", zh: "\u5173\u4E8E Pulvis", ru: "\u041E Pulvis" });
      const moduleName = document.createElement("p");
      moduleName.textContent = definition.displayName + " \xB7 v" + definition.pulvisVersion;
      const links = document.createElement("dl");
      const addLink = (label, text, href) => {
        const term = document.createElement("dt");
        term.textContent = this.t(label);
        const value = document.createElement("dd");
        const link = document.createElement("a");
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = text;
        value.append(link);
        links.append(term, value);
      };
      addLink({ en: "Project website", zh: "\u9879\u76EE\u7F51\u5740", ru: "\u0421\u0430\u0439\u0442 \u043F\u0440\u043E\u0435\u043A\u0442\u0430" }, url, url);
      addLink({ en: "License", zh: "\u8BB8\u53EF\u8BC1", ru: "\u041B\u0438\u0446\u0435\u043D\u0437\u0438\u044F" }, "MITNC-1.1", url + "/blob/HEAD/LICENSE");
      const copyright = document.createElement("small");
      copyright.textContent = "\xA9 2026 Zhang Shengwei";
      const close = document.createElement("button");
      close.type = "button";
      close.autofocus = true;
      close.textContent = this.t({ en: "Close", zh: "\u5173\u95ED", ru: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C" });
      close.onclick = () => dialog.close();
      dialog.onclick = (event) => {
        const rect = dialog.getBoundingClientRect();
        if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
      };
      dialog.onkeydown = (event) => event.stopPropagation();
      dialog.onclose = () => {
        dialog.remove();
        this.system.canvas.focus({ preventScroll: true });
      };
      dialog.append(icon, title, moduleName, links, copyright, close);
      document.body.append(dialog);
      dialog.showModal();
    }
    addPulvisSettings() {
      const definition = this.system.moduleFactory.moduleRegistry[this.currentModule.jsonName];
      const about = this.createMenuItem(
        this.t({ en: "About", zh: "\u5173\u4E8E", ru: "\u041E \u043C\u043E\u0434\u0443\u043B\u0435" }),
        () => this.showPulvisAbout(definition)
      );
      about.setAttribute("aria-haspopup", "dialog");
      const label = document.createElement("label");
      label.className = "pulvis-language";
      label.append(this.t({ en: "Language", zh: "\u8BED\u8A00", ru: "\u042F\u0437\u044B\u043A" }));
      const select = document.createElement("select");
      for (const [value, name] of [
        ["auto", this.t({ en: "Default (English)", zh: "\u9ED8\u8BA4\uFF08\u82F1\u8BED\uFF09", ru: "\u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E (\u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438\u0439)" })],
        ["zh", "\u7B80\u4F53\u4E2D\u6587"],
        ["ru", "\u0420\u0443\u0441\u0441\u043A\u0438\u0439"],
        ["en", "English"]
      ]) select.add(new Option(name, value));
      select.value = getPulvisPreference();
      select.onchange = () => {
        switchPulvisLanguage(this.system, select.value);
        this.updateMenuContent();
        positionContextMenu(this.menuElement, this.anchor.x, this.anchor.y);
        this.menuElement.querySelector(".pulvis-language select").focus();
      };
      label.append(select);
      const panel = this.currentModule;
      const viewLabel = panel.pulvisFft ? { en: "Show source", zh: "\u663E\u793A\u97F3\u6E90", ru: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A" } : { en: "Show left-channel spectrum", zh: "\u663E\u793A\u5DE6\u58F0\u9053\u9891\u8C31", ru: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0441\u043F\u0435\u043A\u0442\u0440 \u043B\u0435\u0432\u043E\u0433\u043E \u043A\u0430\u043D\u0430\u043B\u0430" };
      const view = this.createMenuItem(this.t(viewLabel), () => {
        panel.pulvisFft = !panel.pulvisFft;
        panel.setDirty(true);
      });
      const preloadStatus = window.__PULVIS_CSOUND_PRELOAD_STATUS__;
      const retryPreload = preloadStatus === "unavailable" ? this.createMenuItem(this.t({
        en: "Retry Csound download",
        zh: "\u91CD\u8BD5\u4E0B\u8F7D Csound",
        ru: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0443 Csound"
      }), async () => {
        await window.__PULVIS_RUNTIME__?.retryCsoundPreload?.(this.system);
        this.updateMenuContent();
      }) : null;
      const exportProject = this.createMenuItem(this.t({
        en: "Export portable project\u2026",
        zh: "\u5BFC\u51FA\u4FBF\u643A\u5DE5\u7A0B\u2026",
        ru: "\u042D\u043A\u0441\u043F\u043E\u0440\u0442 \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043C\u043E\u0433\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430\u2026"
      }), () => this.exportPortableProject());
      const importProject = this.createMenuItem(this.t({
        en: "Open portable project\u2026",
        zh: "\u6253\u5F00\u4FBF\u643A\u5DE5\u7A0B\u2026",
        ru: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u043C\u044B\u0439 \u043F\u0440\u043E\u0435\u043A\u0442\u2026"
      }), () => this.importPortableProject());
      this.menuElement.append(about, label, view);
      if (retryPreload) this.menuElement.append(retryPreload);
      this.menuElement.append(
        exportProject,
        importProject,
        buildPulvisEngineMenu(this.system, panel, this.t.bind(this))
      );
    }
    async exportPortableProject() {
      try {
        const blob = await createPortableProject(this.system);
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${String(this.system.currentPatchFilename || "pulvis-project").replace(/[^\p{L}\p{N}._-]+/gu, "-")}.pulvispack`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 3e4);
      } catch (error) {
        this.system.showNotification?.(error.message);
      }
    }
    importPortableProject() {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".pulvispack,application/vnd.pulvis.project";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          await openPortableProject(this.system, file);
        } catch (error) {
          this.system.showNotification?.(error.message);
        }
      };
      input.click();
    }
    updateMenuContent() {
      if (!this.currentModule) return;
      this.menuElement.innerHTML = "";
      this.menuElement.appendChild(this.createHeader());
      if (this.currentModule.pulvisControls) {
        this.addPulvisSettings();
        if (this.system.locked) return;
      }
      const module = this.currentModule;
      const isPulvis = Boolean(module.pulvisControls);
      if (module.jsonName === "GrainSample" && ["pulvis", "granular"].includes(module.library)) {
        const slotControl = module.pulvisControls?.get("Slot") ?? module.components.find((c) => String(c.id) === "14");
        const slot = Math.max(1, Math.min(8, Math.round(slotControl?.value ?? 1)));
        const bank = this.system.csoundEngine.grainSamples;
        const occupied = bank.slots.has(slot);
        const missing = bank.missingSlots?.find((item) => item.slot === slot);
        if (missing && isPulvis) {
          this.menuElement.append(this.createMenuItem(this.t({
            en: `Locate original WAV for slot ${slot}\u2026`,
            zh: `\u91CD\u65B0\u5B9A\u4F4D\u91C7\u6837\u69FD ${slot} \u7684\u539F WAV\u2026`,
            ru: `\u041D\u0430\u0439\u0442\u0438 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 WAV \u0434\u043B\u044F \u0441\u043B\u043E\u0442\u0430 ${slot}\u2026`
          }), () => selectPulvisWav(this.system, slot, missing.sha256)));
          this.menuElement.append(this.createMenuItem(this.t({
            en: `Replace missing WAV in slot ${slot}\u2026`,
            zh: `\u66FF\u6362\u91C7\u6837\u69FD ${slot} \u7684\u7F3A\u5931 WAV\u2026`,
            ru: `\u0417\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 WAV \u0432 \u0441\u043B\u043E\u0442\u0435 ${slot}\u2026`
          }), () => selectPulvisWav(this.system, slot)));
        } else if (occupied || !isPulvis) {
          const label = occupied ? { en: `Replace WAV in slot ${slot}\u2026`, zh: `\u66FF\u6362\u91C7\u6837\u69FD ${slot} \u7684 WAV\u2026`, ru: `\u0417\u0430\u043C\u0435\u043D\u0438\u0442\u044C WAV \u0432 \u0441\u043B\u043E\u0442\u0435 ${slot}\u2026` } : { en: `Load WAV \u2192 slot ${slot}\u2026`, zh: `\u5BFC\u5165 WAV \u2192 \u91C7\u6837\u69FD ${slot}\u2026`, ru: `\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C WAV \u2192 \u0441\u043B\u043E\u0442 ${slot}\u2026` };
          this.menuElement.append(this.createMenuItem(this.t(label), () => selectPulvisWav(this.system, slot)));
        }
      }
      const layerSection = document.createElement("div");
      layerSection.className = "module-layers";
      const layerTitle = document.createElement("span");
      layerTitle.textContent = this.t({ en: "Layer", zh: "\u56FE\u5C42", ru: "\u0421\u043B\u043E\u0439" });
      layerSection.append(layerTitle);
      const current = this.currentModule.layer || "voice";
      for (const [layer, label] of [["voice", this.t({ en: "Voice", zh: "\u58F0\u90E8", ru: "\u0413\u043E\u043B\u043E\u0441" })], ["fx", "FX"]]) {
        const button = document.createElement("button");
        button.textContent = label;
        button.setAttribute("aria-pressed", String(current === layer));
        button.onclick = () => this.setLayer(layer);
        layerSection.append(button);
      }
      this.menuElement.append(layerSection);
      if (!isPulvis || IS_DEV) {
        this.menuElement.appendChild(
          this.createMenuItem(
            this.t({ en: "Open in Editor", zh: "\u5728\u7F16\u8F91\u5668\u4E2D\u6253\u5F00", ru: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0432 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0435" }),
            () => this.openModuleInEditor()
          )
        );
      }
      this.menuElement.appendChild(this.createSeparator());
      if (IS_DEV) {
        const colorSection = document.createElement("div");
        colorSection.style.cssText = `
                padding: 4px 8px;
                border-bottom: 1px solid #333;
            `;
        const colorTitle = document.createElement("div");
        colorTitle.style.cssText = `
                padding: 6px 8px;
                color: #aaa;
                font-size: 10px;
            `;
        colorTitle.textContent = this.t({ "en": "Panel color:", "zh": "\u9762\u677F\u989C\u8272\uFF1A", "ru": "\u0426\u0432\u0435\u0442 \u043F\u0430\u043D\u0435\u043B\u0438:" });
        colorSection.appendChild(colorTitle);
        if (!this.colorPicker) {
          this.colorPicker = new ColorPicker({
            columns: 8,
            rows: 4,
            cellSize: 14,
            showReset: true,
            resetText: this.t({ "en": "\u21BA Follow theme", "zh": "\u21BA \u8DDF\u968F\u7CFB\u7EDF\u4E3B\u9898", "ru": "\u21BA \u0426\u0432\u0435\u0442 \u0442\u0435\u043C\u044B" }),
            onSelect: (color) => this.changePanelColor(color),
            onReset: () => this.resetPanelColor()
          });
          const pickerElement = this.colorPicker.create();
          colorSection.appendChild(pickerElement);
        } else {
          colorSection.appendChild(this.colorPicker.element);
        }
        this.colorPicker.element.querySelector(".color-reset").textContent = this.t({ en: "\u21BA Follow theme", zh: "\u21BA \u8DDF\u968F\u7CFB\u7EDF\u4E3B\u9898", ru: "\u21BA \u0426\u0432\u0435\u0442 \u0442\u0435\u043C\u044B" });
        this.colorPicker.setColor(this.currentModule.customColor);
        this.menuElement.appendChild(colorSection);
      }
      this.menuElement.appendChild(
        this.createMenuItem(
          this.t({ "en": "Delete module", "zh": "\u5220\u9664\u6A21\u5757", "ru": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043C\u043E\u0434\u0443\u043B\u044C" }),
          () => this.deleteModule(),
          "destructive"
        )
      );
    }
    // ============================================================
    //  ЗАГОЛОВОК
    // ============================================================
    createHeader() {
      const header = document.createElement("div");
      header.className = "module-menu-title";
      const title = document.createElement("span");
      title.textContent = this.currentModule?.title || this.t({ "en": "Module", "zh": "\u6A21\u5757", "ru": "\u041C\u043E\u0434\u0443\u043B\u044C" });
      const category = document.createElement("span");
      category.className = "module-category";
      category.textContent = this._getModuleCategoryLabel();
      header.appendChild(title);
      header.appendChild(category);
      return header;
    }
    _getModuleCategoryLabel() {
      const m = this.currentModule;
      if (!m) return "";
      const category = m.category || this.system.moduleFactory?.moduleRegistry[m.jsonName]?.category;
      if (category) {
        const labels = {
          fx: { en: "FX", zh: "\u6548\u679C", ru: "\u042D\u0444\u0444\u0435\u043A\u0442\u044B" },
          sample: { en: "Sample", zh: "\u91C7\u6837", ru: "\u0421\u044D\u043C\u043F\u043B\u044B" },
          osc: { en: "Oscillator", zh: "\u632F\u8361\u5668", ru: "\u041E\u0441\u0446\u0438\u043B\u043B\u044F\u0442\u043E\u0440" }
        };
        return labels[category] ? this.t(labels[category]) : category.charAt(0).toUpperCase() + category.slice(1);
      }
      if (m.isUser) return this.t({ "en": "User", "zh": "\u7528\u6237", "ru": "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C" });
      return this.t({ "en": "Unknown", "zh": "\u672A\u77E5", "ru": "\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E" });
    }
    // ============================================================
    //  ПУНКТЫ МЕНЮ
    // ============================================================
    createMenuItem(text, onClick, variant = "") {
      const item = document.createElement("button");
      item.className = "module-action " + variant;
      item.textContent = text;
      item.onclick = (e) => {
        e.stopPropagation();
        onClick();
        this.hide();
      };
      return item;
    }
    createSeparator() {
      const separator = document.createElement("div");
      separator.style.cssText = `
            height: 1px;
            background: #333;
            margin: 4px 0;
        `;
      return separator;
    }
    // ============================================================
    //  OPEN IN EDITOR
    // ============================================================
    async openModuleInEditor() {
      const module = this.currentModule;
      if (!module) return;
      const def = this.system.moduleFactory?.moduleRegistry?.[module.jsonName];
      const baseName = module.jsonName || module.type || module.title;
      const srcLib = module.library || def?.library || "user";
      this.system.showNotification?.(`\u23F3 Preparing ${baseName}\u2026`);
      let data = null;
      try {
        data = await libraryStore.loadModule(srcLib, baseName);
      } catch (e) {
        console.warn("[ModuleContextMenu] loadModule failed:", e);
      }
      if (!data) {
        this.system.showNotification?.(`\u274C Cannot read source of ${srcLib}/${baseName}`);
        return;
      }
      const copyName = await this._findFreeCopyName(baseName);
      this._openEditorWithModule(copyName, baseName, srcLib);
      this.system.showNotification?.(`\u270F\uFE0F ${copyName} opened in Editor (unsaved)`);
      this.hide();
    }
    /**
     * Первое свободное имя <base>_v1, <base>_v2, … среди user-модулей.
     * Учитывает также built-in, чтобы не было коллизий по type
     * (Csound opcode — глобальный).
     */
    async _findFreeCopyName(baseName) {
      const taken = /* @__PURE__ */ new Set();
      try {
        const mods = await libraryStore.listModules("user");
        for (const m of mods) taken.add(m.name);
      } catch {
      }
      try {
        const libs = await libraryStore.listLibraries();
        for (const lib of libs) {
          if (lib.name === "user") continue;
          try {
            const mods = await libraryStore.listModules(lib.name);
            for (const m of mods) taken.add(m.name);
          } catch {
          }
        }
      } catch {
      }
      let n = 1;
      while (taken.has(`${baseName}_v${n}`)) n++;
      return `${baseName}_v${n}`;
    }
    /**
     * Fallback: если libraryStore.loadModule вернул description, но не jsCode
     * (например, старый формат), собираем JS-код из description.
     * В текущем libraryStore.loadModule jsCode не возвращается — только
     * description и dspCode, поэтому этот метод нужен.
     */
    _regenerateJsCode(exportName, description) {
      const obj = description || {};
      const json = JSON.stringify(obj, null, 4);
      const safeExport = String(exportName).replace(/[^a-zA-Z0-9_]/g, "_");
      return `// Automatically generated by CsModular Module Editor
export const ${safeExport}Module = ${json};
`;
    }
    _openEditorWithModule(moduleName, sourceName, srcLib) {
      const qs = new URLSearchParams({
        module: moduleName,
        source: sourceName,
        lib: srcLib
      }).toString();
      const url = `/editor/editor.html?${qs}`;
      const isTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
      if (isTauri) {
        import("@tauri-apps/api/webviewWindow").then(async ({ WebviewWindow }) => {
          try {
            const existing = await WebviewWindow.getByLabel("editor");
            if (existing) await existing.close();
            const w = new WebviewWindow("editor", {
              url,
              title: `CsModular \u2014 ${moduleName}`,
              width: 1400,
              height: 900,
              resizable: true,
              center: true
            });
            w.once("tauri://error", (e) => console.error("Editor window error:", e));
          } catch (e) {
            console.error("Failed to open editor window:", e);
          }
        });
      } else {
        window.open(url, "_blank");
      }
    }
    // ============================================================
    //  LAYER
    // ============================================================
    setLayer(newLayer) {
      if (this.system?.locked) {
        this.system.showNotification?.(this.t({ en: "\u{1F512} Patch is locked", zh: "\u{1F512} \u8865\u4E01\u5DF2\u9501\u5B9A", ru: "\u{1F512} \u041F\u0430\u0442\u0447 \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D" }));
        return;
      }
      if (!this.currentModule) return;
      const currentLayer = this.currentModule.layer || "voice";
      if (currentLayer === newLayer) return;
      const cables = this.system.patchManager.findCablesByModule(this.currentModule.moduleId);
      if (cables.length > 0) {
        const layerNames = { voice: this.t({ "en": "Voice", "zh": "\u58F0\u90E8", "ru": "\u0413\u043E\u043B\u043E\u0441" }), fx: "FX" };
        const ok = confirm(this.t({
          en: `Module "${this.currentModule.title}" has ${cables.length} cable(s). Switching to ${layerNames[newLayer]} will remove them. Continue?`,
          zh: `\u6A21\u5757\u201C${this.currentModule.title}\u201D\u6709 ${cables.length} \u6761\u8FDE\u7EBF\u3002\u5207\u6362\u5230 ${layerNames[newLayer]} \u5C42\u5C06\u5220\u9664\u8FD9\u4E9B\u8FDE\u7EBF\u3002\u7EE7\u7EED\u5417\uFF1F`,
          ru: `\u0423 \u043C\u043E\u0434\u0443\u043B\u044F \xAB${this.currentModule.title}\xBB \u043A\u0430\u0431\u0435\u043B\u0435\u0439: ${cables.length}. \u041F\u0440\u0438 \u0441\u043C\u0435\u043D\u0435 \u0441\u043B\u043E\u044F \u043D\u0430 ${layerNames[newLayer]} \u043E\u043D\u0438 \u0431\u0443\u0434\u0443\u0442 \u0443\u0434\u0430\u043B\u0435\u043D\u044B. \u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C?`
        }));
        if (!ok) return;
        cables.forEach((cable) => {
          this.system.patchManager.removeCable(cable);
        });
      }
      const module = this.currentModule;
      this.system.layerManager.removeModuleFromLayer(module);
      this.system.csoundGen.removeModule(
        module.jsonId,
        module.jsonName || module.type,
        module.typeID,
        currentLayer
      );
      module.layer = newLayer;
      this.system.layerManager.addModuleToLayer(module, newLayer);
      this.system.csoundGen.addModule({
        typeId: module.jsonName || module.type,
        instanceId: module.jsonId,
        instanceName: module.jsonName || module.type,
        layer: newLayer,
        parameters: [],
        mode: [],
        defaultParams: [],
        defaultMode: [],
        inlets: 1,
        outlets: 1,
        isUser: false
      });
      this.system._voiceDirty = true;
      this.system._fxDirty = true;
      this.system._cablesDirty = true;
      if (this.system.csoundEngine?.state === "running") {
        this.system._recompileDebounced();
      }
      this.system.showNotification(`\u2713 ${module.title} \u2192 ${newLayer.toUpperCase()}`);
      this.hide();
    }
    // ============================================================
    //  ЦВЕТ ПАНЕЛИ
    // ============================================================
    getContrastColor(hexColor) {
      if (!hexColor) return "#000";
      const hex = hexColor.replace("#", "");
      if (hex.length === 3) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1e3;
        return brightness > 128 ? "#000000" : "#ffffff";
      } else if (hex.length === 6) {
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1e3;
        return brightness > 128 ? "#000000" : "#ffffff";
      }
      return "#000000";
    }
    changePanelColor(colorHex) {
      if (!this.currentModule) return;
      if (this._changingColor) return;
      this._changingColor = true;
      this.currentModule.customColor = colorHex;
      this.currentModule.setDirty?.(true);
      if (this.currentModule.layer === "voice") {
        this.system._voiceDirty = true;
      } else {
        this.system._fxDirty = true;
      }
      this.system.forceRedraw?.();
      this.system.showNotification(this.t({ en: "\u{1F3A8} Panel color changed", zh: "\u{1F3A8} \u9762\u677F\u989C\u8272\u5DF2\u66F4\u6539", ru: "\u{1F3A8} \u0426\u0432\u0435\u0442 \u043F\u0430\u043D\u0435\u043B\u0438 \u0438\u0437\u043C\u0435\u043D\u0451\u043D" }));
      setTimeout(() => {
        this._changingColor = false;
      }, 100);
    }
    resetPanelColor() {
      if (!this.currentModule) return;
      if (this._changingColor) return;
      this._changingColor = true;
      this.currentModule.customColor = null;
      this.currentModule.setDirty?.(true);
      this.system.forceRedraw?.();
      this.system.showNotification(this.t({ en: "\u21BA Panel color reset to default", zh: "\u21BA \u9762\u677F\u989C\u8272\u5DF2\u91CD\u7F6E", ru: "\u21BA \u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D \u0446\u0432\u0435\u0442 \u043F\u0430\u043D\u0435\u043B\u0438 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E" }));
      setTimeout(() => {
        this._changingColor = false;
      }, 100);
    }
    // ============================================================
    //  DELETE
    // ============================================================
    deleteModule() {
      if (this.system?.locked) {
        this.system.showNotification?.(this.t({ "en": "\u{1F512} Patch is locked", "zh": "\u{1F512} \u8865\u4E01\u5DF2\u9501\u5B9A", "ru": "\u{1F512} \u041F\u0430\u0442\u0447 \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D" }));
        return;
      }
      if (!this.currentModule) return;
      this.system.removeModule(this.currentModule);
    }
    // ============================================================
    //  EVENTS / STYLES
    // ============================================================
    setupEventListeners() {
      document.addEventListener("click", (e) => {
        if (this.menuElement && !this.menuElement.contains(e.target) && this.menuElement.style.display === "block") {
          this.hide();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.menuElement.style.display === "block") {
          this.hide();
        }
      });
    }
  };

  // runtime-src/restore.js
  function attachSettingsRestore(loader) {
    if (!loader || typeof loader.configureModule !== "function" || loader.__pulvisSettingsRestore) return;
    const configure = loader.configureModule;
    function configureWithSettings(panel, definition, ...rest) {
      const result = configure.call(this, panel, definition, ...rest);
      if (typeof panel?.restorePulvisSettings === "function") {
        panel.restorePulvisSettings(definition?.pulvisSettings);
      } else if (panel?.library === "pulvis" && definition?.pulvisSettings) {
        panel.__pulvisPendingSettings = definition.pulvisSettings;
      }
      return result;
    }
    loader.configureModule = configureWithSettings;
    loader.__pulvisSettingsRestore = true;
  }

  // runtime-src/integrate.js
  var DISPLAY_BASE = 5e4;
  var DISPLAY_FRAME_LENGTH = 736;
  var SOURCE_SCOPE_LENGTH = 4097;
  var SPECTRUM_LENGTH = 1025;
  var HOST_CSOUND_RUNTIME_URL = "https://www.unpkg.com/@csound/browser@7.0.0-beta33/dist/csound.js";
  var MODULE_NAMES = /* @__PURE__ */ new Set(["GrainFreeze", "GrainSample", "GrainOsc"]);
  function isPulvisDefinition(definition) {
    return definition?.pulvisStudio === true;
  }
  function localizeDefinitions(api2, definition, type) {
    if (!isPulvisDefinition(definition)) return;
    definition.library = "pulvis";
    definition.type || (definition.type = type);
    api2.localizeDefinition?.(definition, api2.getPulvisLanguage?.());
  }
  function preloadHostCsound(system) {
    const host = globalThis.window;
    const engine = system?.csoundEngine;
    if (!host?.__TAURI_INTERNALS__?.invoke || !engine || engine.state === "running" || engine.state === "initializing" || host.__PULVIS_CSOUND_PRELOAD_PROMISE__) return host?.__PULVIS_CSOUND_PRELOAD_PROMISE__ || null;
    host.__PULVIS_CSOUND_PRELOAD_STATUS__ = "loading";
    host.__PULVIS_CSOUND_PRELOAD_PROMISE__ = import(
      /* @vite-ignore */
      HOST_CSOUND_RUNTIME_URL
    ).then(() => {
      host.__PULVIS_CSOUND_PRELOAD_STATUS__ = "ready";
      return true;
    }).catch((error) => {
      host.__PULVIS_CSOUND_PRELOAD_STATUS__ = "unavailable";
      host.__PULVIS_CSOUND_PRELOAD_PROMISE__ = null;
      console.warn("[Pulvis] The pinned Csound module could not be preloaded. Playback can retry the load.", error);
      system.showNotification?.(localizePulvis({
        en: "Csound could not be preloaded. Check network access, then retry from the Pulvis menu. Playback will also try loading it.",
        zh: "Csound \u9884\u52A0\u8F7D\u5931\u8D25\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\uFF0C\u7136\u540E\u5728 Pulvis \u83DC\u5355\u4E2D\u91CD\u8BD5\u3002\u5F00\u59CB\u64AD\u653E\u65F6\u4E5F\u4F1A\u5C1D\u8BD5\u8F7D\u5165\u3002",
        ru: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u0435\u0434\u0432\u0430\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C Csound. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0441\u0435\u0442\u044C \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u0432 \u043C\u0435\u043D\u044E Pulvis. \u041F\u0440\u0438 \u0437\u0430\u043F\u0443\u0441\u043A\u0435 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0442\u0430\u043A\u0436\u0435 \u0431\u0443\u0434\u0435\u0442 \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0430."
      }));
      return false;
    });
    return host.__PULVIS_CSOUND_PRELOAD_PROMISE__;
  }
  function retryPulvisCsoundPreload(system) {
    const host = globalThis.window;
    if (!host) return null;
    if (system?.csoundEngine?.state === "running" || system?.csoundEngine?.state === "initializing") {
      system.showNotification?.(localizePulvis({
        en: "Stop playback before retrying the Csound download.",
        zh: "\u8BF7\u5148\u505C\u6B62\u64AD\u653E\uFF0C\u518D\u91CD\u8BD5\u4E0B\u8F7D Csound\u3002",
        ru: "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u043F\u0435\u0440\u0435\u0434 \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0439 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u043E\u0439 Csound."
      }));
      return Promise.resolve(false);
    }
    host.__PULVIS_CSOUND_PRELOAD_PROMISE__ = null;
    host.__PULVIS_CSOUND_PRELOAD_STATUS__ = "idle";
    return preloadHostCsound(system);
  }
  function fitPanelOnRow(system, panel, layer) {
    const peers = system.layerManager?.layers?.[layer]?.modules;
    if (!peers || !system.isGridCellFree) return;
    const { gridX, gridY, gridWidth, gridHeight } = panel;
    const free = (x2) => system.isGridCellFree(layer, x2, gridY, gridWidth, gridHeight, panel);
    if (free(gridX)) return;
    const step = system.grid?.snap ? system.grid.multX || 1 : 1;
    const edges = [];
    for (const p of peers) {
      if (p === panel || gridY >= p.gridY + p.gridHeight || p.gridY >= gridY + gridHeight) continue;
      edges.push(
        Math.floor((p.gridX - gridWidth) / step) * step,
        Math.ceil((p.gridX + p.gridWidth) / step) * step
      );
    }
    const x = edges.sort((a, b) => Math.abs(a - gridX) - Math.abs(b - gridX)).find(free);
    if (x === void 0) return;
    panel.gridX = panel.lastValidGridX = x;
    panel.setPixelPosition?.(x * 20, gridY * 15);
  }
  function configurePanel(api2, system, panel, definition, placementLayer) {
    if (!panel || !isPulvisDefinition(definition)) return false;
    panel.parentSystem || (panel.parentSystem = system);
    panel.library = "pulvis";
    panel.jsonName = definition.type || panel.jsonName || panel.originalName;
    panel.width = panel.originalWidth = panel.originalPixelWidth = Number(definition.width) || 500;
    panel.height = panel.originalHeight = panel.originalPixelHeight = Number(definition.height) || panel.height || 300;
    panel.gridWidth = Math.ceil(panel.width / 20);
    panel.gridHeight = Number(definition.gridHeight) || Math.ceil(panel.height / 15);
    if (placementLayer) fitPanelOnRow(system, panel, placementLayer);
    panel.pulvisFft ?? (panel.pulvisFft = false);
    const hasPulvisRenderer = panel.pulvisControls instanceof Map && String(panel.draw).includes("drawPulvisStudioChassisAndOled");
    if (hasPulvisRenderer) {
      api2.configurePulvisPanelSettings?.(panel);
      api2.applyPulvisDefinitionLanguage?.(panel, definition, api2.getPulvisLanguage?.());
      api2.attachPulvisPanelRenderer?.(panel);
    } else api2.configurePulvisPanel(panel, definition);
    if (panel.__pulvisPendingSettings && panel.restorePulvisSettings) {
      panel.restorePulvisSettings(panel.__pulvisPendingSettings);
      delete panel.__pulvisPendingSettings;
    }
    api2.attachPulvisPanelDrag?.(panel);
    panel.setDirty?.(true);
    return true;
  }
  function patchFactory(api2, system) {
    const factory = system.moduleFactory;
    if (!factory || factory.__pulvisRuntimePatched) return;
    factory.__pulvisRuntimePatched = true;
    if (typeof factory.registerModule === "function") {
      const registerModule = factory.registerModule;
      factory.registerModule = function(type, definition, ...rest) {
        localizeDefinitions(api2, definition, type);
        return registerModule.call(this, type, definition, ...rest);
      };
    }
    if (typeof factory.createModule === "function") {
      const createModule = factory.createModule;
      factory.createModule = function(type, ...args) {
        const panel = createModule.call(this, type, ...args);
        configurePanel(api2, system, panel, this.moduleRegistry?.[type], args[2]);
        return panel;
      };
    }
    if (typeof factory.refreshPanel === "function") {
      const refreshPanel = factory.refreshPanel;
      factory.refreshPanel = function(panel, definition, ...rest) {
        const result = refreshPanel.call(this, panel, definition, ...rest);
        configurePanel(api2, system, panel, definition);
        return result;
      };
    }
    for (const definition of Object.values(factory.moduleRegistry || {})) {
      localizeDefinitions(api2, definition, definition?.type);
    }
  }
  function applyExistingPanels(api2, system) {
    const definitions = system.moduleFactory?.moduleRegistry || {};
    for (const panel of system.components || []) {
      if (panel?.constructor?.name !== "Panel") continue;
      const key = panel.jsonName || panel.originalName || panel.type;
      const definition = definitions[key] || Object.values(definitions).find((item) => isPulvisDefinition(item) && item.type === key);
      configurePanel(api2, system, panel, definition, panel.layer);
    }
  }
  function installPulvisMenu(api2, system) {
    const menu = system.moduleContextMenu;
    const prototype = api2.ModuleContextMenu?.prototype;
    if (!menu || !prototype || menu.__pulvisRuntimeMenu) return false;
    if (typeof menu.updateMenuContent !== "function" || typeof menu.show !== "function") return false;
    const updateMenuContent = menu.updateMenuContent;
    const updateSource = String(updateMenuContent);
    const existingAdder = typeof menu.addPulvisSettings === "function" ? menu.addPulvisSettings : null;
    const alreadyAddsPulvisSettings = Boolean(existingAdder && /\baddPulvisSettings\s*\(/.test(updateSource));
    if (existingAdder) {
      const addPulvisSettings = existingAdder;
      menu.addPulvisSettings = function(...args) {
        const result = addPulvisSettings.apply(this, args);
        const panel = this.currentModule;
        const element = this.menuElement;
        if (panel?.pulvisControls && typeof api2.buildPulvisEngineMenu === "function" && !element?.querySelector?.(".pulvis-engine-group")) {
          const translate = typeof this.t === "function" ? this.t.bind(this) : (value) => value.en || value;
          element?.append?.(api2.buildPulvisEngineMenu(system, panel, translate));
        }
        return result;
      };
    }
    for (const name of ["t", "showPulvisAbout", "addPulvisSettings"]) {
      if (typeof menu[name] !== "function" && typeof prototype[name] === "function") {
        menu[name] = prototype[name];
      }
    }
    if (!alreadyAddsPulvisSettings) menu.updateMenuContent = function(...args) {
      const result = updateMenuContent.apply(this, args);
      if (!this.currentModule?.pulvisControls) return result;
      const menuElement = this.menuElement;
      let pulvisItems;
      this.menuElement = document.createDocumentFragment();
      try {
        this.addPulvisSettings();
        const panel = this.currentModule;
        if (panel?.jsonName === "GrainSample" && typeof this.createMenuItem === "function" && typeof api2.selectPulvisWav === "function") {
          const slotControl = panel.pulvisControls?.get("Slot");
          const rawSlot = slotControl?.getValue?.() ?? slotControl?.value ?? (Number.isFinite(slotControl?.currentIndex) ? slotControl.currentIndex + 1 : 1);
          const slot = Math.max(1, Math.min(8, Math.round(Number(rawSlot) || 1)));
          const bank = system.csoundEngine?.grainSamples;
          const missing = bank?.missingSlots?.find((item) => item.slot === slot);
          if (missing) {
            const labels = [
              [{ en: `Locate original WAV for slot ${slot}\u2026`, zh: `\u91CD\u65B0\u5B9A\u4F4D\u91C7\u6837\u69FD ${slot} \u7684\u539F WAV\u2026`, ru: `\u041D\u0430\u0439\u0442\u0438 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 WAV \u0434\u043B\u044F \u0441\u043B\u043E\u0442\u0430 ${slot}\u2026` }, missing.sha256],
              [{ en: `Replace missing WAV in slot ${slot}\u2026`, zh: `\u66FF\u6362\u91C7\u6837\u69FD ${slot} \u7684\u7F3A\u5931 WAV\u2026`, ru: `\u0417\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439 WAV \u0432 \u0441\u043B\u043E\u0442\u0435 ${slot}\u2026` }, null]
            ];
            const translate = typeof this.t === "function" ? this.t.bind(this) : (value) => value.en;
            pulvisItems = this.menuElement;
            for (const [label, expectedHash] of labels) {
              pulvisItems.append(this.createMenuItem(
                translate(label),
                () => api2.selectPulvisWav(system, slot, expectedHash)
              ));
            }
          } else if (bank?.slots?.has(slot)) {
            const label = {
              en: `Replace WAV in slot ${slot}\u2026`,
              zh: `\u66FF\u6362\u91C7\u6837\u69FD ${slot} \u7684 WAV\u2026`,
              ru: `\u0417\u0430\u043C\u0435\u043D\u0438\u0442\u044C WAV \u0432 \u0441\u043B\u043E\u0442\u0435 ${slot}\u2026`
            };
            const translate = typeof this.t === "function" ? this.t.bind(this) : (value) => value.en;
            pulvisItems = this.menuElement;
            pulvisItems.append(this.createMenuItem(
              translate(label),
              () => api2.selectPulvisWav(system, slot)
            ));
          }
        }
      } finally {
        pulvisItems || (pulvisItems = this.menuElement);
        this.menuElement = menuElement;
      }
      const deleteItem = Array.from(menuElement.children).find((item) => /delete module/i.test(item.textContent || ""));
      const separator = this.createSeparator?.();
      if (separator) menuElement.insertBefore(separator, deleteItem || null);
      menuElement.insertBefore(pulvisItems, deleteItem || null);
      return result;
    };
    const show = menu.show;
    menu.show = function(module, x, y, ...args) {
      this.anchor = { x, y };
      const result = show.call(this, module, x, y, ...args);
      if (this.currentModule?.pulvisControls && this.menuElement?.style && typeof this.menuElement.getBoundingClientRect === "function") {
        positionContextMenu(this.menuElement, x, y);
      }
      return result;
    };
    menu.__pulvisRuntimeMenu = true;
    return true;
  }
  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function pulvisPanelFor(generator, module) {
    const panel = generator.getPanelById?.(module.instanceId) || generator.system?.components?.find((item) => item?.jsonId === module.instanceId);
    if (panel?.pulvisControls) return panel;
    if (!panel && MODULE_NAMES.has(module.typeId)) {
      return generator.system?.components?.find((item) => item?.moduleId === module.instanceId && item.pulvisControls);
    }
    return null;
  }
  function prepareDisplays(generator) {
    const previousIds = generator._pulvisDisplayIds || /* @__PURE__ */ new Map();
    const ids = new Map(previousIds);
    const scopes = /* @__PURE__ */ new Map();
    const declarations = [];
    let next = Math.max(DISPLAY_BASE, ...[...ids.values()].map((id) => id + 3));
    for (const module of generator.modules?.values?.() || []) {
      const panel = pulvisPanelFor(generator, module);
      if (!panel) continue;
      let display = ids.get(panel.moduleId);
      if (display === void 0) {
        display = next;
        next += 3;
        ids.set(panel.moduleId, display);
      }
      scopes.set(`${panel.moduleId}:display`, display);
      scopes.set(panel.moduleId, display + 1);
      scopes.set(`${panel.moduleId}:spectrum`, display + 2);
      declarations.push(`giPulvisDisplay_${display} ftgen ${display}, 0, -${DISPLAY_FRAME_LENGTH}, -2, 0`);
      declarations.push(`giPulvisSource_${display + 1} ftgen ${display + 1}, 0, -${SOURCE_SCOPE_LENGTH}, -2, 0`);
      declarations.push(`giPulvisSpectrum_${display + 2} ftgen ${display + 2}, 0, -${SPECTRUM_LENGTH}, -2, 0`);
    }
    generator._pulvisDisplayIds = ids;
    generator._pulvisScopeTables = scopes;
    generator._pulvisDisplayDeclarations = declarations;
  }
  function patchGenerator(system) {
    const generator = system.csoundGen;
    if (!generator || generator.__pulvisRuntimePatched) return;
    generator.__pulvisRuntimePatched = true;
    generator._pulvisDisplayIds = /* @__PURE__ */ new Map();
    generator._pulvisScopeTables = /* @__PURE__ */ new Map();
    if (typeof generator.formatModuleLine === "function") {
      const formatModuleLine = generator.formatModuleLine;
      generator.formatModuleLine = function(module, voiceId = 0, layer = "voice") {
        const result = formatModuleLine.call(this, module, voiceId, layer);
        const panel = pulvisPanelFor(this, module);
        if (!panel) return result;
        const display = this._pulvisScopeTables.get(`${panel.moduleId}:display`);
        if (display === void 0) return result;
        const moduleName = module.typeId || panel.jsonName;
        const pattern = new RegExp(`(^[\\t ]*${escapeRegExp(moduleName)}[\\t ]+[^\\r\\n]*)`, "m");
        const table = layer === "fx" ? display : voiceId === 0 ? display : -display;
        return result.replace(pattern, (_line, callLine) => `${callLine}, ${table}`);
      };
    }
    if (typeof generator.generateOrc === "function") {
      const generateOrc = generator.generateOrc;
      generator.generateOrc = async function(...args) {
        prepareDisplays(this);
        let orc = await generateOrc.apply(this, args);
        const tables = [];
        if (this._pulvisDisplayDeclarations.length) {
          tables.push(`; Pulvis display tables
${this._pulvisDisplayDeclarations.join("\n")}`);
        }
        const sampleEngine = this.system?.csoundEngine;
        const sampleBank = sampleEngine?.grainSamples;
        const hasSampleModule = /\bopcode\s+GrainSample\s*,/m.test(orc);
        if (hasSampleModule && sampleBank?.pulvisRuntime === true) {
          if (sampleBank.slots.size) {
            const csound = sampleEngine.instance || globalThis.window?.csound;
            if (!csound) throw new Error(localizePulvis({
              en: "Csound is not ready to load this WAV. Start playback and try again.",
              zh: "Csound \u5C1A\u672A\u51C6\u5907\u597D\u8F7D\u5165 WAV\uFF0C\u8BF7\u5148\u542F\u52A8\u64AD\u653E\u540E\u91CD\u8BD5\u3002",
              ru: "Csound \u043D\u0435 \u0433\u043E\u0442\u043E\u0432 \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C WAV. \u0417\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443."
            }));
            await sampleBank.upload(csound);
          }
          tables.push(`; Pulvis sample tables
${sampleBank.orchestra()}`);
        }
        if (!tables.length) return orc;
        const header = /^[ \t]*0dbfs[ \t]*=[ \t]*[^\r\n]*/m.exec(orc);
        if (!header) {
          if (hasSampleModule && sampleBank?.pulvisRuntime === true) {
            throw new Error(localizePulvis({
              en: "Pulvis could not add WAV tables because the CsModular orchestra layout is not recognized.",
              zh: "\u65E0\u6CD5\u8BC6\u522B CsModular \u7684 orchestra \u7ED3\u6784\uFF0C\u56E0\u6B64\u6CA1\u6709\u6DFB\u52A0 WAV \u91C7\u6837\u8868\u3002",
              ru: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0442\u0430\u0431\u043B\u0438\u0446\u044B WAV: \u0444\u043E\u0440\u043C\u0430\u0442 \u043E\u0440\u043A\u0435\u0441\u0442\u0440\u0430 CsModular \u043D\u0435 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D."
            }));
          }
          console.warn("[Pulvis] Display tables were skipped because the CsModular orchestra layout is unknown.");
          this._pulvisScopeTables.clear();
          return orc;
        }
        const insertion = header.index + header[0].length;
        return orc.slice(0, insertion) + `
${tables.join("\n")}
` + orc.slice(insertion);
      };
    }
  }
  function installSampleRuntime(system) {
    const engine = system.csoundEngine;
    if (!engine) return false;
    if (engine.grainSamples?.pulvisRuntime === true && typeof engine.loadGrainSample === "function") return true;
    if (typeof engine.loadGrainSample === "function" && typeof engine.grainSamples?.orchestra === "function") return true;
    const existingSlots = engine.grainSamples?.slots instanceof Map ? engine.grainSamples.slots : null;
    const bank = new PulvisGrainSamples();
    if (existingSlots) bank.slots = existingSlots;
    engine.grainSamples = bank;
    const flush = () => {
      if (engine.state === "running" || !engine._pulvisPendingSamples?.size) return;
      for (const [slot, entry] of engine._pulvisPendingSamples) {
        bank.slots.set(slot, entry);
        bank.pendingSlots.delete(slot);
      }
      engine._pulvisPendingSamples.clear();
    };
    if (typeof engine.onStateChange === "function") {
      engine.onStateChange(flush);
    } else {
      for (const name of ["stop", "init"]) {
        const original = engine[name];
        if (typeof original !== "function") continue;
        engine[name] = function(...args) {
          if (name === "init") flush();
          const result = original.apply(this, args);
          if (name === "init") return result;
          if (result?.then) return result.then((value) => {
            flush();
            return value;
          });
          flush();
          return result;
        };
      }
    }
    engine.loadGrainSample = async function(slot, file, options = {}) {
      if (this._pulvisSampleLoading || this.isRecompiling || this.state === "initializing") {
        throw new Error(localizePulvis({
          en: "Wait for the current audio operation to finish.",
          zh: "\u8BF7\u7B49\u5F85\u5F53\u524D\u97F3\u9891\u64CD\u4F5C\u5B8C\u6210\u3002",
          ru: "\u0414\u043E\u0436\u0434\u0438\u0442\u0435\u0441\u044C \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u0438 \u0441\u043E \u0437\u0432\u0443\u043A\u043E\u043C."
        }));
      }
      this._pulvisSampleLoading = true;
      try {
        const entry = await bank.prepare(slot, file, options?.expectedHash ?? null);
        if (this.state === "running") {
          this._pulvisPendingSamples || (this._pulvisPendingSamples = /* @__PURE__ */ new Map());
          this._pulvisPendingSamples.set(slot, entry);
          bank.pendingSlots.set(slot, entry);
          entry.pendingUntilStopped = true;
        } else {
          bank.slots.set(slot, entry);
        }
        return entry;
      } catch (error) {
        throw error;
      } finally {
        this._pulvisSampleLoading = false;
      }
    };
    return true;
  }
  function useHostScopePolling(system) {
    const engine = system.csoundEngine;
    if (!engine || !["registerScopeTable", "unregisterScopeTable", "getScopeBuffer", "getScopeVersion"].every((name) => typeof engine[name] === "function")) return;
    const active = /* @__PURE__ */ new Map();
    let previous;
    const remove = (key) => {
      engine.unregisterScopeTable(key);
      active.delete(key);
    };
    const refresh = () => {
      const scopes = system.csoundGen?._pulvisScopeTables;
      const panels = /* @__PURE__ */ new Map();
      if (engine.state === "running" && !engine.isRecompiling && scopes?.size) {
        for (const panel of system.components || []) {
          if (panel?.pulvisControls) panels.set(panel.moduleId, panel);
        }
      }
      for (const [key, entry] of active) {
        const panel = panels.get(entry.id);
        if (previous !== scopes || !panel || entry.fft && !panel.pulvisFft) remove(key);
      }
      previous = scopes;
      if (!panels.size) return;
      for (const [id, panel] of panels) {
        let dirty = false;
        for (const key of [id + ":display", id, id + ":spectrum"]) {
          const fft = key === id + ":spectrum";
          const table = scopes.get(key);
          if (table === void 0) continue;
          if (fft && !panel.pulvisFft) {
            if (engine.getScopeVersion(key)) remove(key);
            continue;
          }
          if (!active.has(key)) {
            engine.registerScopeTable(key, table);
            active.set(key, { id, fft, last: 0 });
          }
          const entry = active.get(key);
          const frame = engine.getScopeVersion(key);
          if (frame && entry.last !== frame) dirty = true;
          entry.last = frame;
        }
        if (dirty) {
          panel.setDirty?.(true);
          if (panel.layer === "fx") system._fxDirty = true;
          else system._voiceDirty = true;
        }
      }
    };
    const changeState = (state) => {
      clearInterval(engine._pulvisRuntimeTimer);
      refresh();
      if (state === "running") engine._pulvisRuntimeTimer = setInterval(refresh, 33);
    };
    if (typeof engine.onStateChange === "function") engine.onStateChange(changeState);
    else engine._pulvisRuntimeTimer = setInterval(refresh, 33);
  }
  function patchPulvisPersistence(system) {
    attachSettingsRestore(system.patchLoader);
    if (typeof system.collectModulesForExport === "function" && !system.__pulvisSettingsExport) {
      system.__pulvisSettingsExport = true;
      const collectModulesForExport = system.collectModulesForExport;
      system.collectModulesForExport = function(...args) {
        const modules = collectModulesForExport.apply(this, args);
        if (!Array.isArray(modules)) return modules;
        const panels = new Map((this.components || []).filter((panel) => panel?.getPulvisSettings).map((panel) => [String(panel.jsonId), panel]));
        for (const module of modules) {
          const panel = panels.get(String(module.id));
          if (panel) module.pulvisSettings = panel.getPulvisSettings();
        }
        return modules;
      };
    }
  }
  function patchPulvisChannelRestore(api2, system) {
    const engine = system.csoundEngine;
    if (!engine || engine.__pulvisChannelRestore) return;
    engine.__pulvisChannelRestore = true;
    const restore = async () => {
      if (engine.state !== "running" || typeof engine.setChannel !== "function") return;
      const tasks = [engine.setChannel("pulvis_quality", api2.getPulvisQuality?.() ?? 0)];
      for (const panel of system.components || []) {
        if (panel?.pulvisControls && panel.syncPulvisChannels) tasks.push(panel.syncPulvisChannels());
      }
      const results = await Promise.allSettled(tasks);
      for (const result of results) {
        if (result.status === "rejected") console.warn("[Pulvis] Could not restore an engine option:", result.reason);
      }
    };
    const observesState = typeof engine.onStateChange === "function";
    if (observesState) engine.onStateChange((state) => {
      if (state === "running") void restore();
    });
    for (const name of observesState ? ["recompile"] : ["init", "recompile"]) {
      if (typeof engine[name] !== "function") continue;
      const original = engine[name];
      engine[name] = async function(...args) {
        const result = await original.apply(this, args);
        if (result !== false && this.state === "running") await restore();
        return result;
      };
    }
  }
  function copyUndoHistory(manager) {
    if (!manager || !Array.isArray(manager._undo) || !Array.isArray(manager._redo)) return null;
    return { undo: manager._undo.slice(), redo: manager._redo.slice(), applying: manager._isApplying };
  }
  function restoreUndoHistory(manager, history) {
    if (!manager || !history) return;
    manager._undo.splice(0, manager._undo.length, ...history.undo);
    manager._redo.splice(0, manager._redo.length, ...history.redo);
    manager._isApplying = history.applying;
    manager.system?.lowerBar?.refreshState?.();
  }
  function patchLoadIssue(data, system) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return "Patch data must be an object.";
    if (!Array.isArray(data.modules)) return "Patch data must contain a modules array.";
    const ids = /* @__PURE__ */ new Set();
    const modulesById = /* @__PURE__ */ new Map();
    const definitionsById = /* @__PURE__ */ new Map();
    const registry = system?.moduleFactory?.moduleRegistry;
    for (let index = 0; index < data.modules.length; index++) {
      const module = data.modules[index];
      if (!module || typeof module !== "object" || Array.isArray(module) || typeof module.name !== "string" || !module.name.trim()) {
        return `Module ${index + 1} is missing a valid name.`;
      }
      if (module.id === void 0 || module.id === null || !Number.isFinite(Number(module.id))) {
        return `Module ${module.name} is missing a valid ID.`;
      }
      const moduleId = String(module.id);
      if (ids.has(moduleId)) return `Module ID ${moduleId} is duplicated.`;
      const definition = registry?.[module.name];
      if (module.area !== void 0 && typeof module.area !== "string") {
        return `Module ${module.name} has an invalid layer.`;
      }
      ids.add(moduleId);
      modulesById.set(moduleId, module);
      definitionsById.set(moduleId, definition);
      if (module.midiMappings !== void 0) {
        if (!Array.isArray(module.midiMappings)) return `Module ${module.name} has invalid MIDI mappings.`;
        for (const mapping of module.midiMappings) {
          if (!mapping || typeof mapping !== "object" || !Number.isInteger(Number(mapping.cc)) || Number(mapping.cc) < 0 || Number(mapping.cc) > 127 || !Number.isInteger(Number(mapping.channel)) || Number(mapping.channel) < 1 || Number(mapping.channel) > 16) {
            return `Module ${module.name} has an out-of-range MIDI mapping.`;
          }
        }
      }
    }
    if (data.cables !== void 0) {
      if (!Array.isArray(data.cables)) return "Patch cables must be an array.";
      for (let index = 0; index < data.cables.length; index++) {
        const cable = data.cables[index];
        for (const [endpoint, direction, expectedPin] of [
          [cable?.from, "outputs", "out"],
          [cable?.to, "inputs", "in"]
        ]) {
          if (!endpoint || !ids.has(String(endpoint.id)) || !Number.isInteger(Number(endpoint.jack)) || Number(endpoint.jack) < 0) {
            return `Cable ${index + 1} has an invalid endpoint.`;
          }
          if (endpoint.pin !== void 0 && endpoint.pin !== expectedPin) {
            return `Cable ${index + 1} has an invalid ${expectedPin === "out" ? "output" : "input"} endpoint.`;
          }
          const moduleId = String(endpoint.id);
          const definition = definitionsById.get(moduleId);
          const ports = definition?.[direction];
          if (Array.isArray(ports) && Number(endpoint.jack) >= ports.length) {
            return localizePulvis({
              en: `Cable ${index + 1} refers to a missing ${expectedPin === "out" ? "output" : "input"} jack on ${modulesById.get(moduleId)?.name}.`,
              zh: `\u8FDE\u7EBF ${index + 1} \u6307\u5411\u6A21\u5757 ${modulesById.get(moduleId)?.name} \u4E0D\u5B58\u5728\u7684${expectedPin === "out" ? "\u8F93\u51FA" : "\u8F93\u5165"}\u63D2\u5B54\u3002`,
              ru: `\u041A\u0430\u0431\u0435\u043B\u044C ${index + 1} \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D \u043A \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u044E\u0449\u0435\u043C\u0443 ${expectedPin === "out" ? "\u0432\u044B\u0445\u043E\u0434\u043D\u043E\u043C\u0443" : "\u0432\u0445\u043E\u0434\u043D\u043E\u043C\u0443"} \u0440\u0430\u0437\u044A\u0451\u043C\u0443 \u043C\u043E\u0434\u0443\u043B\u044F ${modulesById.get(moduleId)?.name}.`
            });
          }
        }
      }
    }
    const image = data.design?.background?.image;
    if (image !== void 0 && image !== null && typeof image !== "string") {
      return "Patch background image must be a string or null.";
    }
    return null;
  }
  async function restoreProjectSamples(system, data) {
    const sampleModules = (data.modules || []).filter((module) => module?.name === "GrainSample" && ["pulvis", "granular"].includes(module.library));
    if (!sampleModules.length) return;
    const manifests = sampleModules.filter((module) => module.pulvisSettings?.sampleManifest).map((module) => module.pulvisSettings.sampleManifest);
    const bank = system.csoundEngine?.grainSamples;
    if (bank?.pulvisRuntime !== true || typeof bank.restoreManifest !== "function") return;
    if (!manifests.length) {
      bank.clear?.();
      system.csoundEngine._pulvisPendingSamples?.clear();
      system.showNotification?.(localizePulvis({
        en: "This older project has no WAV list. Reload its Grain Sample files, then save the project to record them.",
        zh: "\u6B64\u65E7\u5DE5\u7A0B\u6CA1\u6709 WAV \u6E05\u5355\u3002\u8BF7\u91CD\u65B0\u8F7D\u5165 Grain Sample \u6587\u4EF6\u5E76\u4FDD\u5B58\u5DE5\u7A0B\uFF0C\u4EE5\u8BB0\u5F55\u91C7\u6837\u4FE1\u606F\u3002",
        ru: "\u0412 \u0441\u0442\u0430\u0440\u043E\u043C \u043F\u0440\u043E\u0435\u043A\u0442\u0435 \u043D\u0435\u0442 \u0441\u043F\u0438\u0441\u043A\u0430 WAV. \u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0444\u0430\u0439\u043B\u044B Grain Sample \u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 \u043F\u0440\u043E\u0435\u043A\u0442, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0441\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u043E \u043D\u0438\u0445."
      }));
      return;
    }
    const serialized = new Set(manifests.map((manifest) => JSON.stringify(manifest)));
    if (serialized.size !== 1) {
      throw new Error("This project contains conflicting Pulvis sample manifests. The previous project was restored.");
    }
    const missing = await bank.restoreManifest(manifests[0]);
    system.csoundEngine._pulvisPendingSamples?.clear();
    if (missing.length) {
      const slots = missing.map((item) => `${item.slot}: ${item.name}`).join(", ");
      system.showNotification?.(localizePulvis({
        en: `Missing Pulvis WAV files. Reload these slots: ${slots}.`,
        zh: `\u627E\u4E0D\u5230 Pulvis WAV \u6587\u4EF6\uFF0C\u8BF7\u91CD\u65B0\u8F7D\u5165\u4EE5\u4E0B\u91C7\u6837\u69FD\uFF1A${slots}\u3002`,
        ru: `\u0424\u0430\u0439\u043B\u044B WAV Pulvis \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B. \u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0444\u0430\u0439\u043B\u044B \u0432 \u0441\u043B\u043E\u0442\u044B: ${slots}.`
      }));
    }
  }
  function protectFailedProjectLoads(system) {
    const loader = system.patchLoader;
    if (!loader || typeof loader.loadPatch !== "function" || loader.__pulvisTransactionalLoads) return;
    loader.__pulvisTransactionalLoads = true;
    const originalLoadPatch = loader.loadPatch;
    loader.loadPatch = async function(data, ...args) {
      const issue = patchLoadIssue(data, system);
      if (issue) throw new Error(issue);
      let snapshotText = null;
      try {
        snapshotText = JSON.stringify(system.exportPatchToJson?.());
      } catch {
      }
      const filename = system.currentPatchFilename;
      const history = copyUndoHistory(system.undoManager);
      const restore = async () => {
        try {
          if (snapshotText) {
            const currentText = JSON.stringify(system.exportPatchToJson?.());
            if (currentText !== snapshotText) {
              await originalLoadPatch.call(this, JSON.parse(snapshotText));
            }
            system.currentPatchFilename = filename;
            system.forceRedraw?.();
          }
        } finally {
          restoreUndoHistory(system.undoManager, history);
        }
      };
      try {
        const result = await originalLoadPatch.call(this, data, ...args);
        const loadedModules = result?.byLayer ? (result.byLayer.voice?.length || 0) + (result.byLayer.fx?.length || 0) : null;
        const expectedCables = Array.isArray(data.cables) ? data.cables.length : 0;
        const loadedCables = Array.isArray(system.patchManager?.cables) ? system.patchManager.cables.length : null;
        if (loadedModules !== null && loadedModules !== data.modules.length || loadedCables !== null && loadedCables !== expectedCables) {
          throw new Error("The patch could not be fully loaded. The previous project was restored.");
        }
        await restoreProjectSamples(system, data);
        return result;
      } catch (error) {
        try {
          await restore();
        } catch (restoreError) {
          console.error("[Pulvis] Could not restore the previous project after a failed load:", restoreError);
        }
        throw error;
      }
    };
    const loadJsonPatch = system.loadJsonPatch;
    if (typeof loadJsonPatch === "function" && !system.__pulvisLoadJsonPatchProtected) {
      system.__pulvisLoadJsonPatchProtected = true;
      system.loadJsonPatch = async function(...args) {
        const history = copyUndoHistory(this.undoManager);
        try {
          const result = await loadJsonPatch.apply(this, args);
          if (result === false) restoreUndoHistory(this.undoManager, history);
          else if (result === true) this.undoManager?.clear();
          return result;
        } catch (error) {
          restoreUndoHistory(this.undoManager, history);
          throw error;
        }
      };
    }
  }
  function installPulvisRuntime(api2, system) {
    if (!system) return false;
    if (system.__pulvisRuntimeInstalled) return true;
    system.__pulvisRuntimeInstalled = true;
    protectFailedProjectLoads(system);
    patchFactory(api2, system);
    applyExistingPanels(api2, system);
    installPulvisMenu(api2, system);
    installSampleRuntime(system);
    patchPulvisPersistence(system);
    patchPulvisChannelRestore(api2, system);
    preloadHostCsound(system);
    patchGenerator(system);
    useHostScopePolling(system);
    console.info("[Pulvis] Installed user-library OLED and module menu runtime.");
    return true;
  }

  // assets/pulvis-icon.png
  var pulvis_icon_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAEAAElEQVR42uz9W49s65oeCL3PN8aIiJynXHOtfah9qFpVrl3l9qFsbNlF2zTdtN2220ZNgwELS9htNTSHi+4WkhtxAUZCMlf8EQSIOy64QYIGIWGrjYFWS9427FbZZbD3XjXXaWZGxPgeLr7T835jRB7mzJwz51o57V1rHjIjI0aM+N73fd7nADOD+V+0x1/3/Qvf0GuNN/ge3sNjf9uuKx/w8+UHfp15xb8/npXv7xx5vPZ3cF6Oj9fp8dcDvVH5Fo3FbQ9qyNfggR0u+Aa8n/dxTd/2MW/7/Xj8qD6oex2PTcDbX8fh8cZ+PNDf0+viO7xuuMH344G+N/gGTUKwD7N5eWwCHt498lj87wEBeLyojyuJh3qwU7p+3PPzfN/TBexu4fb3CaniGzC54VtYMB5rwYf960bn5Pj4hn/rCz/fw435tt/Lb/DhjHu4rvyApu8P5RziN/yeeyiN2mNdevtrd/KzHx6v0YM97PFQusQH/kGm/O/x14d53/cwOx74JP5Nu9f4QK/342f6nn+Njxf5g2kCeAeT0vuYsnjNB/ounxO/AYjAfb0GPjCSFd7w33HiNfER5n9EZh5/3e6+frzpP+x9It8xkQw3/H7c4IDGPXX+eE/Tx30dlHdFisI7uhYf2tT4IclLcYuJnbfc89+UX8PHpuOxAXj89XAmDd6hphZvCAfyLfXUd3nQ4IEUEj6gJuBd3nP4ACB6fGBwNN4BasQTjfsjLP8NrjePPgCPjcZdHNo3OTjwgbGS3wUJCh/oa8Aja/+dTbB4y6/hG372+MDJgY+/HuUt39rrznt05cMt4Xr7ljBpb3NIXoeK3Oee//E9e3f3A74FKApu8e98NO55RAAef334ssDH4nGzD9SbTmd43J1+65t43HBP/9AsnW+LDuCa4eLx13skFT/KAN/fm8J3LI3hIyr0zjzK+Z6v5eN7+GFcW5U8PkQnyjXfjetUPY+cgccVwKOxzgOwz8Ut2MCPv+5nXYBHQ6jHXx8w6ZJvGJ501/Llx1/3VOcfEYAPIwnvTT44j+Y4D3898BCf/2Nz+GE5DvI9+zXcxOTpscF8oMjO8IhkfCt9uR8P+cd78kN/zo/38MOXFz++Xw/czGn8lnTJHzJx403dzh4ht8fC9G1k4/Pxfrt3z4DHe/wbcl88vpEf5hvIt3Tte3zfH399kxrHb1qzyztMeXzTzzwfgIPp4697rhuPHIDHG+Tx1+OvD/mAxrf0/r5voy883lvf/M/uYwPwGBbz+OthE/LeNTGvZ22fInU9RKdDfAMbXtq7JWryxM+9q9TN93Vff5vOjBs3y49vwLv3aMctvo5vSRJ8fH+/+VAebuHoeJXxE+8pRKr/GbjD0CfeMHficeq83+kctxhS+ECsvh/R3UcE4L10ZnxH8jM8kqLs2+wyd1vr53fhSYE3uH/vW5L52CQ/HHvhx1+Ph+XjtbtjMs43eWWADzC5DDcwS3kf3vV8w2jctzWc4jWBUnwLkiuvQDnwOH2+MXJ0WzOgm9yLj+/Be6hJjw3AY/P0oTKy32bK5Q1gy/soiO/qvsF7DGbhPccy456aIb4nR8UPYUXBWzZgN2my8EgQfGwAHhuBb5b1Md4h+xff8LS461IE79LimdcEt9zHYY038JLHPb83fIsGF2/QaOAbGJLziLI8NgCPF/5b+Jp5C+8B3jJJ7KGuNPBAkA7ecM99FSTON7jefAtU6H00ALe5f3jDdLy7fm7fxF3/Y/F/f3Xoyvv9sQG4u4Mf32KZH+zhxZbe92rjNhPkmzYKeMeKAl5RrN+mUL1tA4AHIK/lLab8+2wA8BbuoI9eEo9D6GMDcM87bjwg+PjbgnzgHg8l3EMheRfX8LZTLq8o9HgLshhugfg8+nLcfLL+EHkDj7/ePRHaHmWAH8aN//iBeTeOaLhlitltZWt4D25usOsNVvp/wzVSuasMgW6aYX9Xkr43dQB8F4YzeCD37+Ovx3rziAC8RwTgbdcCDyFL/qakJDwAXS/e8fT1Nntj3hN0j1tM29dN//fJeXhTuJ/XQN94QFPqTfkBd22KdFsUBu/g/X4caj4QJPYxq/nuPuh4y0L+UBqAq5obvAX8ibcgWN2m6OMdKA5OseX5loftfSgF8Aa2r/fBk3jbn3GVXwBvYAN81wUW96hQsHcQ3ct3RHJ9rC0PeA372ADc3WH7NrwAPhB0BvZh8wRuag7zpo91m90+35DFj1tOirhD73fcsCnlW3Ik7nLPjjuU+L2vXf99F9n3TRh8rC/vjpSOxxXA+2X68w6h4wd987zh5MwH1Fjwjnf2fA+v5ybT/1VNBN9zUeQbGhnZPVoY4w7VDu+jQJ5yPnyfhZgfqAz3G40MPDYAd3td+AYTI95hA3DTg/VdkLSuM5+5qxhT3gGcjWt4EjgBp+Ma1vzbogx3WXz5gNLu+EB4H/fVDNHebcHkW7gUviuU4i707o+/bufZwscG4O4KIe+QPIY73OHjCn/0t33dNyUD4h0SF2/TALzJdcAtYfR3ITfEHe+5+YaTLe4A4r8N1wS39J9/KNPkmxgg8T0gA3ftr8F7XvM9/rplM/fYANzP9H9bT/k3Lca4Iy0xbljcb7sqwC0IlHfVkFzV4PAt3QVx4jnftKniWzQafMO1FG/ABOc7nIbv0iUOb3nvX+WQiBsSO/GGiMb7YNfziqadjw3AY7F7vA5vDu/xDaFK3iED/E2hSH2+uAGUfdPrhzvaoeMNGO5XvcY3nTLflil+i0bpUzP72ZuwvN8U7uUtUKm7huH5lrwc3gNyd9Om8m2vNd8RWY/29tHQD7kJeGwA3uD6PTYAbxZZ+pBkfLgjVzHcoHmh3T5rHbfY5fKWBzGuIb5dV9hvwYf4NP/5Z/I9PzGzn153fXgLmLX7WWu/JqafqV8z598PKz/jZ/TP/VP419D/+VaMctwBSsYbwtW4BWTNtyDp3bQQ4g2UHrflP/COi93bNKp8TzyExwbgsQF472Yy38QG4L6c6a5oDn4ifz6c+P6fcf09KUVson+M8ufy+4MUtJ/kr/vpqYJ9xa9Pb3Atfpbf90URtSuahxPwcf/z5pWfv1bgr/u6Gevfd/I18fRrWPu3T294z5TGRZsnfW9OKhXwDuKGcQf8htsWN96xTPI62P5NjIfKa7prQuJ9Edsefz02AO+tgPIDLP54Q0MX3PwxStE/vGGBO/W1p35dVey0QegLlzYSp35+X1j1Z5bv/+lK0dff/6RrSA54s9d56vqsvf6bNg5Xfe1V13XG9X9Xvn/g1YjFTZquT9feU2trk09t/T2+UbPDG5BbeUdcId5RuM9dTe+8J87C25JyHxGAe1KDPTYAb7ZDfJ9SJNyhLeltr8ctWP594Z+xXhgizMIVRWtG+hqz9nX6Pdd9/9rf37bQagHU79dCpj+vFKW1BqIvYDNO/6zy+zdtDG5SYPW56c879XOvaxD0/dL3J/Dmz7V/vLWvuep5rn3vVffCwPX1yNsgRXoPlJ9RUZDbBka9SbHGLdAN2v2vAG4zMPEeLLkffz2SAD/4a4I7JgZe51F+Q5b6T0583WGl6JffR/gCsVbI4xU/f+1ry98F3qzI3OWvteJ0aoLWAnWT5xHf8Ln21+FUY6HvwW0fs3+effHvv++q7z/1HPTvA2/+flx1bQde39goitA3dbdFqd54DcMbekq8TQG/CQeE95xueF+S6sdfjw3ArfTj74q9f9dwvd3AuOaqEJk3MMY5Be+fmvi1QOhBT5jhxAe3/NtVX7NWoK5DCG5abG/zvfq1a0X1qgZHC9za79e+bu2593+vf9Zr0j/ebYr/KSRG/6vvW72FePU1K6+3v3Zrr+kmKNB1TcYp5OgmvIl+jTHj9HsbeLM113CDr1tdXbyNsdB1xf9NftZ9rQpwRzbfj7++pQ0AHiCkfxdRsPYGMP8b3g/9tH+4ZorVKbP8j1Ik1g7vvnCs/HppZp+VgtIXGdA+MbOf36Qo9IWvPBZ4fSG8bXOx9rOva2yuM+tau1bXFdpTr3ntWq79rLXH17/X9/e65/5GH4drmsXbIhdXfc2pRutNEJtTjcxaU9PzJvom4WdvW5x5i0bgoTQBj8S/xwbg3uQjH1IDcNOGAG+mb/8JzH6qk76ts/d1yl+bnOXvPjkG+znx8iURY1ysGEgCANfek+7frvzgvwqB9lluEMr3/EKLBk8Uv5sU8664fFwee60orRWjQLM5rBfb2zQTES8t8LMbPVd9DmtTeWrCzs3Mzs1evTKcm9krsyv29qcagPRv6bLkxz2X+/CV2av0Y9LXnuf38pXZq3Oz81f5PTSz8/P83/w95fq9NLPPbtUs4prm8jp0SVGPeIMpP17T/OCGq5Cr0IPVdcWpQo1rTH94w2TL+yQGvqkC67EBeGwAvjEIwE198G9SzHG77/mJnWbqr+1S+6l+vYh98kn6t5//nDAjzs9b4Sefg4yuATAzA77M3//89IVCoNnn3d++MOCLkwfgq5XHOT/RIK00HKVw2anHsleBJtXp5cv8288i7NzMSmNynottfimvSLxwr21ZiF6tPIlz/fv21+5gfGXycxcvPl/7VwwvXrTrv/Y8AJAkPgfYmgP/s18tnwf0fTUz+5zEc3m8Lyw3aSQM4Iv89V+YmX0BludVvz5/zef5uZ2n9wK1SeivzavuwrxKz/v83PDqqmLyaq0YX9VorDV/tfnxz+WVFnSc+P1N1jjXNQVXej3cJBKat4iNvu9CzEcHwMcG4NvyWnEDVv5NJ/qOqPfTE6xlLfQz1vfYup/1k87HH/vC+Yt86L8sjxIjzM5Bxlr0U2EgfPFfFr/lv/nCdKporxU04EuSz1CaCDKi/Nd//ToMnh7/i9XnedVzX/tzeh7re/Lyc8ye59f1JVND1P6u/L4Ux9I4leex9nz655L+96y+j/r80vfrdNwmfOBLrjUIZqkte1Ff63N5n5cFVIu7PkZ57GUjlq7Ll1+aPX8OfmFmz0h8+SVY+sXn3ff178HaZ2vt531R2sruOpbHCyHEU1Nqu7b+Z39pZi9CiJ+b2Xl6XL56tdZo9A3HqeZA1RU35Q/0XIOfnSrw/e+vawIeQmHmY8LgYwPwob5W2J1P+73xzikp3glC2CcRFgLtn8mU/zFhJM5jD4eeY1lk+oK/LDTX7YnXi8DNCtxpBOGqYl2eXypaVzce/nFONyC85hr0j7HeYFz/mtabo9PXhSBjuN21Ktdk/fHb89TXeLrwX/UYa03B6eveCuapn3u6uXTF/GYf1vwzW3N26v1da+7K9+UynpuJgqycd4hPahLWkAPQNwHhFk3AGnpw0hfhJg3CQ2gCeMd1gI9F8fH1vo/ndhuXPVxN1jvAbB+uZp6n/35iZj83s08+Mfu5Hs4k/DRvWE6zp4uMn/hBMoZlAWiH5tXFHVwWgzZhLovKTWHbvvg/MbPXJ4u+FilZTcRlgdPrFIO/RsS6XrsvsmsEu+VrOV2Yl99/dZFe+7l94QtxbXK+rgjqe7z8d//e9l97qhFc/vzrft6S7HmzhsnfB3q9+9ez9vuEQqV7JP1X750v+UVZbay8JgBl9cS0UQr87DMhvS6agFMcg4ilZLZHD65sBB4iWfBNMjMeG4BvcQPw0Fj/eLPdfS/HO6W/n6Hw/SefNMj7F5nLVv4cF5P9R/kgnIOHyon1Yr82ia0XgVZoFe5ch4t9IXp9ww9mefxTkrSvzewpzb7KX6dFuhU/XxxeM33t16b/BS7iGtHMNxRfty8gYbbD+usEgYuV13hmZq/l91b+zLXnes0knJ/f2nNYW39cMP983qZB6QvyGtclPYd6fa9Fd9401nqJPJyt/sz1r3vdNwE81Tx0113OnHTdGuKw9v1Xv3ZdQ5Xn8apwUKw87im5Zs/Z6dcIfTPg0IF4C27A+2wEeMd1kI8NwOPrfR/Mftzg33C1pezsd/bfNfskxrqfXLLxzzsW1HmF8dvEmArk6eKixe8MV8vMTsHBawXl+t3/GnnPFyB93LUd9lUF8zTsvUQIvs7X9OyaBimGdu3rc+PpNcNyH9+jD6lAn61A4cQV0+1qmJJ/DuVng8tm51Tj1a7DGp9j+fzWGPuvcwG+Cs6/yM/9zJYyRNDsgqnZukoN0Tcz6yjCSpPWPecnZvb1SnNVrttyhXL9euPUOuxLlvUBANor4ysb4vVSyf7XEO0k+bA0AL/DG6wDbsITeJfKgceY4W9xA4AP7OfjhhA/fME/5cPeOv1P7Bjsk0ZOUlJe2dWfIuNp4V8Wf7NSbNYPUg9/Xr/775qDLZHO9qv32jeRhJ1+rFXEArZLv9ml7+FFv6Muj7czw+XaAU7cYAcfuinRzBBvo5EHEH1haD/fF/iCbPSyt9MrBfl9V6yk6FzRhN1sHXNVob0Zr+OGiMGN+CG3cZy7mjuwXEeltcllTO/xsvlY41tcz0HwK4kQvopmxiSHTf/2sZnxJfHZZ20NcH5u9urVGvFwbYUwxRPrgbiCxtw0WfJDaQQeG4DH1/ROLHtxs7/7FOvWuidIfGWHTyLGFyhwvlWS3nJn2hfrVPjL9P/EbkPgO6W757aDhS/MbNdPgd0heSEfyp1cE/nenZldlK/bte9Of0/sdnleNERtCNrjEdt6DbYALimP4L7FD6A3Machtu51b3FxQdiW2LoicGlmxsvL8tzKaye22wZ7138/qfkn/MphA7M9t1v93vJUtq2wpH+kbc3scoF8cK3ZuIo3sERyVtURuD6Kt3+MdW+IU4qCqz+jV6lA1pAC8HrL2gU6Fv30369Y7NoG4CpiZFsvpEZgnTvhGq1EPlw0Atb5FZT/KWnwZ2sZAvENVgH3WWAfG4BvUQPwUOH9m04bOF30f3KCxR+X//0kFfyPuw97mvo/6nb5dA3AqYkt76tX2eKuWVisqJNiYLcKN2/RE+PWi9gpOd6NJrnrmO30BdK/5tPs8nXG+k1QiRM78ZXDZl1md7Vj4ekGimS4ZqVytdrh8sIud13hujDmJmtRvHcZNdmZ2SVc83ZqEk+/32VkZUuk5oOwXfYKMLNt/uJLy81J/Tr33K8Pk9m1a7HNj31phm3qevLP2Mr/9e/R1swuFfnZEtv6wHq/XJavLnv7eOEbRjZUxfNO1u+rq/wIXtcGoJE0lyTFJhUN+b9fVC7By5ANpj7rr2ngUnbo1AM3WQ3chXXxu1AH8AO2tP9WNgB4oM8HN4zYPVH8P8WVO32L+MTMaIR9bPaLJVvfijxP4f4m/eobgDOcmogWhasU+zNb0NTSUURsuV3bPa80HUup1G3h3ts0A+ts+TXW+uphe5vgkrXVQLiqmbipH/pVvgcrDHtc8fO4IoXjuuLCzOySDXho/7aT/3tRf5fQk/ZnK39GQ07MdjviohbibSnGtj3xugpKcmk7ptKaHmh3CV70TcCuojStwdAnRWJrBnKDUzyLcg0ueIGtbWt7sMOuvv70b6U16Nc6p67rpV1eIi6bgauMgq7zq0hcg9YIXM83KB4ZK42xvXo15MYkRFuVHJZG4GenCv9tpYPvOoL4m9IAfKsRgIfO6MftEQAt/p7FbxZhH6cp/xSZz7vsRSz3+YTZWVfY15j6Fd0L3KZp/uba+k0oxUeLkpcBFmjazGzvGO12jcf9upTsZEeM/hBeJwCefq8URr/+NtiY2f46hrilx6uw/w12/0SeKGG2pZtNfdMCD69PJw65A4GtXPM9lyjJKWLaGhS/nGLXkJvLXIW3MjHfRsO//pxyQd2dcuczS03phV3aLqMJtbkNb+hJz6Xr4dXWxD3ikp87AfDiApSmhVf7SxhOEELn1AC8Zi8RXW8AGqejuGz2zUBaE2gzcQoRmGH2O/GaBoD2bg2FeMvi/60xA8Lj879XE5830POvwf0RZsdgH6ddvtfjP3cT/qmDyOuSWwNQ/26XiuCOaRo7A2ivzVins024/oOygJ+7aX+TIdFW9K+yoF3/tS/Fla2A3g4JSD9j3xXmKVz/nl5FmDulhljsik9yLq5n/i/XCVj1RHC+A/K+W4aAbWWPvWrww7Um5up1wU2Id1dxPd5Gr321Nv/0/bFomK5sZFbeC/neTWlk831avubQcyj64hzX3v9LXHK3IKtucdo745KXlyE2kiLYq0TWuANrpldqVgSA+By0c2NrBsrXjnGJCvwOr1AH3NZZ8G2L8V3lvfCbhgjgIcAQH1gDcJvo3OtQACwn/jXI/xjMXJBO9dK/3l1OD74n1sh8pehXkZbYl+6UXXctjNwdQlxC/dt2sG7Tz9/Qy9/2iRVQ4WUYyEvCtlZ3sNiD7nxtg7ZxQ1h5zD1hG9D2+aDedP1DB7UKCS09nhG1z5Dv40SkH5ddAg/iWDcR5c/1OW7McEiHuyvEU1dM8utyj3cFiW1tRXJC/hhSDSJYUYBDfpkbHmxvdvDF6GpDoUVTwOuTDJeFctn8TPBFs6Ab2vCV7y/LgfQ8cgO4eE5X+CFco84oCEt947sGr7IQ0Ar+mub/yildnuNeyIHG9bVLvxZbWcl164rLy30p/tIUlX9/faMGwN8LXxi+BPEifd2rVxoWVdYDZq0ZqKuBtcJ/nbPgXRffd9UAvG/k4NaxyI8IwP0W/2u0/Z+uSPmW8bkff0zM8xzUTz8V62ZasyzOZ+tw/ln6vjM3KW5xFZS+nOK7X9vCHi8Hyp7kBtw0gt+2NRh5Bz4GLRB+B30gYGw/a981HdYVu3JdJ5CXcii34nGoh2074DbSD+SieB0MjQ6LqEVqYxvbm2Ejh83e9tzYlmZ7KW8T9BHSdx5oRuzleemf15j1m1wo9ycg8U1GWZaOf0sY/4BD+bnc9wXgkJoTXnYIxdaIPZwu/qTig30DcAXHIr91E4n9XhqgqXMFPKSmawtwv6+iipie03710G8rnFNBMzfjkdTXs+leF4mpvvdmG5tszz0KX2LiCODIgxmtFPy9FuBD7BG1NYSnawRC935GLdyXeb1gZrSLnuvRoz6veZon0EiFyhcAEJNV8SBcBkUEhlM+AvE9NAH31QB8sEmFH3ID8JCm/2uMeq7b759K1kt7/vl8Dsupv0H5Xp63PFzPzojXZrarhfzMYpzDCXh7dZ9Zi/GWsMt0+G26gnK5Al9v6nM1pAKd/zwxGAk7mNk0mR2ObNKkq+xZT8rIbrw3bo+bCvPECVdMrN2Od52XcMKwJX+v032vWR7L8wF9k9DaBLMD961NQWssNrmZ0T+tEi7DKS17eS57M3rg40AFXRbFAcZEn1/hgFwStjFPJr3MCEnX2Gzc9J94Fvvu8zSROADyfHLbZca9Fsu9Xvvy3yvsgXvU3gQFUgRpv4oQ1edWIH/f8LAn6uXnebDaCOyt2iu3f9/zKntkv2abgNzEnV7pXCQ1RvnzhUcGTlskX1Dli15d0BwJP89GRKnol3/vG4GFfPCqFcFDheH5TXIQfGwA7q7w43r4v2j4l1O+ZSa/SZJeIfeRz1ele+QutAOejWy3S//drSSxxbgJp6DQVOQT7F4Om+2qhG1ra/vSPkFuiVAwcBoxVSSACkvjYIgbIB4AohxKWnDq+v9A0yKpkPohT4v7w03kf3Y1JJyf22Yy2+/BaYItmo0j7TBl1GLDtu/N3yvNjU0jCv6LgzF93Rrk+0ZkNDfpuClx+byRnybNjvGqAKKrD7QeKk7IzRKVWWWu47Tx1EkUIRf0NYJlktgVBCk97rYSPMtGxr/Hl0gEyL3U87a/aY2XTo/p307lWEjRx3J1s2F5bj08n6Z/8ADQ9hlhsfx723crgE1dhfQy2rZWWJJdfQOduQI7Y134XWQ/jIv2frfnd1l5BV5h4BMimyNhsSY+uRq4ig9wU5IgHxuAxwbAHkBSX//7W0z8qfi/fLnw4ncEv2XxP8uTf0IBzs5Okf52thLSEhwUum1Q82aVU7A112AsYOWpTnU4HCvEyGlC8QKwLFecyJCQi7QC4MhSjCQspUwcB67poXUrvK/TVy272N/APa9AtiufWkA+vHTwLpGedynzh+VjmotkoE1XPhHCjIJ++ECbzYZ9I3O91z9oNplNee+fH2syw8HMRo4wIw4miMtBYOGN40rIuuVgp2Jq1/bXa8qKq/gqK7yGcm+Z2T6jR3vUJmsqDUz5FWKagtf8ImIQ+DycOqRv4zTpeCPuPZhkNZdf90jUhvZYeBMHuWcQO5g9HvJrARBtv65oKLyXLYyXlOeyV1OkwwpXozXs6fN2sVgvNO+G0lg1G+j1BkDWA1+An5+D9qqQENVquDQEm9glEPLEWuAhpQ3epAHgYxF9N8RCPDDP/ivgft3xH4J1cr6XXJL7TkXUNvleOmR2uxh6dvBps5ltkwJuinFJf/hunEFPK0Z5s5x37FM95KaOkLQGWebnPZUCSoxpfRE6clssE8YRRwo64O+Dw1Ue9GX6tiv23sb0Ve1r5YHzzy2H/SFfj1Q4c8OSCutxNLOZq7vGyZiaGjV42aMU6NbghHiVW1sq1uBUe4pcdM3IxDmwfd09L8l26XHGfP0NxgFmx4SsHIzAkWYNuWgoRr87PZxEARIsf+DBpobY7Pfd9c+IzWQ2yYR8kEOzvtsHS9f5YDZNI5bFNn3P0cxGO+YmBTw6YuIeqQFLSE5pgPrruwGojVz67dQat4Peh5t0T0xe4TJK8U3PKYZ0vxwc8TJ9NmxNhx+PCNEOrei3dcAxtu8Dc/NeSYgN5fBcGQCez7G33Exf4lTT5p9XggGa2ZFfA/ShUP1/ixOhmfHVMET7RR9ffHItEB+Ii+BtOQV8nKLfLaPxITQAOI0ArJn4dJP/SvFvu3liHWZs2v2zM5X07fqI2fznbe34t1viosL6YCOJXRqw85P9phX3zQqhKzUIG+MUg5GBHOpkNa2a7MTAccTIGA40jBZCIwQ2172kYT7yaKCdmMhwnNPENIF27CH7XDRJDNwHG0fkryEwUxUA7XsqnJ+/bsNyaB/y6x3NYDYah7S6GM3scFgjt+WmYDoSx4nHERyPCqce7Zh3v9MBxKbB7werJDLb7xPiYFN+DkfQpvR10+Fgx01rCvYkpsNkHGM4kGE0MxzBw5RfHYeU4zDm55mL0Hyc42hmRwNHMztKc2G+olm5zjaaTUfQpqPZYTSbjnYwYyqkIlc85Pd9LDyPAtFMSeZar115cPjJfrLUJB5GHEfCjr6hA0Ab00Ufj2ZHm9OkOsk9kx/HDmbjSBzNzI6jkQekWyU/qQIdWbmfEnJzNKMdy3Uuzy99PkbG4UCDHfPnbTSOR8OhNly5QR7Tz7TxaJjB0cBj+XvHxYizwYhjiMAxNwRGYJ5LM7Dm/qbNd2omY1iaOh14qI1ZX+j3sjrByfjry8vLdJ/ujLgsa4DXXFcSpCbBNQHOR2DNXvh3tAHgPTYBvIcawkcY/f6e10NqAK7b+a9M/cvC/8knZj83s5cxhpjS+UKMT8OaG10fnasSvrPKrK+64KC6drLt87dOG75d7Fc3m43t93vbbIgky+og/sLEJjFyCGWHH4cwlMMuHV5zPGKOOM4zgIhDmkTSpFlcCueB4zDaIa0DxnSAGo6Ix9QARK9RT5Npej4HO9hkwDGmUpIPrzLucAyT7WETQ1MaGMyOPAIxwcbgNFVyWCiNQyr5x2gHxDRxHYxjgvyng+EwFQh5DFMl1a3ttCeazVFIjfFghzRtHupmIQLHWV4nVsiNIV/7fOAX2HjKe25H1wM5jBxZtP/EMRWywr8YOQazEXnvH4EQD22yh5XnNuXndMj39SSQ/4FogUXWeq5D3cHn5qlK+xyS172mFR3/gV1xCxzHwQ75dY1jRi+OMqVXaWeBqqNel4boKAciIyLWrxLyPdAeL7aG8TJ9734CpynkMKewbs7DkN6LKb++Y5G3RjsSNprxkO6j4zTPmMMBmI8ZjWEiTyLiEKJtkmpmYwTHYRjJkJtF7DuUa5Mav7pW8jwD9zoq4fZwKGjDgevcgfL7yxSKdYHoPQYuOl+DENv/0lqgKQaUG9AbCf3OqQbgKi4K37JY47EBePjPg1fElt4H4nCbqR+niX6xK/5u1x+Si9/T4M159AP9ZLnnPSN2jGFFutcCX7aewFfJfaWh2GzM9sRms8b2j4GcMlw/hMkM4zjiYGZhnucD5ojDMR4OB3LPEIfjZhimHcBdmLbbKWyncRw2wzCckXxKTE/GYGc2hi0wPRnDMMV5fgoMOyCMgAUCgIEBiAbOpMVoRKAhTauISFNzZEIKSVqTPSWWQAyMoBEGBNIGwEajjTFyCIAR6U0gEm4fYohmEQhIHgIh0DiTtJlGmhHRzIIZSCQFBgCL85D+1hAMgJFHA0I6+PMZFmhk2ZXOJKPZTBoYGGjpjqhkRzCEGPL9EjONjgRhwSzm/L1ghEULiIikhXSAIhgCiBg5AAwkhhjNAiLnfJnikQCKMVAoUHSZysq9yvQjM9xsxgBjtNkYU1MQLIIGaUqYLkUMNGCGIVoKKAzp3av+DGAgAiNmgjGahYIOpbRCIPnh0xAIGmhE+stc/KOVp89AMhoswCymlQzNAmmMIaTow2jBImcLEWYhXecAIloADDBGML8HYORsoEXSGHPBTNe6roMQALMQaSHdShYMlprhyBDNLACMkWDiT8CiIYR0rQPAmN9sEANpY3r2mBnjJQJez8fjfo68JONX4Pz5zPgLzvMvjmZfhnjcz/P+cHl5uDTDXFYD4zgOHMM4chg4DMGORyn8czzCOFlqPhun5lgaJQKpIdzvVYlwWPGHKByFS16YEYsMhuYzsCQLNpJg8hEI0ZMESzOwiV22wHX+AbctwryBNftNpYN8dAK0D1bOxzsw9cG6pv+QJ/Fj0GS28/PexCeG9r9SiJd+/CRhZ2ZnsutfwP2b5GS3WdXsZ6ngJrGXJ8bgG42NjYyB4zAUqB6Y43Ge53nmYf/l3sYxTNvtuAvT9NFm8+STzWb7yRDGXwKG3xin6XvBwkdEeJZMBMOZERMtjmQcaDakA2RIRylpCKh4dDrUc9nJnylaKS/MJ2npBdJZT7JMlGaWOoXsc1f/rf1dKnELZglphuAMBcpPJ1OZY0zPAYAx0mgxPy7y15kFuGdtqTSVGwzGstYsr8dCfk3V9CjXyChPZTayuw3BfI3QXhBSFXJfBrMY6Z5Pumb5teTvSJ1HqK+1PXeknw1aMBiNFhkNDAbQ2H14UF97yAzKkN4TpOfMzKRMzyGm60DW10N3tdILSMNquiYs7z5jfaymsLR0fenfWlh6jBj1ycIQmiAiv4Pugxzz/VQuPiD3aLvFVBxqFmHRYnq9+bYi48LCIbcd9X1N1wqefcpojKkPyXfcEcTlbPFrmH1psK8sxi/m+fDKGH83Wvzd4zz/03l/+MXxePFVjPNFjLzAFI6jjeAwhDEjg0cDMc8ZdTryeLS8cptjQaQO2MZE5EXsmwBFEi5yzsPSrriSBTv5YPsv8FX84ovSANxoLdDzA943MZAPxPjnsQG45593nbRvheVfSH4Ry8JPkM+qiU+L2d0t4f+zFqyj7nweJciNwDZ971bcykRvD7MpS+9iqCzlKe2Gy4R/PILH48V8PF7MMc7jNG2eb5+ef+fJ7smPx/HsJ8M4/mQcxx/Bpo/NeG6wp6WMl4Mr0owxGmmMcWY69GM6D5krgSvGhBnywYlSgClVsaLB+ZCpl54xltk2ncuQpiGSAaj1xOTxU91GmjtLwWf32Sbr9zD/maQbCpC1Ak4ykCs8tQrlslvD0ksBTwW9VnGWn1Z+FnJ3Uel+peFIPxu1uyFdK5GKEnIBqZo8VtAE1rVEXVvM3uC+tmN09yPqtYT7hGR5m14ZFFkgXfPWzvOCo1hrHFaOW5JM1gOwyAhYqMXff7k+RrrvSuNTrmN5F/oGIONLhjWkGFfQvoUIKNeJ6Z5LzUt+37RlQjCUdl2oPkSyjqjtL2gIQGqw2mcu9a+M8QIIn9HiF/N8+KeM/J3DYf8POO//0cXF5S8O3H8NxHm0keM4ghzC0Y7EHGcgHNPKDjE3AnMIw7y3Q4LwD2WdsndrhDTdX9KMuFDOz0XvPHjhyIZtNfBVDCHE5ChYTIR6NMBZCvfrgXdFDHyMA/4W2vmurQCuaAZ62D9Z99pL4jwT/BLs/9RN/Kkgn6HZ8+Zf2aJ354p/v2fcJhlQle5tOu13IfRN2NTmIhX/cdwN40gcj8cY42H/1Vev593Odk+ffu9XN7tnf3TanP3hYZx+/xDGHwF8YZgGME2ykTSLjJGMkTMBljksH2MgGet8WibPdurn6SvUCtImP2ujUULPQwai8yAll5wmaAFlYq9FJIiID1IczdKCoRUckt306EteaQLSDw3WSm9pSuj8j2P+saEGNSdUnbIilp4kFydXYksr0a2Wy0spZWTJk21TqKIYNC6u2srNjtRYGaRA0qGxlGFVnhOsFGZWiQTqjF7aOkVXWFAb6UlgqTELGe1HbQrZ7g/S1Gyg1s2urYFeTu1oAFJKsLScrWHK/xJyc2LabgmZwT0wAWVPsnWj+YFjbRyBgIYCoC5CUGb+tKrIzTPrT0NpECD7F5YWNwyGgBDSz6DxgMAvOM//Xxr/STxe/n/2l4d/cDx+9Q9fv774/wHDfhzHwCGMdkwkxCOOMfN4jjlQaD7gGG0PMYs6xGVmQEl9TNLB3c54caH8AdDstVP5AMNcSIKvXvVIQC8Z/N0oxZ83dA/kYxPw2AC8qa7/quLf7/zXJ38p/m3yjyHGeSgTv0L8idHfh330+/1tzR6v6vxC9quPNYZJin9pBsghPBknHI8Hzq/3h73tbTw7e3H+/KNf3W6e/dY4bf9kCOMfoY3fDQgWY7Q5ziTjXA47AV0bCg3C8qEFPYUr5BzLEEmLuXTADCFgQcgFZTZzU3U92GNsRbcvdu7x4IsmGoJupaNgGxC7aqHlgK2A5uIk4339OqIWJHWsMQvpB1XYOR3O/nvzyqBO+AJCB3mNVqfT1M2UqTkV+ZjrVFuTYDGRZjQABWBhfRUUdCYz8FqRrXW+diwpILaD3NdSogqqUd7Aiqgsvg9yG5QX1eDzVvCpG5ulSTLcRse7FugmBSs9FjMmxbx2yF0apKOQK9ZWPAVbyRev3At17WFs919xBEBbL5D1SuWmJ8r1mumubX4/QMfCsNQrJKqKgTYEBAQMZkP6T2ooLkH+0/m4/+nxePn3Li5e//3D6y9/NoMX4zgMZmPIioTjPA9Hs0TITYX7GPeoVssnwoNa/HOJel4aHoUIXM7AMANgCF/n/4b42We9IVVpAqaYEwbv0yvgNnkBfGwAPuyff5v0MSwL/5qxzzFcV/xLA2C2C70//84Vfz/tOxtel5O+baqAidio1S7HxLAfhwFAnOf94avj6+PWds/OP/7eH95un/4ru+3ujyGMn9LwkREWY4wk5xhjKY11y2rmoeEQAJ3odMddi1vdp+YDyhocDzQk3E1xqJuB5WetTuGQQxBlX9rt2VsjkpBqtClbpv82rUUZRuH4BTrrBXhIuBkt1q8jrBVYopblNCWzcQfqPJ6LctsFKx7goeqMUfseSS5ia1us7u/rtpseJncbgdqgsPsadk1Rw7t7Ik3DAEJubDyyUnfmtH6d0VYj+VoCsLi4OWhSYRsXoTu6u23Ncm9P/7WUFU276tZWPYL4+FLdEARtXJnfcdmeNKSIrGiU5A22K5hZqoVrQouEhzDkvhXUq7YzBWFLnl0gLDYQBkMYx/RcotHmz+b58Pfn4/wfXu5/7+998dXX/3iDcByG7WhmFsJwPB7nOUsRZ98EHOKaXBC4JEk0IyEfgpQbgJgeb5iXckHNFAjiIrhAAe66CXhsAB6n/1VmKE7v+2dh+R+D7PyD7vsby38XyHlIpL4M89cEvm33vITlv22mPRrGQ8YwTWNQo6BpmpBkdmdhni+Ph69fzyGMZ09ffPTps6cv/sVxevIvhzD8QUN4FqORMR4NiGa0GC0EMLAcJXUUFcIWU5EIAfCTiy325PWginpaNUReiXAmxblO9i7tJxGtzE2O6DforXRJoS9TsUMAyrSWSWmlOAnYnB6jVJhcmEvNL3+OdQSjQZ9CeWVBx8JY1/omzYUMyLIVKa0Cut10A5rZF0g0YhsMrjcgW8nS+dW0gLVKbPJETb6gQvBBiyphRBTaBv37B7EuWjln3fqljudlQ9SeaZRFe6VJ6Pdrw9f3DThhLtK8/VoDy7ZLqHt7+q9NKzE2vkFFNYK0SXV31b0v+rwFzaIaDpZ/m1kQkXKXF+RH1xe1wkM+F3Jq1Qa84jvBYBZCCEOGe/7JHI9/d3/55f/l4usv/l6M8Z+PHMFxCMAc5zAccJwjEOZi+bzfh8oPOJ0gqYZCBQ3om4CCDHzJJhUsjzXEFRTgTRIFH7kBD3gCtwfm6nfF9P/jkxK/QviLMQ7kM/Tyvkr228VgJLat8K+E22xd4e+NfZIN6ISpPv6EOM7D2bAb5vny+Pr1xXE6e/prL569/Jd2Z0//8+Ow+0MWho8YaXGej9E4kzGftANQYWNW6lqr+FaUUVIYCoOpnLtc2aPqxzSTsUBDGavksCvNAB3Zz5/UNPopXYcikwlfJurKCVhMwd2k6/oCdLS3xmJPT90XzsRNaxKGUgKoZL0CnZcmYLG8Fvi90wewzZpNRYElBbk+P9JdE5o2LGmujgKns0LSamfvVyrtsRvJTgsRhBBZSBDlnqrXTxoLWDeB5+uKWtRcN+VWQZVXgnUadt0gdBshYn1mZLkHqVwGgdqVdGdNmVKbU7Q1QNJAoBZ2CmJlsagtGhcjG/BKEwGnhMkrFFJgfwh8EfsGzSliZEWB/B5lnkXteGNqmUII4zAMoHFmPP7D4+Hy//D66y/+r69ff/WPhmH71TiOSByBeCwrgSIdFEOh1aJ4aZfcXqb0guLTUJqA9vvSBHwVvwi5sXBWwhUFeKhBQo9OgA8cccBb2Ptmgp4W/9IAJOe+ly+To18x9fEs/7MW2LOL4czMvo4x7GzbmYhsKidgu+1t45tT32YzQR354jgM4xCGMPP4e69fHV9sP/7R+fl3/8rm7OzfHMfN92M0m+eZMfKYoPlYB8mysEbRfrHtqdv4ng9y2U1aY7qlKqeHFzupmI64OsPXxkGXmtZNSSHvLwWOdgyo4He8Zh0O3O23hdjnjR+6XWxRCyi9W/kN/aSbz+hqtlLnO1RsoawaRD2WGofCB4cSC1vRdUWSXddQMXD/XCnEtkaIbAU5MlaCXZPQoTU4Genx11321EC3a6dsQ6I5tMdtzr2ckQ7DZ+NJVKjcoyTIq4MmEXVvy2ojYMIVYP9vnaLPyTVCR3ukR1VaD+AXIX1zosgLHK9CC3Yd1ZsMplsN6S0YmUiK0WaqzLHfc7jGtbx7XpKiXQ0RBgAYs7vF782H/d+5vHj9v379+ef/N2zCPAxhOgIRx3gMYTgmNcCe+70mGJr12RatObhkRgMy7B9ikwx6hUBKGOybgIVPwG3RgMcm4FvUAOAN/w5LW9/e3Gdd4x/j00z0i0Hte8vvE9lvW1j/0IS9IulrgTzbRfjLdpu0/GXqH84wHo9x/vr3vtg/f3n+K5+8/OFfGsftfyUM06/NMdp8nA+sVYUZVQUtBQw539fFxFbu6ej9OFw9R8PWocQ52XX2FPI2xdBPZbLXt+7g1ClQoVvI7lmJWLondTOXQrdC5yp8RkI/ydS+RHwGspY9GwVUHUM6aEnhdys0Gymi9EUjgnZdpLD0awB0EHpZybCnS4CVRY/MEwd1tUHH36A0YSoza2sc1qpXn+NKQ8IYr3ZedV0Xep2fa358ZWdDiaQhKmuaJIfrUpxwghtQfmJUMl6vBGVtGBtxM8iuXptkOCUHVeIBaS4hTShhALuFWUcwdI00OjJh7s2TBbL1l6s2sdIAIMtfHUjkP+mNf8JAmIVhCIMZfxHj/L/fX3z5v/vyy1f/zxDm4zBsp+MxzEA8JjTA2NCAy9XEyCYfvDDfBJS0QcQQhrkYCHmVwDinBmCRJhjfwCCIjw3Ah98A8IYxvbdBAmyd8Dd3k3+F/4OZ2fl5mvyV7Neg/7Mmzds1F7/evS+F8xCN1d95cm82NfUueaw/CdtwjK9e/eL1s2ff+f75J9/7y9vNk/9aCNOvzZE2H4+HbJMHyMGAWn+aHGuJp2aKd6SH6WUtwLa/T5w9LerdKNamWDuxs8ZigKEJYc4pBr15DJxGCm1C1ALh5GdwnIFaJEObKnW3nvumAupXYloheYmwwRhjyUc39vcX2yNHUSeWSc6q1ZEe3FrMg28WytmnmoNC29RqsEgHMiHoqQyuIARKzKOQJtnjNx4FyM1SWXGg5yh0zaC5HX/HyiuKELcukCsaIZMrhSNh3crDywOppsv0UPkCCRDEiBILWYtkx09oT52Vn6IKBVUG+MUT65Khvrt0FMfKZ4E2HizPLRqqlYBcKVCUIPBrMrnH/WrDf17NSJuNBDAOw2iBvxfn+B/uL77833711e/9vWMY92McxtQAhNlsbyXOONkM73vsoq4JLrGPdtErBAovoLkIhvBV/PxzxIQAFBRg4Q/wJtLAxybgAUTqvo+fdZNVAK4u/k12d36emoAE+68Z/LTi7737SwOwARnDdsv6+/I90zR1zy+F72xsY59f/t7rHc6efPf7v/JvbLZnfx1h+M15niOjHZJVKUM9ZIQwVaaVBqNHKfSy228zbip6lPGR7bDL5m/+UupkJ0YoJdQNkCJL641lZbKT9YBKsigMdUfA6sQDTn3fpH+KKkDx3HoSOhFbk49ZmzgpboHLrYMSuyjwf3/DVZzd49GtGmaUgf55SgtTX3sNnBUdAERsyB4aZ5uezTLB0qsrzDHks4OhqAe0CUiwf+puPCGv4ivVk8AgzYC4JlGZdmjFtTatFRpXa//lqa6oDU+tBKxbDzjCpEgR1RqfkLcKjr/SOPhYadS88qQ9aiSk1W8OhVyiFZ2JVkNukkoAfiUD5ZoCS4mlI0dmqEHxNreqIMhoEWZhGMeRxi/m+fL/dNy//t/83u999nc3m02K4Dgc5xCGuQYQHVqIUXYVtGYKFCJwyQvXBJQVwEVcNgHDnJwDR4kWruuAeItpn4+rgPZreEfF+KEgDW9Y/I8h7foTbF8g/92Oau1bVAASEDImmL8W/y3Iofs5IWy3BnJTg2s4jWEzhNDCZibYhDAijDbPh4uLr+P3v/Nrf/qT7/7wb02bs3+LZp/M83zJSGbbXRhjctjP9qfJNlz8W2IrbO0KBEOgct3dRFTqGr0TLazfXXeTYlVMY31XC+ul4OpsByeBAjL6AGkGuoKgFrT10BMinYkywEWfwHMCSnWQQ9paXN5ibFKzGbdLJnACBW+Wt0s4K1O1pDty5K46WTZXQkXm0dHrYSfo8LnCwrVxWCADbv9dNZzWrWjWCDRKSBOHPrpIu9oUQK43zHs5ef38iXBiWwETuqneSQM7T0S3TtdGS6l5C84JGolSrg+V0yASy/Z9Uf5duiLC+QzYikOFXntUH4JgisX53Vp5aqFb4eWEBHlrIFJaMbzMIFecybgJYfr947T9s0+ePvt+nOffvXz99T8P280YYaPNM8xmGwYijjAbYDYPMBuS4CgdRmY22jzNTOnUegoc67uehoFL7M+QNwvMxZ95GPuSJ0jbeE/15xEBeMBOf1cl+2E90Kfo+yvcH8o+3sv8iFOTvxlxZmYxboI399lgsymIQXLy45RTvzimJmIiJhsRAo+vXn2x//jj7/+h85ff/beGzdmfN4ZdjPMlGRFjYcNlFz4lUg2ZviWs7+JXDnDNj6fG2pgyn6nOcPCHm1FW2wKhy+RHeCIAq8t7c/qrvATJBai7XzfR+nUDmSJeyPVPoGq3HTu7FHlTt0GRFdJPgc3KNzpbgrSP1d1wI+gpx6AvMuVLYj2U637DW9o69rcKAZdQM8yWWn72Tg4NrnZ6fTEcYg/dV/gcxQHS6FoYz2tgbDeUUxaK6UNvZ8BshOOg7q6ww28K0r1KT+Sj40myeUvQP4DerhD4HFqElWvgbY8bzO4MAWUNZc38p5kCldc9k3VpH1JVFBdoln2R8B+qKqTaWkcqQmYxt/oVGTJpZKWZFIyvgR2smpPKAKnGQwo90GiIgA3DsBnM+PPD/vX/8vPP//n/yoyfD8Nmc0Q84jgfM8M/JukgMk/ACBxaWNDlJS8MmuZI4CI2pCARA78chtkWroGFGDjR7KfXTfy3lQ5+4xuAwb69Tn+42c5/zlN4DOfnDORzxDgO5FRIfmXiD6nwtwjaMvmPCfYPLryHm7DdFsRgU6V8m8EynyAETjGcDbvx+PX+8jDElz/4wa//t56ff/I/DuPuj84HGuN8ZEoVy8wzQuFStE0snN14IaMhs+yD+XmOPpinZwxDRieUBBUsAQW3dYQbnupXBhnRIFKzfnpU//1mrQMh6qG5+y0wiPY9VVmgrrro99LWmfwrWiCri55E6MZP2Y3XQoMqn3PFDHXCyvoxD5trmWwyxGUSAJ2PgC0IalgD5tw42I3bkMCa8iQpmjq/YkEr6nBET/RG1tYZPwHy777pc7lHXWHv7CZcU9V/jTZSbR2DrvOXdQ+w4laohj7eWAry/FHbFjb7KHq7ZmquTbs5euJIvaf0A1yvmwP7TRsFUK5hnxUB86iUIxjWTxayapB90FS6OsGyXwhnMzybNts/uT178idA/N7r11/97jRsOAxjiBFGHoNZCGQI83CEzalTqffzONo8z/RozATgKIFnW9vZ3vb7sn6NckfNMDvC7COYfR5OTP14AxO4b/yv4R0U8ofM/NebIpzY+Yfz8znsdonh79n9DM3tb1dXBDm9r+78c5BP+3nbLba10G8CJ4bNMCGEDPdbCJzisLHJXr367OKj737/T3/3u7/6tzfbZ39pjtxyng/po88gBw/oXdqVEFT/MgoDvtnUKwScD2PEepo6g59SgOppDCKlnJffOp2yuUOl47FnfbIy2rX4tGlWWc7o5He2pH2zTZPoDGOc7rpuneEd8gWpaMQuLT6L9BlnwNJWF/mlhK70CrxcDYaaWNDlIvTQvKDwubWLrQHSAg0s0gKwRnaT912nbV2BuxAbNMqaUMk1XQ/luenyoifL1dtIlBfq8qiXGmj0g9rgwsPY6Ma7vl+D5gdYZ/HbQf71jqVbhDlZYhXAuCaVrDeZlwi2fhZw1siBOpN3tEmarLskIbGuvFgREI8PNGM+y9cXKyRMilalfgqy9LB+svOFo7u3Sp8TkMyuGeMc5xDGH0yb7X/hbLc9v7x8/Z/M8+HzYTduoxkshmB2DIMNNo7R5nmA2WhmswGwcRwxT7PZsQoRYDYC2JjZIbtfb22z2WC7vcR+Z0iBhOXZlsbgGcxewOwjM/v8TZDhxwbgA2wAbqPxP6HzX5P6pcl/t2OIMQYh6dX/pun/LJjVSF+J7j0zswF9gt9mKGTBKTUUw4TABPvbxDCGMNg8H47Hy+HHv/L7/9rz8+/+T0LY/uhw2B8yoywIDz89fomFZfXcafI0xY71aFb71RVxBShpcN3eFfUAzIIzmHdM6QiB6Mxb0MPaZoZAN/WHfMqr7507jPrdhXVkxkU0QHEEhOiwpXh30xT7ZkZuG5URFvtWL2+g1DOPy1fTJSgE7Xe+IrNM3SnMT/6OyeYVFUXEYWSHiHD5gejG5qq7cH5C3gBIDSQgqIN453WchVaoHAdCmpUqVWv5gN6ydy3sZ/XDXVz6Wv5Da1jkvVjkMDYZIiRAIpw6vtCRR9cawz63qSOCijg+gwn+s0isoTbWrcU6nopwcVDogdq0GTqvCUcoMXZoSN0ndu6bmVikn6BAi0dGG4Zx81tPnjz5LWD42VdfvPpPN8MwhTCPcRhSmEduApJb+tCaABsxTUc7Hg3mzBjn7gJssOEl9jtUd6EVyycz+3JNMXabKPjHBuADagBuCvGspPp9Gpqt7xyaw98ckq3v81asG+yf/7sbXJSvFP8Y51BQAtsaNsMmDAMDOQ0JumewTXHzmwKnGMZhO11+/dnr3bOPf/kHP/jN/9F29+xvzBHjcT4eYQx1XnKFWZPV2I1CNSjH081cNy/7+EISKvNoR1yikJ3g49GKkM2h6umwCW2CCsJ1stBNMFylPgHoWAVsGnUsjIeblt0x55vDXFIhhM4xjbbmEaiYa8UL9HGoSYMpwbA0WkHlDehRgj4YyPqo2KzdVhtY34KYJsl1dr5rMnud8h2qkfWhbe4NdfpsK/yWcGAN9BcZZiWN1Kjg9hahwvxYwP9r2ohltQSXJL/eEEJdBLGCuCzWOj0BSJIj6aKhu8YSXdMJIavS2zQ7UydX3p1Zs1duOp8AWcthVUrSGgGDAQNIQ/tzvuvUkXqllymGVHDOE82SGango3dO0KYNQDDQ4sxjGMYfTdvtnz3b7YYvv/zyPyaH4wBsYkQ2FhlsGGZtAvLDjJjHsiYoWM9kwGRmhyyLTtLpDadwdnbg5aXBt0ylCXhJs5dm9uo2NWSNSGi3yBHAYwPwbhuAm+j6ryj+BrNXGTaaZb8UYS8ZdmRIO//C8i8D7VkwG5uW/4ywyXBm5mR+FXkeNhgS2S95BExjmEIIg02BDBjHeRjM8MXvvbr4wY9+48++/OhHfzuMm9+ej3E/z9GAeQgoQm353NGduw56d5x2AliblGnVx72xhbPFqCbKuQlNs9HTWYPse6+mJmok0yBMX6TppE3m1QJdVK1/8xohT6e6CnViWcpRd7vaNWBJdJOdP3BCv+7wf5OCr0x5maBFwrigNyzoiuiUEf5QXkQEyzYbffDOYhHANfuXgmJQoepu9QAs9xitqVADQdeS6XvTZTjQH9lKN+8bu4aCeAO7+pFEL8PD4jhG57W/eB/EoQ+rBEQsYpe95GClvPtGFlhgbawsHacErbyHIL4LSo7FUsXAAPUo0Fay3o+6bmJnu20+pEnvOSyukzcNM6ExIFhg5Gzkdtps/rNnZ09/83A4/D/mi/0vhmncxhhiagJGm+c5/6whT/rEYCPmcTab3ecNwFFdFfJT32C/OzAhATCVaLe763O7AQp8F/ULH9pK4ZvEAbgp83+F/Pfj4Pf+eXLfxrCJMZhNZZK3BudPaHI/s7PJMFV1wFD5AWaGzWaDMXWtrfhX9QDCOIZxnsPxYPvtL//o9/93z56e/w8JfGee58tIDmYRoS6Sqaz0gvFhERC3mGAb3g/4igeV262RtUiZ4hVi12kTRhDLEJZuN92hb006iG4ibAeWB2ubFzzKIkTCepp6j90b354n1Cmvrw7QUByvgdLmo0122QFQnfTc+Yyqly9rCy64ggrjwrwlf7sOtDUXPVsSx7S8LERR0L5H5ZHEori5Ebx2fa0vUqkbTeIgFiuM/nGxAnHDEdzW3Pmc2lMugyjvJc9hVWIK8w6MXXgTOolfUP5D78fbefcXoR+E8ZkIp0Czc0B3HQRFWDNwqumZcWX91hE36le3T2GZ3ss96IKnlNNabQ1agwBcAaC6JhGLRo9GEMY5cQN+bbPb/SkO4XcPX375s3G7GZJhZOQwRJvnIgscYDYDMAw22jjONs9664yZ7Ofv6q3tLa8D5N+0tfzyOsgf91B/8G1UAaxBKLzh9/EemgxcXfgNrfgXrf88nJ/HcLljeB5jIJ+Kqx+zNv+JvwnPzKY8+efiX8l+Rc9PToNtGKYwhlCK/ziGYYMxHg4HTJsf/+D7v/Y/3+6e/+XDMVqkzZEcqsmXMX9KmpZdqG0uenT58gs1q3GnaD49LuW7s6XGidwPWF2x0dh2wISPcfeaKS5Y240MteYZIEcjl0W82sAuGWh+h1zxzcKWCM0atzLouZ4HKgY8FKvazhRZUAX6FAPA7WarXS/abnqZfuAhVa4kHdYjXqRhDjgn3XTeT+0eeBaru87YB10DV+MJfbIOOtldhYBC17wJu1xg85V+ptvaNIXKumNfTe/rGCbo/PqtUyJgZc9OQZIp0HhbxwgB1hH3nWKgUmGzHC//Xsk47H+ieFGgd6LIfx88/6OmJoYWOVVuLPF1UHON+i7Ad1nVo6BbUSmsQ3c95TPVN6OlOU+rRxiIGOcjED6Zxs2fGTeTvX796v++2Qyc5xDMYMMQMA8zbDYDRgNibqEmG8fR5vloZQBLTcAI4Cjv6AZb26AQBM/OzC4v9d0+txVSIK8YDm8r68Mt6uEH3wDgnl8c7G6Z/2uFPzTJX9H5Z6Of8xi2ZNiQffGXxxnbn8/SY47chiXZr8QCp/3+xqaWDDiOYYjb8fL1lxfPnn3yxz/55If/i2E4+yPHw3EfSRhjKPRpZJy1utD17RXWUlZb0WrFuQS5YjUAu9SOWODDTlOWzxb2aAMdVwgLKBtrb4kzlIGzKa0kPerE7QDJfLh6OL5ExnofgjbZLMZB84HCponFyhw3rJj1yTNmt8tWgyFlwGPh9m6+RKqrXEJd3NehS3MTAhdEVdB2yOY1BXDrm9qnBYfuWI5eXkzq6Pfm+tQVvEE3+ZsUUDfhE8vNFdxmZhHt697vtkNg8qusiwJvOrS2bJfVj+eWwKNsjojYQeH9nVQnaSxsrqE8DHQIGb30EB3XwudES6MGX9Db3Rq6OGBY8brm2voCzScA5RMEmFB33EcngZF01sHNDrrct66JDSRnkuM07v7kZrt7dnn51d/hADLYiBgtMGR1QHFIbC3aOI4YxyPmmXKcTJbQgGKnbhlR3YC8xG4Hu7xkt2i6lTLgviZ53PB/D7oBeEgGQjfZ+680LZ/Kzj9P/hax21n19W9QUoH6z0KG/oXwZ5iMIIfgiv9mUfwT83+agoUQRobh4uKL/Sff/eGfP//ou/8zw/Tj+XjYGzjUs7mSswhzEw+sj7Mlu9NS/efL8MJq+NcR906QnJsMmAvzljKBoFoHdxZ/XGEwN3exSgzrVhUebWAHbmtCPToSEv0Goxt0PWHRe663c5jVOZGdTS06Z7jGdOQKax9Cl6KX1eluVwdKiRlmi9WrQ7qHhT0/AKI+rxt4rPA9oNsHmKfKs+N29PwNgfbZlvF0RbTbTEA4GqbyS4ghDhb8bH0PNYCy3RIU4x1VeMidu2QiyNvP6sLY6yPoCHB0ts7eNrrjI/TqBHdRrGdoiFdCkxPWACJdgRFeSQJvJsVqJAEs0w0hrphIH1MJMULfgOgR2a3Ieq6Au9xuXZZ4SkTeEjE9s2pqTc5hnP7o7uzJLx0u9v8Rj7wchnFDhkiaxTEaYpEHKhFwwDDMYRytrAUMGDNB8Nid79u0GNjvV+bAj8zsc96CRP6+fuGhIwD2DlyR3qQJwDVv7Emzn905c9F+Fpq7X4H9zxT2N2Yb4Mmqt3/iCGw2YTswIwebwCmGiWMg42A2hRFxCHYWLi5+fvnd7/++v/rs+Sf/00i8mOf5YMbBEe2aZS1iiTpDV7SRAY2eYo2Yz14RWqPN5TVTHib++DAHrCsxv/fNF8Jg2/uimy46CZ9jv2PBU6BG/FCflZKs6Mh+/S6XZG5w4EtYl362TCaUG4TWwaTqa0Cn5abzABCHPS4lguiE64EeZOHCp0wsfLDMOVDlhJM8KgIBxxJD33Qt1zt+t1vJYJmDwj6J2DzhURsBvc8cnZAtcAY13Ml8wKCtREuYeR8Eap/RCOq54CwCiWoRpS9arVHRvkixGyzeO9f8UXkrcOsGb+TMDhlr6zv0yyAhjhJYTl6FlCtkvd77ny6yoKgz0K0/JGVRdi/159JpIpqkU0yFOnLKou2SRi+dSNHmgPFf2J7t/kCcj3//cHj9e8MwbMkhDgYmYuBoZiGUKT/9b8ClDbDjsXY76akfC0oKiNnWfl/yB4L8N1yFAlwH5du3WQb4EAOEcE3xv0HAzzFkb//gJ3+rvv5p8qdATYazyWyyPtp3E7Zj0fgnz4ApjIEcBk4heflPAZ9/9sX+R7/8G//2k6fn/8F8NJCcaQgBRXovO8KQZ4IagAO3X6fqqSNl1IjVCGeFUO7CajSNB80JFhJCtlwYeGE31LMfLnksTbtOMy8YqBccdWY7bIEypjtkx1BvVqm05l4HDY7pFxblAA3i4a4KaNIZp9Q0NsDDyLr0LrItRSlVMr/wR2xZ7879sFZINhmeLIOhDnzsCIvoD1x0vAo2lICtORGwB+h8HDxl8cQnrFuBBE2U61YB2nmhKjm8ehsy9y0UC4AzMCyymG6CRbO+tYWcQOWS0H22c3jU9xyVVOr9K9C1sXAZE4v7xy2cZH0V0KFVqDlRFrBsoA2uyQ0twNN3MZ0mY+1MheMaBOntvTtkMw5bSVe0Ff5AxzeA7E+CAZHxCIy/stluf3uG/fT1l1//k2kaJzLOwzBgGOYM+Q8wO4bSYw5pJWDDcMQ8l8NntOIgpNYKZ2fHeLkD7RLSBNipVcBNCv43LlNg+IYw+0+xMFf2/89D0/tnj//zOezq12wq5N+m/zHozzg7S9a+Gfavk/9mKDK/RPybpjGQMYwjhsBhNJvw+quv51/+9Nf/e2dnz/+949Eikpl3AFyWp1PyITUf7oDvTM3yH4Ka2GAtvrXsOEPxMtdMcsIQG5/LOY/Ziu1aJR0VUbj6CXg71+V4yO7Q1hfUW57qJE9nZwO0dDgsjVt95G05hD1a3Jn8qHMfvWVwxxpf7LEX8kXIQ7MLNzL3fjk/ghV2HPJut3KbdeWDboJE82twfv6ANSoa/EPDZTHltTWrOzPMe/P3exms0feVUGFdY9HdG+h8C7BKC1YraHntUIphu/HQmU713gEoSXgNHHN7c4eWKAxftzPwhDiB1JYwJER5gqXlsYumEMmtA/Yotr29tBMLUyIV9rQ+f/EyW5MVHIaxYpHNxQrCl8r+DVwQcVEJs2AwxqNh+M5m2v6LQ7B/+PXXX/7DzeZsG+McyYBhiEhqgcGKV0DhMgOjzXNsn0ZMBsxsKEAgcOAepQFwZa/3B7huiLRHI6DbNwC8hvxwVwjATXz+YfYTM3uSGf+1+MOM4XyXCn6MT0Mr/iWk58xp/XejK/xI+/4wDIxDMviZh2mKYRgS7D+O4xBjGM0mHA5f44c/+rV/f7t7/u8cDvGYwzhCO4CUHdR22kDnrLLKWs8kGAABbbtZGbkC+WKFwNMmf4cM6JfKIMU81ZvHT8s+0hmTQJXfCimYM5dRx7aOA6C2xdBwGecDA+f/is4gpY8Mp8H6dBfnZ1MRCXSHrSgSGJx9Mtix2DNCAIZuyoVrLFgbMk0ItCb/Mp04WVrCSlSEi2lUQmBh51FskRfGtyk5uvcyQbciYK9RZ8ey1+bUN4uasuwVKF3xM28d0LP4F9TVUHfOxsKSh7jfiVmU62XbrU2nCslKfadeqHGX6qSHBUERvZmVElSBZbPrEK0ud1Cbt17GgKZm6bWNnUl2d42LZFbeKW3cZGXiX3/IfQVd86OpTL3BFelDtQBtmZETi8wICySPQHgxbXb/uSEM/+lXX33xD7DZ7sA50VPDjLmECKY0wfrCx3HIGQLlZ4zVS6BYB+9wsMtVt0C7bhXwvrMD8E1aAVzlxY8b/v11EA2uVik8WWr9XzKcb2O2+S17/ygxvA36PzsroT5V5occ6BNKsxBHDJthCsnlbximCSHGYeSwHfbz1+P3v/8r/960efbXDsd4YE19a8EWXBixd+i9apiJxW60ypJAsfNknQbRTzKqfWaXBmi9POqESjOU0xZu59zrBOrzpX++7HTrNfCzHmpBgGj4kZP6urWosu03daXSh60IW9571lAxcdeMsM/1FR4C6SVSFCkV+1AaduS5NZMdvQbKd1gQGyFFxqMwtcjQOfJzgTfUxwqVJOcnPfg1iKFTPqizIdbFVqd+r8I4tctbue3gxeapHFdEqTQ50kZ2dsnuPXCRt4U7gI7LYg51SAmaS+/CPlVwxTx3sYqCTtbS9GK19mBRdJegO70DqLk8go4/oAxa+IG9NAHwiZurZAzrzbFgYSU+26Kt6C2tyPtmIDyZNtt/OWD6x/PXX/00TOMuxsQlHCzaPJghgq0JSHD/OEeb2zDDvApg6wK3tt/tO8tgVQVUJOA2PgHvkggPezOFwb00AO/KDAh2N5K//L8fyxs/B7M5vHxJbGMt/iXKN7RY3ydt33+WIdGc6JcahC1sSwyMIcZxmCYMgcOQ9v0IU+AQYxjHMQwXX38RfvTDX//vb7bP/5uHw3zI92qQ+iZTXfvvYvAkzUI+moKtZ9s7l9/OnIaneia26d/ZmrS8AAh9qW6WW5SfBJjAycehrmz0SICbIsUqtk1dtpicelPgZi0MgU+tIxP6RMHmaigBK87WtgWxeFvUlfx49oqDRhqDsqxDk3d1vjzWYSRtcrYlE9s7OK/o/Du9IqQBSmZNHh0HtRmTpDhSSXZdsE4f+CxaBPFYOHUUUVAKZ0yjyDEW+UBu8xRURVfeS1ZyJ3TyJunpnplpg8Sxya8jSJxFTwDs9+0a7ucSHJafLwkHasoPdhmEPQnQm025SGghnWpWhTbIirDQuFgZOLdMys6CLfuA0mBT1mZqvtQjJeteXz4NMihBx4DULiCQ8wzDdtrs/rQN9juXFxf/72HAlgwRgA02MA7JQDDt/LNUcBhtHCeb5zmvBibLSYL1Tdja1rbbS+z3JtoR5QScbAJO+cfYA1UE4L4RANj9SwbfxLEJp4v/p6XwO5e/7TbKjl/3/g32L9P/NBUC4JC/3myzCWGwMv1jCGEYYhwGmziMHAbShmHYDRcXX/MHP/yNf2dz9uxvzId5nyo4A4VA5iY7NuJPPy1nYhA8PEtvP0suki9QiGmhNQtkSzZT4DxKkXfPy016ZhYCAAdk+j2nIBksYUBaShfeBTT1LC+WpaodNy2I6EdXX46WCClWXanqtkMzDRCMgjKECrkKvYntdYLoCoe3tPVNg4dMiX6yxcIvAPQlhj15q8/KXdi0Si69mBbVTRNobfWDlShlc/8G53+/fFaxk8Y5/mFnVRFUjQjrlAJrBkBsiZWFr9FJX723I7vwanRVis5zUhtgnsKB4QV97lqryRTaNUVHvLQVAWLPc3CvukgE4dn+3qAnK1Q76mSQlQGcxXD0nw4o00C4EguZIxvaI86SUBdysSOmQ/fovT/gUJTZDNtps/0TnI//yeFw+MfDgE1qAqINGBljiRGeBZhCbgDA9vo2ZnaUd06RgMClD+WNMwPelzoAH1oDgDe8kLA3IwSeMFR4kuH84vRHvHyZtP4xxsHsWd33J6nemawAUhMwjsnhj+RgtgE3IQxpVTCQ45BMuG3kiFz8wzgM4/jV/vPDj37463/97OmL/848x0OMAMCg0CzX7M2sMeBblYK6tYFOx4Zux+4sxFqgT5mWJAIsACX1cy0mpNNEm8slb+x///SDBefo16RqTXNOqpc5+2RZP9lQvGAXNGRv/dp9pxnNIkTe2KcLOsmhZt4vbYL1+QV0Mi60iRxuLcElE34tughrU2BDeGqrWHfW9K6JCx97Si1nm5Kh5MN+BeHRm96cvzR8fufbrKQdeUyVILRVW94VyoHnDFSOnkdBmkENFqFXaCoHiIxOpn+IeqPTe+rkT/pVjpBElKbCtTlebXLhzaDWqN1B7LCxwt7nmhW0rYcTylXKnDuA7IYIvc75JmWxChWpsXHVYcw0XLQ2IT0psFNYePWE5BCAhJwnJGcjnm62u9+K8/H/xf3lzzGEkQyzWbRhiBYrH2CuuEjODoDf9B3cx26HA/f7PgnN+iaA97iD50MjFw4PjJTwNtD/itzvuezYs0vfS4YE/T8NZlOQ4h/MzlqqX4oBxjBsQ5MEGsgQtmPx9ccwTWMIAcM0jQMYRnIYQrDN/qsv9t//pV//rz55+vG/OzPO8zHR8xKqoJGuPdNJWffw+GgLvklnoEgCKX/GCeWbm/BAiO13JxfCSncGW1MVNB+WQsSCZPpZNe/1p4R5MuDCdGRJ2etPPdTUPVTswkOz6nGuuua8C2e3lkDzkJMxqqWoGf2S2qkgWgFXvkWiGARP3vQJR/VnOuJdOZ1JF8tKl7js/e/FBN8RxVbXC+pGyDZFeSp8t6eohb6ExZiXzOmdgqULYs90VxMklwsAx5trkj1o89mMmhq1rfR4waXYrkHfWLmb3FViQ6NS7gQdI5/udQqvphTPzuuf6OkdtZGjIhS6pnHkDNI1ZWq7yBXPfkoLwLqAF1tRhzpRtkfd+qy3FUcnyJXPG0Tpscjg0ICizj/C8wmZssXIGRheTtvdH5zj4e/u9/x8HENIIUKwYRgZ4yyrALMRUyYEahPQpwgebLs125/B7JJY5jf/Du8gcO4mxf9UI8ArHpPfhgbgDq1+n8OT/lITcL4tev8plBVAhvUDWS1+sd2mv0s6VENZFTTSXwi2mfIaYAwhxIFECJuw3V9cXH78/R//hefPP/mb82yBcSYxhHxww6vdOqZTH7CuJ2M17yF8oAzr+Q9J7ut3cb1MGLSGwYYsMzdP6l9qhn1IDyGbaHHHQ7/EJf2Y4iZtrJjY9NIxv4tFhzEzEyrgPGXlucqeuErHGhlqYRTvUwZ7liSaA1vnmqYmTux9/tl5KKA56gXde7OmP6xYza5H3npy21om3dKYOXRFo+6K2V0D0hHEMvv+NBIKv57SKdG6xDuNjaj7fay4ANH5GdXfFxtjl4Gg5LTgG9jGaOcy5o/9e2DLhD+0BpEu+cqWxFpbkTg2yY+n2jJkyw8PudcgrsJvEZtsdtIVOMOjhrIJ1W/pUVCifskV8gU7EiUcR5myhlzYP9PFLzokpIsRRnOUbG8cyWMYxu/tzp78vvnw9d8hD1/FgUC+6HEk++yAFB6EnjSdUwTB5BC4t/0XUC9DayZB1R/gtpM676Cu8X3U3eEeYf37bADWYH/9czB7YZ3cDy9fEjHGIZP+hjb576T4sxR/mG2l+Jsl6J/Z4W8KExnIcZgmBnIYhmGaOB/3T198/MfOP/r+32LEWYyMhhDSByxCdbq2wor3TYCL0bPspwMuomh1smofJIaOkQxYZFzs0V0CmKHU0YXhoOMSh/R1KJc7wPn+9aEnlXPDnuAlp1lvccuOiKUsQa7Izk05Dk0N4b3mccIZaSlfw+onE61Tyuz8+lZmeLgUcARIPkHpM7L+yQSy71nTXU5AtQbuFRq52wGcetugGLrENBDwzZlIDxtcLomJDjaH4QSFH37JTxU8BqgHNdZh/2W9WPoN6P1ttJgbGM+BgEyWavIEt6v2u3XY0kazs7roUgyd+sIcc9V6d9zVg6zxBJCQLHhubL9CcY2krn1881oaLaA30GijPZbJ9bBO8Yu6UsGKP/NJ3/CunmqGBuq9r9eyoHPVMAoSvAQGksdhGH88TpvvfPXlF//nKWyYzH8ihmQNbPNslpYcIDBzmmDHscQENCSgqQM22O0OPDuDXV6uDfbOJAjX/Pe2+/k1KTzfAHH41jUAV5n/rMX7dj7/pbAnuV/Z97fiz7YiMLNxLI81ymNvsB0YzDbBzLAZkFQDE0LgOJBhMJuPGMdPvvOdX/nbwPhLMcaDkQMZwdSEeO/7FWvd9RcOAL0liGYCYLG3dnagdkX6HkU0VV2D4VS7i+kW1TJOyERLjAvEIoVOJ/feB94XNrgpbeGetsiKtc4gCStRsHLIdVbBOsUseAVU5jeETY8lSNMRxeIakx7wzG+scBdUVhiWL9dfRxOW+jIzQPkd6El5QRMCc+8nuG5DUEwiXsSIx3vic13PaN5B17wuH6umMkJB6I3mFNlxDU2vpe/anS4aYUnXZ9WwczV3odPoyxc4Mic86XOxWJO0HcdlXfHc15hq9g2tW48F60mM6Nn4UM+M6jG2Yla15Dj0blHOGtjWvAXXr7XzlXAAgTQcTUEUYrQ5DNNvbLbbyy8+//zvbDbjJg6gxRlmo8UYo1lkCCHmpECbMNk4HnE8illYRgFSE7A1YJ/9AfqaPrDzB8A7dPvDG3Dg7qQBwAfUAOD6JuBFX/zD+Xlh/Y9DKvgxm/lMYvtrtt2Wu3BbAnmQiH/EmDkAZAzDMIAcwxSS+984MhyPx+GXfvDr/8EwbH87zsd9JAeyD8nRMYSLydJjpGx79mpC4olFtfAtDo4m4XPR2CwM3pggc8RqdpPhQBd4gwAnL5aJwB2avZTMG6HQudE1IlkXcrP4ZKirWmgVht36o/dq10aFK1ry0giInjoZGvTWa6gHry1ie4UcCK+SUGKY9yco4S5c1Xfr5AXT4spOvtgVTnqpF1V6JYvaksEA+qZMC0uf9wf5+Z0RgheGwonqC7IBLaqd6dQq+LUg1a3IAZ37IVbUHg6xoFNkyP4ctI75yHWiHpSHkecELpIdtdH2qyRbBEvRF+j+87vWdSjiBG2C+qa1z91ISYlroVpiDZkTQNVvDLay2GoND4WAfCKsig7JWG9sKOQW5uQgg6YcRAPJcZr+8DBNP/3q4qt/NNl2FwcSHDkMR8Y4xRQeVLG4YFZihJNfQFIFHOQJbG230yaAwkZ5AbMvb4pC33WNe6ergHCDHcb7TEm6ytjgRA5A0fxHdNVWCH7lv4X0l/4sxd9a8Se4IbaWkv3MiM1mQoxDXiGMIWwxXl5+vf/+D379b0zT2V88Huc9yaG5dHapd+J81+RYwvynp0Srm13dPTqyDesU3g5Ztn086M6gsi9nPhjSq49+6vJ2w+h/Dikkxk72Y2t5sbZM46ukvGoyYydDZ+s0R4e21rcykbWiY6H3E5Bp2g58RCBgtsg8KHg7g4HoBvEmSktvZ7SG1Hdkvi6iuSTcQXMNmdACluzmhUOO9c0SUaPnfazyYtrtrj8h5MzFp5+2qPSFR+Y6KjGaSkUebZ8rLHueJtO5VOu4AvPBax3YFdnqOEfhp2gtpSg9goZsoRTysseSS8HFkBatcT703V0jdjN/3uiKvm8WooYksa3A2nqBziCLLCHXsTPpapN/IwXonEGLTK1KrEnRdOuj8vwCWr6A74MhW7fq3tCSLp3vBDvzLzbeTceXoCPlFuwqeHlqZoREi4xzPNttz/7ms+3zX5vn/WHkMHKIA1PQWijne/69mZnt6m1QVr0s/+3i3aPUjNjVkXtXBNyU2P7OSYAPISIR11gJB//nn+Tlj9r9pn/f7YgU9JOLOmNIkBGr2984pijf1ixswM2Qi/8GZBymaUKSC4YwTQwhhs1X+68vfvC9T//M7slH/4PDHEky5BMmH/hUo+91kTPWZ4/MKoZ35m1TSD+Qe/iOjZ1sPgQI1IkppQNAjHRoC0JT5h/Qy7uwxOW5Aq6aGKgUj4GAXnqlOvC42IPqFhS11JhLALMeUu55CfCqCCxoZWUfGby7onoE9oH1ZouVRnI5FS+m3tank7CZxjolSQV8okF975QZUXf2ZYfqLRqbCBTaNZGOfg+NyM1TZvl+rpw/+roWcRQQk6FixLNmoGRLwp0jvpXXFunCncpnJ5S9MvsbDU5/7iSLxfsCavVMz7/oyeG1mcTio1qNfXribMc1ATrL3t5Dof/8NMOA0yurxOCttw+CVxv4zWJA9TlO2aJS0JsCOF2LyKyoEamHJ/4qzNVlR7lor/p5hbpJtuuDPsZAzKwqIskafTUHDB9N0+bTy8vX/0fgeBjSMBTHceI8g1kW2C71eLR5Br0q4Ngsy3Dg2Rm42xkaHyCwpQYuvAFwhyTAmyYP3qv5XrinNKL7jAG+4rEP3fSfPtHn8ucc8rN4/N1Oe8aKEtlWkIDWTY6BYwwxbsd9PO5fPPvkl3dPP/n3Y+TGYswW47FNKQEIyPBWnf7LxL8c9doLjHlwpd8PQxi63RqBlVzmqXhKHiL9ghDUdDp/0DUf8S4XxB1YUZCGU4p8OCJclVB1yEf5f57hn3bu1OfRuGlc9ZeFw+nrVYSSkqzRwReb2mw4olHFlKJRJmhILKuffwgXWKAJgFiYyFa8XpwROiZcRhwiBUKnk5O6vTSoR299jKCND82z4SGmS8Hc7J1+RmzyNa7cul2B1+KlhWItN6jkVzrZX/YyYEUVRERRVk8rSXWt6Qirn5F2aVufVa+3pjt638sVhUD0psr6eRP0gcVngj6OmuKL4dw++/fTuT5kxENMmdjZDkO5e+zu7bwGqv21Jfi/qX+4AkqzIjjOaYAdXxm9KsC8i0g5E9XvJKyoPDoOQXqPYpjjcY+A335+fv7Xjsd5JoeMABQL98kZuKXzXD9xMZCN85XI4MSr/G+tdhzDHWXSvM8UQL5tA4B7KuD3sC/5Sf5zifktbyRhL83s3ATSL7+eyDIKvLysK8F627XCn6J9mdP9yBhGDoOZ2dHmJy8/+v7fBMIvz3M8kAi0zscXsR0uJRk3Wobg80c7Fhi7MGO9BKfKtLjcRzv7tD51zcHeFCOeBuVGNjNUkMaYj9RY4F3/4S/rXbqfae2gUxC/ltdY1wY92k5n7iPOhWyHsrqLGawvLQuORXqpzSmoCJiIyjtm802gq0ookLEY7pTfR21n2KKF5bf+eggzzhvAsfMraOYvZb8ac4HqCYOuNLA0cBXbd20Xmz6MJncPrakk6vsSYy1qUHc7msuxt0U5a2THvjEgl8833evdpsvMoVWumQkS1mSNk4FFeUQnjonSYNHKJ27RDHSvyIEGxi5nEJ1zI9dRr/I+uZRKSjFkDXqq0dhV3hmWdACqtLKsBcsKAL7lco1WbP/qPDCKVEJNn1hnEoXtFX0hPbuPcrT4MSa6waGRatvnrfycheE2/BpD8s7DPM/HYdz+1WfPXv6r88V+PwyYyDjYhoLcmiq6SkMQhPsFd8YvVsNRa8l1a+jrDOnuonbyXakA3uaJvyvy38rFfp51//UUrEl/L8/M0pv/vPr9N/JfvlnODLuxZ/1vbTswywVDmKYxIM7J638chsARr4+f8/vf+9V/d3v24r94OB73JMcmtlpEnOi+HNn0X6U6JcCmGquxINuFOMTFcjcpCwV79ASkcsZFl1fPNY0fnHN/I4ahZ2SHcn5U7BByELTIXVakQqFWUj7Qp1QP8BLAOuUR4ofeVSTnc6DXgc16tUCZdNv3+tpYSF5KTIrmrdM026DYBktjU22cZXUATSx0PBCZLm3xgtp+G55qUSVdNVrVQ8o0Sf0liM4eX83lWwXAqsAP2tCBS9dK0VaiE7ZwRXEJrOcBYZEaLbkT4hjUJk99TwXtImVi7++hhi70JlM1RrmzXKZ5KWFPJF1oN2JvBb2yCuhJuoLqtTWfIITog3fQNP1O0gFpEMkqq5MAiLo1a2YE7oIUNCuqjkbv5e7d64mY7XFCuw+seW701sBt29XlHoiHRGui8juEYTNMm39hH/f/UbDjL2IcbAQ4D7MhVg1g/pYR8zjDZi0bGwPmjIFssOEldjvY5aXBa7TNOlkg75gMiBs0DLzP4ho+8Nzj7qKp8U8+v2P5/edr354u7mvLTFGnTEbZAzSIaQwcGUYOIcbD/uWz7/35s7Pnf+V4mI+MhfTXgOXs3Z/NSnT6yJ1xyD9jMNSVLaTzRevrG8eHLr6WbtLyrOGKIog9rJLXYp2Os9FILG5hmvvu0QRKHC3zh7cyggM61KGR2zrY3k+L9ItLMso6go68JtFF3mGQ3jpY/NzWFIO5KYiGhfGCkL/SBcnfFKUYtCm9ECm9jS/awoC9RtzroKNMcVyQFVV+SE9fZAVHYSQY3dXprhpOfnooTZmGyxTomhJL7XfSco8UaE0KazwR4luBLS74hD7zAcvtQm1GINuzzsAGiuJUfXxcoDXle4sTo0N2ZMJtjSevdochXXqkIkGmzp/1QxGX5zs7boQiGDLFUz7bNEXdlEtCb7BEmHlqocXiaOWuYfRQf70l09fpdSpnClQUJJ+PLtncnT+OCGxdcqfYCDuzpTwbxTgfwOHHz59/9N+e5+PZOCYztolTJvltoFbuKQyIIcP8wgErt+4zxBjDC+caq2vkH+Maff6HWj8rAsAH+iJuks4Es49E9pffuE8I2zHsWKChov9nTvpL5D8Adpb5IRkBgNm2QEchTf/DEOMw2jSGkRwBzCS/9/F3fvS3wrD9OMY49xYjld0ainlVtxKuBJnUd9ARyHqzG1RHMFckxNGswsCOnNWmFE/ESl8Uur93LnAnkz+lRBCeANVZwDbqXRcuS59SSLEJVUIjnXtZniBcYiFc4JBHAdpWHotQI3pL2Yyvgv0Ubc1THnBxzKnfCY37gN73HI6IWJukwpeoZDuRdZVJM3i5W30P6xQlm98qVfSQhrMXQvPxb2618ATRhVadVDicwlS33q26CDs7zx+sEf/KpQpdBLP7Xp08Zc5mIv8tnAqVVa/Pj5KA2FyOWkBWbz/c4R6VILvgGaBDAQTiZlw1yGnOkis2weIu2Botq5O++/ldPoBxkS5B9LsI8duC+FeYm67hziUQoDo/kCt+GVjxMEkJnZoQWFFA9Rc54SEEiRD2r1lCoJgyA8Iw/moYxn+8v/z8P+YwTBYjh2G0YZgxz4O1dbDBbLRhOGKey89NCEB7OzbA7sBkE9zX+3AqJwD3QN57p78+JATgxA7m0273b8Vx70QQqUpF8pFz1n/N5eJ7zIghzgOHXbi4uDx88t0f/JvjdParx8PxQGMou3J3oAb5hHoNnvh8Nxlgk5bTTSyeZs3aDbPsy4WkZos0QG+ny9g67FMW9WQn7+uy9ozV6Ksfghr7ejnetwmmn2vYPA5MJodAP10Z/YKlF080cl+73u5n0b829qMwdGViLpVQ2WvF4a9YMC/LJ7tdPFwISi3FyhYvz0liWBtMHByOTmcBo9eZNZZA6JQWyUL0ElZkkZf5LAP/rJnQG/q1R8dOsxIkg+4YJE4YGOntRe+Rr0Q7sOO66KiSv8ClRBCL98lsGUHtDat6gyqacRa4gkvlAjrbwpWobSycBFaunZuy0eVdiWKIiz4tP9UoJlyeRFv2/1ZFh22QMOUhiAtfDukCLeRXF9t1AhbmggUZ0zUcK+LX+AKgnXzdcE2WJyc3zLTlbFKIJJxjmDbb/0YIZ9+fYCTDmFa2Y5imOCTPl+L4Oo9mm7BJQW+ZDBiDJ3g/DS8WdaMgARNPKOOuzFi/g9p6ryv58AFD/6ER/1Z+/SL1bKoPTf89W20MyK2oA5oPAKcYYkx7fw5hOM6X87Pzl7+2Ozv/L83HGG2xUaRjxfSdv4u4dSY5bTpcNJKR3m7VFVG2j0ZDAHMEeuw0783HvhL7QJkOG2kpks4LvOHOuppobC7qf51coHkQIKrcqpC0Ol8zNDKhZX+Cwkng2mGYy10I2iQ5C8P8NJaBOKiaaKodQxWyueJA2TfThxspnlA2ymRMAC6bF0OOX+zS/poVatW161Ybcp07ch96eV/VkPu5EDTk0DWavm+yh61ky8WqgvVrkNUYOntr4VukndBWo5fXnABJE0a+D4pRdJtt31X9F+qqBEoQjZ2Arn0t3OdzsW5l8QxIa2zkjxFrA1mCmNQ/g2wENgd0w0frtAAws0VPhcbqr37+6PQipBBFpQ+R4Cgvx5ddu/p3OJs+UVSgNaaKejhvLOVRaGlGqCgd3YqnoTBrGR6mrqGmctZQUYOYiSBoDXSIcT4EG3/y7NnLv/z69cU8DKUByP4AYxxS4BuHdAlisO0mNwDzUIbB4g1QFWLnZQ1Q1AAzzC5CGjZvnFyLd+AZ8K1rAE5c1Lkzc0i+/+2MfXbi+wjuFnMKNhtWH4CJE2xiGBnDwCHY4YCPP/7eXwGGH0ZyTmiDOVb9wqym80JXqXGTNLF5mLsgUNld5v8XTQtxZ13Cph9i15So+R4Ez6VIzKh+vLTOFCb0frdyiCs3ga5Ag0tnWHdoSvOCagcClymowTR6MFHdDinAi+xh05cQXndJScALjiXd+JZsPyN0MCc8S9pbHbOGNkAEhKV5aARLX4QQVtwQ1TyHJzP9pJnwYUEofI1+9DYxTlK7oDYhdgbF3YK6xSejNl/yvENHCMQKD8MkVGYpgxN+AjpES/bDzoaie9090R+912HtdkL1fYC44HExw0WFsgRJg8ha4eW2KwZDC25KYeeLfl73/C5tsD8XJHiAILWJLBcudhoDdMZFvqX0b4OyDKq/AumBSWftS5eNUBdx6M4p9D9ryR5x3R/rOKPR4DjOx2MYp//y06cv/ug8Xx6HIUzkMJgxTDYhNwFOBr6pioHt4Ap/+fWqVwTEN0kA5P3XvbdHGMKHQe6zNRYmzT61Nbgmh/4g5thf7xDVIH3uiB1jiHEjXeCmaErDVGV/Q4ghjPv96/0nv/TD3x7H7b9xPM6HpmjN02/Mpj+BnTS5FcZYC/nsxK9ddosD3YnWvbfDouTDg640FP1ASQNi57pSL5MI+gnfKjD13h5qRjelo1jXLdLtrTuQDX56cMYoK0tYLhiCwU2GZn4fSZpFR7FUIlnzGWCdxSMaDy0TfrzTHrz3Oa0HWZbMZ7aiQcVl0FQI5jkGFNP6WngYZO0hLn9dTB5kPyvvPRECEdoiJxsSsIK/WHq8N3IZNa3O+TUQTZLFymKAj3RVHY6EHmrN1M2Xvt+ENJHRj8Uy8NusxVtyox3pbjWuCM7MqU7z0KVKyDIOLGWG7BIi3bRd5LJY8vrIFclhi3NuFD5ajI3YBwU5O14FM4miimtRgHeYf4+htgIV4WvNDQXZSCuFaN5+WQxFV+lXdFYe0RYmlo6sC+eD0JqX9Jpk42FcsUqH88gwozGkA9e+8+Tpi387BntiNgzDEMfcBGCyqTL/y6/L5O6CEgHv56dn3RKrNACHILLAcEWt4n0z9+8SZQgfIPHvusZLrH+fO6tffbN3ufiT23ockZuQyH8btP3QhDGbs4/j+Pzp7qO/zmjPyMjFHlltMkX/3Drc6rXmoG/08jkhiLFt1NW9pFjUshKaLLT5VmJ5tZiSHV7ABlqTNIQgRjdw9gGhhzYtth2s8BvgnM4g6oTG44b4+7O3S+Za2hqd7bCazNQ1hjxfVqU/lxFsymIuW47ezKWUSjSBEjuTIwoS3TdtepKpO9ziZBAr1HQOxqzNQHWZM/bZgLrLRTWcJKFqUK9nLxbDKFLpZIJbAunRI+2xeaUVVmIQwp1j5K+4/PVqwUVRQMcOrw2If1SRtLWmt3ydQt5id92gffrdQbMszgRM6NZECI5NcsiKXsEpcmosAv1zc9K1FZWAC+YRDfwyRAfOrVCn7g79YW8ynvr/UM29moRPFlULaKP9Oay4Cq+Agkumf2zvRmT0AYJUFkTxHLGV3Et4HxOuOAxb3aOVnxbifDyEYfrTL5598q8fLy6P5LQZhjh2nFaUMKBtnY4MzRq41Y4XL4p5HDty+Yw0dH5qK43Aqamf91D070yKGD5Q+P/K7ifGGMjniHEObc/TjH0S7J/2/q1ZiMG2/U4ohpExxAHj5eXXh49e/vAvhDD+sTnO+yx0hcKBNbKXevjRGBVqjUZHqurbRplQnHG2epErrQbugOsZtnCugi0IqO3X2+4+aqgMWoNAl2oHnx3vdOJiEccl/Nv2d00frzvsIieiN3T3UCx1mmj59Wzm8AtNt3MqceWBjoXd2IfoClQzZaBry1DTEVTL3MfCss+UZxf4Is0OV7TdOkjVWF/vf8SyBonVINk/kZ4smVdKQqug5M97QZnLraknb3AxSMzKtkXuFVd9j9yE6WRyUTAcNuMr6vsthNtmIpkLfFT5GdSRu0nLvGP9ugdCad6CJ0fCPMGhi/LrEJnmZNgMgxoMEt3nRlVAvtHUZ8CFMZBPqYQsnZTvAPdBMyNiW/3p9YhR/pZetixyQujnHPStQpbY6r0Y5SamWTJMNfFsME8ALiha8VTTFSu7+kqjzXPENO3+68N2+r7Z0RIhcAhmZpvNgiUKbthFFvVmQCaSQEUC9mHFn/9dkeh51+uGD5UEKLt/ZWrGuvsnI1SiTO5CsoIkzsysFf/SGGxtwxjSCoCYpglmEziOAcc5Pj178ePtk2d/dY5EnJNBDHsvVEhDsJgIoNt4R3yhhBqYQqGahleWxjU3p+H3FMJhkWwxpoJeiGhkmwQgzOXmI9+KoBtWtKapCiF7B6CX/VWSYqx7cirzq0J+9IhJOT8Du5hcn6S2zGlj4xk4opi5Akt6r/ZaGLkMFqpDhl9Ou3MOagXLuDamNAkUe5czCgPbZ6E7rbRq4gWOR++pgM5NUfkAgPD+rbnRsYUFNm8qtjQ79rtdpGcQsnk8lodet6XwTQC63TLdormlFIZmIlOJEXXd1WDsoPBG9XOgI9JpeJWMqW6VBXJhf4suTtuVyY5T0LiVaCQOSdSDfJ1C7qWZoTjQqxS2Sj6FpEd13JO86qUVMttKKdcwWq82ytkfjP6Nhm8JtAE270fRskjUg0FXBvIxDE7Pnzo7MJKM0vRxwZbow8FS0xDZ2reQHn4+HgLCrz959uIvHo9zJDElFIBZ+p2QXasu79tsDcxA7hwHIManwc7Nzs1wfh6xVATMeBcM/XehBggPbLqH3SwC2DIjc9EEfGZm1ftX/Pv9gVTgfQdntTSpTUYCxhg4hOHiYn98/uw7f37A8MvzMR7SRzM6KitCUZ6XD1isZD31uG4rgJgteL2PfOhytr2+XQKGwLbrL5R3aliIz3lHJ3crO112UqbC9hcjP1E29GxloTKLjK13u4X609XPf/ua4LgAwcnjwB5fdng6KysbXcpdIbipjAuJVYwAL4+sTGVZZUT6/bVoFlB1S0FCG5vHrdPMC4ejwq8Nfvf+Cex/Gjv0pEOGOup9lMegM76JfcKAG3ogGrzexGlh2N85KBbzO65M/ctxv9N/QyJ7ubJFke7BS/3gJsLSPmvR9os5Ov9+9znpWO6RTT9QMTVwqUjoGwOT3QltlcjGTtZIF9PMLkBL5b36EWhLGzoRfahICFSQj1CikxznBp3F8WIbQOutn/3PZM0hFMKHXsw+yQDKT8ZyWS5rO/RPhEupY41Hbiu7OB/jNO7+0jhuf2UcDWQcU1bACJuoXLCc/rqFl4c3MuAyL4Z4Hyz9+7befygNAG/IBbiiE4qwj4nzGBHjMbiCLpP+2VkJiVD4Z4Oy+zcjJo7BjBgZA+Y4P3365Je3u6d/4TjHGFM3KQcQG/QttrgVvsphOU22VQJBe480OBi/YJsQpyyk6UhjOBYufYgtdrWypKt2oJWUQJmaitTOJQ0KXtGjAq4fp0tfs37K7gJSKFIzY/TJQlgGlOhEUg9M2UAX9nYpcoxNskc1ShKRdWdxYMUXTQNuq4SPXSWkLeYji13aej4QGQWKZddsVSJg40kQqvXv1NIB1UGnTZWmNqmtaC1O2eBs+CjvnYfZ1/TpCphkNEPc9Dqjw/pn8kS4JbwpkKJDrjCurMAgSAa7ToFgI6VSP02ty3JxPbGpPaK7d5mBPNapF6sXRjMD1Nb3ShetjjMBDwqU9wTNBRCL0zooxceXWHi3xRYWpKTG0Ey1HKIBkSNrTlTfILRr6hg5Iikufh3oNpVAaRrg+UiIzp8AgpLQFX9bchdYmRBhjnEGwi8/efb8z19cHEFuhrKrmuS8b7ywS/PRwEIQ5zO06K41FODTN42tt4ckDwwfmOzvxIWMWJhgnejYeskHuYFHAMr/xkDuhtfH1/H5i+/9xRCGX4sxHtMNNC8CaGBLNwCsbaxq9kTPgGeXtmVil9ZxTlBmBDnYC96AZqqiwTEFta3kG1XF0ZuEqmcXy/8K85+dNb6mtwmBqY+RhTqbaeRp3yvk/wWdHFZNf+r7yWYhTEOgl3Dl6ZAS5pIiYTt4kd6SNGQsho7UlyWYVIY0sgqhrF2kiEsUsMYCt6kTjiQFaRrXLcVQJ+fWWORce/Y2CFICOyQD/shv+gBwlWkTNJVxRenR+eXYilhtASosaGjsGsiqA5e9OdX/YPA+GKXorLD+YVhA0r0tv7kJlZX/opxzLD7LBeano2TAlhr/DjvpFCHiJlmdmtAx6dXV2St0/JxtzvRL0wp0haS21hoP3lYP5lMJ9dqRvnmRc6z3eVDmv2vKCMCGTEfx685yn6lls3oKNGks/AkBIs5zHMbpz2234y+HwMOyAmzMxb3W93IX1B6YJOyF2atXdz554x7qI7+JMsBT3ZW4/x1CMmtIi67zGCX1SaGdXTBL039j/bfd0DQlU4j0+zGQYxjHYQAu4m7Y/Wi73f7r8zGSMVdvVjvbTHgnqPC66uG5DNFAjdjU4A965j+8MYubiq9Q8HpPenO2vc3bvbHzqtt4I5sxF1C22b7Jwtph7UmMKP6uxUgk++TrpFjd78TzgNSgoCyj7El1jjxXHkdCcX2YYNcllAhbNJIYW6MCU1c5MTQqKA2iGB7J7r+SJ6MUID+ZQeMEExmgM5Sn93cvr905rntzm8bwD5W/wWrG3hCjZgiMGuNbHzEaojoCmu6IO+c+W291FxgUr2Btw4cBsdvvkr3Uyzq+g48Hqn7x6LnlrLtpxYocm7ErVH6pj8YzlXuydtbU9MXytb0VrqCCLrYbYksMN6arnNChIrXvFzvjFUeBZo4EECFzNEiE5OvXpDVwMsK1E7c6Ldd7q9l284RZlxqVqltJgZfYH+OUhqvjGzkfL+ha03MSWKKxxZ7ECMyMczD8YLd79mcuLvb79oZsbLMp6+BTcP5TNnQgoQAvjDj3JZNXTOA3QQL4uAK4/kXwdGLSp7hC/gezFycmfffnavTDjer/W9xvjMfx4mK/f/HRd//VYdj9cow8JuaMz2B1fn96t7J94E2ysP1eXuJYZZpEAcqo+3y5z1WuJAXZm7jCE1p7HBZF718O1ajxIfRzDssWg047R5USehUDc1Ke+qA30iPMFvxj04TehaKB5OqdTuZQQnrjFWDNjA7O8lUT5dye3cHpEFb8yqhbr9uK2U15z6HxriFHAtDr4t2yPCzthcsuHEuL2vYE2kjXWgGiskdrd+oz6KyGDvsL1tnmNMfAlU9sf7LFpWmHFAkh2eEEm3AhJezxKXMeFMGZ+7j0i2UYgeO9sBDqcrER+90V4yN2HPvFnUqfHLmASipnIjMmIQ755VYMzXNXkw8d6V7cKJU0XFwqQ4ukZl00cRkupImQcKZWXj1BowhBg3yPTzsMacVQiTBgNBTJNLnS3GkXKJ4YFoThgZaWWCwjs4mG0mYKBkqSYdr82d1u870QuD/BJYNZWgY3kqCuA1LN+PzFGto84wZ1yz6kLICHaAJ0RTdVpv9W/F++rAS/xZvYyIB18q+kjw2b+c80MTP/hwHYRhvHF2e7Z//aHG3pBgYPC+YCWtVVybIkipwm1POXngws8FwOgikRttUe1ir8zJpxx0o6KllyzqzE3ea0CHb2qgV2bE6nJvt8OG//5mXALsGtQdeN8a8eY9BwZPSrkXaMeu2wJwnqtCZ542g7ffrjrOz/KSFJhWGNJj+su3dhmPukgqw0jkpG85nyrOEybJN83d+qzkPlmCpN5MLPv/Nka7MvbbEDqSE42QuGFhEaMgLT/99b+kuRI5fQOINVNzc1ieqUnivTvQ+16dvKIBrAYCuTeTHoQRfmA7k3wdV8hH7RQF2DwPvJU5w76bIdVrzyOstl0Mf+qolSIwIvjB9M3LRbwI0gRq0p72Orskoj82gojlPMUd/NxyITjAXKz6higTBZHTWVCFwUQcGjL2TpSdRUS702UKEl5jMP6GUfZhaCKHzQ5KnBJEirDC8U+2k/DJmMTmKoVO+SGOfjgPCD7fbsXzoeL/bkkPMAJmw2BnJqw+DObLczxwXQYfGFmdm5deHWA7MnAG4w+T82AHcEYQj0X6CYCPsk7f9b7O+NWJvGTSH+uZCggWMcdgPGi/mr/fe++6M/jmH3B+bIoyXoqJKREiHKGnTa9reiXhNyENidnqVgls8masEilZTTIPEKy0Uu8rjpWNB00rZmzFMIfaga6RYrkI+0fEjGQhKMxQiIhaFPd9hBjXc6pnLMhb2PMRa7VdXUY2U+qSQ3KPu3uuQ5Hpa3JUVdjDcuX6yKAeUytCYB5lDbesgLM7lOZjTP40dnhZdnt+InD5dcR5cSSAl/jXAkKI22ozmSRymQbEgCKpO/TOvJXU7dBrveEOa8G2JHANRVVg/XlmHVjfkUDX8PEXQrg8rVQFvHaJNmnbRTMLN2t8RWDspkDBeOpQZY9NkV1jItsAJCALaCtMDZFLNLu2yNcpLhqpVzW+2sBwM1tCPWNV0w5oZJpQrewx8GiKAlU3ZksiZa8mZ5SmQLvbJOrtsDTGyrvGjREx7XjmkMtV3zx4K+D113j6XKf+1z3SS16cCDBWTDKlFOpM/5Znv25zabXZ7hObQ02BYKR26C2dbxv3rOmL3qCYDl189uY9Zj95i6+43iAHD9RX267v3/c7OXJ4t9Twpsso/t5aUVy18yhnEcBnIYYgxDjHGIcZ4207N/BQhj+oQHZfmiqV9YFWF1T45m+F9MdOrUz47S3Ny5atA3VL5FsUKNLcGtHC5RtLuQsJTIWCf2SE2HrzNHUgJTQjqY98WSVd4yyZsBC6r03bPBWRxJqT734uQXo2jmab3Ct4bZFDRF5vEWd+wNitWmtbn15cJPOKtWxUfaQSQsCawTr6DrlVz4qUZD5biLsWC2BFjd7axa6KZqm8mQ2bsvv16HnHhDJdL3VpkwUJGJVPJDGQdz9E+hBxboVINcSgcLojdK7E+q2NnOK3jRsf1hnqR1MjvVJckKO18NjiBueDplIzbQG3CqB/ak0UYpI8RKL9L7JWiCJgVRUlOh3vWvqmTqbowdsZMSvBWlqY+ZV5I/XVmuWn0LXI5yQV1i4990iokmIS2fuLl9DgTJD6JBRK8c6mQ4ta1BH9iQHyDIXQolT2rDF3JHGmAWQPHKWDPHCl1uCSW0rOvIluQUWRsm2SNCjHEm8IfG8eyPAfMch82UmoARllCA7AFQjd+CWW8NnA+H81MrgB9flQTIeyYAfmMQgOviFa+9cJ99DHrTH3X+OwNJ7HadvnO7qc0AJwZyGIYhDMOA8XKe549efOdXwzD9qcPxSAX2UCapblRKDlpywIg3OJxLnQ4AwZWjiiQyndjouudKvoJMI7I3zhAmG4euzUzmYnLhbU0rqcoE7oRA+CbEK0OkANV1T+npWNZC9fyC0TmeNZi06aLppmXkfSYX3luFU5d39LFAmljuXfW8gPXNkFMlO663SpnY2OJxwVAwx0KHqwMxuwhKoSXdTregEE7yZM30xk038K6HPpGtkavUZ7CsDtB0bsUDH1737T2I2Cs0+ooevWMzO2ShFKfo0rBZG2Ioq3yxF9M1ULs/XdAWNRMAjgApHgjpbu3fx2qUlIoVmdAS5enUxhN6X+X0SdllM4qXYpmW0cVB06t5sEjdiRV5M8nZ8HL4xe6wyeDQXEYaA7+5B+U0TTayKlqIlk9JsN4CqQlhuNhrQMK5NOG0NkwBkmnSKyGsOpPWs7WsBhQZoG/UmokaKnulOEJmViDMLAYMu+327F/b7+MwMg45H2CYciRwbwesBMDOfcPKinn561OsEPyuWwfgkQR4mkBxwvbtZ6swxydm9nH90wvrQ3/8m2vO8IE0cIphjEPJjR6GgOnw+oAnZ+d/hsQP4zwfnaNc7wRCT5xpBbfdxCWNraZ8ocHXrAeCHDJIBLri9O1uelpjvyKK+nGZdM9sawtvUUrraFLmOvnmx006F3WRFtAdGIldXwhMoZugU0fESL8oLmdcmUorkb1PH4NWscy7YyVSrTm0sQ+CRQ9Ycl1fSpUYBWtpx+L4bLCgpD7ZWTuiWexsYs1qAFQ0GGPjR9eNFquiUxCjrNbIxSrUSTx1PexlUxA/9Qw7x7ZoIH1D5DJh1oiMYmLAhYSvOP/VQpvelehtijvjajhJJ0SFwj4cytr6pIYq5eJIem+G6AxzGrEtFISBBTeLhEUa54KNVZgDCGllkytogJgAOZMbVNvsZm5l3na5EHrr+BAyf7apcZrJFZoso6wAnJrIHKpQ0C3IhURb0yz5nAuScCTzDywyPBZckTFniUsHkj2eC1kygRaifqjKH0XkrMtb8FTZUuxZVxT0RFjp2FtjEUWkJLemKnRifZRAzgzD8Ke22+0PzI6MwzwlPsAYbCIKApBJ4aHxw5acgM8WK+ZVIuBpBe+75c59EA0Abvf36+z/n3/iXZuK+U+Z/s2I7TYGs62gApv85k7gJYPZGIYhjCHYhgeGp093P5imJ38uVh/dI/xSKjg9bjF8SVOEy6mV3O4GywU/CGtgbY1YY2y1vH64QZMcEwOtLrQ6zzEjWZv+IlQHwS613jkW6B6Vzi0/Y9Z5tQCBL8s0nIm5RCyWAagBaSwRvfS69M5OSJzSJAkuSxXBrGuOsZOfwR8cuauAWptqSFIZEMqeGZpErE0K/YIbnc1EbZxytmDdOhQuRX7lQWBlAYJYePoUUlP5caFLEVLSXyWukxWNoqJTfnKrjaXu2VVLUp5CqIO0FXfY5X4g0iTbsJUIUu4bBsaFIFDfpcBG5KMzn3FLf3cv+PWBWGvX7HqfnJe3aaR18choK6bMUqfyMPr4DR+mAy/TK8RcWHaXVEtmRc6L90TzNKD5+3YZz8Mm/FXOAq3xRKqHQNNx1F46skqNoQZQzWqYlqx4aZgLG8jHD+fnAPEIZyZ+QAK6ahpgvodDQRjY+AqaGU0ov6a9/5XDkScGkoyxkn7ypSuS1thpOgqpsKEr8RhnY/jBkydnf/riIh6GiKkMeqngTygr4O12g+22rAHEl7NFyXeZAGoL/OlaaN01RPZ7bQ7w0BsAvL3fcXoTPqn2v4bi/285+U8UAF0qoKwDphFN+jeNF8cLPn/+nT86DNOvxjgfUcXGai0rFqRYMcWxpb55hd6SST7CmdYdJf3DoJqTLIOD4DK1uh25OwXTsRN6uTeE4Q91txPTd/ERdxCu7EfJ1GMUOC7KP0aNA+hj4dgFhbLlzZk0HH28cHpPYh6KJFXR7ZY1RKb37XcxOHJC+qx0XWM0JLRhKSHj6dXFzMqBDILpd9W6tFE2fZZ9PQx7g5x0iAf2YcKeURTMG+i0qFbUAJdALOF8yvdKlLvmU/RRwVFWK1HwbkJJqWyGzhIGw9LI6seIqnSAY/bTB8g2EqhyP8Tzvy7OEFmnQ9DxVdx+IqNolXzneCFy32MZAU06Ymed6imvtVhbN3sAdRfs/TO5cl7kDxB9loP4/Yqxlg/zql5bXfIhC7FQCLmmiZjVB4OtsPoUQidBhiiHmn1xdKl/5kK94cOQuqatHrOIBptZybudvkN1u0AFqjpsyzCO2z8zDOMTsxHDEEYzhsnGwInF+CfkpqDzkWkRweerxPIZ95nU9y6agPCefjCvcTVaiQD+Wef7H2gWSBb736dhbZeTurqte07JEILlawPHxAHgEIeB82a7ffbbJEasjgRKXm3FKqA3/7GFZU8lpzWnO2gSVgC8kl7DdsRWDPDTBjud8Nq9yN69nA21cGE91niOKv9r+2u1BlVetjfvkJ2zh087Uxg4Ald0NL16uEaxGg1qWtOkkhrMRLlOzMz6Zi/r4tTS844ZqghIcbylkcjmeLGLNIXRqQnoa5AFQ5mImwIxz9q6FogCKRf1Rymo1MJjrakykWyg33dXwmSsIS8qnyM6EJ8rXgkuA2K51Gw5DnCmlJGF+miIWbJS7i0oaxytYWiIRUNdFG4PC2//dA+U1MFa/KsKJTaghPRBCx3zvtlYo3F2AeFkeHmusZv+YSs21uUeail2VRIHtqkZraGA2Cyzt0GgehG36xNrXxK9o7/mJrAj1ZkShuG5I4owAN5i2WjkvPBfKEThJNMMzS3THHTUzppYNBCpmW3x57JNgFc0VIoK/DmWgFmA7BsbY/2kJxgizHGOZuEPnJ2Nv2+eLyM5TykpMA5WuQBTfgabsN3GQG6H5grYcmNaRHCEJwRWFOChSQLxkFcAvN3XfbqSADiHeZ5Dm/DLOuCJ+YlfPQEK+W9LM7Mp/9swxAHzPu6env9w2uz+eIxxjqr0UlZ8WbQ5Mpd2wS20Qk/RKIUqdkm3yU9QaL6iG1cDjRYChj6HFJ30v1PTLOFGc9ae5j0EEQGJeVELWP/6VRdN72tOOoezRWIMufC8Z95aF9qlcy+kFGLQ0fYAH5tUiF7I3um9tzxjbBOfSL5KUSLnemh7l8UTnrfdcWuyiIA4+llnDVwJeyWzAOgtWpb0GAdm0Bk2YLGRhEs8rQqSFX+/ztxRjW3gU9+8EZLyN9KN3dtMW58U0e4snrD+6i2gO4medWFWZc2RWPXRKW5889sJ+heviaZGeXXypCYLLr8LcXmsUWOnne+0NuGS60BVIWSuQQTqYWGywXIhX82roK2EoudfNOWp+wy2/gYiB2wojTTWBCI1eri9mtglWPYBSM0GXImwy6CmilNm9YBAGXWxn1gwUJt0MvNrosuIyFdlRgjPN5uz37bjHMkwDkMcR3JobrBWeWGXlyU3JqHCgBDMzz36fMvIerynGov31QC8LRJw81fJ557h7wr/FmvNgNklEgREGAeQIVzOl3z65KPfMuA7jPOMtpPvEn9ZyUltL6UHHboAGKsOWsosp/8geWu4Co+Hysh3j4sKo0Ed6tUEqHGfq62KIBFiUt4eH0313ty2rZscUfPL4XwQFnG2CvShcQ+q9tt8EVdovSETYvsKL99DsSiFdyPT3HV2MXOl6Fr3dVgkGMLlr5cdblub0BXOxBssiITo41QB0JnaNnY/m3NjR9iqxSBG64yYoKgKe9QFcg01F6BthhqIygXivUADdEfPzghJo3u5iMFW/buYRbH593t7aW9CWWH8bsFV1R3SZFKqqlMHNGdMNK+r2p6hEm9JeT/oUQs02YV+dKrEUpohUgKooH2YR/jMvccQ909xB0Vr0oM0jdpXY8EzavBaFAvlqtpwDe2aKycXhOe8unCbEIgq2qUza8Q4uMj+o1PDSNyxmhE18mU6kxBQ2Q6u18i8KGsRoxp7jiyzDWHz25jCMxsMZBj3HIaRQ7CJvkPeFlXATjhjyRbYRWi6BmCBAtijEdDtzAmusgFe//VJxMuXVfYHb+WoR/Ull94AhNnGbF8+bIfUVs7Dk+32yZ+ghZBMMmZYjJlZWqR+sdsQi9mO2TI+FD4HFT6GxX/mYpGECz0IMt3Sw6UqKCqddNRi4o/7ukWLzbWwORFWkpQXbC+CdUAXKFLlUKA/u+sGM8/j5DJKVUOE1GdPvcbXJ1KHUYPep8BZuarcq9mFNrMdmkMiqIWOzdOgGcBA3BdRvZxcKhwU1kwTt2P8F608Gvvd+ww0smnbiy8nVW8OyI5trQEtXitfSYNumoaXW8trSPRPrmj9ynpKWAmir1f1imuAglq+msjx6Nwg/SdGJjtttjNpsjAS0MkOxMreMiFDXoZ4YBQWpPbe2QULbK8PqpMvzy+wNaOlEWx6IC8gULfDOkh0jrillkGVBRD6ZVl30En3qE6HbFLcmnSpTQkgSGIwY4CJFBXLjGA4QmwXLKTvfx0zOh+LGlfcbMfqm+N2vqSHsagYP9w6xOuZIQNG+SxERM5EGH5zs3n6+2yeI8nBxuJz2W/SNmiIQFspczVorkcC5utMgO4kwOcu63B4z4XfrjFOyL9+siD/2c8r5B/WPf+J3W4J/282Wf4nBMHRBpjNPDt7+qsBmz84H4+xupRKQYE1pz4NlCnwWWW7q02suHVUc5hoDJLSiaCiHznsUieMkr0dRNvruGoWWPXRUkzQgdcoqxI0Ux0o6QnWprPC9hWIFTBDRCOwuZmwSYLowo/0J6AGD6vCwRnwVr0zmjMdumS34hWenxPl4HKwJXuImc45kXXPHJYQMyFFE762tWaDjqugzU+2aKVOyuKmrhGnEHJilTbCW8s2rXOUQKMcTdLj933FMTdKNqmcABVQlIWN3OUbMbpcg0LzRje1txpPaSJUbhl9s1ZJnArpe5dCBxWLrXWe2Al5HCeX6O2I2wMjWoAm0TluSbO5rFhdM30MMsLOlU1PpLQwl1sBtX5ovv+F/V7Y8pAGsRqLwWsCoElJggoSEF1/mc6DyltqE+HUC9mAVMeU8vmKsZllgIM7JvrHVRF0Q7MEPyivG55oor0kxanUNbvSLEIkxHBRlewikLNUOp1hIO1ohmfTdvOfme1owxCmMUv+JhtDenppGby99IOkDwda+gO0JuBkPkDPZ+M7XAlcy0d4SD4AN7wgod6ZMcZQZBpa+MtXvqa6/5XdjoEccwrgZOQIG0ccjweMm2e/xTB8h5FzThjMVyj6/S47WBntQ03zO1l2kWdFZhwrjEzGBOnDAawoLBf4gJ/GEqrxfIVoBLViBbqMNCXpykRIaNqtZADAWbA6Cq5qskJ/uEAKh8KJMLNYvN+JyGbSSiH8COxKo2O7NV9z9OG0rSBgJWZokcfevjOyszKutsry6WHHK+seCy6cRg4xcIWop4Nd/ZqUYyyvj30qXOVDoB+OEoYgcc3aWKjffTH4Lwd0pEk8dCYgRkdEy7xsyD67MlKt5Qh0QlTRjFfLZ8JNzRQJLawL3lG+R60cIc+qTT6pVsMF+YiAn+QFDs4EyerqkJqG6O7V9rmJwigplzs0owZ1nHTe/Z39cDSxcsbCxMei5xWUs0R19Y03QY39aQWx+CA02n/enlTaoZAukr8IqlsZXHtNea1kQEN4fDJfDToTdLCZ+EgAmDY61QuxaURqIqrICdURE71MoEPp4NzDWUO4GoKXPhhktGHY/BHE8cmxrYuXNWdrZrtC/tstkwPP44k1wI3qG99DcBA/JCtgLu0UfwKzny4RACvM/x72f1KL/a6dKFgEA00tDng08EBsdmdP/5AR4l/v87zpk0OFISzFauGZao5JTAmnceFbuaVWoj0tWoys7YezbfPgn/m4bGcMYmCogsAW7iNsbLfz1oOlMZjbJBtkSEInBYTbW3PBNExoWg3sycdwKBOKHAaJvNdMD6oDnmS+001oSkeKXQMSPS9APMW9xp6VsUyRtnmEQ8qx25W7Rn8ZnEdvedwaJjfjsaovnMIDLhXOnAyx2U33lry6DtAI3sZur5dmMZuQaqrD1s/0Kxz5dxY4C8iHsBYxevWl6w+zxW+9P9E1WI2+F+vJEH1PCpGwRTGRcrT+ptEL0B2C9+twBlJovyeVA1M+82goVoNTKloIdbHU7EX6z3Frh+W1R3rrLldOmmwXQh6FEBetFwd3YVKV3laWdBIoRM0TXwR9mQ8/LA07O4OghQMk6z3i0wFzk+BMy1BNpro4pZp0aAv1CiRRVMmbRKTFEIafbLfTDzHjaDaEcRzTD9uYmR1k77lpylhxlSU1GviU/fynDzElkB+KEVBYQiQ/ZVoBFKJFxMdGnJ+34q4WwFmmEYr8r8E2UyhJUGYME0eYEeM4Yp7n+GSzfb7Z7H6FMfqwm7rnZJm09OzNJyjMuQPrEOLs9FhtSRHakl6ZXUl5xnrAmSSU+T11rLQ47d1j/yHXZLhiFW8+ZaP46LMPHanRnw2STRBKgy3dTJvZfeUDDrfnV9iy29F3WnCDLwNgYwKzCugoBagdooF0h4Hj7eTiANr6ftkRKPu41z4WUYEFyvNLarimD/c3hcuCpwQzLqSVcBG81NAeM4sQcWkyhoFlFybVp7U+gxXWzyjAYs0LeYk5gheCYvkOKDr7u7oiaka/xXkWrfkBxBI7NG+FGJNXv3AvOkuGbjcdaWsKAaq7IBZ+DxA2phQH2oqAtjn8RWlK2TnzNT5CMyIKsvcW4ytdSURN4OsSBwUponhTudvMKWK8B0kr/VFyigDk6tq8DlSpQ4v5riWGtkgsn6/O3bAce6EQE936jKI0MfMe2GgNuUg3qfkgkVVlxBXnzqiiambsU0mI4phYGzWYmc0Rhpfj5uwn8xxnM/B4TD8i1YIx58IQG14UuV+QXRDMnps/UKwbTM2SXP3T6+zu39UKgB9SGNAVPICfWopgTL9+8fEy9Ed9/7dbBnIjsb8xnG5CiCPmedruvmsMnyTdaMM4UwgekJyspBxogIgk3jkCn5nEkFAlsslPn+r/uZTquA2gfHAXAWxKJmqZQonsh+ar3jZYkEnB2a20Uot+59jZk3S6cYXo0wTkv7rA7D6xkM4OnYsMVdrygsRqq0r1w2dJQ8gATIyZfBedn7wGHCEfPFH+TVnbViFqNRdBWxmg7ep9wElsxVz8zVscsz81s+SqllC3x/fm0/W5hc67qEQfoj806c2PSoo6ujmG5h3QVZ9KZ9cfG+eqgl2RsZo19FrP6Bzv1CfCvT4B5JOrAJ3uPhtNJhvf7KOtuoC0yoJLlWv5gexwBS5IpXUq7UJ2/OcQtjDHzgE06a0OomY352rYoqe7C+xMteiCshoFIN+nrQESHwSV3DW4sgVRh8XJWop0/rwBiLbojCiEOuerQ3c92AUL6YqKnfkQuvIHuTcKalfUNdHJajuXyHwNAzTUIyARGUPNRTHG6kpYmIXjMP2m2dEAzGbHlZqTuGLFLVAJgG2YjCtNQBC5+s8eyuRvH4oPAE53ST+BJwGavSRdfKMyNs2iGAJVEwdwI2SOiYkHME3GccTxOMft9PzXQxjPzGzu9GAOKm6xun4nRpk8Uc89dHdJYqVS0tKal3yDrtwe2yWXwZOg1MGXzOawXT9FvzOzTCQrU6YSjYoRQRtoQz2satIgOlshxzVAIw7VtA5WVBWZNFZyGKz449QsdizCWBqcq9Gmvfd+OUIaQtDcmuknLIXFO+KV8+HPB2qQ5Bm2SChZk0A8iaCZAnl70EhmiN47vnENgrOTrLtU86FJsC6BDyY+cOLTUImL2f2+V1Do1p1Lk5yIHqeHh3vZinmZ1oJyR4zqW59wJ/Fsp7y2AllQdCbNGtismWNgRbFfX0UioxCpCAgzjUDnM9EcPAGv5gEWhtotQRLmkicFKUDl0nC54nX76tIAFb4QPT/BySzVHlkacB/XQ2etrWeRH4q7tMEsoW1qUX29zWkMJ+fdxtGpBl4UTgPXVt7dNaG3nYRuQ4uiiO2a9X4VmsJNvVYh4wG5G6x5DDl7IwzD75umzTNgjmZjfaRpMnWNDbbd5ptz564AqejzWkrgjTIC3uMw/e4bALwd6c/M7ACzfTA7hno8UTOdi24zhi3j4LX/DOSETVML5OVx3vkczIaIzbjZ/KHaw1YEF46TpAcojatAUGMroyM1oNO/pqY0kt2uTnPp4EO+1f+ekgzoeeWVQ5sKakygNDQSODR2tip80IiGLQEt2JVqTXLFpUWlP7V4o+DjWOwQu1hY5wkPaQR0smVn0KQkIDjjFueGoXIhLSn09i2ZQNytK6yLLw4ixxcNfm8mDJ8aH8uBDrWuVWvkXm/v7IU7LkLnpUQpTnVxD2FXxe4o7o4MJ6tEMmVSUxkXpER1sO4Me2h0tss+DZEaApuO7LxFDknqnSOP62652DJ1eyr05lZVVhbcWqZZXXfkTDVn4trRSGfOg9odQ1wcbTUB0wXeVmchEySoXPLoFAtY3TJj8X9Lg1QNoVxombmsAAkGXJAbi9yUK/kcalctNs8aYtjNzxCUtMtNcEiCLnIKh0V5BKpRpY+RFqIlXKqkOU5QxeOajHo2hh8Nw/ij4zEcr6o4W7/rlyHzxYnJPjCh1APNfsJ3mAT4Viq8+7QCxg1+f4MXcKi7//x2hsT+fxpinIfUAGwHch64jQO3FfrPec9TSPnPOfxnIiabYDaCHEIIPG6HzfkQpt8gaYgxtHQLf3iFTHAy1S33O/xymAdTVW6lp9Fjas1spivo5qZ/LpmSxZCIdMQ7NFlPTaGleggIeYtupeGMidF/qKMvfXIY2CqzSz/odBHEnWLM8R9qkpD6IJCatlfIbQVpQUdwgxLOggtkqogI2GmToyfGWY/Cq41xa/5gdE6NLZlRV5EgosKYsZrXtKbGZDcOz/T33LWK3BDee905LzrVH/yEL4cyPXXDw+MlNykV5HTPBO3cii5dDH3hXrerYG2HXBqivJ5yLPEAKqnTZwuIvz5Qp05rcdQ+LwKd2x2q1BC2bOgWYBupzR1bU6YNRCPIQu2zzcsZ4Qy0/P2ov4NDRtQvuxvqOm//GhPeme1EZ81bm0I0lYll2LygBmK2VRHOsroLJvlATcdRG5eWBunOQTHyQt/MiP0zlu3uwoyyuVnC5e/WNZ/ec+oZVJdGcabZi3Ha/SYwRxubg+x+vRTlwr+TZMAI9yFYtQU+4I5l8jed+PlQVgCwN9coXoESRLx8mZz/Wurfdiie/ltq8Z9q6t+mGP+YYWNTDgEyG0kcj/MczrbfMxu+yxhnuLD6DEvlJKuGRuY/R6eQFnvLclPC2eiy2MJ14ZcuDU4k4ERvCtsmSkK2ZOo77m3TjRZylCy6RGBWkh4Zu94f8sGmJHWVcQ9u0nUkxShkKqIjU6rM0OcOQDK+m+oAAqD32FaXY6DFjU2j7k1NVGYhIUfWOBHO8peyOdZCbQVQYd3z5wwzn43gtODsCIX0zg9Ad9ApMuKfqxv9IY0HG9wbVyM2VmJi6Y8z9B85ySMAl17TdZMjhi/O5C0p74w9P0Bk9b05dW8rne69UFP1Kn29NCLoHLu9h631edE9iuJdJCHLBkn0RGSfAqnQNZ1lbaHOlq8JJw892BI+WXBhJBLMmTdYy1SwLgYaRA3fic6YCYVBgWJ1Yl0zX6b+sqpBf8OhdyGPwoCJxPLit2YEV5eKNVQV8AsXLDBX+XjCkQwWbzPMEIbh18g4rBjH9XcEWyMQvSTwXCWA5fcD70f6fue+Ow9WBtihBJ79n7X/8M5/mf2/U8i/OXlMUwzkmNOeYogx1oZhHIdwPL6OZ5tnPx7G8JRprMCqAbnswJvVZNOpa8hu3Y+CsG6bWKhMqps10rsHyuEQ3HTnZXBqbVtS49j45+75Mi5jYtVr0IxJIi3cogJNNqcYWiilrzUFwpJWNJVdmh5lPyllkkoSao1HpU7WnXHRVbPYJcpj0E3s1NZhZW+8gKLYGbZUNYIQBqt5krdZEn6f21W2+hndSqcmuQUsHR5lfoKsAYoWfoEOKTt/wYT20jFNRQzWVeuFEhDO0jZzV/IbEtkgBp8HweUQgqILccuxhZUGup7bG2fZoiAy199onc5RbKmz8kXhdvhGXa2arQsc8uuplj8I12z5hiPKmqBmYSszn51RkSImooiB+6hyYSPHjj4VV4KbWIh9gFgSo54TAp3439JTHgvXSG2MHYJC/xluXI9I0je8PROD7Pdv/r5vqJikbPb8B3Z1FM2iDDo6JbUBaGZDCD8OwZ6kV52CgCb2Zj9m2606Qp1hKQfkShNwt3G991n8H6oPgJ2K/tWL14p8DI1sFgUBiIFTzGuAkvw3hvRvyQc6ff0em3H7KWyQOw7daFR10OVGsj5tTJ2wLGfXV9oNgByUq6/AwYEQTTulWKqqL2jMKOnICS0oSGx/KuMaPuaW1eM3m2VJS1CMM0wCf8q53RwUs0yRogdXXQXdPl2tT7VQoGvPSwRpv6LuDWTQBSWR7DjJiz2DYzS3FUghUir3QX8OnHTMNLwnf0WkWczEpxRj1FIVPJcbIl+S0RstylS3Si5HtTcfggYwVQwC7IJfHD8EC4G/s1kFl7GAYmxFg+NfiACuaFyiKqbgfro78Wf6yFZvJ1vWGNXDHmjyRRQALMlWA1aWyWiOhcnMpmv9nP8BfE2mBtPkqTZr9iBy01MHVgC6ABxfuunQBx9ly44/swiV1/jd+q9R3AU79M+CfDYa2XcBBHZEP0XL6KS4bBJTLOWy9R7WxpCmGiVnbeADidCN9suG3hZ5GiL/oaqkevmhi4DOnMfwS8OwfWlHoxLFkxfgJMPlFt5DxsnOYYt0wBnXxNvDHlUAt/nl9/8vXxIF/k9vxDZwS9iO2Lq9TdH6p6hHMoZxHIZpYogxDBkNGA4HBjJMcRg/dZZerkNvGv+2sobzum43KQVgZ6WVU1LSwGASrN52nGjWvJS9M2XUpqQNUjKxESwLpMQ21dAhdai56KYa8pIfIAE9lfXfG824ZwH5d3olxKqFv9DgumLDZpHsBx+EjgLBajXsrWGbJruvbSqNhBg0MMg5VvJeyutCIx/KsqDB6jXmNTkblsYPVKWF/HSav0Z1eKDzNxB3s6YktC6VToiVVMe7ZiKADs7os+5achzEeaBne2doF03RLeFIBRlBs3ghGigG3YJzMe02OV8loHeoRiMuMmZIuTgSBFSCqyo61Iu/oWWUabx8WZFYhKqaYRe8RBXxCkzEBSpfYnG5sspgx4WJMrVySSqFeRkfvHQQxkWWZwtPip3nJ7p1VrtUkUvCbtXgdulQgDZFnnmKromvoZFdXLIapjWuigqc4ZrrmjZotPW4PZFhs+smpPgHokWRNXQOxhhDsI+A6btmRxvHlApoNobuR0qdUcK5oADnBrM5tCbAxQPf1CXwrpuCWykOHuIKID/5P9hBKwn+781/Gqt/q15bQdmbZoaDlZQnwziO1RtgOnv6bAjDD1iyxN1pR9MFuIM6UWF+OdxdEoeT7JgQ7Zw/u8jsahKcQHOhZ3k4KC1PsbGHLzXne+GPITk66isghEINzFEpnXOW81366oJzEX8B7wWwoK7QVnLDOvJjy1XWLHOXNCgWRokIGBzre+GaB/+aAns9uRLThIvWRtJ6yMFlP7EmP/b20bYiY8RCZYHm0F4DoLhyaemjjq3YwMLxK+C8Bc0p8XqHZ+1s4TgCFPspddehRxrMXJNomlRXG5ro3zN4WlzqggACIF0ekPAW2Mn3NIkYJrGyOJWQ6pSCzFw2C81sZoUs6PM4sCDj9o/tXPQ64jA6vogfZE9EIykCiG5l4zk/tnC99Qw605wnYnk/wreO4gKKHsHvU8jNFoFjjSETxPnCOxVyuWHpWSzoGhjXNXXJnfr5TW/QLozD99Mfh8CMBu8nLnlpO/RdBsye2/oq4FZrAL4n7t2DbABWoJK901R+/HHdqZaOLBX5C5Vs9J7/9etK5yb+AMNgxyMnjC8RwndiqUzo/UppHdUnG8RUE82a502ZgjUIwx1rbmophLQgO2T/wakNBigrgo4EBjU8EZmMOhH2p32F9VqDAweRe3thcKHAdiYr7EQRrQ4EmY7RJp1O8qd78H4L0OEqmQS5jCaAky+aL0Jy2LjoHjQUpqWn+cMWQiBUiV2BkYUH2e6Q7LjT3PTEx0AzG9RzkLEVTEDW/Gqh2mL66oEclxwH2eqA8knXTa6H4nteBDuAvpV5NLvBzLAO8FcLDUFCyPuMwQyDODcqXTJWNQYii+tPx22GmQ05z6/62ovYAD7mlvp5CPKxwlICQD99awxtQQvMBqhfAZzRjUyu8H4Arl3L/hvs6yNNEDgvtWTvxaAuiargkWnaRQR3REs46L83IevOKvMkF/YcAA8v1uGj91ckvIvpqgqoPl7wCRvw76y3QO/WNuwGpbK6rZyW8lYjDGH8lUNGgjPDdL2AXqypAlIGDUm8Mga/CogwOwRBAU5N5Pe9GrgREhDedwdyWhlwwMpOZYUrSpjtzMc1Jgz3ICY5Y1oHWGoCDONIHG3muJk+NvKZWSTq6Ef18gepO2T2KyxvFbvIKveSOO0nGfs8dyxHU6JNb2h9jzJ09RDspf2UhLdqxdsd+IzW5D/Q2OGO9YyFXXz19zdWv6z29TX/DyWze3E4VmMVeeeTD0OqnpKAJCS65sdMIcClAknnnbAIxevDWJSgB+cu46Z2tAZF3k6BkAt5USJ+00qjLmTIbvI1LnPXGzdEyFl1Ko3LKYm924R1kkWRqmvmZGJ8sro/Un37WuGsIUP1+iUrhxbHFMpaDA1+j0rWqUqwElCTHiD9txPQZp98+mmy2+MjWXNCkxo9yazTy/fyWtmWUI9C4VRSOAhl4oYgPM3OU5t5msvC7It3KaJsSAjKig/tva4Fk+aKdl3dKPxdV4ctDbCa44gtNES66z164MylFl5GgjSgKxmuVydAhozHhCI1WNhMK/G1rQw7Qm1ZsUIcQruwCqew6VQCOnRpJDiFyE3D98k4mTGMYzYDsvGEza+0TM5k7ml49iyGdCivrQKunPZ5D7Xz1o1AeI8mBDypjLnhi2xF/8IARxOGTSXg0az9jhjH8r0DzA622Tz7BBjOMq6MmuCxpqLS/h/WJZF17mFqPKKIWxPmO59zz6Bd0Sg767so7nXo9WDFWLPD52MXbdyCcarzlhB4mrMhHZSG7oPvl7hWCVPVwMfBmvH0bdLp1XurFHbRrt6Mv6khFsyDFWOWBZDOzhYZJQSPUrRzmhIpCgsq4NQOp5qwFpcuM8ENSH2Mgpxq9JGq5XlrCJN1/ueLP65wLtClPjY4Xw3X3SwI62SpDC2gSCH45iWhmM8Cuu2DaSpfhlhpbqyqPhzR019FwxXHNvq9gfWBS9Jc0Hcei1RGaMBP8z9QMi8EvdFpGbYmkFvaGfV2xXFFTWMriKKb6N2k3kVdEM5QrOcEesZJx9SXgQYrUkvlzCiZUZUTzmfcJTdiNeCBkhOyXLH4joZ0qhd6uWRDbALC97fDtDMzO1Si+EGQ47W6c2behC7nAzxXtYCuAWZcU5jv0kn3QZAA31QKcaJxEP//X5z+ukvZ9ft/yWlPk76ho/z7ZMHwXRiGSERz0ygrBRkCsAHuxF4SzpUs1ew2i8Ng5Q30EZamUkHHGreV/V1o0JauGoq8LnfVEfRkGbUgL7vNbEXb1gXoUry8VWdF+hY0ZZ/znRwI0/fHbBNPgTidht/pv1HjcAuS4CXkAjWjYdxsMghHQqomeFA9+zJmGNAmBIyaKe/MzdFzRWEWDchIh0VLGfEUTgCLijwpQ9kZ4VbOXUH/WwCUSlCh/g5cesOg2UPbSpCaNkUo0krRd7Wsg86Pounjg4WkaelY+3QXGwjFHd/ByJD3jovxBM0Zkcge7oWDEKSxQfWMZ+FFwDpPfBPDHk3740Lh3bvV1XWYOMuVr41sIV3oTLS8VQT98YrW4CP781P293DIHyoNgR0xkJn/4pCfashUXmuwxWYnv8UxNgTSpxx6vwez6CK2y4DDIi8UqL+cl97oxzsIuslf+CJQNURjpDZCqkpZq+yz0/6LhJoLMy84DmqW88JoNgzjC2DYmYGjDcEscQGmicFsqnby2+0mrDnOKhLwrLrO6irgWNYAt6mXt62fNzHVe2dxwHhbV6ITT7ElTofAddvGbWoDyq8NOOnHvCU98mjqAMkQxukHBlW/NLLS0hu8O/CU9Y12vEVngcoKH/qJXEhAaNbAXGH7WhfzAvPSN5p3k2uvAyuTBx3JqzKZqaFDaWtbP/ywTppI33jQVqYyOAqOmICLp4nE07rdZcvyhnn6Vn/bE96c1oDlpwJw007136cgC5EuQhR1/dArjwsCUzflteuJ1Z+gNA7REbPYk/XUXIlmFtgNnJ4w6MyZnN2yT4nDEhho/ZVjP4QEuKKni0HIFAGx96l36FAnZpfCUmOEy54fRVUQa0YCO3IsNDjTpCtaBN9I8kNkJ+Gz3re5I6t5hwoIlZ0Ui+KFeY2LdhBkSS1pufCAcK06fFpn+9x5iSFcLoj5HHJ9N2ArPgZYDgciN+RCvuTVJWCAZhuQxU5X0EnQofKUG48dmRN2ykEcDvlj7XzaZ7GtyaJLWPSIYIcMrZEuC3KTVmkk+TSEzVn+2jAMw0AOo9kYik9M8Y5pPLIYXKS8EtGfE3Z+KinwVqx/3AMP4N7jgHGHRZ/rMYtgjBFA6Gj5Zpd26dybbV+82roNgPw6mlkI8zSEzSd13KvRmGJqofszIeBATxWK0bbbr6MLaFHN6gqFHkswrU0Q6zinMrNNWLkah1p9CMs+PrJ6c5tMGsm4JJj6D0JeGuh2cDnrpmWtE570VPfB7L3R18bTNn1WpKSSsp3xEJWSGAAX+iMWIQ6qlOKYZjq09zVbDztxFhxBLIrjvUqW2F1jKdQCC7OFn/nlrhwixdWubkvQ7TpPpdRx3fyOqx9S1UFWlKrk+VXLnn5hkokkmYm/bFGVElo5KTQf4FMXuWwGFerwx8Zsd+sNyadw0ly21+BhZw9RLcyJqPd2M8jRFGV2n0mFySHTMiFhPotNHPUTnN+3IBIULf6CBFT+RPnZHo6pzcpKMhRlIJE8JPfOVzSAdJa6TvEgZQMVDYH1fOK2e5P9ZqeCUodIzfdoRzjd7wmNUGclQWuCZAvb7vId5TOJsgZFi7KUiKhoZs+GYXieIoGTFLAW/ZFDQgHS3202U9iawvz9CfzMnpvZ+cmkwCuL/316A7xTBOBNOQF8UwQAZ6ksbW0hwHW/JmfnOCQXQGOIYdwa7IV13FtnYyszSMdb965aKs5DKqQlKUtlUnR8fS/oU1UVO3isuZfQj8S0bq/ZU2W8F3m9RYtEDdZgX+EwRDGVV4e/cgVibQwoVDJ3SrZ5Eh2bGcso4epkJ6TKiowUkBS9rYow/AMWiXFVx+wIxqjTRsxjVkB1tG1zpqIOaoW2Ei6jEdCKBaOSviRgyWuw3FEBrzmwE6F8iz9jLWPBloozaTWaD3t+bQVkj70Cg7ZivNrvoH3s7kmNHUNS1sNWd91QNrsUYiwE+P7Fsbu/ezKudQhRvdPRucqZ10I2fh7qfUDptlrkbvs5ZCfhFKc8qNVzbXR7tCE0foZ5JyenMKASir35tIeR2FlsacZhg88h3lP1c63vDdBZLYvJRUF5EN1lhqYx0hYGPYpUOLg/9LIjWe/RC0OgfBHfbTmvU/qoNJrhbBiGj8yORg5u7z9ZVYyF0qFm8rh18nLn6PSq1iuwkwXilux8fGhGQPcw+U9sHIDA7353Bf6/AG1ndgkQCK1Ob/yXHQ71FA8DGZIoIA5D2JwHDOf5IwINU2lkPrhwmvaBjm7fh0WoReMUtsMC0oWnohtV2mcag+pZRBBUIJIdtI7WHGjEb7HwamcCs81fsiIWx6+Oc0OVoVXYsdt6CL8NLe2PyQ3clk0K6GOTld+/qBf9J6HxKXKSKTontca01qrY/t7UGgnVryYb/7itPHyH0kyUZAGBuldIYDk7j96WlCMTJHM2GSuFAc7Vtz22N6XpEw07RNg8wa9v/zWFz5QVLT5tlHzpysHAWpwAVk4zOqZgZC+kaPyXYsSgpkL1Hel3ydT1ht6cHuVxmRX6fQXXid0aqrvrfGaDRBCvmPuAPg2Rkr6l1tYOe6Dewz1Jjg4FoLOl1v22J8/B5QOzI/VzmUcogVfOAqAgEmiW12r3RRddLCsaxOSSCHRpqZI+Sfj4XrcGhayzGnepcpW9kW/1XfFgM5dBjo6UgWxaib5zYAgYLeB5841RRG7KfzeVVUC4tE1xnVVKbJ32vwB4vrBBCxQi4Fog3n3HBeM6rsC78AGgXa8C6H79xHyiUuA/+2dmn322xJ9wWdrO0pFtr+AhjCDjMAxhIA2BeGFmL/qoWepcAIUGHahmzhsb6CRYcjDCh/9UAhq7CoBel+675iYjEvSs2+WhOcEUDM2Z78T6REXW2Gn86fOvvdTR6KDa2hyhV+qyEu8or8FxKNlB9kI1R+ch6A4EwHrgHez3p50mXouC+2gstcurvuLEIo9d3yc26Ad6z+jzcaZ4XGv3+6nHnD/BKcb7UjvuH4oCyXPh6AYfS9sM/KVxoxt2Vj3aotwLIof0C4UosL7s4SnTtbpgmr9H+hVAk5DC7401arlIRDsXC121Ue2RHELF2vyhEOPcykOJk3DTcrXILve9S+hg12iW76cLK9JwIk8dkPVAF2BUyLY+WyR/Xexsit3eoxnpKGiDPm6npjeWJytx0ViEGwgZFwveAXrBpnKp2BCRimqIvNh7YiuJq7cTW+Bj6T6HIUR8YmMzjctk8YQUTwUFGIOZYbs1LNVn/terV4FryPVDtQF+Vw3AG8ogJq4lLJFxAb2UDXX6337ZcEy6+R+S5GM2m6bhCYDnpl56jM2Rb82IEp40U3eEjFa9bAkn6gEFxi4tfhQSFbBwrVIfb2XiSqi3dx5TxzD4/TVEtR+wMk4q0U2aF4gpkCn0aL1bH70CaRH7aU4/3Z47pCijcxhkZ4Xqf662Yb22X6dFE9mcEodAa1O2933oxOCxciwAD9HruqhvtXseH3vr8qWwQVYGYjkj8lOsVDC1axaYx69slNzYsUw8zo+6d3VQAvo0+pWdRJ9G6UJ35LBnn7XGFSfDXuIgpXPhHNmKGju/eAfwU2S4GthjfRpkh8iZl9axR6wcVGEtP8PMe+9iaeqzaFhluxcdEdZLO9i5Sra3KnbNMxriXVRCGhntvg7WRCFwhEEqQbrT9mJlmdMnCProA/hQrIV74tJQ2Xz8gHgeUFparCdZWmj3tbhqkjQL4WM7MnCo+ykhADboP/+vI/5pGPWXPJ0QaHaNEuAb3wDwzRqFZabyy+SGRum0aQbuuq/b7E/U/9bBhWOIwzDsdoYwsXzS3OjGhdaVC/lJn7YSnGIeoe0aq5xN4FWyo3KXoku/Y3WWvJ2JBykOXewgwbqHi41AJodTcwFMawVUTnguzPDMarJD8eTCRMEJuHDvbt392gqgECNBH+YBmd6ohCknV3TxSa0Rc5M/XboZqGE3WqSxhNDZlfTsQlj86smyQsDSIrnbx4MdkY9LrB5io0hyretxPaB3K6TT/1HNJ/TeozgqauGELYhrEA8KQE1hZS0EOFa6whWxUWoXErxmTIM+P3AR5GTaRFdlvH/uVQrWiWGq14UWby7T/9Z4uT0qhO7NY3ePG4Kz0zXhCisi0HgyJjHH7V5D/TRFR513zSdM4qYoSBFtSTb1lDmlRwBhETBF8QUunibNoqRsvgJoWFqn9wFI9PkCaZ0G5wjKTrFghRuhnVv1F+nzJdhxL5R8TaNr3VtXEYbwlBwGsyGYGQYOoQTGTZYSZMVaPpyOC84d5UKlFnEiIMjeAfx/g7TdBxsG9FNBANqvz162wt9Y/ktW5n7jX+Th4KCbFlmGcGaMYv8bHfuL5rhfzeYCHSmF8qFW9q1E8zrstmscirudrUzRjNHrcDvnuLwQzyYxTQAMXffHtn+PmphGuIm27C6hkfXe4LtLlafX43VbYq7u+NO1i64gqHUsZGptRRdQ8yQ2TTD6abvZljZ1g8isBBXwToMd663b9baJTqaJwE4R0vmXX5ENBiynG4/MyHSFRdbJamftXBUdYao0n0Jn1elcz22wRjb7AL2aaOUTGake/hpcwx7xbdc00yciuoCkyjvx6I8jdkET/1iJg3XfXMJgVpIUubS4aXvnNdmgNXfwmlin9558DFRBAN1Ld/uaykhXdMzlRcbK/ynnAul/0JKw6HdwNC73rEHe4kJaoS3Mt4hlhNeaEa+xDyXO8rrslqBNl0cjio9CXKI1zg01Lsik0GFLmu5EAjYfVORsqPrckvoebIeBg7XE2GAWxzL1T9MYJF6+g/67T/crM/ssnpABzrii+L9Le+DFMf6uGoCbSATpOQB68a4IWTgD7cKkIQBtv3bx1PpjpM2IZtjRbHBBFogdKk9h5NJDcDJmeG9sOj6ABvJAksHcx6zEoLLJ50qetuuO2Ry+2H8I2UtiWtWIMhXrTp815pOSo67xdVGkkDTn61IhY7jAmPr62enz6cgLncqsTfiM9Dphrvm5eipQZfgCLlUPUExGksQiO8/8SoWD2iVjIT8ofx8c27pRmdCnv/amhW6KJ9eIe3RJhjoEuiIlGyTICoHmdi5tLaFEemBFN08XAeundOZbKlKnSKDzqSjNqhZV7Qd6aa1kLDj5qMRbK/vUvy/mVm5wznlcNqxcYS+AgnTRvBamhSF50B0r3hwrEAK97a8fXNm58XmDAZeOC2lsXeOGzoSzNRcNbFAvBkrKtJII233TXA65yJZQN1IEoTtXcSeQ0ISsMBIypXInnGe/a7y5yCfw7CMJLis8B+m2dHOn2Q95DYDGJ0FBTrZkGAc7Wp7wS7EPTRaYSIHLvX8aQmvdOfc29O/RTt9O4IsL/cxDRgBWoJSIlyeK+sVu6SlLjvA7ACYLM5sjMBOIc7R5SBpz+IqOtgsr031zsuqy7quG2G2lMyxK8yZjdOxYLyqEmNg0rH2ZJufjS9EZpHg/eFllyASVMtIEtqzmJ/m/VMu63maTvsjUCkBbkhCi+2y3Nr0npceaE96QR3QowIrIjLp3hssXB7vI4FbeWEb/dgBFP4sLI1uLcVx8rrzjDguzObZAnD68DR0vwLrglM4zydsFcomUcyH7Y3su1um6ewMndwCgXjd9Tynvo63sv8m1Hr8PpzK/QjE5uPvpTGHhcn+jkb9I7x5ImIVi4JpZbnBKBnSBnFzIuEFdPdDWNjS6PnPrHtCtUiqsD2XbRzEF0rAaOAmhk8X1biBceO84SbBiedZJWNu9JCiGSFpaU+HJoUBH0UURNXemRe6SBlgvc2aHJsBzi4qDJTurdWiehZ5yEByK/bqFK9ymxX2QsIgYn4SQWeNNCogsFYcada5WWLJrDALvYC3OO1LW4SaP8T4bgLd8oflueZ0Sm9obscFm49Ob3Mc9SQbneY5xGiYkbwG2lelijSX2op3uvuif3XzfwV5twmGF6KF7ToiaoKTcFS0wdHet8id2YSuaQCjuY2xxqNnANbEBqjSxIG3ZsKf8jGBVwkjRMS/ZbHCWI9BYDijZJ3aGJSI/EgqgXwf7hoJYo/ksCxqxtFiuO1WCjLE2d2my9pbOLmNFcszJXsrUfc60QCABodElSpLN24gukzf55q5lGazyNX0D1EH9EGIkOmlgKVtBDkX1tO8XPM2azcwwiKFybo3QN2OyugkafWAr5MPy3FufSaewlKatNldr3LpsXdttpBbkPEfKaBetaMQXs1Hk8oTSAh3aZ6yzWlxxG4TGRtUqltbGnaFY8GoXbSg08Q+yelZgXaFHdLRMJ8RYOEe1tFERVVi3xGzRwB1JNDlhlvMiVXQHuTuTMBgZU9SGfm6oOmM4qasnPlaLbW8TLiBCk7d2UcS12aGZhV0I42aezcyOMDOMV8jm/OrZVsJaeoJ6YE9if4eKAH5IccC3fOK44mv2tqfv3EYazCazcVQK0qy2VOx4zs3sQz7M9HEZa3kMMI3NpBPRoLNKUbfBJsmTD2LHFq/KfTZcuZpcUC2Hhe2uPx+hupY5eU5Jgsk/KwiB5iSi5F1qkCkFYjVqDlKmbmCwEt8qaw2/I28HSUsm9cFBCwiWy0U5q4m62PKCEgRkPnaZvnB6qRlbqptVMx3XR1Q9OVoBKIUtkxvpkgQXu3xHRzjhwnaCVIgFT7/TjUuxlscg1s09kzCgcgfodmPicsOOZGZUUD2KRtyxHqsxXOPCsN7vq36mnV0vHSlOuKLd3M8TnVUdDslFxnQf2sxl4r0t3RF8gDLdpG4nGPzLzAI4q3CdcCkmTiId7q19lwCIg8ibZS/r78kVjWqX5cDVRbYiDxQqFbs1FyojcmEpDo/keTULvFKlc43U17FYobQxA948nSMZRxssxz0nndgpmV+b+M9MPQDMnptfA/RowO/wnqb8t/bleYgNANatgK/5Jlyuv+hpFALHsXmSYo4ABiPGap2jpjci8WvZ1G3kCp2ZR5sqYvPqd4RCOHgXC1YYG6OflLOo9OChm1RQVGonJWKeneQVBjTZu0dvVU4/MkrRpY8prk426ocO14RA9/gq4wJXCIX+moSuEecq0Ny2bpRAE+dNnv8QYC7TAZ3LmYtUlZ0qze9ejeZImX63WFyDad2wgEzFrqtZJfkv9vQ0H7zUtb3EItW4NU30kauQBnCVwlm+btGjJU94iYFj7wNR7wNxa2zEFzq9P6uJVeMr6OTs3fJia4K73TrKjjn7U9emVvnkRFtzifMeu3sKXYYYuzTAsuZqqAqcqRUdaRXeNQ/0718va2M/cBRCbLHlhffAYFvZFd5NC/KhADlr5D1FGmwpnFNlDJesfDjHQ5+2WfwIGjqwBO6xSE41U1IDHVkKneqDV5hbo0YI1yBXdKOcBn0BunzamoXR5hPEvpPJe69dKqDZF+lfXp1aAXx6m30/vmkywLd4YU1C8bERMUb4N+pr+drd+ht4MPz/2fvzeEuuqvwDftauqnPOvbfHhMwzGYAQAmEIyDzJJIKKCgqITCryQ9AfCCoqCogoggqiooIiIiAyiIyZQ0ICZJ5JQuakOz3fvtM5p6r2ev/Y01q76nY6I/ze9+3Pp0nTw73n1Knae+21nuf7eJsHVA4QWiYqC1eq2bg0y6iUdDq3alGVJ+y+31Nnb9Gq5J72JGnETmqfZw4phh5Tk1Ifs4CfsBaSyQeJJNgoPIhWtOJtd7MRIjhtgWIffiMWpfBVmLVlcJWiNO+IJAoZq9myPD1n0MJOF17r5/VRLrDBpTcb1BksZ8luPae1bArApAVuyWoYRVjUaeeLsTOhq42UtsFYCqt7Ls9uz+yksJ3kvZQYKSx+FonjwMlK6QKtKCWqeZJcN2QlF85Rlo4nUiiZoRMBuHPaZNHvAusOktuaWmZumUMCUAAYiTmzZHdKpwN1QnnCRbbZcVHM5f2vbQdCozd1K9044kaJI0HOIo04L3mFnoBy1agRIstsxi92VuYWAbOYpjccJ12kQFQ23g+hm0IZ9yDvaZBKrCbB6FA2EncvWF1AcV6IsHg6OmS4XCyTF3csRMyyUyhGOywZDwmMlKzYDMt2aAyVKLSdKbX5m1VO00Mj0sAIWEO62jd8D61591UhQD+OBQDfsxftL+Y+q48DaIZYs5yRpf/W/qBRUIgDbghcFAMTTkWkO2h949Y0E+MUMSuG4/Hkr9polKmhidNcllTWvKKe6fhT0idKlVGXJagRd8Q3OslQz5opzNc5p6UJpbaRFD+TgYuQ4lnjLmnT6SfOFdN76JgohA0xgZN0vGpkjpME8EBtSizElvHrceKBx0MsZT12glo0cgV2juClHiseK0V6Eq7HrZjDnFT4+LtNlS7XHLKQ0KMSfd+ICOXoR+gmp8mYWwlp4hzNy+Q3VlYjKyKD3kZEkjokjQtTl+hI+aiNMnGeUPwLpzKxZSXDpFwckZ4VjmkV4s9kamT+YIeCTb4Efz9bMctm4VdjzToG9Ti4NDYpbVwkx1wZ8lkHTYdnJWSAmJ4DBDqDxQgk0+Wj2KAtVD1NikCkOp3axdGN9NVpi5RP9zrUy3Czye5bwkcYQfZM53+lAVAiHUS+CrPN0sApjTtV1oBJmhxDQ8AQ2v6RcpPtWUMRBiRTAUWQpn+DJoPY3fwjPeX/P9oBqCkXYDjB3u5owQj/5RWmMAJYbX7j2/7sqjr3b62xTtcqepDMunUqF1zKwbW5TihDqyrkpVSlcxaUm/JxNYGQMpQsugK1pG0XVp7QsiTONnSKm6PN54Kk5+16EMoCby8LJYEv9m0/K0Q6LK1frPQ9KoqVRWZ4CANhH9rFGdREzcwFN95m65VN3RiW2GPkp1LIjVRmOriHQ57CiRW3SHeJc6+36LtQrz1JL819G5OeqZOAvqTwlqS3z2eokqJIGqcqeBLJPimEpEy5tZVSi92KLU0HsQgFaErMy54l+YxZ1iI9PyRQAKYU6EQk01cl+z9oWUi4ddS1IO0wAGebUJbyqYoWyo4E0oaYRTWSECVCQInk80SiS2hZWB2lBkCuPcTo3rry2iDLKkFq6ZCkG4Zn3vrn3Ggst4ooJnHPdK2OJA4wEONKGeMtOdR5C59Ud0gknYqIaaYsy7qnG6ETF3tAHCQzVUiSWt1VJENOodwK+WBaNEt9lCSXBxB+zIg/WmTslkWEpawLQPdQDE//v6QBEBfiGMq7ANu3G965U3svpSKTeRhcAKmGZybXxXF/r0QJgCyRaQdELSwbtpzyxIUbNrby5LhKEP9ICreCUp6UMbAzpyU5SyM/K8sjdGPifDr5q+KXcyAMiZaqViW7NmoWquGXWP1YynAWvbEqsA5nZvIMrsGRl0+KvhZmutQ1UcWiieW/48Dr1mJEpfwFi6hgkmlDHe83Zy1pJtkxIHU9WYAGV7U6UUcBhsTNsVHHAeVhl+3THnxV59SfxQD5f8hCnc59ykCVceA3N+rOHkgx+EUCVfY6krKBfEa834hVRWc5nBAtSxFjYiak37EpLogUIy4dpNiBXUgUiSE/SVtoxcErG2eF0UDOiGfZtWJtVQynYZu7fXR8swYFc+pE2c54iHTVqIBGJPQfQq9Pq7CjSJ/yCRIrSWKQQGJgpIsgijnTRvBNUv1HvY1o7sr+ZF5Aj8cjp1eSKgRI0DVzABPnvYxcLwqVZiQtykAWxkZp1Kew6sJba7m1xFNlzC31/Fg2u4aYiCJmzOkgmq8SYfNvyXcBGDiCfky6APTjTgIkxwGoVrNQsMMBU4YEHvd/tSrdTw0a/4E1XNeNW4tIImVVxpTKfCJB8YoNxg6aTaXCC5wnCwGSGCPkLYReUAl1UC1dbTLJXJtsXs0drraInROWmlwEJ4mGYlPpWG9JtQXlhscZD5cppxXwahRvJSyjsNn3sSxYuB5YQ5eYNX0toU6JWnHCymErZAyy5Nbupp19L4gQZXWNqD+eN3d4cMe16/6hzZYLIenz+zeL8QB1MhdYptiR3rAoC2rzfAR5pBMaAr+0ixYEeVVlgrKRcL70qd6547IJlsgA43GAWVLhTawp8AQ2FKKbSZk+hOOiJy5biT7Ji0F8BiiTZbljUV/XINu4YwdJvncrsNBsfUdOHC65b7Yk8cqujLEeVhXXBaaEtRbW2LRDGqK0nIXTdPoUWaCag75D+PylU0nOwKjLAMw2ZlLCQs6aL0mWn1IWObdi5AoZklZiiXnO47EFNlwU+4kcHIiBSbRtUoAQgcgSoVZPXiNfXKUqoYlDBsSqiCh1DNbHr2E4CdfD/nUEgJv5fkjQxV3AflZLBOQfZxfAHu1/xhhOeQCy+hqhz7cpqU26aBgwDLOVvVwvjNFWHEFy6SU1Co+4zBdndBPr/IYlQ0cs207lzdIPqx4VTZYRBHhPxko0QCNN2RzR/ur04F9BUiaLMUdug0IW79qJpBUbaQhaoawF3QGCROiSCAwiUSBx9oBDEgLlSUTa0cLCKRmBQeXur6DthAGqwo9Ekabiy3N/fecRpPhag8CNeA/Gflbhd2LTaLPsySwJUC7QeXGRP+OyKxRsi0EYRjp0CdEZYuNzEe8Pzge3pHN6M1Y+q5MZZwmQdvV1kEN2Rae60jNr0abqiw+OoybTx5UAyN/s3GMjzffpXHnJeYACc+6vFCdNm9V1rIFVq6zYyIF4UiUhdUWU4r9ZgnBIcI6FgJGiRoQ7XtIwxFOjlQz6IwmJWfoWOHtGdT5Foq1oTJAAGEFGq3OyqcZgUw2OIu4pmkl2EaVEkTtyO91wIA8sSb/XEGU36pT7R8vE87hrIft90bK/Byf9/+dsgHv8sXMnwLyLcttG0AAQ1Tx14n9OXRwmoAZKDl5P7+csbKJsUQyo4CyqjZS6mXT7HUIAygk1C8pdyJTR32JOlWL9h26BCeubtWpZj7MvEYGp6IEGwtfrQu/FfJej1ceQevgiuTCuMFZvrMzZYpn63sxJqRzrbDLdFrea39q44ZH0Mjp1rpp3cIYEpUAYJOqmE1ghwLNClQ/Hnmfq6b8pzZPIXSBBJdc25KibyjQJhE7Sn+6GsFTwy9YrJyUDiZspTe8tRzoNC8wJ5WdIFkBL7tlwxadgbbo7WRwrOXilODsFewEbWw4FsStILLoBfqQtkxy83yaOZY3q/oj4YxaRsDGQxkY7KsU2siEyid5IElUU7k1ro/LSCcXcdQypn1pw458fFYUMkainPXzqdMqcaeEp86FnMsGQzAfKYr3zopFTtLF0EIjPxarcoULHi/qxi9wcWSZ7hs5fLL6NuF+pB3opENDxZNEde5ASBqeDgQqLEgmDzFIMTOL7kx5/ikK28/ux06VBadzlxIZWMhNZ23Y3bSYyLeqGiciKVn8oEjrt1fW98/+W7gN9HN3Ntj7dRWHBPwoUMN19AUTdk6QUlu91ewQDufux9h9Ywzq6EXHMQ0QRoMVGK7u5QyJDggERZSEWpLsGZPypy21kJszc+qJcczU3p00w4EPdf23PaVFXuYD1TeieyD4xugjfK00JhQYgJtLpvPMEhen37xPbJFgKtY6h1EanzLdACjQDtjYK94h6vLxRiCmRrQzuZprEE1NY2IiTIIhUcHvfVEw5r7tkyEz0qbQL6nobt+GxXDhZ+aBZx92yzB5gFkiBPGFNBbZTV2rNUvWciQ/0LhTvWyvFkOr9ZegqL59KFtmco9+3NFHiYFCySMjo51AVWDGOYXmR4zNnlXQy6BJC3yl163zxqzQy7oLqbl6WNSufeZ+D0aEvQnehoKiEyCzBOlOEGWrkGEpMfQjo6/txF39NeqbEnCOExCFGnUm4E1SkhLC6BtI3FUv7HSWUsvjOUXeSXZM8SFxpUjyYs4PbVi4iJHRwXzdklZEpddspadjSki1JtvTREZMQ1fLPQWRslBcS8cKq296qLoD7GwhEe1s8mB8T9T+tRj/Nf6xfb8k5AcKGPrYA8XgsbvGauNJ2jvAL8aGSI9AHjXY+B5cq00DCIiMgH4q6CeOFTiHEJ7a3xMlaBqtAQEnYskptU+xuqZBlOUywquCjEGwnFpKwiVnmLAxFD7A5y60lcbQRaQJeea4jSyHbj4lfkAHuyIOMqBunKtubrMOWMqIBSDpvKAe6ZIdIef4B0F3H09eiVZ5NFr51BXGSEa/Qp0h5aOfMNcBqNs8RJiNDT0hEyBLrE36k6Qnbo851FSMeATuSQZW6X6Tb0ZpvQci5FdZ3Xtx9bUh3ySgu5ERa/MZ5IRoaCZnFMFVbNp58JU2zI3Vn0UonA8AQwwSeh69HfeeEckm5Ln6hWtFJJ6CEppTcEdSzbsemmQzjoRwNzAKSBSXkYzUS4GzuIYVy0umhW9sUn/PIGA7zf5bFt9KgkIygFijxIFY2PWI/ymR8UQgNAUdK15FEimESClKXiwEd+hVGd4rIuceoOdY6EMlOSaPe0AKw7oQPJmotnEbMEpFtmtaKsXGmN1vRWOAFFwaYFicJrytYgID2ZsO/r4oBXuXnj+UIgPe+YNgAYB16mMxhzm8BcC1n/qRDvxvfITAwAuPFPVMTcnG8AjLNOYAmcPuZO5AazibLzHrzCez/wIKX/44yxbYLzEjCnUAGZAnj6WiWCUIfFiIwFMBD6m/IWv9+Iz5ErWyqra1IMnL0ISV1QXbAeg6cKRq4L2+YdWoO6Ym+ckco0JdsFsmM9RzJplMTZNhztqGKa6pcZOLcy3n8SEoxcfQ7dP19gjTom3HElGOhQqdGcOeFxcr0Ust129ZKYZQSgubkI5slAXKnPaJBOoIRK02pHKZWJBOGhcYyXJ/CC/n0SJlY0y3lZsRSDq6Cc8KfGWSp9xqYlIMZdW9DfHqUjf+Sj54VnU7G3ObxHtGgx7repgTjgu2kQOVoYJUzwZn0iTLtQhgVUF6e2JDJwQJiIrglmTNHWl05ef4ksEs6KSTES458KHr0W1bph+Eq0ir6B2iXAVM/CTAP+9IYbU2rEK+ZpVKCmcknw8qf4nGpLUA8dad+21XdxDTAVWKAW/IdAF6lCOD7SQtA/6+igOEsE+Hi2ayq2oXVQhomNLVxZlMjtW3qIAQ0lqi1lW/hWGvj6TsCgVKOSQJ2iKATSg7x2G6UqW1BuaxOq9yL1vIPGHesdZolQJo0HJS+bIUKX+gWpEXHtwYTCDV5qRPKP+SqJ+Qpq8wDyRqn+N6CqlzDacRskqDoytSVuafrHOmGMniJ+1ZVfRIkXhU4YgzHaXYU9Mn10oO95dGQKSuWO+yCriiS4uIuWQeU1NScZp/xfZE4tau4ZyKQIXd6E6lqZIjZ+D/LOAyCaZA2euZOMiTSrJc582Ln7H4KuRHoZb+n+TPFTTclRIaNxarSQVVRUYzoRiTq9C9HWMTK755q9aTVidkzGnYkzvvhLjVExpATDRgYY1AURmGQKW7azolgRMw1kcTrcdrmOFkaKao//bAqdjms5t2J+0SmGMmSKqEhSbMOolCSM+EkgS0pRwtxOi7IEkOWPpEeysmFAXSppoqcKCpjQzLDIJy8DfKwEI4fDmc2gmy2kscbZ93sLAG5EwqOTpSByGOQ5ZVXAxMRU+lO/W1L1nUC0mHSdwTaoS8OfPvfyjEA1hGvn5cnD5tH2N/bkz/dy0P1vS4A7k1lwnfj39+FclEFzPckM4Upb609mlX693UtWjkm9OEM2IfQM4kzMpFK5OIgeAJnoRViTpcdF7nz0gWqMuevUzdwRFkR5eg8LIyUMd2zl8E9KM9cpKg3FDl+4wgeCTEaJBc2tsluI4J0pP8+gk8oLLJWUcUklljPDUnOwuNrWSUUIL43m/yaKndAb7SiuBN2AxLxuZyrzyPfJILXqYMOzuBRHeqsHxVRlgGh1OzMEuoTj8hdVxXpE1guhZGAGZkNgJT+mEHSekmD3eJKRevpwom1CFGYUPK7UOhfKPL9I+0xCtZISehizWRZRPimuXCK7HXDKscskIxlA2NKmKKk5fEYCwuLQruTYEBFWTgraKyv3BjBny0kqcOrFqzg4FtfQsh8A0pwqmxt8MsOuKfrQj2iE5Y2BSVJEiMGy4roKEFg7m+1HE7C1Nl/WTwzua/fK4hitUnJDi1Q4EzcBQx1kM/ixuOe7pVC+OXdpHx0l1mJVehCSrZk0VmQUsY0GiYrtQDhMAkQT6dTAZ8zNo0DnAJgflUNQMEPsPr/fgEB3VNoAXX7WffkhVvaczHgV79x+PCGvtszdbdCLVbGqkIDoEYtVPi2R7wkcJPSx9KxMlF3XZQtcsGBDe36uLYb408v/VdIhfCIbkPIlYVlmOiDD1ZA07Ea+1OkwPH6xZVkzDCE6JAVepaULkGjXtP7EymFMviIqCcFkHu1Bz2+us4tsaoFT4q4Q6lC2vNDIi9BihAhRzTEHVcX5bs6K8ZgB7aaofeFT5xSS18AUiCpfJCMALGsUSYMy4s439olkfRE2dgijRUStYBXQ7ZmQNtkx8q0F+JR7Ms5yDcyWRgxUieLuXtiS3ITI5IE5WnWdKs0uBkEEcMUBGOEE8A/VLZlPP5RT6LnPu2nUJihwm0SEeppDUIBoEJdtygK47U0yWrCSpyW5QISZ3wFKP1N7yLnmQGqgpekS8XdoMyaSv0QnxAuRsl+bGI/hCMSLPEDuumaaYRnWeg7WDfmsqAh6Qgm6n7ueQxxeEfZGFV20aQAEeIZzyFnvUmtRDkWQW5/7ELi0sNU16EYcBayKcnRwIqawxCtY+wONgBLe2ED7DsQ849Ie3e/jwDugzfWCVYgZkspmhEdFABRbTUHgKkOd09dUwmmkplsI1q8iRApTkIJoKLSwiLHxOrkwFgka5sQMh85QyOuDCUBElG+YHIcFTB1W17O2pQEYnKTUkl80YplBMKT89QbAdqSaVohR9vqk0Znpm0zAo/OZM8xynrxJ3UKRTfxN+F3V5mckVB1kcClyjEKq/S/RJJja1mexrhDXswk3xxvl1j0hGz3eApSmNd0slduE9UZV1ItEXNInaqHSNOD4hhCFaWicCUWGz4nkR2lVD/OMhLUtBTKayY818KJwiJAK42gmLOcjUh67AhPvfaEsrEYsc6dkHQ31TIPz4nF8soSdm7fjuXFBTBatLYBEWFlaRlPeeIz8Hd/8wF86IPvw6t+6bWYrDQojBu8TCZjHHHIUfjoX30UH/+7f8bDjj2Bm5pRFKUHFOVE/Exk4DU7TF6QyN6dINv+cpMSz3Rw0ig7sbhvWGSHQIwnuK9IlmGkMhTUigAjtgxu1UhAr1f+NSUPaPZQyGALmZoqeeUml0Nqd0mWhcAiJTQGKZHUQpPSHSR9E+lWqggHoshcKIgVNtV6QJym+Q0GxirR36RL3UgCwQVnSptfjQFQ8APVzu/JqPqx0QDcTaHDzaJ1YvdyJAAPA6QeSJCbArilqHT/rUuKWduxzLadtLoA2jCU3ACIYaWI7b/8EeymtYVFNiXcSUETpIo+i49TRDqpVlb2LnHS9Zt2YAAofXNYBASDP+2PKQrU5qhjtSnmKYIs4kyzYikQx4gUyJT0MUH45bVWQg19csqhOPxZzkaCmQ1IUg+JE9s5puaR/yrMna8RjQ5MqdXpF8PkZc94CVIPaVXOmdJ5SDW1Eq9Bu0yIBeq5R3CqTtskc0kSV137ohUyzX9MpkdpnRTr6f7X6FqSGfAs4UoyfUqUO6S28p7MC4rHXnXFtEA8933Gr7EyXsGJxz8Gf/DW9+Dxj3k6xitjd8Jua0zrKfbf7xCsXTdEVYIOO/RwIirgfhJWVpbwk09/Ph732IfjMScdi2c+/TkYTycwRRGfy6DQaJpJEqxxxrZnISaVIfVQqhMxi0/tuvisUKb7C3N25j0OWlmKjDjpb4j6cksSDCzQFQMMSDd7jB5VOM0D1E0gRniyu0VBK8BQAUCsyJapQ2fEG9HWXx2KRQFBSaSKDupxinDeEXX3vm1hLVByIxxitWYgCwDQCpyOLBUIC/6FOBJgXwpgS/eig35/jgkAQJOPH6AigFZho2VZAOO7uGhM/aOA9P+nU6Cq1HEIZel3pMoHm6XBYiKnsxb/iKR31+b28gEWBqmwMUC27OMtbmKrnUQnykTVrsyYF3QYzgiZnPBVuWGSWBxLw4W2YZ9LyNy0iYoHyXLcJGyYVXM2M5asgkgNk5NFUifQIA/jYFvqwxxD57fnMYCSeyBV/roj40PSpJsuKPKI06ijo8CU2fVWglpYpSwTvD6ElPCKlD2ThaceKSNdwNY5CC1lOqGecHJAusZCwCKOW6RXPr90yEln8b40WXablcttB0/D2VVI1yARHUmOPThBakhYNxPnJXEHybUCKITRpF6woagzkUEzwrnByDfMRMI0pYl6CBChno7xoH0OxDvf8S4cd8zheMLJT8ArX3sZarsbDQijUYWvfvOLOPKwQ7Bx/T74xL//Kw8GlZ/PM6pBhbPPPxtPfdIzQVTwqWeehqoyaP0OQaZwjA5L2P9Bh2P7ji1o0cCYQpnFdMsJsVjkLPRGjz0oWfn8OpGAQVGIGNM7WX9iolCntHGS7rwEvochFlkKYgxFae5P4vXptUtaoVOaKCjLAepAjKTmQxbEOhSIM5Jlzl+J63IUO4rXnXs1WNzl/sWY0H/xOlQv/AORdZt7XUfc/BQgly/Tdrj/RMTriHg3/Ahgnvg+3MT5gSgYHsgC4G5UQdcDOLRnw9etf/ff2a4f1/85DbrdsaYBDQbiiJHjfDvqY70IycCc2ODlLM5USxX9qCBL/lJ+XlanTeZ8piVomiw3cPTBQ3zLkRT1Kj3Qoonmj/w2tu9YWegUEjUc71zV4v6N9O2SFvnGQkWcPhKtKzOa+ddK3AXtKF9/FjSGPIpXYdeIlVaN/AKc1x5ZPCl0WGGavQiBZvw63M28Nwq2Gq63708QgdkQqYAYZia5IVjpsRRaBogxSmbVCy4LzpPQPBaZZFgTd3zRHNWkrBlNAhbkGBji5EgZEpeot50bT6AiLSA8EUHhSOJNxg6Z8vnL1n9CMVq2WF5YwWg0xGgwclhtAphbTCYT8BTYtm0HWm5gjFMCF2SwuLgdf/aBP4UpCi4KRlmW4LYFE2M0HOHSq87j33jLq4GCsH3+dsyMRnGEQESwLfC6V7wRP/+zP4evf+t0fPjv/wwgYSplVq0blR0QkEWBw0xMSpOj0OMyCpt6YVQkJkXIiYFR5Go6KRJChEedqlg+dCT6jhyKNTHWIpnqoa14JFIbZchYdqyA+iLhnhcaJeIuZoo7bMU9NMApH1XGYtIUzKZND5KtBdoIAAYATzH1olJWzTGiRQ7j//n5+6Yl/0D/KH5EqUS0B7Gg/7mO0gDU/Vy/nomZDVAZZuuj7krDqYylsiyM+ztUVAWMb9gZY0KwvSFmKtp22qxZt+8JVFRPgOXW62L8GF4HfsRqVdxIrDfmBKrxAvGUkJdap1FsQ1nV721jRD15sURdfWA4vTOlJJaYBSBr95SkpmI45ezXK3VYzHUjjS5j9ituQA4Ficx5I5LxEqucFUo52bwoPv+kj/fc//hkAt+uvlDr09K0JHm2E7iM9HDFDfYoE7Gx+GwsiI1XNvl4J0oD7hg17vvEJIokgW32DQPfRhXjoDTHJ0qBNZy6RdH/nigOIbhI5gOwIMap3cFkCmqmbMRCOgEwYq4DzIVhY3Rwuj8Ubj/a1mIbBNpWn9DZaoYrRWPcT4pIulxG27ZYM7seP/mMnwKhwJZtm5wGA8DC4jwuu+IK3HzrJvzbZz6B+cVtGFRD/+0tF4XBYFCgLA2MKZKWx2+4VVlieboLk8kCBoNh0p4QwVqLmdEavOVNv4tjjt0XBx58CL769a9jaXkRRVFS3BKJlHiUZJHk+SFI9nRi9N/7LFgDsQtDKqUR4iFK5xqp4ocGZugobaIQxhS+NqmhO/fQRSjVxUo7ktZKyrNC0JeFTR1ipNRjKVJFHIvalBmOrPigBFxjIYKQOsJ0e5FhxtK0HX+DW7sEtJaI2oKMtZb9ad9aIuK2tEytaYkGlqhlIuNTaWueEPFkXkmGwwLAKVR8Nx4g4R//OI8A7uEP5ancy2JlAKDdQ/GRGsok7Csk7FXqlK8q2oy8kVNM8oeFKMt3F81zTur0VAhk1i5kqvUwU5eZ85QlCUoBUBZdykrxrQ3uHMYGJoWCJEpZblVgpfQO0JtcwyeQd9GTE61icm6vglVIw5CytYO64K9OFyCLTkkTz45Tk5TbSb4uEtkFvuGMnEDFWeyfa3JTnNnHdjsndHFs5WplIuQZWdmciZHrXXmPwExW94jkAGhLnVXt805zRLTm5XgDGfo1vF8IjQHJsU5UvcTNylOwxKfph29p0hG6WFalVwbiZD2p8RuveQt++eUvxHXX3443/fb/wZ3bbkJpKgwGQ/zwxqtx9Q8uw+zsDEbDkRunGJOGdpbdGkE9tAMGqmIItd+wBVvAGIOl5QX8+6c/gV952UvxtVNOxc757agGQ0+VT+MuJtVXc/0dkmAh0mnhPbN96hytSd1DOutXy4HUzhevH6sGPeVgM/ms8+r7SVw28jVPnrIJWuQbtl6izApMGb1C1/GswjCTboFYRLQTayaKKEIYWWcllfnGMBdupyhpdb3ZkGVMoOo075YtBsqtOavMO+/XgzX/v1YA5Kd/eBCQ+ksbNzI5jd5aMLexK8AsugQjFe+dPUbcTQpkSy6Nj+O5CmI2zpyx6lh3y8Ihh3SvPM7pDGv6WlgUrahfcyVxWOBydX5YGQkpZMNtKP7xicdK31aMGw+S+j/iSdxXkRWymsPbJM6LQkcmdNLTRAynpu1Jyw6THixAtA6pn+IFDpMGSDG8PmWyKma68bskBO3+lONFiaZHlsPcDRZD9tkRTOIZifZ36hZRxNdS1q+gCPZnllAbjU4U4wPJ8mcI9DPrcVKeVJeBB0i28iUimChPT4+Lp0HW1pfCKnk/qiR7VgoQjqx+Q1J7IDpgfnhrM3WW1U0JFnkGDA4tAkOE/fZ/EAwDs6NZkAHapkY5dK3+meEM5mbXejKhhTHh2hb+rTO3bQvEYQRlCbXkQqmyQyozY1AW+No3v4jTTv8mJvUYg0GVkJuccSHIdRmsbeEVD9KRqMMxJdnOUGckFvQAIIo0244wNnfYERHBMLOjfKYUK/H5sy7cOXMFKYVP/OcikVN0aHpJfDqjIWGjJYGB0zrDJJG+mXuKEgsgvgZi0fggATcS1wxi1Qs8REMEmIKZDTlAiamVisp/NhOkmFVBZmHmTGzOq2R09kTI/piMBcq9EOndXVHfvW1hUNf/zz4Yz5qw4ae2f6rGRmCy+VEpFwqWDcNUjBpwI0OKEj6CT8nLZvDpoRaYXupgq33VH+d7/gG0iqsPLyBMG2aqhnNrl6J6IQV+EMcllkJBoHRSFA4u3TAg95JtVrCIMQGTivLNv7AUpWmbnmB2B4EOQ6mWOcu611Q96szjqZ/gGp95I2p2HRhESj+phWUi+EQK4DhbTElqMqjXyhLappYhOYmK2SByFShQkVRCWobYI4QEJRstWLI4TbRGnZagzxgkQDwkQEnhNGWDiqOz+YRxTbhmJpNvcf4aCALTKxbcPCAnFawJ+pOPI2D9LWDD7IZN4W6t1rZclhVs69waZBr6279/P2688UU474Lv45Zbr8fMzIwv09w/am3jnmvj2X5kYIgwHo9R1xMMRpXe/Eh2vd3XSbwFEtkSFoNBgZYnGI4qslbQGEVP2pBB3TSYTqcYDQcgmJTLkc3YpVePO6JeKbWVFkLTscUouV1cgwSjlP0sP+9YxgQvQQsWmz4n5GXKHJGWZe6xSmfwKVKdpr73TUnZj2xyZAhg68lOBpxnaojVjVgGiqUFgIMuJomiwz5imAsC2rYiULMHwbk8cBKt5bVrF2lhoaf1G1MBb3tA1Pz39IfZyxCBB2pWsReWiT1s8GP9u9O+tMAGoptD1PVjk4oGAEOl1kFGcoZ+pVhE4tg5+vZJ27lkLGdGYQtfs4PizbSzVnqhJYeApbJXZ8gHsw9JAp8S41jV0lNe/2iBTHoDCsWAn3UaEkUS66S3kCAHackRCw9F/UIKReGMUqeheZxFkEK1iVerSjmOSLstdWO0HS3qoGyPe4A1spVIR40mn7bWr4ejn1jmVeqyTGkh0k1DzVDy19iySpHMjNbKKcqJ1McizY6VIFPOYNOJKRvHkFIJsHxWeh9tEkE6UaoTNf+MhFtTeQFEMIVB21pUxQz2XXcApuMJgIYttxhUA9xy+w/xlx9+H753wRmYmRkkHkNR+NBEkSJHBGMKNHWDRzzskXjyyc8EN8afzLkztiMyKMoSVVWhMGXqhvm/27p2P9m2BXMD9h1LE/4tFWjaBgfsexCe8phnYFDMoGkb1fTnDCCkkMAd5LKCQ6ZNTajnvbPVb4QmztHd52NAMF6h0/28WGF2hU4n04kooqbNKIUCNsViDCA1VUDWuUKKBpZQJeVEIDlWMcS+1cJZ24OyoqpTHEvBrHv5No2EmYAybPCmf4+RP/v2JLlYBEvgoQ/05k/3tgC4q2ShH8mLtjst0YJ0cWcJESNgPNL/psq6BFm6E1tYspwHSrjVl4SX2sZC1aYwKRLKdhmDa8OmRyoSiFgiLbMBOGfJbUT65o2poRx3d1bYYZIW2JC/FRcDacOWDn5tISTlt1MnN4EYZkg4vhYoEmWtubDEWe100EAblt5i9cCyTFVDjj0Wi5BVlnaNKQr0dtla5wxN0peeLNcV1m+URNKeAoy5aFrBdBcnZUeYz8SZ3ocUPzKj1h6CARnkbQJPc5dpjtQFFaIHL0mZCpqsEBZCBS7JJiWhZ6Fn1npuygvmrr+f5ZiI8opf3EFkUJgS1hL2WX8gvf9PP4BP/du/43GPfSpWlldQkAEzeDgY8T4bN2J2bg2mdY2qmsXauY2o64aNMWBLsUgyxvB4ZYyTTngc/u5vP4SPfPiv6Wde+MsYL6/E8QD7CO7Qtp+sTLG0MEbdWBCVqXgHgy0T2xbWtrDWOk0BM9ha5xSwjLmZDfij330v/ubP/hq/+DOvw2QyiRHheeBNFO2Fz9Tq8Q734Jz1YVoiqQgd3V0EGStzji46ZGBgXCmszPGJaZOJ3cHI+dcUVPwykltmfsS1aU/d8m4HkIO5mMXaw+islSwhUkzZdVQ7giWitixL2QsPDjMjSAh9Q8NUCKwL383wXrT/ae8Ouve4s873tADY2xfGGr56n2/8vBoGmAJ5abVEprH6YGi1rkHMdWYuEsNVJWKJ5U0wtAWQmjgm0guhV8dDllrDJLd/TuyBHmylcuBSWmADUIdkG0FChrpMYgXuUQIJYT3XDl0X/ylz4SLjXT1rVjfHBAUuCvkoKQ5IApAoF+prVTkJvQPJeNaOG6J7F3I2QpDEX87TcbKNSOshJISJItOYs+5lN7yEY5KatUJ+GLKUyVBazQxpPKqNWRNhFMNMyooljYCcZ08K8ZPSkYT2kE++olBcoBBXg1YNEuec585SmS0/NV08UFhhopfbZuwe7kalxFrIYFo3dNyxD8Gzn/NYHP3gjfTIEx+FyWSqRj5gQl23OPLwY/GPH/kHfPqTn8CjH3kyxuMaReFb7v62n9ZTHHbYUdiwfi24BU54+CMJVJCPYVTdt9YCL3jui/HWN/8+jjj4GDSN9/oramNYEyyYW99jc8+K5RbD4Qw2bNgfpgQ2btzgDhAe1k+UPg8JsOI99EKZpahYaAYl/VNwBwgpQyR1VpJ6XreZJHyRNZBIMlDyZEy5qmSmGvlwcaTzURb9HArjtH5SlkkSR1mck1ChCYSsTX5Sl0fiMAFBXXUkQF2JcFn6N1IRM9NgIG3n+Weyhjr7EIyAAt3Ge6l/uz+KAdxfNsD7cuPPcklhgA2UpSrRBEwTgIZDEDCIrRqiyt3mDdNoBGI2xjV02RhTGmYuAEOtARUwBFQwhkzb1vXM3PpHF8XwsWy5NYaNJHoxMUkpa/RZkwRicGaHI11Nyxxe9tYfcSOzii8laBdvlqBHab6dVj/TIRdyxiNXkjShMegG0pDuSIhNO5f/OqgN0WoSV0M98P6szQnSg3dWEQwyyzuj8vVVjAwFtaFsXk7UtTBpHl9nLVQ0PEbWNWBhw/NtZs5tXnl/hEwsGikO4wldxZHs+mrGe3J+SBlREgrK3IjYQhXaE2IWHhiSUN8UtJJfCNYdKRJFaZJ2ogNSiHcZiXs0/prVSY3E6CloIApTYjSaoa07tsOywe23bcfH/+1faDxdcC1+/xkVZUXj5Ql+6aW/il/5lZ/EAQeswe55i1NPOwWj0QBOmc9gZjJFgdvvuB1r5/bHzl3L+Ni/fRQ7d21BURTxwzDGaQSOO+ZE/Nm734OnPvWRWL/+YHzr1G+iKI2gTQWIAam3F953UZRYXN6Na6+7Fj+85Q58/iv/iul0iU0IGQLpIlVacfuAFCREt8hFJEI8nOFw0+1KwjYo7hfWhFOlFSFhX6RcZOv/nEkcaOR8DCJaWwJLOd6zESxF0nZK6gCTvrdQw1BuCaJU7EDzmKRVUhpo3Y1JS009+UZb22X/0bZElm1DTGR9GJAFEbhtrU+TtRzSZ31HGdOFmtOAsrCpCCgY2IgeTjDdjX2S7s8ioPwxcQDc5Y/16wOtd206smuTTG+FRk42QjEQEDWcTdAPflmLVUiYZUNQUK74Y5n6pvLo3WZghdXFs8+EX7y7+SQFcb9IVKFY1bE3ByDZbt/ML/wswCSc8fo5o4glsY+GARH3NF+YOy9H2Q3FgqSvm0zj035l7uQMdFkAkg0P0ZrNaWWMDMiW25V0qF8MMCIA1qp7Ijk+srQESW6D+oxszrhV2lmZD69xtqSElsRa0SwLnt5uv2D6s9ghknOEhdKClJvMPVUh7MYkAqaYw2ibqo42JtKFSgARqc0pL/xEsA7DoigGVFUDFEWFaVPjQx/+CKbjKTauX4eqmKO2bVEWBZPDJWA4GuL7F30X117zfFTVEN889RRUgwLW2ihg49ad4HctbME73/12FwVMUwyHw3htCezrduLllXls3bIT69fMYtvW7blcP7PYcfTfe5ElrAUGZYHLr/4eLrjk25gZDVCVQ/+MZvTFqNQz5Ivr1OfxO6fNv3+uUe6sHf6etTrlUR8ykm3OiOqT83l6lsSZ/mpPnyhYH+WzTkkrpcHXrCKx8wgqhh6NBpGftg/63zeURpVIxUdu5yXhrPHtNqBgA5AtwaYFbFU5YBwrCUm3te/AQIsqQH6V/JofWyDQah0Aupu/f29TArP/zsOBgEL735rRyIfx2sqDfjy+goswODVlOfC/NgZgagtLBYwBDFlDMM6AZ4wxRTueNmvWbTzJFMPHgm1Lxg1fBYhMIVAZ2YKaL7jQVTRnBD6J8aU+sy+Lubc6wZJQ3ma4SwH/UBYbCE2CsHWxLD7COIG7otw83KvTYmDNFwGt7uMgdGzu4rSZpy9q6xORFvR0NnRx6iXqApSkpZOQccslHTGfxTLlA3URt0tqjc1V/JpFro2OKkE4irlYZ7uRvO/C5htw0sJRL5MdVZcjnb4CvEechyjwHQRYhtR4Ji+65NxXcASCp5xIfbHe4lby39VEgpLIomkb1HWL0WAOTdugLN0GTgDqpsYvvuhl+MiH3otjj3kIzjvvAli2RMaALVCWJe7YdAdOOfVsfPHL/4trrr0Uw+EAbFshSnFHvIIMyopgyKIsKzBTBAiFzklZlti5axsuuvhyXHjRFfjSVz+HlqdBqBsurMCEs/gsVMmIqigxMxyJP4M60cp2T7o/goqHertwlEF6jLKHkhJtaEofqQIzPnNGUh+9Lody1kCnGdFb0BLnbmm5ybMaPZDw5KnnkrN1kaHWLZ0hohkc0ZFPmn9CqeUfCoECwO62mX4Dtpm6C8lsLTNAlj0diohtTcTkbriWqLVxhEzES1QzpsTu5C8BQAECZADM0wMI+blPRYB0N7QB98ObMVFeNQ9gfpUT/urugPC9mtXCiERaLWWBLVL3aCFRbyTBL5AWukzoliFcUwXMojVPggbPXhSX9AZMMhAj6WuJ08nKWeJIp7vlp3qg86Aq3XGWa5tDg8Q6RKCe4qAno6VTWECHvKmGCPRCINHBq1aOXeiQwKN6b7Bl7evrpJ5xN0KVdRUSrZaSOMTJMhlIcbkVUPq65XxZRigl63DyRnsiE3OSa7LzflgGSMm9dKuYMsa6oDtm/4bZdtDBqktBqQAJ3bH4+kM6KtB5r3oN505ITKf4cql0AAi/+eo34pP/8Amc/JgnYX5+Hk09xbSewDYNXvD85+CYE/bFz73kuTj80CNRNy2MMR7q02JQldiy7XZsuvNmDAdDsLVJmyMqTRs5cGWaysWSJowsDAaDAa676VL87ymfxfLKLhiSAGNnJwwYpJWVZdTjBuPxOH661ndRWtuibmvXjYiFn/HfJ8WEG0NMxqRsEIUo11Q8zkYqOtI5iX6JqeegIgo6ZhUKFdYfDcNN96dM42Sb60tZAMI4A4JxdxVSYDSJRGINC1VBmJyBzbiLC886f71er/SaLdDK/SMfZjEADHqEfX0dgdV/HIF72crnB9IG+GPS+i9U8MJGY3j9Km2YHgwaSzq6J7yySgqsSCRusAoeCQESzKkdF+Jw5eaPmCYUct5ZiLly5bx0bbvFJC7lnInzZOXPLIA86FH3yoAg8SgRq6Q5B9cxoW/iBXrqsSLu0WTJvZN7Nu5ccZ85J9XmmOu+WInsdJgIy+eV82Khj3qXaRE4nZ6RRyyTiJilHrdFNFzkPU9xepGFWjhpGXHdGZ1lKe+GRH0aiY3b+eDZvwCW3VoSFDMSTAOgi0JOXARpOSNNXZSjL8Vwonj/yyhZmfCoSkvmCEESnAFXsKSQRIGOdSI/A4PCGEzrKY444hi86pWvwCOOPwrPeMbzMJmO0TRj2HYKoMF/fv4/ccn3bsPHP/553HjLDRgN/AnfA27apkZpCFVZgK3wHbK8EPKts3qWlAXNRfliNJjBujVrYci4goKtFzLa+FzU0xo/9eyfx0fe/2/4mee+HG0Dj2fmVDyxHrP1cWOWlhextLyQhZdohkPn+c+SsVi21kl2WEhlmLAIESCVSKhCDSMiOehedIy1/1+SG6qJIy0Weqlc90vcpZPGxErFQhAOmywhzMY1jjsFK3J0ewb7Cp+17Wx/hT8UKocZT/cwXl5LxOvWrbaHteTTAO9qE+f7WHNH/1+EAnY/du50OgA/01e+TB+nIi7ilIkq5poYJVmADWpiqhiAsUDD1BAbmIjrlAheaYeTnpm4GfqZGUchnpjQcd+NvnpzIglqbJr7si6VmfXMugPeIOMXpb4gD/cwGQ3e4JyxSZnAJ+b+ZLqifB2jnDfAWh+m3IW8Cj1KQhfkSJm7fiAhHlZJdXlICBmx0DH3ZIOINgMl9ToJTQYrXUQYuwjEEsf+eQonEV5odX1JhCCJQJ3OEmCkLzWF7gjZoYp6IaxiBewbyXCeHS9p/qztU8ryGJwsCeXM+TcQiS0sileWKm1/MxgybhE2rmieGc1h8+bN+MwXv4yfOPkp+OL/fAWFcSUErMVgUOG0M76J8877HibTZZiCfU/E+oLEJm2E/zyKovLdnzYVer4gbNoaRVH6UzjFeyE6brzGiNmyQwbL5zK2QahpGqyZ24Bf/ZXfxIOPOAgPOuBAfPv807C4spNTs1DS74xoqrt71NoWtmnxzCf8FFWDIc46/5tAYZSQlFWKpyz+rdJmyKgfYjnCtzp/I6wLJKMarEAMp+JC2ma5YzsI64ZN/R3hsycYsBGjSpbj0VzUx5nDQNMFOdNLKagQiY5AR9dMCqIkjyjuXFCQ04URN2hTMjoomiCGRDz1Fo5cc0b043Oavyd6gx9VAcDohkjtYQwQtADrAeyESwDUP0aRTk/+cEvsfZ7GkXkbrusSZQluibhGY62/AB31bST6Sfx0ElwZgX0NN52StjCBfKhbzOro2f2cIMgoslu46xNkqIvBS9+TM8N6d+Ya26xWQmBYGo81g5w7WP6O4EjZsKDF4EA268+OJx0QWK6Ry28S7mquYu48scw2lAMO57By4iPOPQboSS0Lm7YVSniFq481IKtJuETrqgIoC1/XbCZCp7ngVzBiIa6ifNEiF00sjn5ykQPnOF4Jo+K0Scv9IG+ZUt88JxDWuBuwJjitnovogUfShcDRGkIEFEUBY4zH6o5QlRWWlnbh7//po7hzB/Cs570Am++4Gtt3bEZVDcCWUVUFJs1uVAPH6G/bJr5H67tuTdvAtgajwRzG4wlGwyFasrGRYm2DumnxoI37Y35hHuAW1aDM3rSJV9d19KygH7LCghsirKws4/QzT8Pc834Kp575TSytLKAsS7S2hXXFoohvMkgqVYYxxCvjMR738KfhT975XoapaMfv7cQFl56N2TVr4hiD0MP0V24T6eu3yAJL470R1P7KfaEpTuIAHZhUIXlRVuesxK5Cq5JMvx1UtSiuRVHDICWhknHSOqeBOtkA1CPBigcqkwKBuA9LqVcs6yFxTIa4jt/NxwJP9rxL7d5Nfo8quNvFvi2MAPqKAL6fi4a77D6U98Emfn+MABio4OYzNqbTA/NMtJ6JmmxMSzweMgETHmLArP+UiWC5LMkTVFACPPG7YqSpkSp1E9UntpM46wokzGrqW2dxs2CQ9QEgUcVte13WpPsIGaOLxOmYOmAWKJWrTsxLG00+D/S+dHRP9RmxF336uk6JmZ3Yue/uoFVA0txTGbJOIWYW0biykMheuAziTatDjp3NIk2ZMptgHuwkWOjCAsqZ6I058R5YLLrcSaMQljw1bWSdVqSoiVmxGeSx0RrKIr1SNXZjceMsW05pniKjWXAIdKhUKmwy5WZetXGOd47TdnEtrP9aBdq2xXg8wWA4h43rHoSmmaIYL6JpVzBpdmI8KbCwuICiKOMC3rYtyrLCdDrBdNpgZmboIoq9maduaqxbuy/e9Pq34WHHH4/PfP4z+No3v4SqMmjb1ukMuMQbX/M7eP7zXoAfXHsN3v+h92JxaSdMYcR7NZjUE9jWYlAVgnTInXAdVyRafPw//hZf+cZ/Ycf8NpjSuJO51+WkxE7PCxD9ImuZClPw/NJubN60A+WwwO6leccbsJypcllcbu6khCrVPasYh/jeuEenQx6GzkIAmLgikTDKss3OqlgQECgI5zSRCIYSgVZCoMeCP0A5HTjbYpQ+lVkVMlmYeT7nF50Fz/8lMf0D0DQgqsiL+7orYbb/d/58HZh2K/lj2LP6CeIP0OaPe+MC2BvO/70RBRLukpC0g5ITwLX6JxOmwWBsHAcgxQEDIJSgEUJLBwAaIiqoKFq3RLStgTFknCOgbDGt187u++iiKB/HbFtCpGRG1Q0RdwxfXUUsKZV2tFdJCE48DfUEeisbWTp5JjCRsNyQ9gaz3sMzMVxSJRvKxY2ZyoWziy9qBUOrxFjkihnuTTLuUfZ2941V4RAdCh0h03QlMK1faI2MUaYkAKGuqVoJByi/PYWdTWRHSnl+DGKSEbb5k+P0510amkK7BuxUn8+L9fyXfO/SxE8mCbY4149EyJLtSV2UdxFiiFHiRCShGeVkxh7KvwQSSa86ea+eS8At0NoGD9p3f7z1Lb+NQw85Etdefz3qehl1vQwi4OorL8J3zz0DRBbGFOk1ErCyMsbBBx2GE44/ATu278K0qWM3YWl5GS9/2Wvwq6/8JaxbP4dHPOKROO2MM7B7YTuKosDKeAkPPeYk/MHb3wmCwYknHI1bbrsTl15xicsQYJcZMK0bHH7wUThw/4OwdetmArXqlknXpXByPmNQlAbL/uQPPztnmSoU90TjDwCpwCrLEjvm78R3v/9dOuXMr+Om236AwaBSpMmuAyCI+KiHOSGw2sS9lBAWL01vmhlHAzHql6TlM92P7AWNJAOGVgkIyHSIHYZKz3NInUBjUQCTLr67+e1qOTci0jwIPZhpoamXvkXE44KImdkSsS2oba0lJrKWiGzb1tYxAIhdHHBiABDVTCPCZELcr/PbIJ0AfA8tgXR/Ce4N9oz7vb/jC/fwBo9Bn6cy4Xwpj1/kdOInD3EQoj+QRS2FgyUx2TalRukEKqhNWbY7tapUCcGiYjrZUpi0CzWKDGVkr4hQVVE8JDHBVvxdOR/jjBee2tGQgSAMHR8anhXuxvJSJvbjPWzgnepd8vE7SuBMB0DiE5Sv02pxEKl1JSqnmdkyk+UgndOx6AKLSoaYSSUUR9sQSeW0aPKyVkwn9Z5PPuCCotvAspRSZtwjf1Ix0LkLlK6V21yNP2Cz8IckHoNW1AeAMqe/w5KHzvGe4SBYE/Q6y1qgpshqpDnJacHkTEgF0R2RgGkbv4/MCnR4X8J4ZYxf/aVfwa+/7qfwtre+BkcdfiSWFuZRlSWMMaiqgteum8NwOIzOFmMMxuMVPOKhj8InP/6P+PR//i3e9Ue/D+JCLU8LC4uwDMyMKmzbtg1LS7vjtSmLCjvmt2LL9jtxwIGzWFyZ4pbbb0I1KOMJeWl5CY975E/gEx/9GD7+9/+CX/jZV2E8nrjXIeZVxhgQgd1/yX/9AtY2XtwbCAWp6qybGotL82jb2uODPaDIMg2qAe7YdiNu23R93Px1CIQUMrYMtnKlAXWitrIsEKnLYSuS+FhrSCiEHSVsM3HA+hpPrpTVtyH4Z4t9cKN+mDUemiS9TzgbKNcbKEx5f1S1JlGKcamwyAYxtxMNivFqrP05HBj5Lg6onGfKBFEg8xrazTl5VmYCrBoGxHu5wdP96bb7cREBcreJfD18kIIvAlqsXw9YGzhmqQDg2J8nJpqAeegLgdoChYnCwcp9h9IFBRExtZ3DMSXhUu5jlgls2nGfGk1Gic/yh5MFlSrMejNvObNudUGPHXrJeBmsQ0bHZm17r+ViLXAjPervne1zlwSRF/pSPySExmL+rRXsYJ0czNwnEMxeS+zlsRIEgiwTG8q7CuEzM+qUzsoSpwGFlJDGkmYmNuIEuiHltDac8tZJpiRKN4XsaoTNmsIAyHaWuO5VEI7ySAG0gnqW5v4qcc97uxXIW453rPiwvLbCCSmT71/l/7GNF5dj4qXIx+CQXkns90nXsSoNbrnlDmy6Dfjhrbdj2/YtKD3ZryxK1NzQ4sIKisLwaDQktgxTAJPxFM965nNw2KEH4M5Nu/CUp/wE9tlnH2zZchvKQYXZmRn8z9c+D6IC6jN4RAABAABJREFURx1xOL7wP5/HzvktGI2Grp0/HGHbjk1455/8Pn7yGc/CxVdchosvvQCj4RDWNiAiTMZjPOMpz8K62XVYWBnjBS/4af7sF/4VzC2IihSERckG6Ox9jLZtpHcVHJ9z53LYuPZBOO7Ih+Hyay/B4spOlGUVTxPWMgblwCOIG6++ZR1SJMY/MpWRkXcKONcQp3RHaNeA9PkLrEBP9ofAEBtpI4CO2s09v5k+B4BKE5UMwQhflzhgVhniWQeCMqErx+smo7C5Jx/e//4erO0lMvX+njfhBepZpcIY4FAAN6829KTVh6F4QOOA+X6c99+bCQW7D8JSTvZLH+UKAyOmCTGGnP09Rk3ElfZ5GaA0JTP5XDh/eOekrJVbO6Gbjqf+RlLzG9niky0v0u13EiJCsICJyHx5zrQHISpXFiFSKEO8avFK0m9D7BUvJMROPfstrdr513yOvhomTMwtdWEeYqWR6dksYD6ZLqmnpGUSUxEVlOplFzBiaEhiHsmiQghQNqXkFzyIhM4lJRHVo+CMaMSy1OH0IuPHK4pB69v58t9w0Ccb6YqgGLvLMk89rNgGJCiQJIhunNP+uAt3y8WvxO4pkR50YcdizWEPt5YVIi7fE7CMoiA/Y3dpfPtu3A9fO/0MXHvDLbhjy43YcudtGA1HYAaatsW6Nfvyz7/oWXTrLXfgnO99G4PKPVMzsyOcetY38ZPPeiYOOvggfPHLX8adW27nsiRYW0eS33994d/RtoyqYoyGQ5+L7d7wsBrh2uuuxBVXXorBoMJoZgTbtrDcOohrYXH2eWfxs57yfMysGeHsc8/CeLqMNXOzkXFN5Dz807qmoqhgTOHsiLloMqjgAVRmiN/5tT/GEx/7VPzPt76Av/zYO1FV2svX2iaxHFiGfVllZk9JlKKgVWwRXYwnB0HSqWjcc75Jy82Z1cZNyHROLGOixQOlLKZ60JCEsqR9O6zGdp1IdFI0S3RBJTFtm2EtpYmEiBqnrgjKC0qJUeY5YsRA5W18AwD1qimAa9eyjwTuEwLerVM53UVSLv8oRYB8H7Qk7sEPSxmoIUO2yTY/8xiEoQZXslNzFsLEUuvgV5IVtla36o1beEv7VOvcR+zKH47AruZO447BIlqYvRWPYMUmH9PmwB24TxChJaeSf+CsfFZybQE6bAEJ+sm1Xoa7MbzogXnF16u6HtRbTXKWdkdE/cGy8Zkv3KnM72Y2EwqRPBlJNXJUGlsV4ZxEVel2SvHnlObzPrO+6xnR2olIbWQoMly+yMbvTllMWY6KjSEqJOKn9IeTkxI7wKTMXqleP7HudAR0q+ACgKyyliW5AIu/Tyk+1l/ryXSM8fwC5tauw/qZWeyz7+FYs24/XHLlOWinixgMRqjrKUxBAFf48/f8MT3neY/G7nnQW37nD/HNU76O0cwAo9EIl19xMV73m7+Ggw46DJddeSGYagBl1FYQEa+Zm/GKfwtrW9IMg4YHwwKj0cBtadYKYE/DM6MRzjj3f7H5rXdi7dr1uPTyczAaFGDLru3v0eHWEo498hHYsXMHdu6+E2VZoOVWjWSkFsAUFYajWbAFxk0dYUCcaYlYFolpseJwfUmgDUjM61jmd7DG5eYkTYXPZS1C5gzRzMJvwsgEyOGZ4Q5aQtipBYs/2g673fYYGoXVyYO5bp/lek2kDkRp/ElZeJdFFwTm31rTssp0D5+ECwMydQ3bs7/2nPw74gv8KE72dzFG4LwA2Nvqgu7jln+fJTDbH5INcH4evG5dX7wvMTPTWHcJsg+IGDXABRNRCWDihISs22u+kZ8eME4naJa51iSpsaROwVq6Qiq3WpIHmTMPvNqU3ek/6gmUNCubDcr2HrMC1nUsd8gK5z6uTswvSF3fsJDazrNDUTEv7YzygXSNB6M8fSEimbMT5mooYW0rYO+ptizTyphIbU75Qpmul+nMFpIHXBYiRljxcj8k690VBPabZCfcUWzTRKTa8AzLLMWgyr/NmWiQ0mxWaipIBPcIASpU+9Y7TbirLSCZxChV50p+zfF2TRkFOVPexlOsIdf6PvzgB+NFz38hTv/2ubj59pswma5gcdN1GA5K2GIWbeOEOU3DGA1ncOwxh6Nup9i4YYCDDjgQ9XSKmZkKtmXMza7B1h134I47b+LRaICCy8Tx92r2trWiqGOP3k8udm5bTzI0Cc/NNlbMM8MBrvrBd9C2LeZm52BMGU+lhgiTqcVrXv4beMUv/TL/8Iab6I/e8/vYsu0WmKLwiYCJfxCu+2S6hA/+45/gmCMfhu9f9m2UpQnAmaRYSXYX9y9D9LhwhrS2BTOjKAZpTCWJpAKzLEmLnAULccbTlvZVF53ckQvpYCqpJxCHj7DhuzEowcZuapb2mAGyouVZDVTT+2KS9mgrQqZC55WUYyYN5rh7emVZ4FpYsm1ZkgVKtK21UjHBUaoQWDNMRDPeF7DH7U1cpdvuieDvAcsSKO7CrHV/RRL2fc+ehMANlEYA7gNwaYBDUaUBQOmSAVtX0pQIcY7WoCyo4MoAtuCSigLGEJnS2rqeXbPxUaaoTmbmlkxyKksLmeSyu4XAJEMYpThboqyFn/mrU8wlZWp2o5MEpR82U8lSDJAl4YWnXE+bgV8yT7CcGNAePg1Iu44QhLHwu8fwl6Sw5fTUpFNC1v5ziaScO/c7cH2jIESUafjT2UQw1KlTyXA2DyStm+DsXyluf+wGUFeYQFDoXcjWKsnDuQgcylOSSN/8LJLhpClFj1YkkMlvfCy6F33IRXXyZ8GI0OFD+rPvyLIpFbAkhF3JOkhk1MZTlbP4u7/5MF75yufSIYcfh6997RQsLW/FwuIutI2FbQlt26IwLj1vaXkZk4nFkUcchm9+83v4x3/6F4Ca0HsCA1xVVQzwgdz8iToVF8tTqIA5CW4Hhe6LvKbDwQjD4cg9m5S+R2tbrJnbB2998+9hNCxx6CEH0MWXXoFrr78aw9EAltveDN+iLLBzfhuuu+kKl0xiKvE5S0gSeYoid06sTVtjZrgG6+b2wcLyQkowFMxc6nuG462eRH2Km9/1EOjOlnruuLNMJ40PdfDdjOwZyTI7SAR4dRMQudvJ42yz6OmU0R7OnLpeJwLMEjf1N+p6umythWP9O2+PdXzqEOEMG7MAjCVqvQMgCM6nmE6lb4mEeH3pxyr8Jy8gzB6iB+mByCO+W3OL9b0pOklPzT3CDmYTK7g6uATaUPGbaGOJoF+OrTgW4hQxVBPKWqtHB6J1StJ/HzZOARNSm4FYdKWCmuNGKMmmIuxF2LmkvisSS/tUljazuOddOVJhcqnA4bTRR3ESsRAJsfAVSzMylH2RVLZ99s0543UJIZRsb+roAhPYsiTFRGHuq6MexIw/COckQlS8ryTCCreZ7X+aWGz+4sTGASYlXSNEHZthHK0y69NZR9JFMJnikkSoTnKXUO4yzdjKMupZWLoimpoAGclqJdnRyLQVtUmwGGGFwV1rLTZv3kJ3bpli8+btaFFj2tQ46vBj8JEPfAAf+7u/xTFHH+e6rygwMxrhs5/7HF78otfg7b//R1he2e1S+/xpnsCwbYumbbKblrV9jXPkEusNI2Q4MGfhfOTTPNmDs/wxgi2stTBE2L2wHWd9+0xUVOGSi67mq669lIejim18TUnoGgJomIHhYIh1a9a7zT/WYmlkQCY83sJxED4C22JUzeAP3viX9Hd/8p84/sGPwmQ6pYJKlRKa1o5sNMd9xE4OFr9ukBBpbzCx5vHL+OBu7gnHLhFlhD5VeFKu+CfdKWO93qqCUyl8JWqbejubrFTU0tJLUVBORFaiElzgHBvmigDQcDi4izycvO0fRteH7m0g3o9kXPCjJgHu6ffyMQBj3jCtt5J5IYSAQ9f6HzMwEn8+JUY1BVD4kcGUgMrVAgyfjsYp150VMrdDkyJh44OwynCHjSvU4pRQm+nsEZYJm+wqHTOEjp5NbUUh0RH7KPEqRlNaXSMoWe8yxJaoC6/RwPnkZOCeuEBkZ3IFHGR0BJZ9II8sbTSNDYJyPkQM98wNoVgM1p/muq1HgPWmyzIOOVHKEngkLDNWjRiceFQAFpmVvURRBWMNYBBxUuQPo1HnwVGboDMMtHVTzMMCXgac5R8R645HOgl3PdYgHcjKgmMHZp8srTfZWAbaRHeDZazdsB/90799AZ/57y/jmuuvRN0uYbxS4+W/8Aq84AU/gcEscPPtv4B3/uGfYnamQN20GA4HaO0Yo1EJa1tw27BKxQwuGU5KisKUMKZAa9lFGTsohH9W3dCDTIBhm+zp4C53XzxxvvvjgLrWgozFP3z8gzjjrNNw+503Y9fuO1GVJaxtOACAYCoqfLvaFSuueOIIbTLKbkNEKIxBa9sYJy6VfJYZVTXEwfsfhYP225/WrdvoMMfx/pZ/ndIsnykL0KGsHZ4gRSl0TOh9kIBXxKlAktjsdH+kAw+L0VRcD0RWhFjNVMy40irHjir1EsciXCvc90QxKE0qc+T4lTmrVMiyg80FzG9ngBd/PZlMiKighABWh8+eGGD56yPgnQD3Fd2PH6gCgH7EbYre709kmDk4u4mZZ0HENsGBkA0ypXezAkBc+WNg9JuDOyC2ZMmzmTq/m3tpYV0rVs58jdidOUFflHJXCQKzUA5mteiFboDKxRaoTzWXVShfvSFnya2xeDCQ6mNSuF1X6LBKE2clftN2AM6uT4fvL683iRmi4u+zthpRRlBkFqMMrWZOosQODlSfiKg/u1g2MW0PdTENLqyyiMbwKGk0lARHpc9g4awgipE6pP8NKVgUOnpBFVqkClPBUhCbv4y61jHXnFES5bNgkwiW5bGQIx7b2cTd57Jmbl866aRno7VTfPvszwOYerKfxa133I7lRWBhCbj44qtQFgZtC7BltIGR0FpvsSMfYkU+NVCnTREZLK8so22B2dk578cPFsTWrRbGsPUtsbKqYNsGkaiM3H6qig2CkTBIy4UpwJjgsmvOwXAwwqAq0bZNRAY7G0qNlckUbWsxHA193LDclEmf3K1FXbeYHa3B4nh33IfCVlcWFRZWduPdf/1WbNx4AC67/nuYnZmD5VaMGCl24WK3SISEUa7gFSS9uC5R9/6QS6kEBEnbn+ZLCfcNSxwVKxqKGhlQoi3KbhIRlBuBc+RvlnyqKYRQBb52TrBCJqV3XYPIsE77m/oLN2SgZeZlItpThh71bM43352N/AG1AxY/ok2e9vBrcUbaQLlWfDIBRqMJEU3BPCBnWKoBNCBy23pZlj4vgg1gTFGwYTaGqCBjqCCqiradNqPZdY8syoHTAISSTYzlZNIbKXMX6RS7VQJ/iHrsb2T86bpP+5hlrgehUh42E5Kzspqe0Q33IQUByJTgpDu6QXQYufJxvho6A6JlLsceOe3Ak8higAzlaWZatERCHRGvgvLiI1om47W0WrWMXjyy97NRptBUzIT0kcu5v4hPSn/O0LnunJwhxl8ri6Qb0AWLqDzkAiLV+Sq2TYxjMrmsUt33GYnF59md80qlN0cVdQZbFOs+iRhfCqPP7kzXFDSeTqhpiNq2pQftfxhMMcA1V1+EyXgeVTVAVQ4xHFa46NILcOUV1+FrX/0WTjnjNIyGld/c/SZq27jZW3bYYCKDqhooEh2Dqa0tnXzSE+nJP/FU2rljJ+1eXKCqLONnZIzBZDqhtbP70NzsBszv3ulFeF6sKE62hozjCoftgtKdScbhfYKtblCNfJFg1bzesoVBRc9+8gtx4sMfh5tuuxGtbVGYovNgkgcktG2Dl7zgVXjTa99OS4sruPq6S1BVPq7YBRZRWQxo2+47cfuWmzCoKieGixHDeppImvunTu4kqh7K4imN1LBnuQ+pQ6CFhQk6lmWHCLxfeLaSBZV6dTeyqpVQ3rh2CNMWoEeJ0RJMGYQo6nmM7uISDMEsts3kq21rV/y3tURkG2otLLWuLLeWyLSJBjiwjgYYRgfGEk0xMyWeRJ9U6ACQt7LvvieauP9/AQDsB6DxZbONs/7RKDRDh3Hu7+4RN69pq4ZK1Ia5MIAxbQEqvPzGGGOIbNm2TTM7s+FEUw0fb61tQWyMcIFRh7LfM1gV813a42XkbqodcSYq1+03uQpzVhgmgZZuh/WG7FBX3IGe55S5a8WjHOAjhYrqdSXqYBQPkhb/9BdJrLy9Xao/pT2Rs0hPIOsKiG5ILmWRqYhEWRs+vN4EUBariWviWEEkFOhR0rcChwqJFGWHlLhJNyFZFTdSiAajxYqk4tS0a0HmIhBJV4YsvjgbG5AoDtnjUrs6UnX/ZCx8z/YnMgVN6gbPedYL8TtveiuWxxZXX3sVjnnwg/HTP/VcrKw02LZjK2ZHM5iOx6jrFVx5zRW48eYbMDsz0p5wThChuq4xM5jD4x79BAwHc9ixYxvKqgKYUZoCyysT+tkXvRR/88E/x/N/+sl4yLEn4owzz8a0maAwBqYoMJnUeOxJT8b73vMXeMnPvpQWF2u66qrLUFVFrLCMAUxRuAkGGSpMoTa7CJ5RreoIn3TQcLYwBCytLOGnnv5y+r9v+CM85UlPRT1pcNFl38egGrrPR4XYuQ6SKQq85pW/jUef8BAsTRmnnf0VDIal/5wNiApiAGU5cKRA7wbQgWFh5JEVnvl9RyQ0IBQTAZWfPkXldQt2tUZ0C2qp0wntKjLUtf1Rlx+uMrRkoEGvb4z6ZeRMGQo4sVBIOGCIjWHQ0rSdfJVbu+TXLduQsUSWYYmJGktkWgBoW2uT6K/htPk7EeDuKXHa9EMBUPje2G6+CxLgXdkG+T7sDNCPEwlwL4WGBSdcTUvz84bXey1AsAJaa7O+zIiB9i5mLYZVe1nQ2+QowIoNlgWIlUTOOufeeup6ZQVyLe4gzNyrfIytayMsMizCcITwLjZECdqXy5l/to/DL66sUgyrwyIpB3tot5MhdeRMUBBWkcryxCmPvNT5HrrUyYukNOYgpTZPgT6sfkpdBWUziDA+cZ4OA3KiHZbFR2yNGxGYEzLOOfcxWOLYIWfKSPuCrZxO5kRaTR97DyZpEknoD4JXnET6nn7v0HNOkZZIYj7EIpAlzaE5G4sTiIJFkZG+rc9AIMc3JirQNDUOOfgwvPMP3oaD9l8HFEPcvmkr/uLP/y+OOGodnvOcJ+BXXvUmzM/fida2KIsK69cNUBgD2BYtu6AfWBeuwwDatsXsaD3+4r0fwFOe+TgsLSzhHb/3p/j2uadhZnYGBEJRDPDsZz8LzMDNN27D8cc/HA972Ak497zTsWZuHay1mB2txetf/Ws48rDDsTKp8cpXvBpnnvktWpnscN+TDBMRTcYNNqzdiLpusThecCdwCfiJl7SgYB1kzan3l4epKAYwMCgArJ/bR+iAtNgw3E+T6QQf/sf34NInPB9nfvdrKMp8U046k7ZJ1r30fGe0SeH0YIHhJa9DUEU2CW0NkrBUJwxSBCFJS27EkAuNADJOiutydLsD6umMhVUSJXVydqXVlSjjHaraWB0W0FF5eH1fbxoJuALQ1GS7KHndie7i6fterCVgE+NHRPnbGxfAjwsKeC9+BB4A8UYw7QSwttd/yTTKWSc92QZ13bAxDulpOZqChHqWFVObI7c+VNBeJiOS4yLPPynHMv9+EKNlg1zWyN0opFLze5333YnSpYzTzrn3tT/pVRXQPR1rOd+znInOGCpgJG3zJrbwObbD9azVctfGk7vtOVOyUdahyBXzHQwqyaQ/jak1vm1oI6QJ3cD1+JmRjmMOoU9xxw+SKSa/GIsAOZ3RTllRwCIZUFdz0KITEREdTsly/k+ea0mKq+A+B8l7J+rHkEsBlREtVVAqWJWOQvgBi6rE4uICzjn3PDzqhJPw5a9+CdYuw9YEY4FNm7ZiYWE+AnVs69rXK+MxgAIb1j8I8/M7UVXO50oAVlaW8IwnPRdPeerjaOudu3jjvhvwMz/7Ypx51jfdbJ8qYra47PLL8ZxnnYyD9n8QfnjDdtxwww9RFF5ASEDb1FhZWUY1ANq6wvyOnRhPF+PlLkxJk/EEz3vGC/D61/4GViZjvP+Df4mLLj0Po9GwJ1wmdCkMIQo72WOBQaPhDL559ucwGs3ggP33x3/9779jMChjuz6BxPxzYy3KosAPbrgUl139XQwGJUaDUSIPilFU0C0QdwtZZoahIroYkiMhEzJ7DIbEj5BYa5h7IoNFl5H6wr6YOkWsgl5xeo4i1IhJRWTLDhdlJbw6VBF11gqoTpk4kxh9GGMR3uZzXqgAFy2afCvUnDLKMwAcJ5O8pcj9HvXbhHCob7TfTPdS+He/uwAeKNIf7f33uR7AEZy4zK4I2Ani9UGcJYIZ5Ickfo8GokFN1DC1lQUq95k5ImTaJiidtGT0ZMCkymO15sUzsm50ErtoJ6rYAITVSLmtEduFvqIX97GuzpnR4fcjdy7KIoD0nhYeJhtPw2KuS1oQmVwS4jXYpARmzkcmrGJiSZEQrYhRRgR7QMQixe4JsSjC/KnWshD/kcKBWkoq5yQQMgBsFNkldycr+xpng3ml/SAJOiatpBYbsg0SqqyzkQqHLOVVyp9TAlsHyyqZ6KxBqupO40yhL/UEHQ4biYQG1TGy0UfPYnbrfHNBXB+kuIS2afG3H/5HWNti5+4tIAD/93f/CE98whPw31/6IiYrCxgOK7StU+1P6wn23+8gvP2t78DDH/ZQnH3u+fjQ33wAdbMMUxguCsKmrbfTwuIUG9ZvoMoAV1xxBdfNGGxHZO0Uo+EAn/rPT2Lb9p148BFH4Kvf+Apu33QDZmZm0bQ1isKgbmt88MN/haWF30RVzeBfPvVRrIznMTOaBdjFDK+ZXYtf/ZXXYZ+Nh6AogJf94stx4cXfyYQ8PgQIQNM2yfWhPOyMwpSo7TI+/ZW/g6ECo9EIRVmC20Y4Z1jBsiwDw8EIM6MBt1aOVyT/Ic3xmaW1MawOBVquwS15IaRVyOhIGRVY6KS2T4spRwcLRxQ0SzGw6EywOG3EjkZm5ZUUkdRxE6ceHxOtUdws7uuAMtWjC6e3SAeD+JRZwcu0pDf+uA1EO03RuHZA/JDrWHdPo9hvMtF0QP1jAQsLhruH1fBzr3DAD0SHgPfWBcA/AjEC7fkiFKIIWG2j5wwZzNlP/a7Jl28d3Ek+k1bKfUEekHIYbyaOWeyZ+pzytxjcBUQgywLqs1oVxh73EoJYWB3R1SxfzqspBfKAsqzwTBWo7HpIbe5OroCglhnyByFrRRBIUsZDYZVJtLW9wDCj+7mCgqKGQPr9Q5RqwImq6+y/hvXVkBH2xBiHTCxkCvIkRR17MHFiqFtBGQxFWQi/oRDiY7OQFdYbeJrP6sz0qAcjEifJ/lAkUr4CEvbFDJvMmo1OYnyAzB8TNhNGrk+LBVzMjWJRCTNbMoa48BpVY0q85tffjEOOOBof/uD7MFgswMQ459xTcfa5p2FuZhYzMyO0bQNDbja/srKCV/3Kq/Dzv/AMbN06xitf9bO47IrL8d///e+8dv1ah/698gL83jvfgZ9+wQtx1dXX4lOf+zhGMwO0tgbDoECJtp3iv77wH2ibBoPKYDQc+O9DaBp3ur75tuvw+3/6VoCAxq5g5ON/g4tgMp3gjs2b8eAjj4BtgDvv2Bw3eJfkSChMgel0gpWVFQyqAmVZwjI5zWC8eq67V9AAa+ZKnxPg6IMgRgQOshWFZHL2tMo2nPYbBwBzohBroQij4RGaNmOsn9sXo2oWW3dtRlUWSU8hEcDMuqMZ3CCU7hl5JkfOpxDwM2YxLvDPJsmiAqKA9/eflamVljsCZ7lds8i/iEFdoQuS21U5ivuyDpueEhj5hDDZAgVsjJB3HrEGgOP/N+4AOWCaTvc2D2evXQAPpPf/HmUB0I9yNqF/ZJv/RqZ0ZOYcBIQxhjTg1qe1hj+zBpUB25KYmcqSqSWEQNF0xCbEB7XTGgnUvcjYD4QyG1tLEehCRrQMw4PO2kbFLJC16fxrWGlZoimd1WCeFe6XckOByTQAmYUmRgGHDYKo4w7gnkAgDu9TDPCYKEssM4K3TxGmEscf2fiNo4jQpLwDE1qe4nQgepccLXdpxp1OAlZZl9IclLoVJ2tBY9r8KSaj6YUzfZfwb1N2A6nFCmKUYXueLGkHDA4RLZ9g0eqh2JrvzFNjt0gifa1Y7qBGEFI8yFk2RNQWuPY2i9x4T9R1N9Hy0grVDaOoDI4++ng8+uQnYzi7Bvs86EDccfM1KAqD0UyFpgFKM8LS0goGw9JtZCEeuCwwmgHWrG9ADIzHU4/mMmiZMTMc8ZlnfYvOOOM0bnmM0WiAoigdHp8S9WjN3KwrANs2pvM5Dj+BucVoMIz34IDn4unYBQUxmqbBB/7m/bjppl/C/O55/NeX/gODURk/R0MFptMpDjngKBx/3MNwyZUX4rZNN2A0mvFjsVAMmsQFsRxteomQCf/6LOqmxnQyxXA0g7KodNctim0pXqvpdAoi40SQwhprTIGmrTE7uxbv/s0PYf/9D8bb/uoNuGPzjagGwyQYlF04Tpu/5TSstNF6ZxJYSPI95DMf6YOiE8B6RBlHcEzK6sdwYwoS6ZtdHRR3HFaxO0mcjkWCMcKZmDHSOv3/NRkxzYnEWmZmQwTriLKtQVUy6oaBiphrIqJV9kXihKM34r/h5F8wcBuv0mHnuwnD4/t2T+26AAj9gvEHYgTQI1I/HsB6hQGOboAZpkHbFsxlIU/7zgbIZlQWhpkNMxsMjCkAw2wKbqkwpjVERdG2TbNmbt0jyVSPZ2utITbsHf+GNI1O4kY5t6sI4QvnUbeq9U7aZyw3INJ7YhYnoQ/xWcyRbGHkSWDUB/7JHQICdEMs5uvZdE7a3pDPsuWLRLKPGZKnGOrY+aIFzf89SlgcjUfO+AYUbW4kuPakfMrRb0zGP/nccTekI29SfLhTM8tzi5gd+lEFJxYDlA2KdSGm5qasWQlZwpFEIUWbqHihJOmHDBX9SxJ5S/mJL8M/B7CLBDMRNF3IxJNo+iQ8trooCkzrBi987gvxG697PeqpwS233IQ7t+7A+ed8G1dc+G0YwyCyaKaMX/qFV+CP//jtOOqIo/D9Cy5G0069ENbi+htuxMYNBwFU4dOf+RL+678+g8GwFAhfg9FwiMGoxHBYAWwSbdIXS57y6Tc6K3o/gWDJDsLJ3XjYkJZXGIP53dtx5jmn4oJLzgOZFmVZxiTBaVPjoP0Ow/vf9df4uZ/5OZzw8JNx7nfOxvJ4HqWpUrs+YJnFPRG/Z7xnGNPpFPtvPBiPOv5k7FqYR91MUBZlKom9+4TIwBiDtrF09MHHYW5uLbbPb0NZFKKL5N5JNRjg6Sc/D4PhDM668BTsXtiF0hTRlhrHeBo9moKHMsgXC64ICfy4kc8LQY0x9fhT55woK59syqObWyDXSKCneJfRxeqJSjbmMC6kHu2L/yQKAPN1O/2GbZuJOwvbkAfLVFigdUJYInBZlmiaFgEF7MiBxhLVPJ2qIkCggA2AjQDm747if09jgvts47+rDsDeZyHfcwrgXtAAr/cUpezHTgBr1wJo5Kw/jgQ4lp0DAlrPA2BCBYDLBLtsDXER5rY2WqE4IDpVgppoP6lEKs5sNppaxSTChMTcNq96teVAWN58S9sIgrCBCLvJNILEXZCzdBYQa1Gdmh3nmTlZ6lvSSIaFQ4t23JhdEHrl48sJABIWEmnpiwwCGYQmlIOslI0G8LYrFpu9FfAQWVHJMUE80Rsx846TSXadG3dyE7QSmxIL2Wo9g3JjpLBcN9ohdfpm0qMUlaEMqUlIi5uTvVoFFIr/yJAqFJize1PCWVSLi6Hi/kDRnBKJhSlKOZ6AiqJA3TQ48rCj8e53vwMHHLQWJz7qEXjlr74B55/9VdiWUZUGhgZYWJrH4x/7FLzrPf8XZBo85nFH44ZbbsUn//VfsG79GhhjsHnzbfitt7wNMzNzvLS0A4NB4c8kyc7ZWpvGGCbMZEja0BiW43MWEbdhHk0EspZBgcRpKBc9tmxRFAbr169xHT1mz/V3f2dlvITDDj0KRx5+BHZs3YkHH34cjjjiaNx58W0YDkya0fuw8X4LsD9y1jXWzK7HO9/0Vzjh+EfhK6d9ER/5+Huc3U+RCf3Jv5ngiAMfgve+4yNYXFnE7/zJr2HH0iYMylHcQMui5PF4md79D2/HoBxg+/wWDKoKrbWpOyZSGlXcNXTGBosIQLIBF5z+buhgho+C8jC8fFEPrGVGmtsnmWwqRIO2JwKstELZwkLnoKauF8lw6rhWiVTKCFQjGbAOJli0YJQl0Dj0L8BUgamp5RiZKMv/4WQJJMZ6MOYpowCGWOCbARwD4Pq9nfPzXY/E77txgtmLL8T3o/XvLrQAx/S7ATY68UX/vEX/GEzDZAdAHYqFggAmm8LflW0mLNE2zp7l3Lj/rURIj03gDRIzXbX5A1kYR/4lWc2BlZKBQp2KGKPJGbADJOQnLKcGpAqa1IPmtCcwJbKbwKPGkzqJtj91584uM506YRIBvc1CW69U/6G4MF38Lwume9ILuIKMWUOUSQV/6OqE5J9ylhGgQ4SIJGqYqBOTQp3NX3DJI3WPFW0thuZINCnpxYyFDS8IsuTVDCdNhkY+KnsX6xOutAjqzAGdhkggZQHt81aQMWisxaZN2zFeAa657kYsLO1C00xQVi4ylwG0jcW6DesxHAFLuxdhW2DfjRvR2jau/4NqgJmZCk2zjJmZod8Ee+yjwg1CwlLJQX+jxHUyHCmnYpFS4FNGqmxb69wDEe7DYG4wGlS47Krv4cxzz8ZwNIOzv3M6rr3+SsyOZl3DxDiBoClLlEWJwBGw1qbYD053SVEWmJlbh8EA2H//g2LioBHdGMn1X54s4tZbN2Hr1l2YtrX/vG34ycwtBkWF5eXd2LF7i+sQiECQxAwgRVFM18OKSGH3W0acaChio1lHCLOePxIjC+TRkCn9jBIE8sGvJ0ImrRx4JJwGrJM4s9hCksLEUPgo954QJcNb/ZooBKTQOZYicgDgQcD/5mTZPvFfPra+/q4S/vYuCwc/OhAQ4d4L/LDnln/+3/WUvJSNSeEKrVk/bA3zGhM+MPf3Z1z6H5jKsvDVXGFasCkK4/5/ZQwxFcZw0bZNMze38aSiqB4HcOu0OG7hV/uZ9Gcr5nraGDj3U4P7oACdlnqHe83o0LmylF+IXKBeCx/1tVOkx1ZavJj0GIPUM6uCLYN1hkT0b3z3gSSWf8wRWsMa7tEpDrQwDWpxUdFBHdIidcg1EADdHuCPel3aoaEXJ4qBbUFnYChD+FLCJUvnB2djlyiczGArETmrktTEa6A0n5UERv210sld3gxE2RxCUxOy4U0e75xSKdN7dCje2TUbMLvhUFx22Q9x1tnfwaf+45OYGRCOOuJo7NyxA3UzdZuZIdx+++3Yd+NBOOKIB+P886/ARz76UTT1GIaKlGERhGA2jDNM2nBibLRGXJKIMk4peqTIlvokTYldoYLzWOGfdaQuIgbckMF4sojvfO8cnHveOfj6aV/AZLqCsqo8qMfpBCb1FM20wXQ6gSkoE9D5XhMZLC0v4Nobr8TW7TvwxW/+J3YvbHMnar9hW0kEJYNdu7fTOd8/BWd97+vYvbwdVVn5l2m1MsgUKMjAWo5oYvJaJEPG0Qyz3A7V0SPJrkruJ0nyk1kmhJ5EQaKMt0Fp7EdQMb0qG4vz0ZwgCaqwpvy5l86ivjkpBBArdjjYp4fNWzv5FrX12MDAwrJPA2Rrvb+FODIBrHVxwUStJTLWmMICU0x3y9l/eP+hA7A772zTPdzoGffx6X9PBQDfh0UA3UXsL/pTCPchoPZxwEakK1maTEDD4di4Fj/IZQCUrs0/YlM6lIovHExRFIaAskDLxhgyRGXVttN2dm6fk0xRPZa5bQnWqJAhYhjvD0zJnaIKzcz2boPIq81uZrxOztPVsDxtUycLXszszR5KK1U/SA262PTDI2+EMCbL0el+X0ruB5LaRC+UAgkRDomNQzgrZDSwwNpK/rhEvSJbZDhbJNTBnMWJTo4ByL02kipI2dlA52iiZ/gx5CZj6OVMfF9g6H2Zoy/bxMYjZZuOzD8XIjBKdiwjls0MGeT/pdEFYOgmaLmSyHlgJapK4yh3pxjSciBThIW3wCFHnYjHnPwMTOoJvvzlf8cjjnsIPvLhv8UrfuWXcNyxx+Hcb5+DyWQZZAwm0xV861tn4BtfOxOf++//xsLCTgyqQaINUKedL5CvwgGfta7ZT2qNz9UxpnCK+4DmEKrzXFCXhXUCWbQssbx3xKm9KGFtja07N8MYg7KsEjehMJhOazz9Cc/GW97wNszNbMDlV18KKlh1bWJ4UVFg645NuOjy72JpeR5VWbIVdD9JRWRmGGNo2iyhbsaoiiq9HyIdScIgJ1a1XYCXpIeGUQ+lu0g5fUgO2oUzQQb/iE2acrqk7AbGsZ/Vc31SYUvZs9eBW/uuTs4gES1Z6pIC46iOEgzMJC2CYWB+2ix/q2nbqQUzkbHO3w+21vo5vysAplNPCARZYwIVUGoA8gIgLNK77+kmTXtxkL7XPwweGM//vfy7LemIxdVaMLkVg3gwiEEPXJaduGBi6JarvNYcWmjg2G7mMKuSLWS/81kVphKsdCRChThrA2f7j+x8CvgI9QXqcPYsZad3Zo4K7+TPRQ9ABFl8qo5VB/v3Lk/86iWYVNOrDPmcOZ81QgTTIF1vTtY0ykKagufZJiGcZYkGlvGmWtiY0pc51xlHYRYxXDhY3M9tbBenUwdH61WHu0DIegiS00BijMRCxEfgfOViGU3srq8FwzJ3wNAJl5w+a6nLIM5CBRTyhwVRjdVUPBajhmAKg5XlMXbNL4MqZ5+7+ooLcNkl56IqSrzq1a/Cg48+FAvzYzz7WU/Ho056LJaWl0FEKMsKo5kCt2++HoQGw8EgiWoDXMiJ3RxsPzm4yRigsY17ncbouFq/wa1MlrG4uIKVpSlWViYubAjORWBEVwAE1PVUyRljlka8VqScFLGw8pkcLg+gxHA4m2A7/jVNp2Psu2F/vP5XfxvHP/SxePXL/w8eeswjMZlM/AiR4qbkipUSw+Ec1s6tRVVUsLaJ1kD4Ddx9/mlQVhYjlMXQdRtMSra06lO1anxBxFG4GgSFiZBGoI5mhDuEyNypgxwvzqIwDfkTIngnWnlZhgSRRofHdpCOL6bMEtg78VXPkCjuKRSyMkOF8mFfUaAwQMUdOVxZUs8eo5IC9Z/RKt7/IwAcsSdhPd2Nkzz/v1YA8D2EHYjTf0vy9A8wrV9vtb1P/hhD4RunKQWQ0EjlExNgYbKzunuobVwClHqbJZHNppOTr3TJatRuzGnPVPmyg8ukx+scYTLQ6ndABWRAxGXbMOdTKGNKXHkSZwpyma6IqDpWZVWElLBM7QqpZW5NIoEHJU/+E7G3cYdka5X23QrICXsdQWAKpMNxgH9Q5BuzzFugNGgwEZiUYmtVpyQUBfJTZ+H7jIuDF+/F1rkHBzFFXnq4jkZijWN+H3tdAytxmZphx0UxxbWG4JKgUI/fT8zro9+VSCios9Q2TlHRjsKoCx7KW65I8Cq2VtRjrASKxhSYjGs88QlPxh+84+04+ODDYaeLeNQJx+LEEx6FtiVcd90NGI2A/fZZh2t/cCuuuvoqDAaDWMMwA4PBKAblxPjbwkTVfBp0GAIVxMxYXppg49oDqDRztLI0TpswHLd/PJnguAefQB9834fpnz/6L3jGk38S47FPHKSCGC6jYDqdAtbgiEOOAXGB6WSiTsUUPl93PBQKEpMlWPg/s62j+oWN1qEksTJZwJ2bN4Fag21bd2FlsozCFLHIMI7pj8IYFMaNOVpuvNjQndyZW/9TPV4UNvBoNfThRG5qCTJkFLyMFTnboChc1PB4MvZJxJS8U764hIBIJdZAjvqXG6jgdMgcgDgStbH7ZwQJlBWhkJJvP7v3Urcx4/pTFkJFrPpjEMweEaakT30UXqmpmKkq0aAse3uBBAyQ6wHk1+ligNHDALiZ0Z9o0Gf14wfowH2XLgC+hy+A70XKkb/4R1AX/NMYLYXr5zJnEkBg2jpqKIObEihY0iO5UMOYqFjVGdcx8oNZPQx9PH7KtEYkQEISpctCtc9CpK0wAXv4eEkAfWKbnbOkLFIbHkfqXbxwhhIX29HwTUj9i15xKQGT5sDEMVDFg7MpCAk866CanK4o4DkslPBK6KZU6XncYtrZZXyuDEoJm3WwMNnQeeBE3SMdQhBPjiIvWszqpR0vE2yq7IOE7KVOMlsGMhGa6gTukaroPI3NnVA1NEjER1OqEJmyCpflSpdiZF22g/OGF8ZgeWUFJz7iJHz4w+/FwQevx4MOOAh3blvEy1/xIiwtA2vWDPFP//zPYDvFQYcciH/91//EHXfcgtnZEaxt9fshwMCAKoO6rjGppxgNXVRu2/pCnAofq13gbW/5XXruc56NHbvm8YG/+iBdePH5GM2MALawaHl2sJF+763vwuNOfgRMBTr+kQ/BK15xK2697QZUgwIwjHra4OADjqLf/90/xPEPewguueRq/On73on5hTtRVkMlgDSG0LSNO6EzBLTJamtSTKk08ZqXRYn5pR1439/8AX7ipGfiyusvx823X4fhcAZsrQ9/dIQ+kMs5SJ2aUKwbCs/ItKnRjh3KeDCoUBajtC6ZVAwb4/xBK5MVIkMoqHB3RUAI+25B21ocuO+hWL9mPa676aoYzpMmURSLYmWTldhtUFZ4crwfwzgxWnlZg9KyAYOwJELlWKg1wZIc72epqHKWY6T5LwkLo+HFjzRMgnlEgyNzyWSrxntBqGcyFH4Mh8B0GrHA3BX/5eC6gl1nYdVZ/13tsXtrF7xXe/f93QG4F0jgQP+z2Z+H/79GtGiY+sMZpg7oBGKgzjN7XPqo+4/o5+i5oxwLyHGV3DiYdayEuoOYV08+Mt3NXKrqOc/alidYUiLwuDVbJBsXy4Q1SvUykfGn2kznbaH4/qJzlh4oSkVPvsenlgULTE7eSrSSg5TNY0htSpCndSbN/fYcdRmSJHUangwhxv7k3RMcOyPyxMT5jJ21VVPsp+EcmvkO0NE5SKyxyE3RVhdiDS5hMf4BC8WyxMdyKg6I1cglvIfU0k3dACsXWkrJ7Np1Eb8C2rbFcDSL1g6xcxdw4423YefOeSyvACtLS9i9ex5NO8Xf/eM/4h2/9we4/odXYjQz9PNT56lKW4FzCKysTLBx/X448WGPQmEGqOvGn47dxrWytIJnPeP5ePWrX4a5uXV4+AlH43fe9tuYm1vvk/OcL37fffbD4Ucchp3bJ9iyeRfWrV2Do49+MCaTcdz4ppMaL3nxS/HUpz4Oy8sGJz/+8XjBc38ey8vjMEmIzoOlpRUMzAymKw3qugGZIp4gHYUvjif8NfLuA7dvY1gNsWnHTfj0Vz6Ka2+8ADPDgegyuICnyWSCxcUlDymCsq4Z44OV2gbr1mzEb/3ye/EbL303hoP1vksgmRC+e2IKMBc4/shHYuOa/VA3E69DkRZVQmGGePtvvBd/+65/xdGHnoBJPUZBRYrAZj1bDxZEqSMgJX4N61CfzTVwDMSIIeqPU8plGOcYKTiVwWQUulo2jS8p0/kQxzFtQhCrlKTET2eHtSSVrwHD4KIAU+logCROxmkPAWgy6dujFkG7JQMAQvwXbOy9CqO7e4LnByIL4N58Q1qlfcF3Y+6R/f121dN93+w//z0f3e0+v8p3DWoARSPHR20SRAXyiV9ImVTgChFnPaK0SfWG70CDgPLmjxzPCpyAgCRklbgWxeed4KyCZqF6jhV8RIO7Z8W4S8S+85qR+MMbZxHZC84Eayrdr68ADedaFmCUMOVNrgSKJ3ExmxcdA+rgbhk6ZDiJfFjYNZkSzMRQIow7Wr/wx6PHzghoJb0fNcgZo8RGg1PQiPTds0h6SicTViAoTY7Kelvh3yqBlDyrkELDIidSZmmD3c4Di9GEL/YMoWkt1q/dgDvu3IZ3/OEHMKgIZ599GkbDIbZs2YxtWzfjsovOw9zcHBgt2naAtqnj55a0GW5HMoXb/J/yxKfhj/7ordh//w246MJr8I4/+GPs2LEZpjAAt2htg4MPPhhtA0wnY7QNY7991mE4nMF0cQkEoCwM7rjzFpx33nl42S8+HxZD/OAHt+CSSy/EYFjA2gaGCjAYdd2iKICysCDrlPauzW7jtZpOLV75i6/HC573Itx864346Mf+Fpu33uJhQDZeuRiyYxLwJ2yWYIthOeCZdSMCDLhNBSkRUDctTjr+cThgv4Nx5vmnYdoseWW+yKUoStTjBZxwzGPw88/5BSzVwHcu/Sau+MF5mJsd+ALOXdXCFLwymdITT3wa/uDX34/TzzsFf/7xt4Kk/sivIdY2uOiyi7B96zZs2X2nEzSy9ZqlbD7mHRqpA8LpwMOU/PiUz+Eltlf4TEh3wZLTx6hIbC1XBhhd660meoqDDbOCAUkipny4mXWQGDNb3xMmNFoG1qCBCMhepTW/BoxlEVdv/KG16NEB3Mz3QsFP97Fb4G7bAO+pC2BvNv8el8AGf1FbI2f/AJv165mAdQH242h/mDHu19YAoLIsvTOAhQuADWCMMYUhQtW2bT23ZuMJxpQnw7aWiA0FWxxxpqDV5Ul2u3Usecyr8w6ZOxC43IOe/Tq1svMWc2qlc6ZelnF0wk4DeQAkEQQm5moss8W15pz6hi6ie2GI0tnfFVEkLUBgrS5XsZ5yhh+JeomeJp+CwE7nnJhHEnObIoCjhkE6IWTOgEhjcq/JwmklYglD8lrmwYGExNqP4wcx4qFsPMRKuCyQpWFsmaUDkjqRSV8oqehq0vG0SgPAsQ7Jsi0gKHa+FW6IUJZDHHzEcVi7fj9cfPF38IMfXIa52RGmk2X84OrLsHXzrRgOh2BrnbaDGWwbHo+XyLYWg8Eg0jMNEVnbYmZmFn/1gffhIQ85DEuLNR5+wuFYXmpx5llnYjgcoLUNGBY7d+3Gk5/0dBxy8D4oihL//C+fxLfPPRPDQeX/DsBo8f3vX4hbbtmBS6+4Bh/+6Edwx6abUFZliHgEGeDW227FIfsfhQftewDO+c45+MR/fBhNO4EpShREWBkv4/iHPBK//7Z3YTRag4cffyzYGpx9zpmYGQ2dbiFsXoZAhcmEOCRafQFBHPSEBFMUmE6mOP4hJ+J33/RneNLjnw3LwCWXnY/BwH99Tq4ZYwps370NDIOrb7oE51x0ilMjCP2Ht6qBmWk0XINjDzsBV91wJS699juoqkpY4txdYQi45Jrv4dyLTsHKZN5zCqwS+3Gm6oci8kn7sAyxyHJCpHUZ1OsS6O/7cmbfozgGTLpiDR6DNhqmDmBniB/Ga6zshE64RMttPf1m3TZLpjRw1j+n+rcNWiLTErGdgpis8Y6AQAI07ueoZtcdkC6AcDU3Apj3Px8QtD7fXxoAupfUv3sZAZy/tt0A5rC3HQLmKQFl+H1KnDm2UHP9lIxH2dCUWS+YOlc7O9lT/5VUqXpQwliF92Mh0lJjCNKMDFa3ObIgbIH1tILi1Qn2kDVuqsaZux8dS9ujHE2o+F7Wp1NOqgPSVUwHfhTAOyzDb7gnujZatgRlLPgjhVUzODRYMsFF5aW0HCb1MClGJspmJHWQo13PPgvsg/8aRDrWVOUbZOmA7HmHchEmVqd1FnHR1Amr19HQMjaWREeHhUWROQmlDJFn1I9xwKEPxsGHHo7HP/ZROPiADfjed78N20zRtg1GwxIEg7Zt4hWqmym3LXDCQx+LyWRMN9x0HY9mhv57WG6ahmZGs5gZzWB50bqTuAXWrF3jZuL+hF1VQ9xww9X4tTf8Gp7w+Cfh1ttuwgUXnY/hqETbNvG5K0yFSb2Iz37hk2AAg4HBcDTwHninZCsKgy1bb8Pv/N5bsP+DDsAdW25Ga8cYlEPX/zdFVMiDgWEFDIqsWvN4P2MYSytLmIzHqAYlZmfWijmhZoKwJNyEPhgDBSoUXGHjhn3dTABZC9379lfGC/inz38AxhhUZQUqiiQ69A9UC6AsK/zw1qvwjg+9HuN6CYOqYLaW4sw+2gENqqpwyvjGFVopqlfSPClCtohlsWoEpKfLwuAshtc9o1Z3JKN2QuOGoxDTX6++REuog09G/etkriKLz8rWLEosQAa3gLVlWRDQkPBXszj185DITjHdw8Q8tP8t3Y0EwLtzyucfBQiI7kMQ0N5+XX93zBOwLusCuKnuZMQ0BIi5SjJtzwAI+4L7QGMHwBhTGgCGmYwxxhBx1bZtPTOz4RGmKB/vTcWGhKpO3oiUuam4T4dG+kjc4f9AMttZbdxxbid51dwl/kRam5Fgmzy3QEKJoHzIemEjpTXIt5TuXSeCbrz4J54oVVGRQpOEfbgL/vECHsriPLlDI+raX4lUOwYZY6dXsigLBerIGr2hXEKD4p+kZAhifaoJwS/U81pz5YccY8RAHGUPFLkCAoCicWQhX4GBHp62tmpyKiQEhpg6uFbyqvwC02mDAw88ACed9Bjs3D3B61/7Mvzqq34Sz3zm0/CDa27GRRd+D8NR6Ql3iUbX2gajwQze/a734e1v/z/0kl/4WVTVLL77ve+iNAWYWxhT0PzunZidW4+nPvVxWLdugM1bduPP3//X2LptE8qyiEVZNagwv7ADl11+MTZtvh3DQRVPcSDrJR8GxhQYjQYYDl23gS2rqRQzoyhLmIIxv7ANZWlQmNLdb8YtfYPBANu3b8V0zDjkkINx4cWX4uOf+him9Uoq/QxhPGnwhJOegZf/zGsAFLjl9hvca1bgOVJn5DDUNkWBO7fejltuvRE3334Tvnr6f2M6XfG1g02ERv+FClNgOBxhUA4STheZvdj/TlEQtXYcuwKCo0Ak00i9hdaKTAwF4ZLQrR7HuYr5YflO87BziayGyA2gKD5UWR+sA3yIsmc+Xzg4e6qUqhod+Jc8vEiNEECGDC029fRb1k5XiEowwxJxS0SWGS1gLBG3NRmL1vrTv7FEje8AFJao5snEiF6fxACbcPoH7lm4z/1OAyzvRwLgvRAEHgFX4+ZdAGLMg2l9mCZJXqQv60ady+YEgCi9ODBpSt34gKJalGMbl/VMmCQ1K98UGT27Uz4iU21D7lDqSCdfyarDptZzYrRnVW8KsJFfkziXqEWqH2WBDNwhxLECEYnwG2mvCwliqrxhjqd4pt5OAfoCcgL8CMmeFINrQieB0mhCb8LCQKSY5ayxbmTyJSFjlhtRzBgZnRQ1BSaTNWrpUcbbD0WazRY9ku4EJ9QyUTMg1PtqdCT0BQTVxhfJ6dp2yDrFUo4o0rV3KY1t22CffTbiL//ivXjs4x6F//j013DccUdhOm4wLEscfNCBYNvCEFAzOzqBv0d2797Jr/ilV+OlL3sm7dg5xmh2gDe88XV01tln86WXXoi5NbPglnluZhYf/8TH6Morr8Jxxz4U5553Nq677hrMjGZgWxtsmAy2GBQVRmtHALPDB2sxLTvPO6hpbHcxCcJHckx/A8PDwTB+HXK4agqbWFESPvOlj+Mr3/o8VsZLYDQoiwKtrWEIGI/HeMgxj8bb3/IezM6sw+Mf/5P4g/f+Bq6/6XLMjNZobn0w/ZNMVWSURYHzLzkD511yFmZmZlAURmGHPXUO1ocgBSJgMi0LUSqJWGGb97JE6z4+LxbcQrM6BLU0OAZa28buJiknvjvB25zZE5SU0borxKlCRU25AIXz2Sflg1CVVaIcczmpmuX4TY9hUxoyEVER1rWUNRVP+oWaTQYReZQSTEmo/1cAmMz+Z6WMkbpiQNzdX9+TzZ/vjwLggQQB3dNvwcAKE42YmRhjZgzzBWHAHAkyJIxlllQoD3G2qZOw/vRI3HL/l9AIEJHKuQ4xFMk6SF3AT3ShUbeiJjFXRvJ9x7OOlXi9HlWhsuTJVhjrFD7m7p3I2bhACgSzSlxS5fqkoZx3vDi3zUlET9j4RTsxzPbDNWGZ8EXCFpmDj/wmSXrjj0sMa+sjoppeHtCl2CnxyUO0qf5uwTEhXhmna54/u0ksaUTIVBoLxfuGc1tCWMgt67hoE1JdhdUqRRYRBdsrQNRgeWVCj3rkiXjMYx+FuTnguOOOwFe+dCoOeN2LsbjQ4MyzzsB4uoKFRYOZmRkIPRzapsX+BxyAcgAGN2RgURSEoqh0NDO5RO6zzzkVZ551CkajIUbDAbWtTd2PWIgzGlurMYYkePgMevaFIck2sqO6aRsoh8gnYxLrQkTXDkcVJvUCihJga9xYwt8rdT3B+nUbMBzMYmHnIubm1mH9un3QNI22sAnOAzF3xmej0QjGlJ7dkTgiYIuVegXTaY3Z2TUYDmb8x2UVZIodpZEaO2UHOipSUqljOLoaN7L/o9nJHxIMMjUMDBnUTYPGNhhUA3+vmdS2VwRN1oFUzJ3TP8PmK5s2A3JftzsccozOzhCFNOf4xgj/CtZcK7DQUKOZ+CrJK56jtZNReJ14wQUBbjRSu4ElA7WnA055b3JnHsjZ/X1l3S/u5036rkSAq0jl5r2AIlZXShI9GjEBE0ooYDYuy9mtymVpiiAaFCLAwo0DiIjKsm2nzczs+hOLYnAyw1p/Z0SyFPUI+cQBWCXn9bWeZIAJBNM9ts1FoQCpWJc8Oc7FOFpFFpmEIkCIVEwxRY1cOgWSaqMTQWQNkpgxCxuQFJ2JXF6C5qfLMQX5FqQ+KZM/aaOHlZ9CfvJQUIpEPwrxrgrik0Y2pCUQuXaCsuAmGUuah5goS1GyExLreF6Sn2FuayQdxCSFSFJFENXi8bSlo14VE436WMVS9KKCHEi2eL14ksOG4Ub/TvRIRDRtB6gGs9g1v4DP/dfX8dWvfQX/+5VT8B//8VlsuXMznvbkp2L9hn2w6Y5NEeQTLGw7du7G05/+LBx6yHoaDCt87r9O48989tMYjQZqHGWZMRgMMDMaenwvi+BhL9LxwVEkrJ8SZUusZjUJYOu0G0wyqwGUjdfSQ5IJhUCiJQ+RX2GMwZatmzE3sxEH7ncwTjnrf/CNMz6PqiqdfsBnATRNA9u0aFvrKYqFwgxzoGqSbuNPmjGOPfQEvOipL8PWXduwtLIQlfrRSmgcmKmZ1pgbroVtLVo77URGy6GWhfXz/vRwMlK8eWEKtAzsu3Z/HL7fEdi+sE2xTyRZg0l09PLHmLT0jXqWfRJFrKajU4awFmcVYegPQVV91FMEoBTlxmP5ta3io4DJENHy1E5OQduuABZFgYaZ27KxjSWyLgqYbNuW7DHA7DDAxqOACW4EIG2AQQgYMlzn+T464d8vRURxH8z36T4sAAQIKGz4lqQGAACNRiH2tzIx6jcVAMaHAclN330apTEFtWQMFW3btLOzG0805eBk5lAAUGapoy62VwtyOyx5zlLG8psyCYtYz6WlxSxnHBHtEeLAUl+g5lyAMYYk5pcEZYggmdlgEiZbEor3OA6QsCJV9ef6hmgcSiIcyuZ0ag7Iul2YZZbrvh/rOgT5v+Hkb0bCkJL6XDnZtyB8yeHzTv5h8Wes7HNxwxDQJBYshGghItKfjezAcLapS9dChE4YtbDnudMkIoV00raeOAQPZ7D5hU2lcLNw2rjvgfyoJz6P7tw+wTe+dgZuuuEHaOplbN26BWvXrccn/uUj+LVffwVe8pIXYzot8N3zv4PBYABrneJ/27YtOP3083HjDXfSZ//rq/jkv30SjBqFMQI7bbOURNKciVggSWFYf+iVFEgwk0L6q09L6F2yGCuSoVESjZ1HeRAZtHaK71/ybZz27a/iOxecAqIWhSkj3rduWhx9+LH47Te8HY951BNw1TVXY1JPYGDiRt4pbEGw3GA4mMXbXvdXeOGzXoTZuY0494LTUZWlG1kEciJVmDY1Hnb0iXj3m/6ODj3oofjupWc5ailpHQoZA2stlSgxrEYYT5f95yDQx+S4DASDt7/mz/Gy5/8azr3gdOxYvBNlWel8jvj46uc3H2OqwiwbSSjXje8GdQ4AMiuk4wxglenQcRqQsGbL59UfGKIryATeCBsQVprp5FRu7DIVxERoATRUlK1zBFjrCoDaupY/hd8TccCyAKA9FQA/ht3zezcCoHsxq6C7dgkEDkCmAYCK8O2M4EcjgMNxGkNG1ZAPyXBez/iOG0mwzcR8rNTUueeeWckDeoY5LIRXqRuvRF9ZSz5mbot/Z7K2uhIikoN4eqG5+0eGfewtp5RB36AOm56F9UQ8iDYgIQirSKBs5WvNLYHG89DJQ3MTj5z8WwmzauPnoH7GKeiI4fcjeIdIqfOD0CydkDkCSMK7IaGNUOI+NQdnFW3KYlCYREQ2FmpRlS2CmaL7gGWGgWzIBK+z8feHVSFGyPkA6tpCZKOzGpU6T4tVc+1gGUmWQ+qJt5WjIZ13aEJCnBO30XA4xIGHHksHH3YkhoMCd/zwMuzadSfKwqFzf/mlP48nPvmhuOP2JRTFEL/+66/Aaad+HT/84fWYmZlhti1GwyFuvfU6fOxjl6MoC56bm/Vz9FY9RLnMlATDjWQ5E66/Fdhk8hAch6uE5RZppKvdMoHhzx2mfRTFMSRcWXEpWGxaPtutqFAUFksr2zAYlCAU2iJuGa995RvxpJOfAlMAm+68E//+n/+E2TUzsE0rXkcQMxbxOaqbCa655QocdeSDsXnnHWBuYa3VQBuPGx+N1mHfjYdh/wdtI1OUDEzTxhfKGiIUGPBv/uLb6cEPPhbv/ujbsHn7zRhUM6o1xY7ggAuvOp+3bd1OOxa3w5hCjfeYexpOmf4ljShN1KJYNeXjTJgs7nOBQ2cGLHGHdRIPLCZ1yAJvQI1oKSMOMncQxa6LYdOg1BiikmyP158B4uk0z5dxT6QYedKqJ7T+gNb7a4+l+9IGeB/b+e7J1wskwFXebc/mDwDjMXg0Cn82AeoCKB3CMf79hrhpwDFTQ4aiMHpVsOoKZ60qgm5vMXfz4tVYAIptqWhtwVssf0+xyDmLdiUpmgl4Q5HDzd5Y7ncvWUEzuPueKIyOybdDsywZBKpe6AqoDEUJIEjsNIYCE6X6h1RaoCq64pyOYtciBgLlzoQOxyfj5UviYdo2e5Rj2g2RxEQpN116o5kD85xyWonCPbMkkYbZpJpN6MREFvhewArWktA7kGzMsMa6KuEj67FHcp+hbhgPe+jDMW1aTCZT3HL9Ndiy6SbceO2lLuvCn95n55yoxrZAaRxYh6gU96RF2zaoygLDDetAZMjalq1tE8kxYyDkD5YJ6GOBmo3OWE72R2OMh9hYh+9tWhAVEiNLYKA0JVpfIKaIXZMKx2AZ5SxZmbTNn9j4lj0DXKAqS190GQVgsrbBpk2b0NZA2wCLy4s6HIszRw6FyAz3DT/1hQ/i9HO/gDu3346yKmG95dF9CdfKHw6HuPK6C/A7738ldi9vR2tDOqCccfvPuyhAxZBH1VoqypFPXyT2KbfeHuwKy8+f9nHAAmVlUJpKfEakW/ucYcEV44662mvWG7IETymLqvxfwa3m3uS2lGopnxeF0GaJCLPdgiK5eqgAMAbZEkDbIsYBh+82GKQi4K65/3tlAby7GzXfzT31HoGA+jZkvg/aEntTGVH31xuytr/+ORqxV/APxESoin29siy8LoANUFBrjCk8eNIYUMu2bFuq18ytO9EUg8e7mBs24NUXqVy0Shm7P1J1soEzoUulip5saTck9KVrQwbGdgU33FORm8590A3hFFVKarv7l+NOG23deNa4EJp5qZXz36eEv85pWzbnKWvdynO4yEmguDFSd/GRJwlQ/yxJIICJkbGVEUVoqduiMY1Rn0Ek7N2s58+69NL2QqG6dpuFid+DMpqUBAgxoEN+ehTtUEIsndASxiH53FU2t3W0s0tJm0ynePkrfgUf/vC76ClPeSLO+vYFuPjC87DplutQhqAenyC3+c6teNITnoT99tsIU5T4+L98Gl/92tcxOzsDy5Zib9myS6gXFMLYxpdCWhlq46+5MSWKokBRVERkKAr1RPojDGN5PMZoMIeCSiws7UZZFU7FbgxJPv/yyjKGxRCT8RR1PUVVVqJV7mfqZFAUZSwquG8qSV40Gd1ARAHFGxDG4Sa/4urLsGPHPM74zuk47eyvoiiMOlTU9RTj8QrqeoqyKEFUpHQ/MHbt3uE5/lApjeTNqI4hwdg+vwnLK7t9toBJEb/svpZDFzMu+8H3ceb3voHtu+9AVfjCxYi0Sf+2isJQWRYofCGFjGIaWRUyiIeTz0jqgCT51FkzrZylgHKJDUmKP3WJfSRJ72nOL2Y92Uw51yWRGjf6lERmIkOEpXo6/oZteNE4vlNDhLah1hJTC7h2f1uWoLYVI4CoAWBjGjuZyC2sMwLAHsJ/7uu5/t2ODC7u57nE/VUAePGfLABqInJFQFk2Jlg7mI0h25IxBQEtGWMMc1W07bhZs2bDiTCeA0Cr5yJwT9AwcvyvwNjGuTrnUb4CdCEehuAOoIxBoKyvLGfVPRi+HiEQ5GwthnxYNHVLxhivrvcGCdIL3L4bD3QoVttEmEvIuwvTUysAKIpDkL1+RyahlFJIq9SWvoUu3zjlsCI5V2ckb7GMDoUULrPid5AUHzHpDynOiqVyU3L596BqodXvmRjLLIiBqiVKWRS6Yj9EQAD1cSdIGZiy6RpJT3c6FVluUVVD/NEfvZMOP/RBmJ2dxbq1a3HCw4/B2rn1uP66H6KsShARqrLEljs343+/ejouu+wafOpTn8WXv/Q/qIal/jxcnG8mr0vMfKl9kPJRIgIVBeqmpaXFKdUTRt3WqAYVWWspfA0yjOWVMZ71lBfg99/xbvrp57+EJpOarr3+WhoMByTDbyaTBi/4yZ/HW/7PH+JpT34Obr7xRmzdtgnVYBg/UuMZvIvLi1hZWY6t81TMhuIk2WuT4t54G2GaSRtjMJ0u4+IrzsN1N16FsjDiFjJo2gaHHXgMfvnFb8AB+x2Mm269Ls7hQ+FblKVyGwV1+3i6zOPpEtxftShN4Vr18bkmHw6UbgZDBo2dYjxdQmGM+vwTMdODRjlhDEJHLmmAekiBnDqniebpbaoJgckU/a+cCTNSUBq6qDF1eIIAiSR9E7S+Qx4ZBBFQvk+SWgHXDTaAWWzb+hstpssFFZYZLRG3JaGx1rReQs0lEbetZU8BDAWA7whMMTMlnmwkxlhpAWQBsLdaONwH4wLcXwUA3ccvaA8FwDwSDviuCgAf+0JA6AI0JZvSiQJjIeDFcMYYY4qiKADbzM6uO9GY6vHMHILwlDZv1WQDgdqNCzbJkAvqWlyJ1YksVaOUqRuCZUrGbyZABlN+sTKhlGijsgjviCEdpsTGjfu5mFT/ctas2+AgIW3r9P+mwlOf+DzccusNfgEpvJUovZ/CVBhVc2htHTtfnbQ5dR3kBkZJt64gPtSZUcqcBTKyL0KK7pWnl5F4DUlRH6weOWFHeJ6zUYeacAiPNPuWaHekklIZreIVaO6C3DxAmpcA5AQ/tX8KWJBs+XcfK1LoYuEcIWBleUIbNhyIhz38IWAAD3/Yg3HyySfg+T/1TNx042ZccdkVGI4qtG2NsjS8sHsnLr3sYtx2280YjkqSSwdJdajCydr4eRjl1EjXxPjN/6D9D8FvvP438OIXvhjWlrjhxhvgqLtMRIYm0ykddvDR9Od/9kE6YP9DsWHjBjzpKU/Gd8//HrZuuxODQeXiiydTHP+QR+FP/vDPsXHDfnjw0YfhqAc/BKeffgoYrTsheyvgqJrDi1/wCzjpxCfgxhtvwMrKghNFynGYcXN6EzdbTw4MdzeRsv4OBwNUVZVSJJ2OE21r8cbXvhPPfMKLcOKJj8Mtt/8QN93yQwyHIxe/K6J1E5qZULctHnr4Y/CIYx+P27fcDGtr3ckgA+OFf8bTBdnjb8nfMEmEKKJxwyDA/yUF9RH3TeiU6G4YMncMKZGg+9AgQrrCE2tIivZWs1qrRVZVugCt1phmKQbU47iOIcgp+guwWWzbyTcI7TJgmBmtMWip4da7ACxAmE4pIILZFwAeBORcALunxBtniMfj8B0M93QAfix/mPujrfBAKhxXz2Tuiwqu/M/w/U3nbxM6zAn0WdelJJ6gI1tFPJ9ot8mbXLS7ZZQgJRW6SuD2I6lceR9no8ja1gEaItIDw0TeGIMH7fcgFEUBAnFBhPHyItqmgYf48LRZxle+/h9YWtkV26OhuClMgfFkjIc95LH4uRe/Dg7EErz5rDZ/41no7u1YTpJ09gRAMTbpCz4iKRZjyIFtTPvD6qGSlLkQkghRCytjQAlbHV6q5A2so419GznaF5k7IBLZ7WEW94LElApOhMSkpnXRKlqjjDAk2bEgrRNQDAF/MiZjYEDUNkSPOvkZOOf71+Ftb/8QFhdXsLTc4I47FmHI4rnPexLqpoa1DVvbctu2KKsK69evc+E/zI6imiShmS2c/aUzZG2L3bt3Y2FhERZwLXdRLLRtg9nhHN77J+/Fa1/3Mrzgp5+Fv/mb9+LpT302xpMpyqKCoQL1tMHhhx+JtWvWYff8PBYXFjA7M8DRRx+Dtml8mh6haSwOOeQwzM0NMZ3sxsrSIg479BBs2LCPRw6769U2Ld7467+NN7zhbXjNr74Zb37ju2DMkJmbVIcbQt00mF/cjaWVFW/5MyKBEfpY6xMnW8uKPxAyR2/fdDOorDGZLmF5ZQVlUfruQUr4K+Ba+I5YaLBh/X749Ze8A296yZ/i5BOfg/FkHDfkWE55iyDLO8VatNyi5bYz0oAfX6TixgghUvpJRI79sLRb3ausBMKefUBSlcMqMjimYRKr8C4IamU6uQtdD1HPSCuzH4e1QXIkuEv6JMpCtUQ7t8mOenVnn5rirvaXnTvRk1h7t9r79KPYX8tcb9kjJmA8QJaEu/H9KGf/p1hgptEY4KFUaeoMAM8OKDiZ3ZWmRYvR9De1EtvLAUzDXRxvTPTTdx2hB4fPSWQjAS/SZJZYPIzu8MuqxynJa9PvWS9Wa9sG1117FZdlGZO0Wy/WoiB0Y+tRCAZGzGrZK8+G1QDXXX8Zbrv9ZncQZFLEOe9ew3Q68ZGyI/+eWgYRScEa587hAKhZTXwh5uoxVSwAU8SjaUIXwYY6j5VWQBUHcU5L/SK17LIzJWd+OmlwCi+KdDR3FuhyFrtu6TQekOzyrvUvkgfVeJ+zqL9ks4ohP1SgLEtMJg2e9szn4qWv+TWc8o1v4/tnfws7d+3GUUduQFUBMyOD7373MjCcEt2yaON6zr5bYGsGCv8AmKiej6dPIkwnYwyrGXr+c56Foqjw3e99H+PxIpdV4SJu2WJpaQGPeeTjcdxxD8NtNy+BmbFh3zV4/vOeg1NP/WoUBg5HQ1z9g8uxecvtOPbYIwAGdi8u4drrrkJRlmibxue2l7jq6kuxafPtOOqoQ1AUwBe+9A1s23GnS/dji6apMTOYw/EPeRy2blrCdDLFw457JPbd5wBs3X4ThoOKjSE0bYP9Nx6Cpz/52di05Q6c9/2zUJSUMR3Ck2cjikmF3/givSpK/Pf/fgI33nItdsxvww+uvxSj0chRyA2B2WDajDFtGoyGs64YKF0H5oobv4/aNti5sA1lUQnPe+gWFGitxUy1Dk07wfJ4JwpTJmmoEVQ+435vMh2jKEoqTBnfj6SL+HwHnHDESTh4v8NwzqWno/HcAcceCQuSdV9U+4Ci+NkoGAaB82yUROYVhzreoxie0V3fJHSMSaK8dXaL64jEyaEbGaPsyb6Zkj4fpyEIszVERSv3HOzRydabJnhXgj16IFDARSbJ2AOc535r//fRV1YZAbi0P88BMMCAmK1/D9YwlwZg04BNURjPCDAmtP4BKoxpDVFRtm1tZ2fXPoJMdTKztYTUHWaSvMCcZU8q2SoJ1UiMkbW5SdnNVmkv06rTIUpBOkLdT0IVGyOMs1gM6TE34us5hjkn5wF7hS9lCYBkiEiKtVI3fzxdxuLSDhRFoVp6zrNsXOvy6JPwkKNPwG2bbsx8vL4pSIquox/yKDxMSsAkqhanc9ZtU5BzjbI4FSTeAamMBepyRRX+VFXClOacavygEhdZqRH0hix1GFCbM7x5kxQnObR3QqFnBfxIh9EhH6f4V2GMex1lWcIysLIygeWCjn7oozGaWYNrr7oCt99yHa679locfNBBKIoCn/r01/HP//SvqMpCFRlR0OcX6KZ156aiqpxhlSC6GkBTT7F+7Ub89Yc+gjf+1mvwkl98Jh7zmJNx1hnfpeWV3SDfhm+aKdasXU/Pe86LgbbEZGqxbu0A53//Qpx+5jcxGlawbFEYg8XFeVx66WWYm1uP2zfdjr/5yN/i8isvxqByEcAMi7IoML97Fy648GLs2rWMU08/C5/6zMfRthOnCbctiAiLiwvYf78j8MiHPxqzwxlceNn5OOWML6IsXYvfssXMaC3e9lvvw0+94OfpJ37iabRl+2Zce93VGA4GCPxBQwaTegxr3XjBFYNGUQaIgKIowLC44aZrsWPXFgyqyicWEowhbhtL+244AAfudyh2zG+DMQUMGVhrceUNF+E7l5+CzVtvdEFGwXJHBsZbLfddfzB+71c/iMec8GScf+kZmDQrbtQRbIQkbIgWOPLAo2FgMG7GcPooVtZUAlDXNd78sj/FLz73NTjjgq9h58JW17UIFKAo0CNSszwB6nGuVaGuDQFAYswpjgRirSXtDwj3OXGuIkwZF5n2T1mtM92AS1Qxy00z/UZdT5fcWAgtEdqisGxtyYBlcvN/xQGIslsiJhrxdFqzTgMs/GJt4ILrHhiu/z3pAuwtCIhwz5CEtJcFQM8+uKE3DMgXANAiQKthQCM2BRcxDAgVG9fwImNMRUQo27apZ2Y3OBCQTSRA1R0KwjjujqRUixl9oT+6qmHSJ+TVjpekNkZ58M2CL4g7wxlJ/GNRoJDw1LvK3HYoXMn2xz6HgcTcnqIcLRBKowoaqX0dvndRVBhPJnjxc1+OJz3h2Tj9nK+DW+8qIHcMUSV4X/teVfgi8lMRX6j3LqN48kDvw58r44lYhR1JbyQJQVKgEKb45L5xhYw+FUx0kthjHf6UbGGUkSay94yElHZFoQS7kILehJuwKByh7qCDDsLrXvtaPOqkk+jCiy7DBRd8Hzu23oaiaHH1VZfjC1/8Ov7781/Ft775LRSFa9Wn92OidsDaBgsLS5gdzaEwJRYWlzEcDH29bKMtcnFxEa97zRvw8le+CLt2raBpGjz8EYdgabHlM07/NmZnhrBtg6I02HznHVQWIzzyxJMwOzfCVddcwx/80J9haXme3EnWdYQGgwG27diCU04/Faec+i3cccdNqAYlbNs6QSssW2aUZUk757fi/O+fgyuvvAREjszn2PscHQUXX/Zd3Hbbzbj48u/h8//zLzyeLKAoKhhyp//99j0Yv/izr0Y9ndBoNIvFpUV85/wzMRgM4gNZN1Pst88BICqwuLyIqii0YND4oCm/YQ8HI5RFGUY7bIxB21ocfMCR9Fuv/lM884k/gy07tuLGW67EqBrGO6mpJzCmSJsmnH7CUIGmnWLdmn3w/Ce+DMNRgTMv/Bom4yX392XrnIDxZBknHv0kvO/N/4h1a/bF+ZeejbI0ZLPxlEtbsNi2Yysu+cGFuOrmi/w+HmHNImGUMm4PJytzwFJLj5RYK6DgTCLinFiJmrnncSdK5I5UlFMX1Ea9lYEBsNQ29TepbZZgDLkAILZEbK0lKwoAJGtgyxoERKIAIE6bPwGo2IOAeC+EgD+SH/dHGBDvJQVwNQ/jHjQHGgSkf8wCaImZzZCHxGhja6aKLefW9zNLS0QWJm5tciKLDrbE6BcYTqcMzavO41gVFED5VeVpjbSvXfwF+ZDIA6UXmGl3OOvJjfGUL7YO9+G66i69rbBDUGHAgokdm7fcojIjNLYlB9rxIRr+OyZrEisIjRqT2Baj4QD/+aV/AnGBullBZVLOatxUjYEhQmtt4rOzTB1jJXhjSW0LVX8EA6W5JUTXg73au48RkL4Hd6mEEnceQUYCRiRVefHAzhlx0LdI2WQn9MzZQKykHJzFJWvjZwY34OS94jQPje7Rtm0xrGboPe/5YzzjmSehKID9D9yIv/zgJ7Dffhuxc9t2DAeu1bxr9zaMZtzM3YEGwlTV+tYpY1DO4rff9Jt49nOeCcvAt045gz75yX8Dt5NOFXzUMUdiMnaxv21doq3Bhxx+sMexhdNfgaoq+GMf/xC+fe4Z2Gfjvrjk8guwtLgDo9Est7b1tjt3XUbDkXguSjR1He4dDoVjyw2XhcFgbgQmQ9Yy2DZBH8PMjMIYWJ7i66d/BgRgZmYWVTmMwrrhYIQt2+7AKaf/D376+T/H27ZvwWlnfouKsnB3FjEm4xX85NN+Gi990a9hx8IufPAf/gR33HENBsOZuLGZTLDniuyW4Zn5Dr5lUZUjXr9mX9q49gA8aP2hngNgxapEBG6ZiOPM3toW43aMqiqxadsNeNc/vAGWauxe2IaqGqn9z/oxWWEKbN11B753xbm45sYrk3eXEzrMTbEYpalw6Q3nwV7XYjQasYmxwCSeVZOBSyUnXaLQ/S+McYW06F7KcC8WNhdDrEaEiR7prKycB6yFcxFTh/Dm4F4qtIXZRyM0AMpGVyIxqVh5EDteH8pJI5pjc5eq/vsyDOgejRLuzyyAvSkAaHVXQOgA5ChgpsksYchshAvAABH/m2cBeCS3M7UXhSFrC1PXbT23Zt1JxgxOZm5bCkmrUM6TXCiuT48y2pd77gP5D3vt42kW3bUAxqGEioyNegPiDiKVxezftkRzc+uoHAx9u9Yt4pPpFC950esxHAxx060/QFVWQjDYYlDM4E/e8WHavn07br71WgyGw7DdU3g6p/UE02bqRUzUKQLCWGFaL6OuF2G839mjRyngSlvbYmlp2RUlRYF0CuF4SkjYXnSHMOLhlgE8SpuWufw6nHEKDfiOzEC0NFkUd9zZxNWXEmmPkmCYs2wponmTUCr9VU1No0ycKmf8cZxEYTGOnikYQzQeT+jYY4/Fm9/8euzYtgwywIYNczjllPNRT5axtLgTbdv6UUEh7JFhwXXFmSFgZWUFb3zDm+kdv/9aWrthX9p//33puc9/DHZsn+Lcc8/BcFjBWsumINR1jbVrN+CFL3wmFSVhzVrm4UyBv//oZ3H11VegGlSwto0t46I0uGPTzbjp5mtBpo2bsYnJfWFgZV0csdP9RGgUtLXcB+4wLFtibkViplC5k8FoOMJoNBNFhAUV8dRuCLj86otw3vfOwzdO/TJuuuUHGAyGxJadpsYSXvlzb8F+64/Bhg37Y+fSVlx++XcxM5r1DIUC07pGPZm682BZgWGZZAIoMcqiwvziTlx/87V0w+3X4fyLvgHmmguv6peNKLIAmQIMwgFrDsdh+z4EW+c3oSCLnYtbsLC0C8NyKJ43PXYqqMD84jacc9G38MPbr0RVVeJQkvqMoZs4KCsMq6GK003OJSeCkvkmPYch0YdM4z5D2WK4p70xxzzmouEsL4JykEbS17Iw/BgCLbVN/fW2bZatk4O1RGybhi0QswC4bVukEcDAEjVILgDD0+kUqQMQRgF36QJg3H+5AHsatf/YFAC0B7fBHgoA4o0zTgOgC4DK/1dlAeQFABlTEBembOvxdM3s+pNMUZ3M3EapmNKo0mra8p72BXFHsEIZ6U3a1PKOFFOGmhGhMVIdTiEjmPVmG27ytq6x/36H4GlPfi798IfXomlrv9Da2IHeuXMnNm25CXUz1puo0wHQ9u3bcdNt16GuV2CoVGORup3g8IOOxTGHPxxbd2wBeb+zMvFwAgSaQGkjE9UKsXW67/74rdf9HnYvLuLWO25wsBZ/2iQt8xPceNNrayPRDwmz9eg1jqJA6i4qpAEBnLEbqE+PEdG0QuOh3EjcARGFYxJl90AKR+FUShHrsKls3MGSViU46E6zIbzQzCgHQ8zMrscTnvBoHHnEQSiKEqefeQHOOP0sTCbO/WHAmNRjLOxeRFPXGA6HgnTnNti6mWLDhn3pd//v2zAcrEFT16ibFk3DWLd2A/73f76G1k78mAcYDoe47rrrsXv3FAcfdCgWdo/x93//OXz2M5/FcBgQwVZhj6tq6L93EU/MJFu6+mBJJBwQccymWmVChS90OIpFEIUlbsMOfHwCfMvdYMeuOzEeL6KqKicq9pdlUq+gLGZx/ENPxM6lzfjfUz+Hhd07UVUDFMax/B/58Mfjl3/m9Vgar2DznbdyUZjoEAg8AmZGaUps37mJrr/pUgCtBwUZkClAMLQ8XkZdT1FUJQpj0LY1XvqMN+Llz/4/uOSH38PWnTdjNFjjinKiCBlyzgVZQDIKU6AoPYCIRRw3tI2O3FGambgTlpVGcSJ/j7R2PAUuSysspfCeDAkto7c7RYESPQo9DUkIEWlBrSKumvRYhFoItNS242+0rV2GKAAcQDsWACjLitvW+gKAmKgNm78lIp6ZaazLA5AcgIqBm/mBDPa5J9388n7c/HkPGz7tvbtAZgG4X+/cCaxbl7dhOmpM6uEwEzObsgFNXDXAnelDFhzW99EQJMozm3qEdjILEqB/4A1L7LD+HqnssPFU6k7tutHvTmRi1t+yUuAbL5a6/KoLubYTvzPaODMuTYk7Nv8AZIzz90cGvoek2gbfufAUjIYzKKthxPBay76DMKHnPfPFfPIjn4rf+ZPXYdosuBknpza+5SSO8/IKfxq3wTFEbTNFYUocsP+RGI5m0bY1gKGiKZIKcelQ7nth2bTK48TgxFkI15XErzn4llkTjZlEkZScAjIgSRZrlM3gvWAivjibijh1WiKlKNHefVmYxLJHboYsNABgR3QzhLIcYP8DDkU1sy8+9ukz8fBjrsGtN9+C0047FfV0yXVejMHC0gIetM9+eNpTHoHlpRVcfPGlYEwdmMa2cQY/rWtMmxpFaTAdM9qWMDdXYjIeo7Gts5YmzzfKAvjnf/5HfO6zn4MxBrsXdmE0GqC1QW9iRVPM30NJYaHitFmGvYg8yFgTGaQQJU3ByqhwnAKxBGdfdt/S5+gKiEE5cM+7tYrNMByOcMZ3voxrb7wMjW2wfedmzM7OxX+7fu2+eP0rfgtHHnIMDj74WLz7A79Fk3o3O+++yzJYHi9jMBjCUIlBOcBoMPQjMRu7gJYJP/HIZ2B5soIrrvu+P8pYXHD9tzFpJlgcb0MRkMAkTXJp1GIZaNpUmCZWiI0zziBgTkJby2yQRMhS/GxBHOKFxXVmFbFtVA6HMs5AV9rKhkbZ4Iu1cz3RR0OmiCSHcpYyHtY2m/E2SGTGAGUJblu3tFQVUNeekqCmnLmjzP2Yn19tLH0MgOsfaPHf3RoHlA/Q5t8XArSaz4NWZyz3+yuTDTB8aKy+T53eqIfa1QQwWWrZ+N2Z8rTd3PPfE+SjbnsSnn7StLfgG+cUUJ5k/Cyn2gKFmxLEOGymzKm/aa2bD45mZkEETFbGbh8uCiyt7Mbum3e6XPFo9kvYuMFgxs8EuedDMFgzt67zQBn/Kmdn5/Clb30Op579TUztCgwVCMz34IdnZkxrNxN2LoHgqgizvIYH1YDu2HQj3vz7L4eFO3Vaax3hTLp9TbAUiXQvsfkzspm9tF2KU31cJGKccGCbkwrzkRsHZ5bMuJgwqzCUPOKcyOR+gIQjTvcEK3YjCxeDcEyw62WLJEHX6E9dAFZNz6IwaC1jZXmMgw89GFTOYuMBB/Ng3X740tfOwW3XXojCNAAZKgxheWmMpz35aXj/X7wDBx+6H2xrceaZl+Ctv/NO7Ni15f9D3nsHWHJUZ9/Pqepww4TNK23Q7irnHJGQBIgkASYHG5PBBkyyXwxOBIMJBmOTbJKRyTkrR5TTSlqFzTnHyXdu6O6q8/1R1d1VPSMhgZD8vt+C0LI7c+eG7qpT5zzP70EYSLDWCIIA42PD/LOf/xwf/9hfU1SLTccpA773/Z+gl3YxEOeFXPk2NhoxJjvDIAC1Wr24PpjzjAPtbM7CcauUFAyHm8Bl8JNLfrMFt4OrBTtZE1PgyGVaI9nWv1eIeXo08pHEtu9ARCQpRBADe/ZvQRhEqEd1y543z0Upja07tmD+3MXYP7zHUvwMklhxioDqOOKIU7B7/1a0OqOQom7w/DZeWAhJvSTB4UuOxzv+/INodVr4xJf/lnbtW89RWMOK9b/FfWtvhBBAGMSFJbC4foSx+KpEIdMJSKJ0wXhBZmUpZfDFBuHLzhrmaqTMMUSj2zEdxNhqHgo2gR3ms3WilJt1WTjTNK4l9jRW5IeqFUN5dupmnlrk85SM8Qr3yzwRKm1GDBBnmdd0YCtrtBkypuNMRDq3/lGhfJiw8363/e/l2PAjbL70KH/3pP16MkcAj/X/OxoA4XgpfUtgHLNgDoXd8AUQCGYtYGaZ+TiAEEkKzSjAisOFUBwESiRZszbjJEHhWZqVKliBj+hPpCLHuzRucVnJcknrq36c7ijAo/dxebW5JMGyqLVuWttkEwSkvQSa2d6o9lmwd3tCCAMSKUPqaRomPbwjZP5zhBDFlJuL7PXSFBDIEJ1eC+OtIRMxWjgLuHCuZWmCuTMPQhTGaHdbkNZKaPJXcpKa5Y+RsqhSWMGhbUMWYBdl+eii6DAUFsaKJQ/OvLMAA+d6OJ8OOsWB7wn63JjRqQGRToTyNJ0jj1BYcRTAifllqognStaCNx+tRKl6xMnKxyikpDTTGByYgRe/+MWYO3cO9o+2cdixJ6IRR9i9ZTXGh3cXC7TWCv3NAfzXVz6Fw45chOGhHtodxoknL0OnDdxw/XVcq4fFdluLIzz40ENYu2YHpAxp5cr1+Mxnvowbf3s9GvW6SbAjHzdr+BOmla3zub0DXyo6LaUZ0u/1E1EuRM2vU48pSSXkpSi8GE7WhGdosaI8UUCt4I0D4ND+4PYX/NazkEQQEIIgpEAUxghlWOYa2GucwVi1+iE8tGoFbrnrSvR6kxxYl4HSjFdd8l685k/ehzlzF+HBVXeaACSSRCQghSQppHnftMBBsxdiZGwIdz5wM5hTkAUGBVJACANXMv+2ECESyHSKwfocvOniv8ecGQuxestya+Nz7axU2PrM/ZZBK13cf1yZieXFm6CAXvf8v8KSg5Zi3fZVbDDEOkf5Vn3DfneUpo6m3Z9DztpDhKlI8IoyhsvhoufyqQ4tyu5ULkOgCebsqixLO1ZXkxGxzog1WRdADpszKOC8KMhzAQQTpZwkwp39OxbAaTUAT7ny/8kYATyBAKFHTwV0TvvIq7XyGGWuuJRIhyYCgpEBgQB6STkyyC8jzaXXnLlqzjMfp3bmolzNB2DTmnMb+t4Jhx3bLFdiaeFH/zKZBpprR8uUwoKFSzE5OY6xsWEEQWgEfs6c1KPD5QpbLql15Jy2KBd5OeY5zj3MXDLsPdG61pAkzONpNSXrPFMJGvV+fOT9X8LO/bvwic+9b4pVp7wNhCOGzDe6MpZBM2HO4Hy0Oi2kWccvmXPxnJNFzuQaixwLkdeF8VjF/uIBf5ZfzKi5Yqn0HAs5UN2qvKGtCnma9rPDifAgT47OgYgrm5hPK/SDiXxpiVYKQRjjM//6YVx8yTmYbCf4yCd+gI07dmNs72ZsW/8ASDC0FhBSoNPu4fjjT8TSZQdjbKQLKRvIlMLEhMKpZ56IWq0JpTSECGwHTCAMBX592c/wq1/+nDVryFCir9k0YB8CEQtiaKe5anXurkbDyV0oFfJujKZwhrX+ZkEV1gEzIEVIIGatM3NkcLUFzkYghECSdqG1Rr3WKMSf5NDijBjQFLZGaW9LCbIhO/YVicChQGq2aqPSFms6WSYfYPXa+yACwWEYWcaWcb/Mmjkf9TDAwfMOQRw1kCQtEoFR+CuVIk1TRLUaJiaH8M2ffgGMDEkyiVDWbEaHcMZBBCkCaDaQnzCUUKqHOI5wzLJTQIEE3VGGPBXOGZTx3EnWw/PPejmOOvR4fOfKr2O8PWQEh0q553MD94prOOGoZ/CufZvBt//MjPrIj+RxtdFEDrXUddKQM97xfNRcRmmDp9n8fZxt0RFzzl9MldRNB/eds5wU2ByCA0lQZskNDR2w8itmSwT0fnjrEdMAJQNbp5vr8/9fCoAnwB64lYFFVFoqdLFpV9v+U6OCyVRsKXEYlutRFgBCF3s4sXRPdiXuEjx1XuHFT3oWFC7nUlxyL9hCQcymwNM8mG8c8G3oZYM5P7EwA4MzZwEEjI4MlUI3uDY1KrNutC6nmsrQtlxIDTOToHLukf+cPPmLPL590SI32ARyPQxlu00KiUyluPbmq3BgdMjU2dYHDQgnYcwgVZWneNfFZtBLejh86fH4xhe+ip9f8Uv8+xc+jWZfxEppZ3aJqamDRfHltIKdzRbsnBgqdDF3EfJEZXkyWTF+YCel0c84dxT53lS0KMYI/qyJXPV0sVURk3b2f10Cf5z2qCN2JCEIrck2zn7aabjouedgfGwcA4MDmDVzBm684TZMDm9CEBjPOey1IQjYt28fJlqJdYP0IIVCf18Du3ftQ5L0UKs1bYBTzoDQaDYaYIuYJTsCstrunDFRcrSsZa0odYpJjmYin5ZXwJzYFqs22U7bnwuS1gxQFq6CgHZnElEQEwmByc4EarW42AmKLVkQkm6ChfOXodaoY+v2zQhCmwtg2/tSCmgNqFRREIbo9toIwhBS2MRB+3krlaLd7SIKY8RhDCFMkp45fQs/mkETanHNzPXBsJgABAB+efU3sWf/Jqzd/AB1uy1EYWgeP1NYMOdwzBicgXVbHoQQQJZ1jUU3CMCaiURoByjKhCcFNYAEamEDRx9yCtZvewAputg9tAX/9I03oJt2EQgBgcD2UPNRli4AY1orzJ29CMcefhbq8Q8w2tqHUIZm1XWw4lJItJMWf+yrf4lUJ8ZmzKW111dnkSfOLcFELumSPbnGlPtzqpLLS11lwMtVcfMv3LWpNBwUa1vAmQ6YRRCwZm3EECL1WQNc2WPc3i73oR8ttCsWMMmPwdrH/xt0AI91BPCHnObpcYCAnN+PAVjitFJU4QgYHFTCuABCUUKA7PCqZtCOZiwAAiQZF4AiQIhAC8EkAqWSrNGYeaoQ4RkG/gAhiOAHAnEl5p2n2GpytbLXjqxAgshp47rc/qrUi5xWMHlKFnNSDQKJvXt2YrI1XuSS5zPnYjPIW8nWvtXrTSLJegiCsIwvMOhOAhjdpAulGUEYoaD++apbzkU07InSHD0D/JO3Zo2HVt+D7bvWIYwCwAKFXTIfMyhJemXkcC4Eo3JjU8wY6JuD+x66G5u3rjOvmd2fVCYYura56rVOlTjl8iRJqAD7pp7Y2QX5ulnl5EOJplztZZuVCouiqMChyBuvTHneziiAqtNDo/S2PXIjoAvjOvpmLMKJxx+NQ5cdhPWbD+BnP7ka7Yn9GBsbRqfTQRRFxJopFwDu3r0bzcZMnH/+KajXAwwMhNi1u4WPfuhfef+BPYjCyOYnkNOGN97+Sh1cviDvmE5Om93NOOBKe5i81rAQEkJKZEoT2dk0a+1Qj22oUbeLM058Ov7P3/wzXviC10CihtVrHqQgFLZNbyJ/k16K5z3zpfi7D34SL7j4ZZg7dyFWrFhuEvRs7LHSTH31GfTW170XL3/J6yFljPUbVyG0bXspBLIsxazBeTjn1IvAChhvjSKOYkgRGMAPCAHFiGUDmUohhbSzcWH0GUohUxq1WhO9Xhur191PY2N7EAYRCATFGWYNLMRbX/EPuPBpz8e+oT3YumO9KQ60edPzMQYgEMomZvUfjF7WRaZTnHbk+Xj3qz+CA6MHsGbLCsRhhInOMLKsi1DGZVxwPg4pplHmo1i58T78dvnlGJnYa4FFUzfRPLWznY5D6y4EBV4qpSDpeaKm4M+c0zqzI6Lx2v3lNeFaJsu4bgJ7cevkjf7JFUS6xMFyZCTA1E3T9FqtszZRQFJqzQwVUKi05gIEBBArlWr7vLR1AeT/IEkyXUKAcgdAvoc9opz8qULr8++rAXiiC4BHcwigTAUcI6Dfkfdq6vW0MBqAQJZUp9B8TVCwnQsboJIgiUACLEVAUrIMUpVkzebgaSIIT4dNA+RpMtRdSAU5mNiq3UxQVZRSvgyTSEuVSFry2NklKI6nqFcElWE7gUW05qE/YKNOpkB4dhtmIMkSLFt0NBYvPAL7h3aDhNmK2Z7fM6Vw/BGnYO6s+RgaG3Lob6YJb+4xG0ZjYT3M7Ilu3CSuMoKWEMeRKTpcAZszKyFIWjT/EEx22hbsIcoN07LrO91x3HjztdiydR3iODLvorU1ld11q4gTTqve9SXD9e47VjyXo8Cazddwwe8T/jpVzHQFuZ5NX/VPFZCEh4N2WWiUJxuSZ0nzPdHaNVAVRV7pvTJKAWGfF5PEoUefhZnzluH+h7bhnuXr0IgkXvLip+PVr34RXXDh+bRt2y7avGUr4igGs4bSClISbrvtTmzatA9KE269dQU++qHPYvWah9Fo1JF3XKYomjwVOaqqOa9ZK1zOO+fjGFGWwc5/YfZ7KK2Q9BKa1T8bWZZhvDWGIAzKGbIgpFkP8+Ysxr/88xewZOkRiON+nHPWedi0aTM2b12DWlwnIkO56++fhQ/8zUcwc+Zs6iY9Ovbo47Bq9Wrs3LUVYRgAIJqcbOHi570SL7nktQhEHw477Djcc98t6EyOIrRe+L7mDLzpz96PC5/+Ihx15MlYvfpBJL02orAGEGGgORuveMGbcP7Tnod9+/djZGQfpAxAAsg0MG/mUiyevwytiUnEYYxGvU6hjAqnEBEhCGs49tCTUa/HeGDdcuzfvxOBDK3GgvNRBWVK4wUX/jne/NL3YOeeHdi1fwtEEGBodB8e3rgck91RkwEhIkgKrBtHFjoFY9l0xKYAFKfo9FooGATVhZnKAjoQgRUd5gLWXFDpZ3gT6FHOveU66lk9p7iu4PUFyoMZe4GB7NI2p/h5c1iQzvXAnSxLryVSxgaolNJgRaQUs1B5AZAkQucEwFwDYDZ/wURCGxKg1GYLCRwNwNhT3frnJ8oG+Mc4/fOj5CDbP1+SZ4ZNZw30G0227f8I3j3XGQAEQKjZ2SNc8Imj6C8H3/mkqSIGy0/cZQse7JLkc8EfW0UyOacfP3WOH+nt4or9TeWhI/b4pQm1Wh8ylRYFQS5Y1pnGK1/8NsycMRd//7E3g4mhyarftUIc9+GTH/oiRsf24q3ve31poyKDvlRaQWUKWZaBhLZoUQKjtP94ynmndtI245QcfS+zSSOcmJjAK/7kTfib9/01Pvv5z+Lnv/4B+poNA6TJc2egIEmir0nQXDEaWfseG7Y7CRGaZ1TE9dryhMtvYa7EPBZiPM0FSc/BD+fvU8WGWWzmPnWwIt70Triuj8mBqfA0tpgqmhmVYJ8icIgoH5ckaQ/gEIcdfQrmLzoGcS3CyMgoFsyJ8KxnngqlBZIkw9PPPRaLF38EL3vJmzG0fw+ENBuBlCGINH7y05/gpz/9KcDMcRygXjOuDBIE6+tECdxzFl1N/myf83GJKNkY+ftoDb3l2yZKQbX9MiawVilFUY3f87YP4Nzzz8fo2Ci+/d1Lcf2NV6Jer9tRk0A36+DwQ4/BnNmzMT46hlQTorCBE44/GbfdcaXja5GkoZEkKcJAoh6FUCpDL+maDgCIYG2JrBlZDyaXoJtCZcYBIWUIUgoz+udg0aJDoTjDzJmzMTgwG+3WKKQI0Ol2sOyY43DUkacCSuC4o8/E5q2rEIUxkjShebMW8Wte9HbMnNGH31z9faxZ/yCCIGYCkVIagYjRS9vodMbw/cu/hHq9gf3Du9Go90ErBSkCJGlqrL8ig5CCJiZGeXh0GEpphLKGfUPbcNmOVQCBQlnLhZNM0i8yGRrdpItABhAkweaeh4CEkMJ+zObPSsupqISSmWtSUEniM7EQ5sijNZPny2cuXBrOrVYJ5aoIBvMIdIKLyvYbTFxmYhTj0Mr03wOBuYVF8SuraMvKUjaKmJIkBpBWkmeJgQkvGtt0miU/givuqegG0KMVIU82COhxjADyDkA1FEhbF4AWZRYAF0FAyIAgyAiQRQcAKg8DghCKBAUiVCrJ6vUZpwsZncowHQBU6XyVERS7Weyuop+pUr2UE2L22tU+1a8YYZlwD8f2Tq4Iusz5tn3XXJDY7XZx4jFn48Mf/ARWPLgCw6P7EQSywIiCGBs2rcedy3+LiU5+wjcoXikkFBT2HxjBHffdjt37thpLHyvO3RC1sA8ffNencPop5+Kue28GswLl7gKnnSHIpzjzNPYbt6OSKYWZs+bSokVLcMddt2HHzq0FkcwP5jFwYra+cq+9ASBLMzRrMyhJexAy8GxNpWWv3MKp0oUhNqlm7Dg42Es9qIKoqcISosrs3gHpFaMDMW24iTcDdQRuzm+omPO7JiYhimegVIZ6YxAf+shH8OevfTl27x9DJ9EYPbADL33hOVh66CGYbCUIpEC73cWs2YO4796VePihh1Crx85zEqjXY4QRcRwHlsqofScrCutU1dzo5Dbkt0bBfjd68+L0RWDO0JoYx+RkGwRCHNfgOiNJgCYmxvHaV/8FveWtbwZRDXPmHoQzTz8Xd95xG4aG9iKMIouKNRG4z37mxZgzbwZqsZnD/+DHl2LH7k2IwshmUwTodNsY2j+EJUuPQJpm+MWvf4Y77rkRQRjCaBYZQkjs3bsTMoiRqS5+c/UPsXnLStRqDUgSiKMGur0e0kxhxsxB3HH3zVi//iHEUWTtmYRur4tmfQYmWhNYvuJG9HptREEdAgE3GwM46ogTUKvVsHnrOoyOjiCOasgyhSMOPYP+5HlvA2mBffu2QukEk51xxGFcwHOUVlg8/xi88BlvhBASu/dvwa59W+ieh26h/SM7KBABEYiiIMwz+yCFYCJhY5hFQTqsRX047bDzoDKNid6YcRM5jftC8JhfBMJ2rexaJLx2eumsMPTDrkkbDAKvD+ZCmLgK9HPHYOSzMUqXFVcLAIcKTqUgmLgCEmL/scuDY1up9OqM1aSxk1HGxIooVFprJtJFXa5UykSkzclfawMBcl0A7ghgigPgseTjPFqH/P9aFwAeh8bgD+g05H7NR84KsA4BIASyLOM0nab6cFSq5FiJNLOTcVF+lholSts3/DHg7/PTBt4UCWrMEKTzo5OzBxJIEnq9hEgYApiGsvpdDRkG2HNgJ37yqx9gaOwAZBAW3QFm2EVig8W8RsX7YNqtxkJ03c2/hCCBWi22eelORLAgDA7ORsaqLFhyHz2zzSDnYtZpTozCFw1SyfHO37lGvY67770Jy++7DZozxLVaAVlht5vgyNy5csKc7LTx9HOeh7/5qw/gBz/5Fn766x+hUa+BobyUP3ZFhlwtRbjiFS9PN8SOspg9Qq7T+eBptUHl6aZc+gS5iBTy9SCOaozgfm9V1ASLZyMSgjA52cNznv9cvPa1z4bKgLsfmo/1G+/Czi0rMTZ2DgJhvOhpJs0pTQNj4xNO77T8mTpTZWcpH3k4RyfyZsFUihINL8YPwbAEterql2UZlALOO+fZmDt7DtZuWIcNG9ei3oiN2p61YQ6EIU4+6QyMDikkWYZ0ooeBwT4cc8yxWL32AdQaNTAzojjCnj3b8Ll//wRe97o3IYwC/PwXv8Ty+29BvVEvLIjMGrWogbvvvQ1r169FGIcYGz9AYRiwbaSwAFEtrqHdncB3fvwfCGQE5gyNehMCAWQgIUSISAZYfu9NePChu6GVQi2qWfR2akOQRnHZtT9AICUAhUZtwFhyY6Kkl/KNN12BuBZi957taNb7wKRJSImZM+Zh4UHLMHnEqXh4ze0IAnONZFpBUAgpgV7SxsHzD8Oxh5+FRPVw/+pbIQUhSSfL7iNb85ogq7wxYyulFIIgRiAk2r1JHHPo8Xjvn38Kv77lu/ify/4NjbgGlSkfqVtEczNUpiA4gAgkhDSAKDix3UQMIQJkKsPRi05Bf30A92+4HUXEGj/CDMBPXyuttTxVQzUVMZOD0kQZFCh4quq/YApQEY7OJSCIHzl35hF/XzjMiIgHHw34+9j5/E8JCyAAnhIVIn6P0cCUDd9s6v6HZFs07Af6wtoDwciIIcBACE2Gql16VeB44nPVtTPnLS4id6xEDhSIK4hWchkyhaCGKpQy56L3jE+CCFmmcdRhJ2J8fBS7D+yAoRxrMASCQOLAyG5cce0vUK+bDHHOW+/2mo3Det7hNA/IoqyONaNeqwMgs/lbOTTbM/d46wA+8M9vhlIJUtVFKEOvks+UQhTW0d+YiaGRvZBBYO4nAY9vzLk6OBfyMBBH0tjIEFgJRuFMMLGtSmGyM4koDBFGoZMZXm40MgwoZUaGwD1WA85Ax4U4kQsDYhPFSpXgHZDO2+wOLI5KzUXew2FjDfNACS50iHy0GTvCQ09cCnhiPxcrzSyIipCbQgtAMjAJeIcdfSpSzMA116+CCARuufk27N26Blnaxm9+fRVe8uLnYvasGpRO0GzUcd119+Le5fdyo1k3Xm8qsbQu1IidQEKy7WJ/9AGHg2DUM1mWEREhlBEzw3c+AFA6g5ARPvyPn8AlFz8bMgRaEz18+tOfwy9+8200ajWzLBNBqQzbd2zFBeefjZFRIIxCCFLYum0rRAAonbKAgFagKIpw+9034r4Vd0MEEpPtMURRUGh3wHkWE6NWq6HbG0e3B0RhZCtsN76XIIMQIsxtg3UQEwIRQsoQgQwRiMCIOTUhkJGJ+bXFSyxrOOvUiyBkhBUP3YIs7ZjvkSEIAhee/xxqDAzwtdddjoBCQGhSGpg74xBs37YBP/vVVzDS2odarQkCkOkEzVoTFz/9T5ElCr+64b+xZsNdaE+OY+/wFis+NFkeSiuL/DabvdFLmrTBZm0GFs5Zgp1DW9BJJhEEATbufBj/9YtPYNPO1QgCAc0MAWknndrZegW66SQOP/gkvPVl78fPbvg27lt3K6IghNIOvdTea71eBxed8Qocuvh4rPzKCu6lk0QiLDt6mj3dAVOFmprbZJ0RbBFZ7hYB5cit+E3JLeFyJOcBukqUlLUYeq3xrDxu0DQHSbsAdAGIYv8B+gFMosgh96yAj6r4fzI2fPpd+gP5JLUa6DH8fpo8gCVUMgCUcGf6ZgQQivJ7guJ7g4CJKCADBhICYCGlGQlICIIgmWVd1d838wwpo1M0W14t+4pwnkYGU2zq5Jz+fbKoL4p2CoKy2HXgMeSOtp1IV/s9aZrRxc9+FSbbE9i5ayuiMCya4pQnl8WRuZm09rQEuVIYkEQkSBSxpE66nM7TyRyBn228SyJkqgOGmT+WqlrztodBHe9+6z/g9a9+OzZu3Yjt2zeY9qwruMmFbiScPHkfvFMe7s1CqlkhEDHOPPkCgAWNjh8oYUH2tYVhjXbs2IYrr7kSq9euQByGDk8hl4UQ+ag+p6lA7AB1qGoH9HJ4nZhTLmbc5WHcV+kLZ1enapEH7/VjSufBlgf56d+MV4rESqtoJ601EA1i6RGnYnS0hTvuegB33bkc+3ZvBnOKMAiwdcsWPPzwWsyeNQuTE5P45a9u5E/8y2fR7rQQBEEltQ2ofv5lu9YRThYXsCCCJCEkqUxTa6JNgQygNaHb6SGKw2JkZSyKwMRECy94/ivwrne9CRPjHXQ6hv54wgkn4pqrr8J4a8SI5ex/Nm3ZgoULlmDevLnQUPjeD7+Dq6/5JeJa6LAxzL+DKCBNGZgzK3Cs+PohLO7XiEullB5MJvftSzLOA0kBTAwxI5QhgjBGICIEQQTFjCOWHY8Lz30OJts9tFvjCGQAxRpzZi3C2Sc/GwfNWoKx8RH02uPoq81APe5DLajhyMOPxPy5c7Frx3boREMEkmY05+KFz3gV4jDG2vUrIBgIgxqiwNgvG7Umzjz1OWg0ZmPthvvQS0YxPLobadpBGJgQo0xlRgtCjEwlmDdzCZ55+iuQphr7R/fgjOMvxDve8DfYuXsrNm9bjzAM0e5OYN3mFZhoHbAOoUIT46jyBZEQpFlTsz6Ljlp6Mq3d8SAODO+GDVjxrxtWICmwacca3LP6Joy295VumzJbfOpg3rPGOsJAtzgmZ6pPjtmZqShkXWEwOfeuB+gq9CgkALQVJ9dQyi2SxMwmC4BIaK1ZE0mGDW9SyrT9hdCqhAARt1qTulecHt0goJiB4cfrqCM8ydCg4CmyIjxOe6GiMhNAP8LXt0FUZ0/sN10FFuYFK+kp5D4ucu8c/RbZCC7yPK3+JIpsHnkp7mKqIILzroJmB7FJlhuQp+Pp4lIiIaC1hpTAd370JYCAer3u+F3LlmyWZRVwSg47FT7Jp2hJa6c2KdvYrEueQf5wQoQej5vtIqpZUxBEWHDwMp49+yDUmn3m+duWK1ERfG+V6nlBossAHM494PkpwpzKWxMtvOSSl+Ez//IPuPq6O/A3f/cuK0wUnt1QSIlebwyBjRouCwzzdZ1eu6AieglsbL8mTzb3xhRU0unI8WmQa4Bwnn9eFxSPgQK6VGLDucQqWzQzHMdcNbs8XyhFdTUQAgzmIG7SW97yBpxz9glodxJcfuUduP322xGGQJYqJEkPYRTihhtuxPXX34QwkDw5OY5Go44ojKBUVqbosWsfJT9jgSsJjzmYhQEhCKnK0GwO4J1/+W6cedaZ0ErjisuvwI9++n2IQNt8CMOE15px5NFHQilASIJEHe12B7V6AwfNX4hdu7chjqU5Scc1DA3twN/+/bux5JBDkaQJduzYzFEs4W8ntmDMUs4T/AyKWBinq3agNAywJrBky+UQ3sZDkJAigJTmH5Up9NUHoLVCppICChQFdZx56vlYsnAZJDdw3YFhyFAgDGKMT+zHTXf+EjIMsXrdPdCcAmPmjlNaYd2P70cQRUjTLiQiaFaoR3244/4ZNiehjnrUhzCMcdGFF2P3nt248rc/xS8vvxQyCNHLOqhF/YaAwAQNQCuNJYtPRBjGeHjDrUiTLubOXISzTrgIDMK2fWuxZed6/OKqH2Hb7h0IwhBKKwiSaNb782RFBwVmugBa62J0GYd17DqwEZ++9H2QUUBhELJhPzhCPTZ9IgHC/okd4DFl8cRkYWjC6yxNj/RBwW7gQtSrqykg5WyWaUoqKlfgxgw/mMtdJoV1S1d2weoeQtONk6dGv1b3nQ1ua+TJCvx53D8neIp9iY+zKND0yDnMDdtKLkFB040O0pQ4h3FozVqwnr4MI2fhdkx87GKA8/Zu1SNbtLJFpTWty5ZwDuIQBKUUpWmGWi3mfChJINNa1AxJGlQIs+wqTb66vdQpcI5FJQ+naRrr7OWk5FoGW/jkmz8zfKsDylS93AIpBXGrPYRP/vvf0oyBWVi1YQUajaYJDRLFx0REEhkzJIilkDAcGl0q5StSeGIgimJs3bUZt9/zMO5b+QBIEgkRcr4YkIUGsc7soUU5XQcrmMo0li44HAeG92OyO+ZqIOxsVDvjey4XF1fjXNADye9eOA4Qn0tHRYRuefbQFobjC55cXW6urqcclex9sWJ3TNTtKfrYP74Tb3rDC9HtmS876/Rj8K737cS99z6AUErO0oS0UmjU65ymPWjdRf9AE2CTE+D5uovwJrK++wxZmkIKARmEdirk2BftmEPpDEoxPvQPH8ZLX34BhofMO3f2046lqFbDV7/2ee4faEBbfUAQCKxe9RAazdcgTYFet4v+/gi79wxj645tCOOwLBKZ7eelsWnLKggSaDRqMDIRL3fSE9cWFEliFg7V07SChHPel9Z2igJmJMgo/aPAdBAOP/xkPOv8SzAyOoqrr/8Z2p0x06EgwpYtWxFwHStW3o2h1g4kqoPx9jDanRHct/ZqQ+kTwjyu7SwU9lUr/dA6g9IZtFZ4YMPNiKMa+uoz0d+YiYHmbKxYNRusJBr1PnR7LXBPI47rkBRgoDkXnd4ERif24dDFx+O55/4ZJrvj2LZnDZJ0Ept3rcSVt34P2/dtQhxFGJ8YwtU3/wJCEiIZIuOkyMDIg4mYldX+ZFBaGS6IXec0M8IgKt57rXX+5nKeDAQui9dQhIAzLjTBRxogadv5ZTGfhx6VzbrSam2mbuRIZHJ9FhM767P9QsdwWEG5+oEe9rEJDNJEQj2eEXWZBWCrjwFgcBwYm1IQPKr9jx+HPuCPOip4IkYAj1Wx+Bh8/9XHcx0AeQGgBQCbBRCVzH8Exd8FAUTpApCEiIW0GVphKIRkyFRlaV/f4MlChKdr1opAoloyUH59F9te2XrnioY7DyThaU9Pld/bj9S07xRmzZqLY48+Hrt27yZhNxulVOGPh+P59qKEXZsZW3e/KDcyYdPEbEuMpRQQUha2LvL82+ztwmzLntxzjUrCGGuGFMDYxDDt3b8dcRQVmeou0CVLM/Q1BiBIopt0rcWomtjl+usIURDhwIE9uPq6a/HgQ/chCAWTAxIqInhNleTZ8YQUmGxP4JQTTsePf/BNDA7OwbXXXo96HJXI2Rw+RF6SiBPBQ9N4las0DS5zQ6iq5LftZ5cHQOzoEOD9HsVIIv/pZhPzOlRgaEVYuuwo+tA/vo3DMKTWZIbxVorZs2J0Ol1cddVvOZT22mENpbNStKfLC08UC60uxz2S0J5sAyzQ1+xDmmm0JiYQRmGJly5kNoTW5AROPfl0/PX73oXx0QRpqpEkGTINHLL0EFz+myuo1+uQCEycdBRF2LR5M/qbs3DiiScijgO0Jifx2X/7DO6//y406g24sMx8pCWl07LPUbvk5G54IxYqef2WGZGPrIiIyFIpDQzHRBJnvcQK5EJEQQ1RWAODcMapF+CIQ49Bsz4Te3bvxsT4MMIoQrvXwso1t+Lmey7DgxtvxnBrF8Ynh9BJJqB0BikFgiBEIM0YQYrQQI0Macz4761zRhBBSokgkAAxelkHE90R7B/bhfvX3oaHN92Bid4BABpxVEMoIxxy8OF47avfjonxFrZvXQcSQLvXxv2r7sD+4a0IgwgaGXbuXY9e1iIpQhAxglCYLhoYWmdFl4/ytr9N7lw05wgce+gZGJkYRsapn65RwTnnDn5BAQkSVMYrl8kObkhPlvXAYMqRySXsJ6+nHR8UORFEDmmTnCLR1QMUbF8iJ9uDp+YNFLcUCQATSvWuYtZdO5nVRKyEEErrPP7XsABMFoDQRJEFAZkRQI1SHu957X82IKCxP4at/gmPFX4qOgCP5Y2odAGmywMYgLFpCJvQ1AZQY4Cp2wXiuGv7/ZU+kf/jVdkZL094uRp6Sma15+Mvq1QXIOR1A+zf5Jv6FIgKW7a+DNHsGygiaTWrIqY7t4IJYfLKjbJZErMyajp7wlI6Q6/TA5FEHMcIg1LYBCIISUjsYhfHUTnqc9r+xe3NPpGDigh0URxZjRWfEAYRR2GNyrlr+T52u10cc+QJeP97P4TWZAf/8pkPYWhoB4IwcGJxq3kDppUbhgGYM4ShsAtWXgeROa0wU5ImiMKo1E2whlZmaxsa3o+7716NTVt3wMTLkwcUyVs17OYt+Hq9fNFhl8rIrMvnzTYwFN6A39Eo2zIsj7klHymduwGEl8cGk1qRA5GERUmTxMLDT8ehhy7jNFUASZaSSQqGUubZZ1kCpcm2dXWhCSkFcZZvX6hNqUACt9ttnHfeRXjLW1+HRYsOwuhoC5f9+kr64Y9+AOaMczsY2xmUyjLMmzsfUU0iyxIIDpCmGt1uhlq9gb6BQUx2xiFJOm3cDB//5Mfxq99cgYMOnoe1a9Zg46a1aPY3S8mmk7vATiQv5fyKYjxCU2XUboGcayaELBIcy8JMQKsMM/rn4bxzLoZmxp133wCVdSFFBJLA6rUPYP7seRgbn8TuA5vRSkYwMrQbrfYQUtUDgSFlbAA7xmFcKObze8t0CbXpilVSK0sdMBVjvRy+Q4KAAMiyBMMTOzEysRNx0MBgYza6vRauu/6X2LZzC+r1BkbHD2DFylugdA+1oIaMM9SCBgZmzsZYawiZTihjsGINVqbzoqVCYNeSJEsKeyCzpuMOP5svOuvF2P+Tj2Hzngcgg4i1yhnUbF1ArnBaWIFnAIGAmDMuOphcJmAqMBbOPATtbpvHusM2iEl76anMmtnN3oZv+y0E18x+UBGXc/4SKe12E5xMNNt/NIVFblEofDtsI9geoTPNlQOpyZ4ZHCQeG5uCAX6iiLr8x9r8n4osAHp8b0ieBVC1ZzARTTBzc9rvrdWqSbd5EcCo5sDlLe9iWsvsxbcyo9KShZNINnUZKnTbHueHfWiOo2YNggB79+7A9u2bUK83oLUmdpXfnDPWzQyyHjXQ6rQQBFSkrwFAHNXx+pe+E4ODM3HpT76GJJm0onkGCXCaZjj+6JNQb9Rxz/13OvPeHB7EZQod54w3uwlVKQe59avojpT2HXeO3Es6OPrIE3HosiOQpqAFCxbyrl3rEAQDXglY5N+VAHU2UCAqgCRc2pHBrJGmCnNnzcdYq2X8zmQCZzRniKMAm7auxRve+nqQ0KjXI/P6bNCLEAICZuHKdFaeGorQojzL3GolnJZiQSPLT/d2ySArAuAppl+27gUNDy9A/qLlkc7sc5VSQitGqgIsOfxkLF52JGqNBlat342LFsyGaBAPNGPKFPjKy28kIRhacxHPnP+83NOt7djJiPp0UWy1Jidx0bMuwde//imEkUS7DSxcCHr6uUfi4AWz8bGP/yv1NWPWXPD8UavFWLtuLTrtDpp9IVqtFEpp9PXV8fDKVdi3dw/iqAY3d5aERCQY9624DdnyDI16Hf39/Ua1Du07vabiI0y4i80WcHWW5Vgu110KEkIwQNTrdm0HImYhiGTe+meJ51/0Zzj+xKdBSqCvORNXX/tjyCBCJCWGh/fg+z/7CkZbB9DqDCHNetC2tR9RzWHYM6CV4/d1Nnmy1kb4OSAuCoSKQpQLp0ke4CUoQCRNd0BBYaS9HyOTw3h40z0Y7J+JWf3z0BfPxEue9WasWr8C96+5Fc1aHxYvPBKnn3QeVq65F/c/+FsjJs4yXHzKqzF71lz84IYvUk+3EQVNLJx9GO8b3Ykk6yKO67h7zQ1Yt/0B7B7ZjDCMbMgPM7Mb9ZNnPhiNx5zmfHRVF910siAD5q/Fyp6gMoXXPf/deHj9ffjZ7ZeivzHoBIk5EtyqrdYjb7o5ATzVQO4Is9mLZ8/5FdWF2d9/ggCk1CMq6KkaQmfGAODysC/4D1XlP0Htfv7fEAf8+0KAKi4AASATZRCQifyt1VgAtWImYz6QkABQljEFQSStZE1AsZC2vFbKJGIolWX15uApgoIzwUrlEXRFG4tghEJVhBRVn/AUKXeR0OWfTtyXl7O3GSbZgxGGAWmlANLQWpGVsBORJBNYQnjH69+Dd7/1fXjgoQewc/c2iiLD71eZSQn8+/d+lI475ni6bflttG//Lg5sXkAv6WHenAX42N9/Ac98+vNx+923Yu/+HQiDsHhyWiv0uj2kSQqGoZ8Rqq6EcoEuQB4kix5euZHmmxiwc/cOqCTGXcvvwG9vu9wkNqBU+JoNOSBB1spntnEnM95NGzQn2Hang5dc/Gf0uX/7JOYftAC3336XjUfWXus4CNm+DrPpkzBhLUoxJie7yLIehCRPD0FOS9nLdiByZsbkIaMd1T4Vk2Yr7MwH0UWp6PPIfR6+gTQzkZnHK6UR1fvxvOe9AMsOOwyCBJROcdllN6DbzRDXYmzcvJ0+9++X0k2/vQ21WkA600VyrWZNUhCkDEqyW+Xa1WDEcQOf/teP0bx5c2l4qEtagdIkQ5JmWLrscFx/7W8xNLyfAhkQIIiZEYYhDgwPIQpruODCM1BvBGjUQ+zePcIf+9g/Y9eujYijyND9isOb6UxEYYh6rQ7hZDtU7xXrsiiGau79Q/aUbEYlAoIkwcTo5jMrMDPFQQNnnfJMHLLocOzbv9s4hERohH4ixHHHnImDDzoY0Ak2bFiPvXt3IgwDjE3sxd6hTdg/tg2d7jgAXbTvfS6+qBIg3BAbLi8Xgn9UnZonAqYyKdRaVV00tBkdGC0BBUAnmcDwxD6MTu7H5OQE0kxDaY3TTzofF553ER54+D7sPbAV3XQSadYhrTWdcviFdOJRp9Hda25GuzOKeTOX4v1v/jSRlrRm8wqK4xhJ1qGx1j5DmnRyN1B4rssxaKZTDNZm4h/e8HmEUYgHNyxHFMbE2uEJcFnYrN+2Gpv2roXi1IwzCzeVl55J/lpLpaGmsuZ6jtuiO0teF87J3Cos3UbvRAKgSaWya5lV19gnzQiAiLQRHJEuRwCh/b1UREqXKOCUx+vE6OUo4EibEcDw492c+akQCj7VIwA8NgfA1A6A+f04gKYDAuqwGQPA92A54g3HBcCCHaI9+72CAghDfjeKHAY+eQ4CR++di6Uclryv5ra6WdsyzGN2tUWRxmEd3V4XYVTalQQxBvpnIQga0NDQOjOndM0Iwwh79u+kT375YwhEiI1b1yCKI2ilTKWuNSYmJ7Bp01YkSYLd+3cAZE6KpppXkCLGm17zDhy8YDG++b3PY/+BXZaR7px0nIQ9EE1vccvnicyQMsT4xBD+85sfAwlCHIckhCwniVZNzprRTbsIQ0Mry4VjJTVRF0ru/Iaef9DBOHTpLCxZcihI+pqMPLgZLKyTwbRoBQlkWYaDD16Et7z+jbjj7uW47IqfISreZ+Ek9HFxqqxOkDiH+rADLqFyOupuVgw3mKTin8/VyIXb3wj+hBBIky6afbPwuX//JD393JM4TVP85oo78LkvfhsSCp/7j/9BKIGkN8lKpVSrx0jTBEKYAinppejr64NSjE63g3otLFIA3QAfrRhz58ykRYtmI0k0pIzsswzQ7mSo1QawbNmh2LhxjUm1Yw3YLKlGo4avfPWrePih1Xj608/BgQOjuOzyy7Bl6xrUGw1kKnOiZ/3jvGJlLKkQZQwyu2M0qlxqvmVRkLQxwNaHD9+9oJTGK176Vpz3tGeDQTj4+sNw2ZXfRRBEZi4fCtx06+Xo9XrodDtYvuJmTPYOYPeBA2h1h6E4sxtuPnJyDaaikoEAxxJX7kqcG0Typ+UK1yo6EKogcs3D6JJlwAxtRcTERq3PQqOn2rhl5a/RV5+BWc352LlvHgY3zMC6LStwYHQLAoogqY4oBG5Y8SNc/8BP0WqPohkPotUZwU+v+i72j+5EHNesPkRAyBiZSmyXz7y4Xq8LIpMEmL84SQFa3XFcesWXMNTaBSkcBDixV1gLktg1sgWCBILiGnODx6hqhimKrbIwYk+2U775onRHOfeqpy9mnvacqZjFI2+47jGu57T3maaLo3+UDsAf+8T/ez9e8L8gpegxzEXcOGCUSToYsMVaZZWuuXM2JkSFIYNCS71GyDlQ3q8nc151jp7kakPXNZyyU+fDs9Pki1mROO/EnVI+KqDALoQapAXStIcXPPNVeMnzX4PPf/2TeHjDvWjUm7YprvFv//UvqMd92D+yE7VGw7bJ7QRZM//21muIAMSx4bjDnqKFEBgd24cPf+qd0Fqhk4wjjutFGEyn3caZpz0Db33Tm1GrAavWPYCf/erbqNebJmPAPk7ernRSN3IoHJUnI6N2sF5bCoMYURjnobZFmzYfiSRpD/3NmTjphFOxZesWDI3sg3RO5d5tbz/iZrOBn/zqe7x95wZavWE1M6ewok/HXmxEV0UopN1YW+0uTj7pRH7bOy/GwQuX4rIrfmneI6tQJsdvXAbcCec9KG1KhX3OSYrkomNiP2dR+OE9pTO5PIRckoSQiJhV2oMM++jFr/ozPP28kzAy1KZ6PcS555yAb36ryWMjw6jHhF67hVAAtbiGLDWnqlZ3EosXLcHrXvdqnHbasUjTlG688Q7+n0u/i14vhdFPlaAUIYDJyUm0J7uYM1tAZSk0S2SJBpHGZKuN7Tt3QoaBkQ/aMBUDnWKEgcQNN16Dq665HEKAa3GERsOw691xWZmR5Mxuc5Ole0JmZ+5r32Jyw4TIvqcgane7EEyo1RsIhCje4zRNMHfOwTjppDMwMT4OzQGOPPxUNBtXQKAHIUIEIkSWJXjwobuxd/9WHBjfiU7PnPZJCAidt7I15yxHcs3lLJz8eS4SE528awcoTwWjgvPxhbO+uLn1XJGYwskGc7va+TUuSSKsNaE4w77Wdly//Me468HrMNicBWLCWSdfglNOPAc/u+or2Lb7QVAQohbVbZGucdeD1yEIBeKobuyOnEGztoo/jZyWeeziUzDaGsW+8Z2QQhgsOEtoneHetdchkCHCIDZjEjK9Gyr2R/OM46BmfTHspZZ6FVMFBO5phNiPFi4UNG7oRyUFgLmKBUYJRgOEAAc6AyEg7R/1Hh1EV44BHhPfn36PEz7/v0QCfIwb/SMhgdUj+P/H4esA7A7RBRA7IUGJJgSFjUMwB4TUt25RlR0N8mMlC/spvAqe3YoeFX413PaWMwYgwUmWWLtTCNZ2wAFCFDUgZAyIAEIE5hxgT/u9dALt7jiiKORc0OUGaeRKd4v0LSb6zEAYhEhVC8yMOKoVN41WGcIgxKYt63DVddei2ezH8hV3od5o2iKiEAhSp9u1p2qNWi1mQRKANih1LxqYCw6PGxlrNwBiMikhmjWYJb3vnR/EC//k2bjz7nvxgb9/P5KkVcI9HCJTfrdJIdFuT+CKay7jOA4RBgGUTg3kizUxMbIkQZqlaDQGbPvWENKa9TpuuuUmvPXNEqvWrAIjAVFUKJXzQr4M9yEHaijKWGdHXZT/HbseAnLURw6YxCs42YlytiOKLE1oyREn4eSzL8aCZUvR6qQQQYBGI8TOPS102y1inXLa6wBQJlshzQAQut0OjjnqKHztq5/EoiUHodsB4gh42tOOx7Kli/CBv/2I9cJw8TkJIWh4ZBg/+fHl+PBH3wYQY7KVgUONwYEafvyTa7Bu3Uo06jUzs80ZCoV2RKHRiLhJZhzFmkxRm1sgGewFG5OfHUUFa97ZJHMgQ158wesMU6YyjmSM0086A0IIrFrzkCFDWjiNiOpIkh727tuJow49HkozHnzoTqi0h7BWQyAjCCIo3cOOfauwf3gHFCsHkMmFirycGxfPyunku4pRh2YHhvuhl2RRJxnPkww4o0OGZ7stKKMib6fnNSbbviCVNl4YHslYshfj3f0QLLF3eDuy5CREYYgobEAEIZJeCiZGFDXxiue/Hhu2PoiH1t0JKQ0jIE1TaK1MrohOEYdNevXT344HtzyEX97xNQShsfNqbU72zdqAN/M366kAk8GJE5OXmyGd9yWSdZCS6HK7IHcxnHEV8RRUNhzUuEuvdEU4xbosyCMR5+JMO9EQzBRO4+OvxLoSAREBGU0VAgJTUcDpo1n3/tgEQPrfpgF4NM8/PYolkHwbINkOgCkFjQZgwNL+YLUBNQmwMH8nhQkJIgmYMCBmKYVgwSzCLOOsXu8/SYjgLMAM3W0sTzl38ua0lbQ2doUrldmlE/PqxdbmOfcqxaJ5yzBn9sEYGT0AIgENJikF1m1ehetuuQJ7h7YjiizhD8qukQZWgoJxbtqEeZGhtTaUuErSYPkchOX3l90IY52TaHdbuO2um3Hz7ddjsj1qaHGFgInR6yV02gnn4a/+4gOYMTAf69avgpR5Vc6FvcwTtqFQMjgWnfIkqLVhpb/xte+iuXOaqMX9uPKqyzA+kVPhbItclPTBHAcsJaFWjy10RxfVPpF5rgsOXozTTjkbu/fuA0OZMYD5e06SLu5/4B6MjuxDbANj8nFPphKkiUaWacjABM4UwSfFJSC8rHL73IwRyp3xu6jHYp4pvGtLkMHPEhFUpnDiqefigue9Es3B2eh0MyBL0N8MsWP3fnzxi9/Cti1bAShSKiGGJmZFxquvkfRSfPxjH8AZZx6L/fsnkWWEJNHo9RKcdvoxWPHAeqxZtQZxHLsBPCQDiftXPIjOJHDEEYej2deHpJfiN7++AZ/81CeQJB1z3ZVgBM9fzawLlj88VBOVFtNi73NIh25GeyUfg4qAGYHCNCfMliwR0Xve/lG89nV/hQsufB5mzJiL++69E0FoimbTYgY2blyHyXYLq9aswD333oSDD1qKObMOQas1hKHx3di9byNGW/vsSK5EdVeTLdkNp3Mpm2773kFCu6/P05XYHdLFcpXToHzDKqmgcHPs7TNzXTbeguRQ+cg6ZTIk2LDzAdx271XoJOPoq89ASA08/fRLMNCcidGRITzzaS/CRHsCm7evQRBIJEkP55/8Ehy95DTavHMlSBJlnGHV1gewac/D0EgKD78QAkxkPf7+a9bECLluY0eKgG17LxvHQy/t4YITX4hFs5dizc6HDc2zLI3KrimTM1rFVOyqCxWkijaL2PvUnCtNCEHtNM1uZMomrA0wyzUAAbPWjg0wCIiVUtYKqGD+TUyU8sSE0ECggVCbDzBkYJh/T+sf/7+eBfC72P80ffs/FWbGkoly/lKOBMpZDBO6AEf5nzGFYWHtIGbz+zDkYkhbTmeFExNjL5eqatuLheDSZuXgBNnNxyMUdDywuVkkCfzVG/8R9WYD7/vwG8CcWgWioXD10hYCKW3ghnv6ycUGwgwf7IphimXy2q2u2YAYZegNF6cHx9rGCKSEIA1Gavnmqmh5K1Zo1gfwF295L4444iicefrZeHjNg9i0+QHEcWwES06no+jdFkWIroglTcZsEERoTY7gy1/9LF76ohfjxltu4B27t6AWRzlN0EEJEwQJUha0o7VmrbUfr0wmcGbGwBx84qOfw+lnHY2v/fd38MUvfgHNZgjFmX1cYKC/D1pbi5Z9fKUyzJoxH+95xwexc88ufOPSL0GECrrIPBfFz2FHFFIq/UvbZbmWm9MQCTf6mUBaWxQZI0m6iKMmnvGci/HBD7wZvRTYuL2LyUzgN1ddg3UP3oGJ1gS6nUmEQYCk1zWPY+1+AJD0Ehw0fx5OOeVodLoKcWTAOZqBJJUkBfjMM0/DVVdcCyJZAF4AsCBBzCn+7XP/wT/9ya+wdOliHBgapnXr1oAEIwpjO0rKm92Cyll1PvJxLLL2fWJyx2aaSxEf56Mr8hfrHMsr7KRAOF4JI4Rrd9o4+7TzcdZZF2FsdBwQhDPPvAA3XH8lNm1eiXq9CSKBKIzR7rRx401XQgqBvuZcnHLcs7Bl12ps27MW3WTMxgrLEqFdaRdXBlDe5Ks80ZdFv48nq86imZ1E8dxkTG7XmZ18+7LLRF7HpBqD52WWuGNxkghIgAKBjHrY39qHdtrGjPrBOPKQYzB7xiw8uOYuXPqTf4UmhTCQ6PW6tuOoiURgph524HVgcjukCCFFWLCtut0umNiKTDVy2JLiDBIR3veKj+H2NTfRjff/guu1uiFQFhAwQhTGuHf9bSbYKQqKe9E9UJXBWaVtsgj18aKEi6lRJQBsmghhs9az1kTMqprcQUTE6SPvz758s1W1mG99pM2cn8QNnv432gB/T7ugcvIA/A2//EebNEfWgpmJ40iAFRXUd/N1whQBJjMgZRYACyLYC8/auayWW+e9aydAphTyOOIUZj8LXZSuU2E910qlCMMQAhJKMWcqwU8u/46157QRisCcGhxGvi56gVy0G5jYOVXBiqiImHRxI7AjrWAntaCws4FBLO3htDAcWiCMBmlA5SWMHWdKESJTGfbu24mTTjgKD2/ZguGxIQRhbBcfN9XQKNg1CFCKrQ2qKNwL0h0EoBlRFOKm2y7jG266DCQVajaH3rB6pGUYSKhMIckShFEEYoKxVuvCoVeg+0lACEIYBQgkEMd1uNhEBlOefeCmkEkZIElSLF16BF7+ymdj3YYhfPeH30LSG0VAwgl34jJAzIlqthN1p4VZrs+CRNHizpMBWZCZ24sABx28DGc87SI+4bRTiESIgYEA3XQE9y9fjbtu/S1aY/sgyPjCwzBEFAbQGTyaotZc+J5hZ/sMCSgFlTHSFN71wZ7aylwFAwN17N27Ddt2bEQQBFyv14nZFEb5zNhCihzqIbz0R3YK44IeWITL5AtxketgJuH2e4UtHLrdDpgkmvWm2Wms3ZWEscYFYQgZAoE1BnFmiHr5EVoIYel1ARr1fgTCUO2uufHb2LpnNbTuQcqg6FpQMV/2MyH8iGYvv6vc1qkqTGNUPYpUaRYS3BBIqgjVXG2A00PIuyhFJrnvKfTuZXL7MLJwwbTTSUymG/Hp73wA9aiGIJDoZZPQmjF7xgKQENi5dz2Wr7wSKadMNjyMWIO0RJqlEJE0SGpFePopF2F0YgQrN69AKIMSA84CGoxrV1yBfaM7EYW14hIonEVsOpJj7f1mfGM0ODnyqkBUu5LvqeJJct4GXRZh/AjzZ6tbKSWZBCkFsoxFkQJWcgCYiPRj27JyAJBkFzv4GA++/FRutsGTSCN6gkYNTIODmpxMJ7vB16xVcPpRg5n5pGZTCQAkxmPn4LBKDkQRCZ/HxbL/t3kqoMVRC5A93zDnbWhAsIZGFPXRQbMWY3h8NzLVNWsZMW69+9cgEqjFjRw8xLbkdtjybjVMcEODclz9FKEMzFyWptgOyLbStH0RJVTFEfQVnQoWpdBNQEALzV/62mfp5tuux5qN6zE+doCiMITWaRkkRIxu0kOaZojjBsIwAqByraRzd/onvkajbqHcKIh1XIS0CCRpirkzD6Y5M+dg3aY1yDiDKwwvRUcGWTrRHsfff/iDOOywI3H/iuWo101ymSlGTLHU67UhhLRWSIbWGo1GE6vXPoy/es/fY3R8HL1kAkEQQlshZS9NAA5J65SjUJrWJgV2hm/Ak/lmaWhnDCGDosvCmqE5Q5YqsFboH5yFi1/2Bj7sqBMgiJD0Orz8oT1oTbbo8qvuxNCebXj2M87G0889FXEtwNbN2/Gzn12OjRs3Ia5F4EwBGnazk9i1azfWrN2OZz5jNpKka3j9KQPIoHSMu+5ejiIsk93ZKhcpcjII0BdHtqiwp/1CiS6oTLV0IrLhA21QiWBmiOIeKkNfqPC85xufUimkiHDaSedBBJLWrl+DLO0aeqUtdGr1Bh54+E7ceNOvccGFzwErwtXXXIUt29YZ7oB9zIPmHIZ63IfR8X1I0w52HdiAVnsIQggWRNBspn5wEhEdHWvhPHA9+6Bp2DTVdEfKT6yenN+fedqvYQaL3F7nrVzuqJH9FDxPK6CdEYGbOUH+c6Y8/8BEqkwk+zHW0QhljP7GACRLvPCCP8fRR52AT3zpfSBkaEaD1E5b6GVdaAYWzT8a82YtxMPr74DSCbRmLJi3FP19s7Bmy4MIghBJ0oMQgbUsaty3/rcISCKUATKVEAqSRGCCyVgjEBG0Vnb90GAmhLJuMMmcefRUegQgW3XEWt1uywCg6ZJ9NTOzIJKQMhNaMxFNF/+LCi51uiJgK/+BGzrjSUwCfLI5AI83EZCAMQIGKsILplrNnOiBUJjTf63oAKDGIjDzfwJYIiQpAGHSnwKhhJJCiUCl3bS/f8bJQoSnM2slyK5urvTEafUyANK+lAQu/jdv21FO/xPo9to497Tn4//85T/T/Svvwa69W5F3HKKwZvna5M4YcimCKwtyGXFVbEblkzbULeEcSXQutLbhJ9aCWE5pXaEjOdkF5KJ3DcSl021hzfrV1O1MIAwCcK4Wtjdlr9fDssVH4YKnXYRup4vhkf0IAukull7Ll+0oIlcal4M8YdXeElmW4dClR+Izn/hXet1r/xRSNnDXXbdCSvtmmbk65chiAiEMIoxNjGHjpvUQhaBP24ATjTRJcMShxyIK6xgbH0FgZ/BCSAgpsHHjeuw7sMuMIjRDSPPaTjvt6fShD38UExM92rhhDUVxbChqMkAvTdHrdimIAjtgNAtz0kuRKY0wigEZYs7cxXjuC16B2XOX4fiTz8Wxp50FkoTTT5iDY4+cDyKJ/r4a7d87hD992fl419svweLFC7Bw8UE45+wj8exnn4/7VqzGjm07EUgqQlsAoN2dxK5de3HxJc/B4EAMQoZaTJg5s4Zf/fomfPlLX0EYSSvMZP+E6+RDsKvcdL4iv8YLNRx5HriiECBPie37tKt8hbwK0cgQBDW876/+GW9+y3vxnOdcjMMPPQr33XsPekk3t9xbLQdw34q78MBD9+HmW6/FbbddhyiSCAKDo46COs488U9w0LxlWLv5bmzd/SC6SQtCCDbFS66TEZRvpFwmzHkbSeH1sDMcfpSlm4t0CKq2Mz2WGHuDDSLX1wRP/c7TJ5H6fYSCUeGOn8jBUMMZLZSOAobiDO2khcmkhZ17tmH1+hWY6AwZkaQIMNg3H/V4AJOdCZx85Hl47jkvxANr7kS7OwEhJB5adx+27dmIKIoQyhhL5h+FNEuRZl0IIkQyso4BqxOBgqSA6rJhCvKSLlm83yrTOOeEZ6KXdjHeHkEggzzbpHJQ8XNErE8DUy5qmrrFcM5bJJrMsuQGrdG2mhPFrDMikZk0QNKA1kTESSJ0nhSYo4CFELpVy7RhAAQaaD2lp/nfBzv8v6EAeDQYEB6tADBxwExAkov+CAFIsjV+gwWUMOA3CAGQNHowEWSZzvr6Bk4kCs9g1ooEhIO5KMUiXCnOqMT7erJR9qN9GQwhCFmWYdfu7bRyw31QWcIVs4ETAeyfZBnTsc5zZTK56RSlQA1GTZ5lKXpJgizNjAZHSEdslfc3DAaGqGgQ2Nka+ZGahahPm5s6DCAIxpNceLIFukkPRx1+Ej77iS/g4ksuxsknnonb77gF4xPDkDIsTj35ib34nxweTI5Qzj4LGUi02m1c/LwX4hUvfx51OylmzpqP31z+S2Sqx/Z1US4Wc7MSgkBaOyTn6GCQADqdDi55/qvoc5/5FJ151nm46aZb0em2CiEeEaFeryMKY2hlugVSErqdLs4791n0qle9EOs2bMV9996NRrNJUoaUqgxLD1lGRxx5NLbv2A4pTJu03jcDz7vkT7D00MOwbet2yLCBCy96Ad7y5ldi2WFHYMlhS5AphTiWOGzRAMYnEkoSTVJKHHvEQXjGeUdhvJWg3c6Qpox2O8H8eX1YtmwZfv2r66BVViB/tVaIowAbN27Cvfetxry58xEEArv3HMA3v/lz/tQn/w1p2jHAJMetUYyuptFA55ccY4pLy4uU9r6IhCm6uETG5MFXwtmQytQ3M3LrdFq44NxL8GeveTvGJ1rodrs46ogjsG/ffqxYcSfqtUbhAMn5+QcO7MX4+DCa9SbCsG5Fg9I+F40H1v4W67ffAyKGALg4aebgHXiycUef4HIu8iuWaKoaHd5NXwpC8+6B25kTdlFxA3JtRwXsZUkU75InNHVtxkVenuOWmTLIBjzzsi3d7BisWMNsMXhgYhd2D20BERAEEVKV4fkXvhgXnvUc3PfQcuzdvxkrVt+B8e4QUms5DeMYxKZYDyjGWcc/D920hX1D2yFl4M1RBEkkSY8OXXA0zjzuAmzYutoDYLkmyKHhfWh1x1gIghQ2p1fpAovtsiK8SG/iqUkelTCgUicAwYyOUskNWuu2EfSxYtYZQMqCgKwIUGilEiv8E9oFASWUMnpCA7ECxn8fDsD/79IA/+ARwNQCol7qBLoAIuevImLogC3OksOQWWtiIAODFJwYV5dGWdo72VHTU4n4rNj9hBWgsWaSgeRAhAgowLbd67Bh60pu1Br29KIrfjAu5l0GZC+tOqicGVOVN1aZ9zHKroPWGQYG5+LPXvZWHBgbwk9//t/QOoOQ+cYqQGVSBzPnHmafT+7VP05YCLsLJpV89aTXwwnHn4LFh8zD7t0jOGTRMixYeAi279qEMIydAyWDodhS3Kyqwc7O83yD3GKmFepxhFtvuwU333IBFi1ciJ/+4sdotcfRqMXFm0EkSJCADGTRas+UBtlQHHY2O60YS5cejhkz+zG3u5gGZ8zC6NgBloU7whRtqVIFXTBLgVq9Tpdd/jM8vPIh7N67A41mozgt9vUN0gf//p+x5JAl+Ku/ehs2blqLQEZYsPhwvOoNb8TQgSEMjXYxY9ZsLF62FBu37IMUAkFAHAQCaZZh685JiqMQQgbYu/cADl8ygEwBWSYQBLmDIcRkO8Fhhx+CJUsWYvWqlQijEJqVDQtiNJt9uOP2O3HXncsxZ/YstNttDI8MoV4PEQSBlU2oqatDgfl1uktcjqTK7AMUXIpymwKXxSWKsRnZxxQWDJWpDGFYc+b6JeUOLDB3zgJkaQaVKoAYE+MJosgyLXJQUz5OYY1aLYYQIbQ2zH+7YSBNu7hjxc/RSSYRhTGIifOClXzktOtbKSNk2Q3uY6/YYS/CmaecyL22NPnoWq8TNk0b251YF2uAI3Yj70ziOydcO2GBOC+Fq1xqYHJ5qnXP2PUvjmogELqqg7S9D4IC3HDXlZjVnAOiDESMye4oGlEf5s04BPtHd6Ae9+Oip70Ityy/EkNje3HFrd+C4gTCdqaElAhgEiUVZajFTew6sB37RvcBARcjTkEC2uaiCAa66TiEDCFFAGZwf30QtVqddh/YbjqoSkEIWeClPfGx1yVlR6nJHlnYrrm2ra/crXAa1xoTEDOQTedEn05uwI9DlPfH1AHwk2UDfDxpgPQYuwN2ox+wOGBNgBIA4HcAtAACUZT1AEmzclPZATAdAeYstwMGWnPSbPYfJ4Q8WzMrm4pZRIcWy0EO2rHtfrejVMydrBd3cHAmZgzMQqvdIgKR0oqkkBSHsVXAeZkTThfAGTPkp3PPzuKIrhzITDVcSAqJVnsSL7zkNXjzn78BSw45Fg+tvh87d2xGHMXFaUJI0wbudDplCEmuafDjs0tegAPmgSuW5hLmMjw0jGOPPQmLFy/ATbfcgp/+8tsw96mYIq8SQkKKgMrTjZ/vnFf1gZQ4MLwXV19zNX5z+a/pnuW3Io5CzpnwkgRISCIidNodtDs9KGbIoLQn5byEvJ2/es1K7Nkzjt9c/kusWvUAarW6aQCKgJTSVK83af68hRgZGSGGIiJhuyiMffv3QApCFNXMa7DvZb0xgANDw7j9zluQZgnCsIZ2J8Xe/RPo9DROPO0UnHDSCYjiGlrtBIEUaHdTShVTHMX08MPrsHP7Duw/cADf++5PcMSSeTjiiMXopcqcpqzAKpAMzQK/+OXV2Ltnty16lFeuRlEIQYz25KTx6dfrhVK8gNIQFRp8UTkrOgAbcnMepi5Vedy01ZhQyePX1h4oSGOyPYkgqKG/fxba7R5pre1oyDTeDU+CkKYZnvWs56HRbEKwhFIKP/zJNzE8vAdRVCuYCWbsEkLpDLNnLsaJx12ILE2hsxRKK+w+sAW9tI0wiCv0SlTYy+QVvUSl9sZtyVPlIbho45ODBpvKE5mSC0HVVFAHWVuAp3zoYdned1HIqLiT7DXOTkw1oRLyxZ6BieA0NAqLq+2iGVMx9o3uwvb9m6AoQ14gH7boOLz2pe/C6nUPot0eR6fbxcj4PoxPjiJTXQhpDulCEnTG9OzzXoJ5sxdg8/b1CMMImcrQ7U0i6fUMKlsYkfGRS45Fa3IcqU7tGcmM1gBCFEYIpESrPUGRiNBXH0CSdAqyZZHy6GklXIsGe+TNsgqiVpr2rmdWbZvul9kRgHJQwNp2ANjpAHDRAUhSBoTFALf4UXg39L/p5P9kFwD0O772dxQAvgOgVmOhtRYGzsACCJ1YYEIQ5FHALAAhpNRkM2BJCBLMUiqVZX19g8eTCM5m4wURVWp/uTDAP7V7sZjmRup2ezj++NOwYMFibNq4zkA0OLe8lBl0Dv3E77MW8zthC9NKDnbF4uJ2t9jx2AOGCb7woCOw4uHluPGWy8EqA0mzeEoZQCmNetzAsUcfT+3JDrpJD4GUBihClVMJV1PMqIgELk+Lxgo0Nj6Mm266GTfdfBN+edkP0EvbNtfdRaVqEDGSNEUvySgMQqukz8l42vFBGzV3ICWU6qDdGac4jriIeRUCJKUJJBUBXvWyV+IVL38ZDhwYxs6d2xCEgQMMoSKsKUk7WH7fndi1aztqtpNAdlY5MDgDH/vIR/Gud70VrUlF9963HLVaBCMSCtCoN0AUQMhSQKhUghUP3Iu77roNSinMmbcIUa0Pp51yKs4+9xzUGg00+5rIsgyDjQhHLpmBpQv7sXB+AyMjI/j1T3+NO2+5HvfdcydWLL8He3ZtweJFC3Dh+Sej20msRkGh12P0NSXWrduKr3/9u3YcpL00NNM5yfIQKPsxZcV0ukQWc+XGoymBT+BC/1c5bVJl/FRu/qVwznQlOt0uzj/3Bfjg+z+OV7zitXTqyWdg3Yb1NDy0n/LiiYgQRjUcGNqHHdu3Y97c+RgZHcb/fOfLuPf+m9BoNEwRSWRHABECGUEr4Jgjz8dZJz8bSits2rwC+8Z2IknbkCSnGTQSuDLAIK5YfN2QJ2cLd+2oU4D1lWjbil/POzBwZdmrRk+TY/sTjtWfncLNy+aAY+8FUMEV+MWbE1lWZRGTw67IhaJCEEgSMpWhl3XRU12MT4xiw8bVODC2D2DGgdG96HRbeObpL8WyhUdj046VqNca5vPRTJMTkxhuHUC7N2lP+ub0fvrxZ2NifBTdxIylekkPmcqQJBlOOOoknjEwA/sO7EEUhkjSLiZao5BCkqAA9XoT3aQDAtDXGDR23hyTDFd9CQ/mwJXoSCLRzrL2dRnQFmAmrTMmKFsAKKsBYCGE1iZ5zRYBGUzBIDhJEgBPmAaA/m91AfAfsPn/jmTAqVHAYwD6PE+miQIm2+f3lZvgJAHCsFRyEhGHxpykhXefF6kR5Uk4Py2hPBqX3QGjnK7Vaxjo68NDD90LrTWiOHbYAGWXkdlfBkpLoYAbh13y933BYe4NJksrY/KZ/Kw1ojDGunUP4G//6S+QqR6YU4RhnCOzoVSG/voM/N37P4QzzjgTd95zN330k//AWdoxk0W7QedRwVwS3TywDVdnwcyI4home8N4aPVuxFFk/eM5QlUztAKzQqeT4pgjTqG5cw7Cw2tWoNvtmIhgizbOf37eQmZtcgWkDGwThAv/vZQSrVYHr3n5q/ChD78HvRQ48ugT8Na3vdECjUInfAnQmhAGIWbOrNsI19Kq10u6WHLIUjztvDNQi4FnPfsifP+H34M5/QeQgUSSaMyaOQtCSoyMjkBKhtKMWr2OWn0Qz37hK3HIkkMxOjqOZ5xzKBIVYeuuMWjWmD+zjlOPnY9GLTBssRBYOP9w3HljiBVjI6jFAbIsRaMe4Je/uAwvvOTpOOmkw9DtJtAaaNYlGBL/+ZXvYWx8FP19TaisKDKLGOtibGP9GVSIU33POeXpc/Dny2WR4BR5biFsYVN5PHN+fmQXRiME2u1JHHvUqfjohz8FKepIVYJnPWsRBmfMxl//9VuhVAdCBHY+rVGrRbjtrutw9723gEij05tAs9FXcgCkOfkLEULKGIJCbN+5FsujEKvX34FdQ5sghbG8GX0qe/AOrsDmy5GGfz+SS/KEGytbigRZO+uCoy5nuJoA9/TppFUUgSMOfdI7WTgFvfukhc8fKb5LV5SG7jjToVWQReAWduJKFHcuiCQmFNJSXRYRGhqj3QMY3r4XYRBDsgGTZSpBljFEaEYxgTQjv+MOPRH9zZm4/cHrEYSBJZ/G6I8HMDk5iUQnIEFIkxRjvVHEcR21uM4jY2Po9joAE8WygQWLFmPD1pXMOmMigbHxEQpkaELLohi9rAco68MirrgzbGcG7GdL5C5OCnSARAPEKheZ5QsMUiYS3OsleUoxVxMB+/uBiQm2pNpFBOzgR1Hg07Ta7T+ONbD6s/jJFAHSo7T86XF8n0MDzLsATKgxxQAx5x0AgCgj2Ky5IHBGABDCCOGEAFhIKYg5kInIsmbcfxwJ+TRmrYi4OMKwB42sivZK1KQ54JtNSAPIsrQUB5IffmJmosLp3YkyNa76tpDfBp9WzUplDC85wWFskahaJyABS3Ar89G7nS6OP+ZkvOHP34bJiUksPuQQ3H7n7bR37x4KwsBsIl5Cl9trFHBaGk5gh3MyEoQwDB1MqiMmJIV2p40XPfs19M8f+RQu+ZNLcOThx+Guu+5CkvbshoIpp6LysFJN5zPK/W6nR8+84EI87dxTMDoyAeYIv7n8MrTb4wiDqMyJJ0DpDN1et+iG5BheBkMGEvsP7IdSBI0afePSS7Fn107U601EUQ2ZJpx68qn4zKc/jBe96BJs2rwDO3bvxeLDjsfMeYcgCAdx8lnnodnfBMi8DxkLpJlGo1bD8YfPxuwZNaSZCX3qpQoDfREWLT4Yv/r1dUjTrsE4s8bExAhuu+1+zJgxE3PmzIQgifUbt+IjH/0CfnPZFWg2jMDRndkXM3yuip9cIqSYqt7nygmUCvKa1yAwwzHzuadZAqUUwiCCDMKC+FciKgQ63QSveunrcPppZ2F0dAJgwvhYF7Nnz8f9D9yNHTs2IYpqcBltURyByKCva7VmQa8EEbIsBWC6BZIiyCBGlnWwduOd2LV3ndVslMUMuy4aBx1r2Bn0SBMBXzvmztYrS3flzfFdD+6KPoVF7zcUye0G5ILgymNWMqSnPhGiRz5HUSlyhEM99IWCVOpAnBGH323QZvwijO4kUwl6WQcZ97Bm8z3YsP1BmxnByLIEB89aQgsWLMa6rQ9DEiHNEhy+8GicddIFuP6OK0CCkaYpTjridCyadwh27tuFKAoxMTmOOTMOQpb1qN1rYbQ1hEz1EAU1HLr0eLQmR6G0IpBApzsJsGLCVM40u2/NlI+YBBEmsiy5ljPVtSGXmZEA6YyINBGrlEhDacsEyBMAM/tv4halPLMpdLdLDARcEQXQYzgoPxnjgkeyx/9RRICPxP33sc2/1y9hKCxjAPpLn6bd+LjERnTJjAXsrzCPcMt335zVzKKozC3khB3Rk0uZqpiaIIRErVZDp9tBkqTQvQRSCr/KdzoFZegHlScqF5IPfxDOcIIycqmunUmwM6svhYJl90CzBhl0q+80ABBFETZuXY/7H7gfJ51wIm676w5s3bHVBPYwEwmDU2AoLih3DMd5QM5mQ25iqZNlzg4Ot3yJaaYwa3A+XvOaNyIM6xg+0MKZZ5yJM05/Gq685hfo62twlmXO3eLradxApfxuUkohqof4+W9+gaOPORJLly3Dt777I+zdsxt9fU1vjNPp9FCr1XHk4cdj1+5daLUnEEWxMycFtErxlf/6T3zjm5eChEZffz+EMBazXtbDa1/7Ciw7dCGSHvCKV78KI50YM+bMRppqHHPUTCyeFSLlBDuGR5D2upgzewakDLB/ZAjBsTNYKU3EgGKC1gKjYykGBgbR11fH3r0jkCShWSGOImzfsRXvfd9HsWjBwYhqMXbs2IHR8RE0GzXkQVB+dHpVyMf+JzfNhl/0xYi92Gsq2qbag9Ro1uh02pg1czZqtQZGRseRpD3Eefqks9EKktCkUG8AwTigFKCUAPcy9Lq9wnlR2A/BYK3suMUmOMqc0sg4fNlpYAC792xCFBum/GhrCO3OOKKgBmZVnFzLS9JR1OYafy8zvjyf+4tUmWjnU/cqLXaQc5JnJ9nRibplZ8bvAXzKzgBVWAreUbAIF9J+3ohrN2SuCOAqomYqaYEl3UbnMseie1SOEqnCMbR3vdaFKNhsowGADHG9ZlIsdYK0l0AIiVtXXo2bHswQBoYNABJYv20ltu7eCBkZ8BgEMD45ahDllCFTTBCKR1v70FM9ZJRBZymDCInuYf2WFUU3lpkhjKuFmDOervzS7u7HVdhjrqYoTv9TiH0RgORRTuR9zDQy4ubULLEbzoZHC797sm2A/GQWAI8k+HsCXnj+Rgu2uenOuLoBo+YEAbHztXnXnMl8MApAyCEyMjkBLk2KvNBJYvc+9ed9AmSqXUPPhCRHpOcSwZxNk5yZOsFne/o3JjkPwS5atBhx+RAW87jaEWaViuVyh9badAdGxg7gnz/5ASxdegQ2bF6PXncCgQjArGzfxEizkm6Hczxoo9G0KNjpZmtcOdgIJ/2sbHNKEUHIiFho1OsSTDF0BoyODYEpY1hbYg7sIPucPZQnkZeaprWCFITdu3bgne9+F+r1PvSSLvr6GsVmJKRA0uth0YJD8MlPfRzHHXc4Vq3eiPe974MYHtmHMChtilJK6FCj2zGJiYYSGBq9ARHuu/8BnHv2KWAwduzcAykF2q0JXPLsc/CnrzjXcCYB/PyKCVz6P7+CEKbubI1N4LxT/4Hmzu5Dt5OAIZGkjDDQmJiYwMjIqNlARZntEEcRiAi79+6E1hphKDE40I80Tb10whymwxX4SZmI5gotuexr2bEBkflgucxO8TI3c/CP1inAEn/xpr/Bi17yItQbMbZs2YovfeFLeGjlPQijwBaABEiJRr2BG266Hi972ctx0MFzMD6mEYYCV1x1NTZsXI16rVFsRLlnQDBbJDZBCkFBEEJlGQ479GQ895lvRLvdwdXXX4qJid2YaE1isjNS8gmKk74oYDxcbHNOOVoQnR16IrkT+qobwOknkIvd9abucL1DrqKVig3L0Rfkn5FD/yzb0+bPC2hdThQUVK5JuRtIw1tPHJRZydrgytiueK/KGG0ivyihHC7uFGeuMtKN+jWi6bJLZyZQDBkIqzlSFupDmFBd6J5GIAJL7RRYt3M1BBHCMEKqUoBAI5NDFihkdVHWwJjpFCQEFSi2gswraIra0ssi9GFC5QpqIrilt/7iMXP8iYjLMCBFZmSd0iMk3j7ZRcDv/Jnyj9Ru+H2/hh49EKgcA8QxCzMCyIfoBQtASCm8EUAkYUWAgoQAMeuAWWe1WvMkEsFZRvAB4Ue/sYf9JFTEe2yQpeTYCKdkVRNXxD3lYoNptDkFLp58s0/ZiRS+7chNyfNah2XrMYfU5osNExssaHcc27ZvBHNmley62MiFICRJgkMOOhR/+vK3YtnSo7Fx41oondhgHJdG5kBhyOEHOFqKvIkRBBF1uh3s2bMHhx62FFpn+P4Pv4errv05h2FQQbDmcboA2zREkoETqCPsomg95kKQDAHNGWq1Wo76MCOaQGJsYgKvfOUr8Oa3XIKh/ZM44vDF2LBhB+6//140GsZjnr/uRQuW4lWvfA2OOvJo7Ny1C5m1HUVxHZs278CqVVtxw6334aabbsPoyF406zHe+85XIgoC9BKFKBI4bNk8XHft7di+bQuypI1WaxyNeh3PuOAEKK2RJBq1WGFgsIYv/9cPccstt6JWDwvASX6SzzMRcqCS1ros8FizDUKiqdRxJ3rGgc4Xmv+KzLyQ8xFNoV7kqNnJ1iTe/Mb34V3v/ksIaiAKIxxx1CKcdfZ5uPqqqzA+fgBShsVoKwxDDA8fwD3L74cQEUZHRnDl1ZfjW9/5zwLHi/xM7ljZzMIvIYSkIIhBEJg5awEOWXAUOt1JbNm6AnsObES7O2ZP3Bqmp8J+NB/8DdcJ57DPUVT4BzQV5UPTr6e+MbBMdQRPk3Dm2lws39aBdHtshOrE1kVn8e9UWJGHoAajGNmUjQsqQKeeIJnKeGrv95UfxDwV8FoQPVBto7CL3SkCnqQMKA/CMvdnACmFwTkXz8W5x6nKXPDDj7wX7gqXwVNwzs5zFgDGkyS5BqR7tlzIDAsAyowANNsRgM51AUQ9LoOATBiQbErd7eY44HwlH5vuIPyUo3//H+AAPNKvet4BcIs/ICyCgsjQAqUw4q+0mOb7ceQu25urw3w/TsK2YLk4LbFH8yrxX05XwAsRsVIV8upyb/FhR+EtQKb8qQQU5Zs72bwAuJV4MUYgI3u0Vb8UJmKWrWqcClwrI00V5syaj4/+42dp2WGHsZTArFlz8LVLP4tGw7gI3HWWC/NiaQws8apcthk1I45j3HnPLVjxwL0IpMDw6D7U6yGIQ2itygQ4K2FvTU6iHtWRZRmyXgfNvj53XfEXP5iFxEBDyiAnE4EcY9u2bZicBBYuGsTIiML2HTsQxTXAVIXQWmH2nHn4109/CiefugyNOvCznx+Hj37s8+hr1tHsnwmlGXff/wDAClEcIel10GzWEYYhJicVoihAu5Ogv7+Ggw+eh7Xr1kNIgb5GjB//+DIEgvDylz8H9UYTB4bG8fkvfxff/vYP0Nc04T1eD5JtZLIuT+zMmstZrQM4yRujbpszX9s5F7UyQMrM1aWEyjJKel0TnhPXzJnS5isY3ycV12ma9jBn7kG4+OIXYXQkg9YpgkBg764JzJ41G+df+Dx851tfQGzR1swaSqWI4wgbNjyEj//LCoRhhCTpoFaLIWWYX7dMLuWuOM2ztQcCQRRj1+4NuPqG7yBJW9i68yF0ex27aWgws0nJq4S/lCS8nHXh0gsfuTlZFAxOfgOcrlR5dztxQcxTZvBE8Doz5PBEyKvjqRC8usVFXhDl6B5vDakwicniyEvtkoYbVi+oCDTO87ns+KUiOCwONBYdDEcY7bwm961m+G89TZNG4roi8mOBzlMf2QRTFethsT6yi0+Y6n5yTvRc6dKSr4CEr7Usu2JSAlkGVmSGNUTE0+zRjlykwQY2Y07/ADAykh9MNZWi9SWwaOBHErrz4xDx/dFsgMFTTCd6NJHEo3QSiE2FZsppq67namITMxNS71USkIE5sFHBkMXum8d4cjlf8gYDXD14O19HnubUeRo2trdatXo6VfJ9ulyqjXlKqhiXmeKufsCFtXigoDKetNiO2Z/7udPGfDHodjtYtvRQHHHkYdh/YIgGB/r5zNPPxLe+17TgjnxgIcqcpEJh6553DEin3JBygEsNWvXQ7qZoNhoOmtWJjwVDKYHXv/ZtuOQFz0MvTfC97/0A115zFeqNGrTKfH0iE/IOCSGfl5r4UWagr9nErbfehne8/R/w3Oecixt+ew/uX3Ef+vqa0Np0RXpJF8ccczyOPHIZdu0cx4zBAKeceiIGZs6G1gqdziTSLEUYCQgKAdaIwxDbtm7B/n0jOOao+eh0uhgcrGHz1iE8/PAqSKGQJt3ClveN//4Bfv7zyzFr9iB27tqD3bt3oK9ZA1HgjO51oeWAG3XMPAUCw047tsTts9cNZUcUxZoQSEHtdhdxVMeihQvQSTrYv28/wjBAFIakVGovel2sskppzJgxEzNn9hmGu7VYapZIesDCBYtAdsN2r/MsyxBHEeLI/P847oPWyEN47M0jyiauge6x1gqdXhs1aiAkCZKE/UPbMD6+D2naQ9Hk8+653AAknCk3VyN5KyLJKnabS7ug5jIllPy2P/nburOJThP/xm56oJ/vwflsn2jKMzEFvfYxjOTnDaHys8ntvDm7n86LBF2kV3sBTsXRh9mJMi/XpyqQTKN8LY5OkJjdUmg6vGT5d4W7gLkK78+LCZ6m1vE2dn87zdfHknxc4J54ul3YPAGllLZkIp6Ko59+H8o3fyJizAQwAie8ztUDbMXvUOP/seiBj6mACJ4EAMHvYf1zHydE1QZYfggtZm7aHaNNPgKwjP8FQmLWVKYBsmECuCuFnR361CgPh1fW/eyrSqZEfTlHMHbvCOd07s4VzUUrqkFjKBP84NGuihhfF8zjiJGm6ANQpgnm31cIpCpyGWZGLY6wbuMqrNu4CscfdyyyDHTdLdchUwpRlMd6ltV62bIXJYQcuVgoF6ppZig2c0tTfgcygObMOUCZ5VoCmGi18MKLX4p/+cR7MTYOyAA46pijsGnTVmzZtAphFKHwNpKjdcjjgvP3hM14QzNzEEq67vprcc21VyOOYzQadSjNIGE22SiKsHHjBmzeug2HHnYIogh48O6VaE2MI44DpKmxLZEmU7JoDa0yjI7uwyc+8e/42799CxYvmosVD+7C57/4HWzftRXNWowszYqtplaT2H9gN3bu2AQZCgwONKEVoHUu2CsLNThxysVF5EnRhZ1waz8y2pn1c36UtQx8IsLEZAsXnP9M/OU7/hJLDlmINEtx190r8OUvfhm7dm1DGATEOnUifIE4jml0ZBRjY8NYcshSjE9OgrUEoFCrAevWPmzALkWIVn5S1MiccB1NtpdV0GwEclJ3bhjRWtFA32wsW3Ic79i1Be3uGEAB2p0JylRirIMW78x2ZMDQU7TGzNWQeC7m1OyKJr1Nptxh2eHmc7WT64Zy5vcikx8W66X7ORuiO2bRjByKzEXmgEWROfdzQSflqUUAO+yG8pBPTuhTKesnlz5IZfeCvTGDf5hhrpAjrK6gGJX6cBQfG80+9aBq7eGKS0XDBfdNlfW5JEfiqliY3Eaq/1lMExNQzGMQagrApDM7NCm/04gAI8rn+szsxliwEf3r3GRMU2PsH3Uz5t+xb/7RxwVPVRbA4wAB9Qs/C0ATAKrV8g0+yuOArQZASymltB+iQCSEzMPaQVIIJaQUQZalKq71n0wiPI3Bmiqem7L95tx4IM9E6k3nqGx7eer3ihtg2taHQ/fzfhR7o0z/BiLHOlSBjcBJDaXiRiMvdz0nKjP7YS0AIIMQ3c4k7rrnLuzctQe/uOwXuO6GK0wMrRvuQqVIKU0zCCkNma4oiHT51KjaBeHyVFWxWxEBk5OTeMlLXonTTj0BYyOT6HYzDM6oY8UDq/Dwg/ejXq+Z5y7IbCEiIIMH1dCsIIUoxElEYFuHUK0Wo96oIQzNiVuIsnCQUmJ8bAR33nUvtAbuuGsFvvnN76DbmQAJM2vORyY6TZGkPWRZgkAQtmzdiiuvvAXXXX8Xvv2dn2PDhg2I4xBasU1YNLx+rTJISTCaB6Nuz8FzhDyxsBItWyzEZXCKEGZmqrVJ8JuiHPcPM5RrQlqTLZx95nn46tf+AwsWL4AQEZqNJs44/XAcf+LpuOKKa9HrjbuoHJutEKLdbtPYeAvPeMaFqNdjsA4wMCPGzbfeiW/+91cQhrJiQM+dB5WN1g2rDQIKghAkpE1/DJBmPRx39Hm46JzXUrfbwZadK9FL2uh0x+CovsqNjtjLrvCI8ETOc6FpsgxcWpzPC8gDpqrPuWrvY6pc4250dxE8S76bt/pcqvc32CGEuomA5HT9qlZGeKOUYirpPb9Sf+RZIe2ZRbjMs1y4yO66Ri572B2C+DdxLmZyCjBfKFlWS670qmSgkY9AZ6rYL7kkNjoEB0+6QNM7IXOjKhG1kiy5inXaAUsmUoqIlNbQuQYgSWBn/poNGVBwHgZERJhIUnsALeb/XBYATDYf4KmY+/P/IwXADHr0AiAUJhkwLwBAUgpZ7HBKCC01CZAEpMW9kgSyrFYbOEWI4DSC7YvnqXJuuAT8E3vpEyh36urCUmbbCcrDdlzLHHl8AGsPzAXBOfrT8+H7IT2+K6EsPoqCtpoQ6JEM2Y8mE+5SWtLAgiDERGsc9624B9u2bUAYBKUy2J64pRBIVQ9ZqnDQvAVgBtrttnFHKO3ZEOEHlk4jJHIWOwbStIeZsw7C85/7TBARBgdD9HrA17/+Pxge3gcZBIUdUwgBKQLq9hKkCSMQASYmJiCFgAykM7Aku4HbOGm7kQq7+QCMIJAYGTqA3954M+65+25kWcc4A5SCVqkZPWgF1hm09eyb1nYNzBrDw8MAGGEUGkwpuZEy5nV1Oi3uJQlR8bMr0bxORG7++G7HKEm7aE92UIsbCMIIExOT0KwRhiF0JQ0S7NLkGVmq8ZGPfBTLli7DyEgHRBJaaYyOdnHIwoOwZctu3Lv8dsS1GheWPjJgnSiKsXbdWrpv+QpoLXBgeAg///kv8V9f+TySpG2zBszsuNC55k4Fd6Ev8OxMSZJBWXdKzmUQREiTBN1uivVbV+DA6GZkaccIPu050ajIKjF7Vcmtw9go4FLwUb0+xAeOg4ZKHY9Xczvwo2kOwT6eF+6O5gVtlhu74zgiv3hiN+zGmekwVxDArsDRSXlkVLz83nMTKG4Coy/2YGdub58IXmVA3sGGKyd1V4pJvii17D4SuZRCpkJvUa4FrkuKytMUF6x0+8Rd7ScqoUrVgsbPSAcwwSq5RindNg4kQ//LkwCJNEtJrDUxkdbTFACc1FJGjRg9kSPFKuSmJyUgiH9ffkDwJG/+/ASCDggYQBnQUAdzVvk5UWHuIBIayCifCKXI2MS4C2hWXN50zkneXbDY8UV7ihcu7TwEry0PaDbp0iVjvaAJOicE2xctWm3a+dpKHVxyxwnFDcyOuJBpKqTENJd1EV2crzZcGQN4nhHWCALJ/f0NMjn22p3zg4REpjMM9s/G3/71P+G0009Ga7yF//ji53HjzdegXo9t3gt5bdDSjOtO4sp3Ox+xNPv6cP31l+Ozn12El7z0BdCc4pv/80OsXbcS9UbDUgNtaqAMkSYpzj7zTLz2ta/G4OBsrFjxMP770q9jdGQ/4prxiBNJT6kNMDrtNjQbfn4UhVBaoV6vodGoFxuvVlmxMWVKodvt2ZN3iEa9DiFtNwFAEAgj3Mvyz0Qgz2OZaLUw0OzHgoMOpkxl2LlzJ1qTExjob0Kzk4nG2mljOxmVQqDdbuHggxbhda/7c5x59imI4wBrVm/A9777U9x77z2o12uldbIiZ9JKYe6sOVi67BB0e0AUhqZnpgmZCtDtAUcfdWQxWnCV1kQErRVqcYi7l9+M2++6AUFgxiL9fQMIwtgWPCK/gh00MJdktpxkqRXCsIlnPeslaPbPxK23XIl2exSBDCBFgPGJ/bjnoV9zuzsKlabG763Z6cebE2ReMHrzdmhmEgT4FD7LBIAnUrXpm2DHkEhluuEUsZuLxp6ixihn7p423UnvLf8/V8r0KtvHlv/kqtmncwtw2fn2HABcJjG6IwPOYyG4csJmx/poN3ft9dk9DyVPb5NwPfrko4bLBF944wnyVP6lwJfgmviJ3R7NVIH2dKHp0+4yziVEljxmSAYBgLQUIJlXb1gAEZAYGGClcSs0pnBq3BGA5D+iyO/RCgn+31QAPJYX+ihagK1sxBQuByDfl7Uo1P7ogChi9gbuCYhCHTiXa5YBUhJTlt9fVAWkWkEVey0uH9jjzvTZbyPaFSlHUxE7t3dRvbMDBnJvbCdujapWJPbUwrnX2f35nI8NGFMpfuwUNZwLFMnJQSNPzMhWMVaox/MWtH0/BAm0ez28/a3vwZ/8yTOwZ08HBy2ciXe/+29w/4rlaLVHEQaRY3kU5p6ydkNiN7DEiT+1r1SQBEjji//5b/jBj74PZkarNYZGs+7F1xIJJGmCZcuW4otf/BhmzZ2B4SHgrKcdjTkHzcYH/ub/AFoB1necW5aSNIFWjKOPORYHHXQQdmzfji1btyCOI7BWUKzLBdUSBzvtDgYGZuC0007HwMAgdu/ei3Xr1iNLFaKQrDaioovIybkQ+Iu3vAmXXPJMzJ47G1mqsWXzdnzv+z/FNVddQ7VaxAqqKDYVdLGoC9up6KYJlhxyOL7xjc/jyGMOQbcLBAFw+mlH4OKLn4l3vOODuP7aa9BoNqGyzJGY5vAqI3RUWQeNOtBuazBL06/SRhHdbreh80Gna0kEAaShlOJGvQYNBa0ZjXqDjMMjQ45ipYIezU60NBWwCyEkOkkPT3va8/H8570RWjA0arjmsv8GhQLQQBSF3O22kCZdM6bJ5XjFNUjFsNhT6Rc7jWI7t6ngj3VxFBf2HqwOa/OCnanszDCVjghysdxUCjFdBTuRQ690UwIdEqgbJASbnui26MvHo/KgUckvLJcN8oSP5CGN8/deFwLJnCFg2AKFh8Q8h2JuxkVMeFlvOI4Eqvb13HGnqDih2O//uYwFN+KcCgF0mTBZIsmKhc4TXHvBR+R3d9xpRFUvaBW25giZcZnRRJooLbDxvuivy0RS5x/k4DjxGKYD1j2uU/8T1Q3g/40dAH4cX0d/QERwxSVgDVAMTok4LHZE0q6TgAsqpCebLiIjPdUN+VcWsWsOKAQ6xI5egJ1eQtFerHDGqzcFVfgNZgEhf8bP7Ni/SyENs6fpdRwN5SCQ2QEGVS065J5Cva6iV5RorRCQxCGHLEO3p6HBGB/rYKB/ALNmzcb4xDAoknb+nbdPrNCNBDm0mmmvFLYOioH+PkxOHoAQEs1GHUprv+FIjE67gzPPOguz58zA3j2TUDrEvr0KT3va2TjyqGOwbu1DaPQZ9boQITKteOaMWfT+D7wfz3jGWWjUQ3Q6bXz/e7/GV792KfLogvyAJQQh6Wa46KLn4N3veiMWLl4AQQJKJ7j33pX49Ke+iO07tiEIBJRWlZYoo9dL8Q9/9368+U0XY3wCaLcziJhxwknH4PNn/xM+8fHZ+Pb/fBe1RozMdlvyLgADUNqgdbUC3vPev8KRRx9Ce3a3EIQxS8mYGFMYnFHHP/7T/8Hye5aj3R4vKIFWs80AkQxCjE+08Nvf3oLTzzwc7W0Kva55kQMDZuu44YYbOI4Dq3zXrnWr2OkY2usKgGRRPBZXqaBiBOIBr4QNcSKBwcFZSBONJE1RixpgKLBWkCJEtzeJVnvEw/B6Lj9ocC6czQWuFRcOQUPnyO1ipXBV5jztvNjX77hjdyq6BsIL5vIhQjl8xzHF+l76KQ4EJ4ugkkBIDtOxtPYWJZCXTFh8navg5wpKG+WfFyTRXCPh6g1cVPAU5wF7vRWPt4DSjkxVfoHbfaMpxH6Peuh4iahg/HPVUJ8fJPzHdQFO7HIZqBoOScKdL2CKjwNIPCVN2RUwBcEExiDshk/T7HNbH6vg74+u9n+kX+JJHAE81gwA/t044Ee+Ze2cRpebPTGlpIHM/rkbFES6SEIhtkqxXLUviouJHfY+O7N/hl95lzYju2HrsupnOD5fJlc046SJC6cN7LSEdbmIaJfARzxV0FRpTWrOmVlwHAzs2woL0rCyCUBO/rqdpLnLez5CU1C49dZbEEYC/X0x5s6pY+PGjdi5ewfCKCpEc+XGYWHk9vEECcNQJFFgRLRrYbIZ90EQQ4gAmcqKLHjN2m5ERlzXSxJkGZCkpgiKIkCQRqYUkQjIpjEQiEkpRe99z3vw0peejzRlTLQSBGGMd7/nT/Gc51yEdrtr0KTW8thpd3DSySfi3//9gzjsyEXodlK0211oxXjus0/Bhz/y1xBSIksTa9vTIGYIAK3WBM4+80y8/vUXY3i0g04nLYAo3W4PSZLiL97xOixcvJg6nY5JNrNFk9YMbdGr3W4HBx90MM57+qloTxo3BhERswCjjrGxHhYtWojjjz8B7Xa77E6xIxVlzX3NBn/lK9/Aty69HLV6jP7BCDNmxWBifPJT/4YHHlyOvubAFBU26ZI2yA5QSHs8AnYVq46+QhZsB6PZkIijBpbfey1Wrb4dm7euxB13/AoMBUCjm7QwOTls3Q3s1K6VZcSOpdxKvCxWBeWdpZLAyV6R7/PzMaVQdhn/BD8EzBXiFSqL4rBL06axkHti8KiMnMeUeTwSo3riadTrnjK4pDVyxfWjS4qjG2Tk4oOrRuNiDyZyDgvVxZam2PzcTd4pSAo/SJVv4kLVyJmPFH2CIuiE3LfY/77K++z2Uz0qJvnY61L8yNMcHvP3xqDkIwBIEi4PjaLYRyaouum7MCCg7Fz/Xhs0P4H761OuAeDHYQekR/4+wfkYgLkA/EzzhnVBFGszREqJOSCLDc5bOsWspwj3YVPUFW02tthP8meMAqKIYHXSVb2biqvzeC6BHN6p24nyMmAKXW7sPpHNr7ZtOzavfskBnRQ3vL3QRUV/7Y8bqsIj5BwYdhFk5KGJ7RRQA7VaHZdf+UuEYYRnPutCbN++C//z7a8hSSZRixvlAsO6FCcKglYaQho+uAW5eCTCvE1vUuV8tTahzGw3myRQq8e44fobsPI1r8HhRyxGmmjMnC1w6Tcvw6bNm1BvNIq5ay9NMGfOXJz79NMwOqwAliAIpEkGrYHnX3whfnPZlSW9TBDSTOPFf/I89PeF2L2nAykjW04QDhzo4NTTjscZZ5yKG667Hv0D/YWSn4igU43zzj0LWgNpYtCnhZBUBkh6GWbO7MOpp5+KNWtW0YzBAQNsyZMQ2RSmWms0anX098UgwQXfQDOIWYE1sWZgoL8PSqU+tt6ZWglB6PZa/P6//Tv84Ic/w1FHH01SSNyz/G6sWb2KG42aObl7uhN2nXTIh+RFKHB+7zgUSEECrBhpmiCMYgPNcqAzQRBieHgPvv/Df0MQhFCqhyiqIUl6mGyPQZDyrGRMFcU4O2aWadAtVNjuqGwre2M+TEV3u4NqZ3MtI4IdrQ3KNjmKQKxpwDdTzBzubpZvzeR3UDyKJlUfqrAb5roTdmk3DEc8yJUKhAubI3vOgRJNTDAHl3yTLATExF4npgxFI284n3catJNcyh7Z0PLbqRJm5OkFfN2BY1oq10v7ufqeLFf06tc1U5qdRbtBEpDQNMas4vKP4xhJkjJRTwOScwqgsyrx1ARbyRYExL9jY+c/skDwUXV5wR9BnPdYswEeKxr4d7T83d+X8xr2j6uMqUApZiLWXFHsuL5frra5ylq2KNY9yJ9zwnYzwNmx9Lj3cyGCcYwtVQInW8Eqa5/8VyFuVgPH2GN5u7Qx96Z2RF7FUkJFJChIOO00p9uQe6S1QfF+/4f/jR/8+NvIVBdhKBBHNWjWHikRMAlyWZKhr28QaWrSxGq12OtwEJfpfK6Xia3l33u9dsEOgxD79u3CO975Hvz5n/4pFi9ZiPvuX4Ef/einiKLA2cQkoJQtPCSyjAocqVICWaZN8pwbfMRALa7h4AXzMdYCmAMvsz1REjEDyw5bCnW10WboYkwhEAQR5swZhMk4cihvtpuUKYJWwIzBAWirIXBHOXmxEIQR9uzdi02b9uKoo5ehZwNXWBGyTCMIGJOTXWzcuAlxFE8B0uQtVc0aUkjEcYa77votbr31BsMnqNcMElnradejXA9W2EA9b5m2Go+cyk5QmUIc17Bo4VLs2bcXWdZDGMii4AMxAmnoj1miEMYm4KjdnbD3gCgcEF5BXiBt7CmZp/GJo9LCnuJTL7UCxL6AbEqqHrlJeV4XuZxpsx/VXe0IFqFCVk9TZheQ8zyrLgVRKt/I0fQ4an8CVdCFDrCHeHoF4rR4OzcADdOd6yshRBUhXrGOlK+1KpfyyCqVzgu4QglgxyUBy2ZwdQLuJ+A6osi9u0rVBFXcnuUoiYiZhXupZFNKN6DXywV/yn8Dx92OdPX0/8cceT9xTrzgMSYWPdlPFI8eBuRWXPSY3vQ0NYIpFxJU9ujLS3+KJSs/yTEXH2+uwK9GfbKb5pcX5VSKCalIAHSjf/xAEZ42yNnNbK+kuk3BY1GxYMKdH+ZVc6XFXv5vrn9mJiHICfwyojyUokPNLh2R0exrWIxvn81hdxwVgkAs0eu1MWfWXLztL96Bk08+GZOtCfzPt76Dm266HmEk2SuSHFeFqxRmF6zidL200oijOrZt24APf/RDCIMISmcYGBgwOQfaCB610pBSYseunVi5ci2e99wzsO9AF5xJECkIEeKm396DbncS9bjfWuoEet0exscnzSleaYSQxSQpS00XYnxkopxbOnCoJEuwe/d+xBHQggYJaT8TCc0aKtPQGtizZ7fpjuTvb4GeNf8JggAjo8P4znd+in/97PvR7TLSJEOaCTCnPHNmAz/8wbVYs2Y16o2G+Rwc73v+3uVpjYaO2G9BkdYeqdS0JwEvyc4rHsuKlKEBTUQkkGY9zJmzEO9994dw+BFHYuWqVfjyf34SrfERG1VtyItaZZg39yj098/Cpk13oZd2LLmL/Nm2h+AmL2TKP6CWIzp2OtFcBXywA/Vy7L1FKqTTWihFhXn3wtcDuZHDDB/x60Y1l50DKrkEXLHK0fQ48OLrncAfVO5l1+ZYphg6T9UWBKJSB7iwsZLvUY5IuKSpweUC5htzLhJk79PxlhcvJIWdzbpMRJ1adviNDy8QzYyXuFKekF+kFHRMclgnRRFZVLEBsw4tGI5NeDqT2ebTsm0SJxpJBQiBCbPpexTAx9XWfzxUwCd68y+uUPEEpfbRoxQL9MSJCPMRwCN1ANzf97zXEYaAqfaYfOFHYbwziWfFXFN7gyOy8wL2TKU09WZ1kL7sqnSczZptNcvkLkEMF6nrjTy53Ajym8ifvJrqOy8InPGvozMo55R+WrqbfWBYrNrxzFMxW9VO85WZWbGh+zGUMhkDWtuxR662LxIMgFDW8JF/+hf82Z+9HEuWHI4zzzoF//Ef/4pTTjkdnc6kYfeTD/twW40ey6ACFMpfSa1Ww+BgHxp9IQYG++2mlpm5up2lM2to1cPn/v1zWL16M+bPa2Du3BgzZjTw059djx//+Eeo1yJkShV2OmaFG2+8DfWaEZYpraAUo9vVaNYl9u4bwa233I44Dovv01ohSzOQYFxzzQ1otTJEMUFzBs3m1N7pJGg0Q+zcvgd33HanPYErdjPl8mtCZRrNZh0//MF38ZlP/zdnKXP/YMwzZoY8MNjAFVfcin/5+L8gCK1mw9n489MnO3nvpvw1OgOlFJTWvv0wn78z4xHO2N6m6gqt2p1JnHfuc3HqSWej29I4+aRzcNZZz0S32zGwKCmLTsu8+Udh4SHHo5e0oFSvQLd67ha3W1yMRqZbRh1VuIe+Zl9Q587yMU3wTSXYi1AlTRYuROf4QKWgivz5syeU8zW35d1PzhTbB/7Z7oIjJWSHdFixEbJF67qx3IVokNwuRjnjF54Ci30MuksTJfYn5sLpqMABB6G81tj7KP2uXn6IKiKXvb3ZibZ2nB7eGuled063FVMwzTwFvmQfJWBGDZDCZMR4+4Lb5vfzZeyvwcHq5q/pD2Dh4KkABQVPUOUxpdMyjeqRnsgOQPnhPFIHILZG0ogARgJQSMQBMwkQ98BkjOraOyYU8zXyFyFX0VtUucLxzZKjTmd/hFDc8K48xVUKu9lr7klGO/PAKd039tK7PLSohz8tzsmVjdNnj+c3OTkp8sJZ8BiaXUIZc46rFewlqcJJRxRkkgc7HZx43Ik465zTMXygAxlIDA9nmDOngec+7zl8+x03QQgqNtwypER4ym5/ndYlXpXKm7+EKynv73Mqmco0ojDCunWr8do/exue+7yLMHvuTKxcuYZ/e+ONkBKIojplmbKtbEazr47LLrsMZ55xEl71mudDa0BlxlXVaaf49Cf/A9u2b8HAQBMqS4t3Vyvrm7/7LvzH576Of/ro25EmwGQ7AZgwOFBDL8nwyU98Dvv27UP/QBMqS0q5qONNh41TDULCZz/zafz6V7/Bueedg3q9gVUrV+H2228DSCGKYlPsoGp/Kzd/drjxnhe+QBBXTpvkcffK9pNAkdhmOzgshCQigV6vZ94jJZD2NCbbLSvyMyOenDi5du216D40iVR1IUUEzdqIYUVpI6dSbeCC/Zy2Oor2M6q29UIWLkp3Ccp5BlXa0YV7gtnX9pOP0PWtwMIpRskPo3GyREp5GnvjPk+tTw7ljqvBReyI8nx3Aesp8rdyo3UogeYhyKl5yLL4fQuiK3xyEwm1V4iUo0UCOfySKmERHhDMcxSwY//157Y+zrCSRuAO01jYdbvo0hROhjI+A1OD3RgESBAyW3eZLCCaIgzs5VVEHUBiv64fwORjtf/hf9vGXx0BPJHcYXqCv56m0wCU1Rg/BsIgi9Cr3oLiz9lHgpnwDaZp/PPVN4oLFKcLnyaqpINVUsfIvdHzEBD2vCl28fDSyv0s7imLgvN3NtnOdyyWN0Y5DnAXNjfmWJTs8kIAoL13geCnhAHGQMEsyBNV2eeqVIZavYZanZApQEpC1iXDZAgCM++lEj5TtKuLJPdSOGc2N+06hPyDiueIYGbWhbqBuWwxNOp1tDstfPd7P0SWpZCC0WhEICGhVMZCaDAkKRYG9AmNf/rHj2P5PffjkhdcgGazibXrtvGPfvgLeuCBFWg261BZ5hi7bAhLptFo1vG1r/839u47gNe9/mU4aMHB6HZSPPjgKnzjG9/GvcvvRn9fH7Isc1q6LvrXgbYwob+/iY0bV+Phh+8Da0IUh2j29UFQ5AkuS4Uc+3ZRtxh1RCn+idKxlNlijLy+rGVR2LYqOUVYs9HETbdcgaVLjsHRR5+Ma2+5CrfdegUa9Rq01ob4BwILRrszgl6vDWlHI2SdOGYwQcxTxmB+MAy5rHp2D+nOcVLDJ2o6Hv1iRp635IvZF3l8AY++5/Dw2QnfYnfDqopyyM0MJ29zLFYRoinWW29C4B0AKkTNKa19croHVYWBh2ZyqjwqNltykcHs65/I+Znk2ERFJb2nEEg6vQyvsV+tFSpGMDdsyCdaVHwLDqq4eEfs2K/s1HCV6Gg+cUVaGt0eWemO/Sck5kyYh4zIQOQeOZxuagZA+FSJ+x6Xs+Cx2u/oD5g1PFaRH03/7yXChAEpiwHOBKAFBpTs001hYEBKmn/HklmLWi0WWivJrCVzIJl1gFDKgLUMAim1prjXS7uzZx/8+iCovZ11lhiFmCDP41qF7EzTypgiNZ3m9EHTkQoqFb2rtCUPssmOvYld3LAvCLQbuU8IdBfP6b3DBbjYsQmWhUelecdOvHDlLibklE4xBTtqCHJ1fOvbl+K0047A0P4OwCGHtQDvfOd7cN31V6K/f8DRD+ROLmExvxKZMuhdGQgTwqNN0FCJXHaJY+xFLzsnByJIJ5ucEAgJzZo1Z1CZKhTscKxQ7ry00+5CyABhEGGy3YKUGo16w1OTkENyz1XLJARarRYa9X7MnzcfvaSL7du3gEij2ey3c/ECGMOlcCxf+oyoMh//CPiKprKwc6VPZc+UvSTLvEgln0gJXchiqrHSgmyEsFJotyfBWiMIAtQbfVNSK4kkZSqFUoy+vpmYmDiAOAwRBBFIhghkBCkler0OOp1x56RqigwuM4ica7ecezFN32N0qLrFSX66PqXXCHeIm5xv/tXAnUr7mqoKf0ec66n4q/kBzH6MNvNUt4WnBfI5w+zVdex0RPzjSSGB086nLYS7iFA5kmBvgxfFtLJKLyCX3AMiXfr2qyk98KFpORehjDYu10WnGoNnYfQQZW5n0NwbDp7MV6vwlGKIi+u4/KwYgATRUK/b+lut0/0Aaa05IeKOUtwjkilRpohIJ0mqiERGFKRESSaEVERStWRbYSy3lktdCgGnuAAqPtknRP3/u/ZWfiwH+8eTBfCHfN3vKgDoEYqSR8gCYBqIWTD3yLb4bWBQIAAmKaUpEsACEBJgEUohACalhCBCqJTOarX+U6UMTgdY2ffCaW2xx+qH14akiqV2+s/Cs2J5cVQ0BVfpqu0LCw5XArA9xJi7yzqiJW8AyR76lqzwJqegFScZomk45iWudyoegyrxWg7Gt9KoZ7AdA0zigQdW49BDD0N/fz/2HxjGF770n/jNZb9AvR5PZXAQQYqAmEHtdo+ajUGq15o0PDJKWZZSGEbGOymEgwZ3Rh3kT6rJ0AuJHC47s4bSGZRWZfoeTZdQbVLtwIRaPUYUhQABcRwiDEMoq5wnf4BcaKNz+mG9ViMQY3RsBO32BGq1CGEYeZAXz6LJ07mtHR2IM9t311J2Tk/spVnCIbtZHjx8+Iwb5kyO2J+EQKY0mo1BvPwlb8DzL34lwrCOzVs2QMoSX5xbaQMZkJACvW4LURgCRAijJhr1GdA6RaZSo/1w2tNFW59sd6EY+AlP6z6NUN/YRXPAVB5967D2vZlxlbZJfhpgsVlUV9Ci4CzbzeXobIpmzwu2qV5aZQeu7KTRIynEqBJFVMkeIef7RaWbQ1RN1HOZZ8KH9KDSOSE4OHIu7XdwdRG+v45dX7979/kpfK7koOKndlHqbp7DlF3DPDOnE1i8C8VzpiIkqrColsWEIFArUenVYNW1eghl9d4ZUcZ5QyEIAtZaa2P/0zYPQHAykeQQIGcEkCcQbH8qxH2Pe88O8MTbFvgJEv7R1HxlTW4eM9EAG3jNoxYTeTOYgJCCQFO5XpsRgNsec9uIrh+9XG2Ezx/nakali9N0UwX9E6kbWO2ysMkCQXSuTfBsf9XgE6e9ZVNjyYX8kP+9XNELUMXby84ppfjWwvhbjUJ2g0cqHQl2PMhkJgi1Wg1r163EG97wlzjooIN5dGQIB4Z2o96oF3Q5d/ZMkEizFH19A3j3u9+FZzzrXERhiAcfWI2vfvWbWPnwCjSbTegijWWaMoUf4aLMEbDFUSe3pokylNnOFM3pxZ4mSSNLuEgY8WJ7GRXiQin5zkVcKksBIRFFIWulSCtVeL3LDTTXPrFnwmOexjrlKJ+5GhjhKtVpCvK9KGpctG1x2hLkhb0wMzKVARTir//6o7jwwmdiYjLFBRdeDKIAN9zwUzQafd7zZCgGE4KwRrBY5XPP+VMsWrQMv/r15zExstOOELR3gCwInMX7Sj53lqpHU/LjKZ2qQDB5+sC8q+KzdPzQLS/2tky9L/Xv7Ns4iclrfRcMkGmitr0EO67ED3t8Atdl6XIPXDcQV8YxNOXnFgp41x5HpebA33K5HHUwe9jjElHuFwKlaDAvZNjj97Mn1ih5BV6AkHuOZzdsjXxRdf5dVCKSuVK9mY4KF7ZBKqa0VMqvXB82OS0vf/sR5jCpFABKEu+wV/xuAMA4NPnMf/lYcL9/7FEAP9afE/yO1v3j2dyrLjb6AysXApaQ8V4qml5hOQGgMQ0fgGm618OcUJZJEoKIOTWBdgQoXbE2F2x6h8WNciZOFUuL+zVgj/nnE8RcLGilsnUVutqeNrkiDCw3GsfqRw6k1NuY2bfF5J0A1wpTGUvmo4OSuklgKpU07HYj/j/2/j3etiwv64OfZ6y19j771Kk6Vd1N00A3JdA0CkTkDl5ADQQM8X6JeSOQqHlBg5o38f5qQrygyEXE4KuCmniLwWgABaJyUaOgcm0u0k03pKu7oLq6qqvq3Pfea83xvH/MOcd4fr8596lT9zLJ6U/1qTqXvdeaa84xfuP3e57vkwNAWrSwLHClcw5qHXR8dATogPe8+x0opeD+++83tK/nGQjSAdIWf/JP/Pf49b/hM/D0M6Po7qM+6o34tE//VHz+5/92vOMdP4GTk8sYHQnWNm70w/lWLJ5jFgRas1LArz3dxlhJBWb7CEtqK11rsddsmJtmEfLAM6EeRn39ZLGYHc6z6lPevpiUrlSZCgOlkzyywMs8EYjpKey2UbIvkkHcF7DP3ZXCUnB65xY+5mN+AT7uF3wq3/vepzAMA05OruAX/5LP0j/5J//rhECe2+nF8zAFbjjUiuvXn8STT1zCzZvPABhm4iRBpo21to1/ZgY4ly4G303TXy0maelUWAO7QCsADdf6ePO5zZebwFapRW9/Xv3nVhnM44hU4LQSS0GzG6Fd6t8zRpKwz/bbalssvMk0CW1/NPk87B5mLHrbLH0x2lFs2Zs4twfsLAQli+5G62yFAaNWY88686DpFea4kyl1snfLFsUcm4WYLUgqZAJQnOREQztOyeCRu0IehqMjYL/HwoJ+/QHgKoFr18QVHUBu+/NZWvN6seb6eBFQwHyRaH98Di+SzxVpKF2xP3uyIhCc7updEC/P44Sy2cxPZm8fi24so5nlppRxGT8bUezmtzKDmMXsbGE2a1npnArSGbNqfpeg15/mdLTVLozfFO00YmSMzxhe0CtrRS0BcAECNGI7u9WvF0xO2Bwf2CrVOjrF6wFSxdHREcpmi1qnVzMjuafqnoW4desGPvWTP0X/wed8Bh599A5u3dxjf37A+x6/jTe+8QH857/187E/r73s4Gx/QlJhzy9o02jndsxGXLbU+kzjJqRuZ6IbJ1vqnBWCLp4TVAf7+7XjWqugyXIXZvVJpCSbvWhKwM0AqNbvbYmL3iJXEwSO+0dpVrZ+kho1EKVMWfB0c3uPoi0s2Gy2ODu7w8NeKDhCKcSVK8d45un3o04age6AURv9lFJQuNFms8UP/NA34x9829fi9OyaBMw4ZzXLGia0oS3FzX3XELOupxudKi3ytgE4gn1hDAAKtnS16+IqfI/H7ZZJzS9rUbQHfUUQokVOgBdumjZe0sd0puynZwWMxXqOzGCP+lnfC6bNv4TwHXX8Pio8LoyqKYNd7Z9peGbMO/W2vJaYoF51xihg10m1+3OyFXaAb2cueFdgFq067S9bolt7P6DNu4ZZjSGKYLcs03RpA2Czmeh42y0dInzeEgHiIfMBALh20e705rU9Tfew/71c44FnzQLgc6w4lvwaQM/hjV3wdddiFalr1wDyptY8mmdnZ/GP7/PX3gLYQgpAITtfTFSrgAJQ9LZ6p1UxpIfzQ21agqpOBxrjdOeHyOew89NQuwZAnqPJoHoOsb50/pVpnqeDyNyi07QxdDVz/3PxA7MZMyLxi+qt4d6mM+fAvFBMT7jXJlUak/am71aNlMipOCGJoVb8/I//+djtJrTsZjOCmDdHOOwrPuaj34Ir9z8wUfesc+GCIov9LJtRxFZKaWrzMs/Ap01xZvBTbuFKC387OSoTzicPdh03+GZVrFO8wjD+uqkw2UAr1IwW7ras6arWqVCZgVImDOzFod0XcrEYjVw5CbGmE/q8Od85vY3bt27j9q07uH79GagO43XwO0HApeMT/PT/+RP6e3//b4Ab4vJ9V/ATb/sJ/P1v+ju8dHxsaW3juyjOkmfBZnM0XcfBxY5oTNupKyGPw5al0U3ZbHK6XOtSsBeds5/eunnttOidqtlhYX70Pvvqlt5ZF7GuVrdClwipf7TQoqhHZDv1z82BNmo01TsXaE93BHTQh5TijU0MZz2GOVqvbX+iQ0EY7ndvFIyFodD/OONpz4icUp/c+HhGjOQRmFiScyHQi/Gp2DNLshUFtHl/X40UshCydXPWAbRr1B0SqrXvAcMwrviHQ984AOBoTARY8ACuXxevta5AJgG+89k2eb4Sqv+XMgvgornDi4QZni/w7ASAbpC6MqOl2Q5IOF6BNliko0bgI1INqxBykYKwrIWX2999rjWfzqsHdgppRsyeqm2z8xiwUbswaIZ5yBqSyjYfy9Sy8PJqc3u2xQytvneLbTVxlDzWkCS46TPQjuJewFKmdnoQ9ERhosL8UvFJbRe7sGCzPcaNmzdxfAxtR4sOhjoWL9sNcXp6G8NQdbzbTIl0SzbyTDAEiPPzMf6XBI6OtpYUa0t9U5lPcbi0WT47LZFNwkHTTdjp0trBDiNlsiwhwFryDK0mBwaDOlwrSexpOh1PRkgAvzJ69X/hp/5y/Eef96tQ64b/5Lu+U9/13d8yAYtKn0FP72O3If7G3/iz+tff+9187Qe8Hm97+4/hxo1ncHx8gqEeOHeu9odznp0Jly/fPyr7S8EwnE+Mg5r0DdMFtQ6SP2LVCHNp5tuhnVNB27j07ZxWgdTUhxXn9E4Oy9glRkzBE3qKXm8q2Xmyt2oCLlsmvJRWlkHSBIVINFBbC8JoKzH7i9rhI0Qiryvm7EvFdJxuCVQvFls3h8mO2Eug6gmnUzu+cRoksyj3Z5K2CeeAJtcQ9beuRZGdkv4YqZRYjMi6M8qGdGPMp7DZaDg702azCSfGSRMuADon173m908L+aILMHCF+nevKn2+nHbB7YsA/nm+7Yd70BM8klKVZkHgWGk9gAdQ+2beS/LjYy9FBQgHUlttp2nPNuQ/r1baNk9d4ERtRtzFcQpz1hX0dlPrt6yBKY+7g4NMcLQQx0xtMLIx0mlYUk1k4yDIgweAMG4moXvcQ0DafmfI47Cp0IOOGZ62fvpuSFa35ga6XQ9Tc2GhFXIAAQAASURBVIioJkJdxeWTS/gX/8e/xJNPfDFe99r79fj77uDstPDyZWl7dIRv+/Z/iv3+FJeOLwM6tMKCs4UPY9fg9PQUGoif83M+DFevXsWt27fxrne9C4fhDi6f3DeedqsMhIyg54CpG/rwhQQGBa6CujC0glN6XsiS7S3N4PGfPybGiFpFQXZbJJsgy2N67ZRTbL7dTraTJmLKUihli9u3b+CXfeZ/iC//8q9E2exw6ybwS375f8AHv/o1+l/+zl/EAw88YItxL2SOj3f4yZ/6QemdBScnJzja7Vjr0CRzQ93jA9/wYXjjGz8cb/u3P9Siow+H8y4gm+DD4+1sdE3QAp9MrR/td4w+fbO8siav4xjc1UA2QuBMtJb1dGHatljnazUKQNuIjnNSvV1XWMjH3NWqs50uAm58tk5DXTcWh3pPtmeK2EbJeY2ghYxbK79XprFr4dSfyakR+Pnq68L4SyWsA507YEAkE+w5ntwLuC54nJxN1pls+ilaB8grjSZQZqAUjqJiBjeITHTsh7eZTwGTUTXQEss0gBjGIgAD2GJ9OwmQpMYwgCLgNIr8bly0tW006tce0QWjcF7w7y/7j/IStx/0PFsUFxQHm4QFvh7OC5J4ERlwN1Z2sl8YtclmtepCEy0S/hr0IzWfqOWfjwF2WswMcztMNiuWnfK7+aCL/vK82U/Zc3IeraBQzThuNTxpDySh+av7Rux9RzUGf3TfzietcKqTghUIQjwNMPdc4sMsAUe7Hd79yE/jD//hL8eTT17DQ685wUOvORa4wVf92b+N//l//ju47/Il1GFsWUs1tEHLZoOz01O86UM+jF/zNV+N/+2b/yq+8e/+BXzTN38DvuGv/Hn8vJ/3MTg9O0XZlG6FbHP01Lmwz6gLOQtNQdHTH2lZ5Ux6jMRf7Bx1Ls7v60+HEEYqtvCX7Qab7TziQGtvB//4tArWOuB4d4Lf/Js+H5vtDk+9/zpv3bqJ/fmAX/WrfwMeuP8DoGHcjUJ7dlqqLl26jCuX75sYD+f9qkvYbU/wa37d78bnf+F/h4/52F+E0zu3UId9S3tUH6tQWp5KSSDDpBYZNBco4d2K5gl/RGfOawEtRfOOu7M2jF5CWnyk1+TTfzvJpnjkVsi3mb86c8GfM0sxTHiRGHzLSCd1LRGUFl/NCKwE/lkkj9EKpaRVShv/zNSSt1Oy6d0LjdY9VQAXh3l/G2epdbxYlO6DWb9ULeRLix67fDGhBwWPVYl8sRiALbfqAoadooR2LgpOFIgu919EARzWNv88CucLPDy/oh2A59La1z2yAe7h4swdgMqrVytrvUKPByYpHStSby36t3+YB+w6yddhs0svrswrrB732RXvJSJKc0Jgy8/ts8GmF7c2eDGCYFuklBzgipKKMOGToBXlBQ2pMQuTI9hHzezkJwZm+5BV9d66LJyiiMOMcxwGjn9/Q2EQxRZRnGle2aYEAIdhwMnJEf7BP/gW/OAPvRWf+Rm/CLujS/w33/dv8CNv/SFdPrkEYYuKYeHCIAtOz07xoQ9/GP7m3/j/4Y0PfzCeeXqPs3OBZYfP+qxPw1t+7lvw+f/pF+Nd7/ppHO3GVLoeCjk3cdV8xc2qyIJd2YyJhVUchoNqPcxosUaDBIriZtELqPneiTdfa4+OzXfrZcu6E+E2BkemvoSbN2/hcBiw2RRcOjlqEcutOzEVBlTBoAPuu+9BPPDgB+CZ958T2OHoWNhuznH1/su4fN8V3LhxBxsTwIaMrGHAYSpuxpcxjOoCbjDUAY/+zE/hNQ+9Ac888zQG7bGpJYkl59lvsZyKYh0iLfH+NH3H3HBOavS+GTImvy0WLAWvmriEeo2P9YzrtlGd9dKnV8K+6ZuQz6uE2lEdS42c97uVIsMnDUFQ5yY8LgsYyhqGqGHPBp3Zipp5B7V3C9yWLCihe5OuQVigh6BI3ciE0tbl4OwWTMFeBmkKigtlVHNoZgStBC0XhYx25d517PAjMuY2T0FAd9nPVumzxqfxQ2roADybVo4vs03wRSkA+AJHBmsX4Z5HDNeuFd1//w1Il5vqXxJxKp5JPDpaSwPs+QH7/RgGuQRlIN1wdhpPtj0fqsoCg3pUp2+0McecttDNS1rgY0fxwII8GcFbnHb2PlPmyn3k2dxe1DAHINKLHJt7KtrJuqAqjGRjQqInujG4jpfdMeeCA9jvD7h0aYfHHnsEf+2v/SRqrdjuiMsnl1pr2W1YHR864OzsDL/zd34RPuLNH4xH33MLLGMmPTfAE0/cxs95+DX43b/7t+N3f8kfwNHuaKrA3GNfOPd6JxX/uIdSuHnrFoaBGIYDNkW8fPmkC5ralT90rbaiXcx83mOpUMpEasMoFpxQxws+hXEaRnIgcHp6G/ed3I/P/ezPwQd98Jv40z/1TvyL7/3nqnWPzfYoesSnU9mmbPDUU0/g7T/5Nvychx/GM0/fwm5LvP71J/jn//yf4+mnnsDJ5R2G4RDCV5hiWmm45rllUkj842//a/g/vvvv4dbtp7HZblA12My9t34D/kZaBv/4qTiKYNkJiHmCTStYDNgTKEkM4TMhmtvjgmhR3gozIWSTiVJnjCFiNwrYpLXOcOR2Umv7xdrEUu5haoW7QmZIeo1zR47LkYhS677nivioJbYYTIxhY8eODZLrFmwhpXVE017cxx3s1mdiLVegW/5EcyhpSV/ta3S7CJsNgMPoBOYwJQpYmdPTsUCNAXNse8399ClAnTIKh8QFuCfRPF4pHcAWr54fWldIvrmpMbEIBrofPaO5+zePj1MSJ6Ht9iBgO+25W5EHVbBuPAK0roRBt3yACP2ZOegjTKXE0QCY4ilTgSFL/wuBFxkms3SPRnHNrO72TG21XwvNgFbdl84MUGorzg+vCchkIwWZCt5FdO1vtHAQ9KTDKuPOx/jUro6eqWplGmID0kEzgGa72eLBBy9BAIbDAbUexuterFPRtHrEfjjHa17zGnz8J3wCnnwS2GyPTOsAiEe4du0cn/wpH48PeP1r8fRTT2F7tEv+cHWT9nQtzs7uANjhkz/pU/GWj/wInJ/fwb/9iXfiR3/0R7DdFhwfX3J9Bqd1JZ6a2IOMStlgOFTcvHUbh8MAFOLyyWUeHx+pDoegQwnxq5PK/uzsFB/0hjfhT3/5n+GnfPonjuiSWvHt3/rP+If+0O/X2ekNbHc7YMXdUYrwl/7SV+K+S5fxsR/78difHfBN3/Kd+h++7qux2Y0FxjxWyY/prFIfA5yIqopN2TaLadkUnJ1fR5mkjA3MAiztYYyhNd0X30V7DUvscb/GmdAqKq7nRfS5uI3erFs26iKM2CGT6jJadj2fvn/jnh8yt/N7AyeyBdoMPzhJ+j3MjAY1Qa5yupiP++gsBzuANC1CXXY2XdvURMfrhw76miDEbojrISRnULWvqYXDPw3EFrZqLjVZLbkwcism0WK7Gbrhj1O4VDiUdDQwSGBDYMAwUH2UcKgh6rDtL8eEWQJv3LjbdrbTXSq49Tz4V6AI2D6PU75eRAvDPXCM38lRBLiRUwGvXgWHQQkTDOAYxCkwOTfYT/xb7XaT1IWDgEOlRt5jCvWCn+VmjMx4eqqGmowJ2A0XXA0dPPtRyU4ITBv+DGWh55Bb/CaRiGKTp7v5iW2RGr9kCfPmOBdcjjiq2Y6qEJ0H05CECz0DTc6gtlhyLpS4ANU0AsckYmzBhQUzA37LUYlLHA6HUYLDIqlOM/59s4lFnGESEXAkQ1+5cj9OTk6gCpXCpjQfvfjAnTvEdrPD5ftO8PjjZ9juNkFQFkSgEM7Oz/CGD3wT/tgf/yP4nM/5hTg+2uD8ANy8cYbv/u7vwR/741+BJ9/3OI6OttA4EmhRtBUMBZIEbApw+/YdPPTg6/DZn/Mr8BEf/qF4/L1P4nu+53vx7kffzZOTI2mooa3d7WFTS70W/MH/7x/lp3z6J+KJ991usa6/6lf/MvzMz/wu/qkv+xO6dLzDUA+hjS4Ju90R3vvYu/AH/uAX6+GHP5KHYa93P/pT2GyA3e4IVft+Kmyt/nmWWlBrxc3bN7Hb7LA7OrbI2XFVrkOF1rqc7K3dGpI4HSQ1r7l1ugf791dFtGYqdn/G2XCJI1fR9AAy29ocPlR7S1hxG8rVRRMEWsJwE6GlISJNy+DI5UAL0YL5nQq2tAcxth7EGO6FbPtMozmmUVvj7knB5lgYuQkVkfrbR5IXL+NOLm1rja2niK14hHO+WQVbQeOdDXTmQzcBsDE7JgAAUlwbTGIyV3Z1u50mW4QwzH90L3Kj8/NzkVEceG9b2/4ihf+zcfov4uno1dIB4Et06l/TFUw0wHzyn2E/DfrT/szxGaBjnx0eqrTdHB0dJG0rR6lwxY6V5LAUwcwA0KhanwlebSGaZ/hWucvxmnY6YaDqKCcMd1eA+9mN7NY3L+8omJ2FnQwWkWIzGIOp8c4WMENvdZqExp/t6pnoQhOGzZKdmueqMByqs9Ib+rUZwdmC2uqAW7fugBx5+10zVXrQUaDaKXDZfVHbbne4efMWbt+6gde/7irOzqVx0xLr5LMvRbh9+wzPPPMMShnTw2pY4OYNu6LWA+67fBVf93Vfjc/4jI/BU0+d4ubNA873ggbg1/7aX4Y3fNAH4gs//3fg/OxGdIUswlQqColbt2/jE37Bp+HPfOWX4mM+9s1jYsUAPP740/iTX/Z1+Mb/5W/x5GSnOlVo/XRSUMoGp2en+MiP/Gh+2qd9Iq4/vQcnmWs9CNeeOeCzPvuX4y//pa/n2Z2bKpsNpCGjinF0fAmA8K53/5hE4vj4CKrAcBgCnhpWoE6bP493J/jET/wMvPvdP4WffeyRsfsxvVPPVgjiTkZ1eMsraLPxRLNsYTVzQcreVrb2XstOgJE5iUSEQypIxkImnA6VOxR9Y59OAKP0YG6E54i+HD5lXSlv+/sMW9QUux1XBnqgkH8L0VmPQf8wOwtma3BU0sdRlNuYfX3qND2EGOnupVcUO7GPHCsUzi8RWc02ZWsjGpQ+Sm2nsF7UONWwExwVXVE5aNW6jQyyz0lg41kXBIbBUMCH3nggqYsF7XMcvRcE9xQFfC8BQLwHdPCLVhC8lC6Ae3nzvPc/P3Dp6V9R/B8DOHPP/xEi1mE/5ggcRmu5u1z8lDPjZHualc3lZLOmGjrFAePWFtxC824burXd1LP6luZb7UEhHYfqQR1ODbPFmgEBOCbItcxuUyS3+dzcpjVXwqycpmIKvM+l7TXQZccOzp3Jfoo0sokRPsZxENifn+Foe4Rf+R/9Kvyyz/xsDAdgGPYjGGgcC3Ttg20i0Qw8Fi21jn/mqfe/H9/2bf8YDz4IEPuJEjhS+A7DOR68eoR/+T3fh8ff+zh2u900p566KtL4OEvYsODmzTv4Vb/6V+EzPuNj8MQTtzAMO0g7FO4A7vAzP3Mbn/zJH43f9Jt/I65duz7SxUgQG3LqyJQuUOT5/hyvf/2b+FV/9svx5re8GU8+eQfvf/IOnn76Dk7uu4o/9if+CH7hL/qluHH9DsumhAAbTbQVVfL++x/EA1e22O0qttuCMqUcHoaKzWZM36vTTVzz48bS7oHj48s4Pro0tf379hIO71PnoZQNzs/O8at+zW/F7/uDX4sv+h1fissnD0z79VTgTWOQCGjproQZ7dqw1uoCvh5uxD595SJgLhkAaDCdNVy1CzkVx2XTOK29Rjq+jYtxYIstmmBepT0LTBr03uBm20DHYra0yCy1Ars2108KtYr8XFTbqHmBU2Te/Nu1pLNJ7VmeP4dgf+gjxT76U3AoaFqrOgRoNjQwOBDU4FhqotRmS85harMGhIyBZpxTKzrrv0OTzJ1jY0gYMwMXMRPnKmMD4DAIB862vxrBcr7PnIY954EHgIudao88G15fL2BvfNG67y9nAfAShBnkLXA5DXQg0C7/fq19/txsK7aINAsQYwCG8WHckpTv5yBkotom0MNepjkgtShllNqPkWtkwTwTXa+JbixD3hJ9uq5QQXPVOXLsGGw6MWYqEvzExckrzCkYSQF0qoXd0WeIasl9bDqK40uX8We+4ivx1V/zJ/ENf/Wr8Pt//+/DcGB0CCjW4aJCHG63UQ04HA64dLzDX/qLX4///du/B697/WWcXNrg+Bi4//4N3vghl/FDP/xOfPVXfg2OjjbzRtU/FTVFG1gKjo9P8Jmf8YuwPwDiblyQ5qCgIgg73L4NfOqnfhy22+PxtFPYmHijV2LDccyxw5075/w1v+bX4cM/4kPwxPvuYDgcYRh2OAxHuHZtj20B/ov/4gtxfHQCYjOxDfrnXyXsdhu886ffgZ/5mSfx4NVjbMo5iIo67HH55Ajf//0/hieeeGxK6ot21Tl5rzEbNE5lZlQwaKe9RoHrmQcisD+cQ4eKO6fnDQXcSIiYsesxt1ccbakdNDtjcfv3GQP9nPZm3kqkiOaumG2UyYuW2CAuYk7m664bGfdDUnIiKkQF+XgmY3FdmxAJo1b0mCsghvEpzsaVAESZSGrgKy3WDrY1gq0ImxMXTQjBhTmy8wumcVY/fbtLI4opO456/pRLLKVMe9Df3Do3ReG5r01kHZIh5IUhw0LBkLbqJcnYe6yq3KBsBhr1Hez+f2CaJWvl8Anoes6c8S7Aw3gBNni8xDbA9lC+WkSAz7na6Z7/6cOYdsjTU3EUAeoCBPEO+2afLpK5mMek6RpmdX0jL9Ni5TOq2PIK9bIp/UMrEyn6U2Yb8oANlGTvU1A0N/DMQmXvPHab7QVvtXGyLUpUjDzEWSiUnDqLQgSlP63FFcSmqC5wX/akrWDBzdun+CWf8cn4Zf/+L8L73nsDly5t8bm/4nPx1//638Cj73kXji9dQm2Fmj2iDFOTCbXcrWalFJyd3cYXfdHvxRd84X+Kz/u8z+LVB+/HrZs38V3/9Hvx9V//P+Gp9z+OS8eXVFV7Fr2iV1oiLu2OcfWh+3F6Cgz70m67kb0AbMq4OF2+fISjo+Pp3QodxjqPcgrAguOjE/z8j/so1ApsNtPGWcfCa1MKhuGAN3/Em/DA1Qdxenp7Qg8e2n0uVZQCPPX+x/Blf/Ir8TVf86fwgW+4jLMzoPAI//bfPoq/8HV/DuBeVduFmI+W86sUPCNPnzY07vxZDgfhaLvFN3/zX8VPvv2t+NnH3oPD+W1sd0cY7ZDm/Y4evi4GRQfaWK+5zdxn2NU8MoFSnK61thkSLzt0RjABO0zbw8yqULt957m5ktdNZr1rnRgKiQu2zLFX1/hEGy/MHdTHZyxshVgNjh8uxYHqECGn9pG5UFHT+Si6/RdhSAFWJdjzIJvb22gk8AIYgFHjspDSSxXXqfnrJp5Y0BZ2QqCnWnZNAA1uFgYjAW7UZqkWBT1CRaW6BaihZQwpHTfOiKauQRs7k8CNMAKoll67MYjdggiouwToPecN/IUWEK8mF8BapC/jCCDGASMEAY1Cp+Pj/Pc0BTo0GBB2OOLZInnF29sJWiPTrvpMSgTndqfM+mM3Gj0WcyGlc3W0EupDrUlDdyo4RS7FwrY6pnvGeia6QhRKoGcipQqGM4i7E4zK5X5dSuYI6AZsp34tYm+m8/Z2W/D0U0/j7M45HnrwBLvjLd73U8/g5s0bkxe7BouQUb6mta6aCtvsj7WO7er9bf65r/lz+Pqv/wZcvnyCO3cOuHXrOk5OjnFy6WSM6OV8wmEygo3/u3XnFh5/7AlsNsBhOGCz2aEfloXtBrh8Aty4fgtnZ2c4OdmhmoBP8msm1GHA2dk+tl6nqOlSKo6OiNt37uD8fD/NSKui7UwYhpGW+I//ybfhN/yGx/Abf+OvxWtf9wF4+0+8Hd/0Tf8bHnvvu3Hp0jHqMKQTGsMmn1vchV2YdRgOGPZ7bI+OXHXCcc5/jh/64X+O46MTbHe7sUhTp1L2oEFlwUvgRMTUObZRgVqeQIL/tMZlDc9pIyuzb/YhHZiMp/ccGGRdsX6W5HIub8/K/Hm6eDB3GqrsmSJXAnS86HKULhY00KADJBbJhSseIov67QdZp2aKmHgADDHnwS5smn251ja5LhprAIBUekHACGaK60z2VaprJ+zXSUR75/xwFbBv/raWypNYKUcZk95FVUkd59DmPzo64n5/WN+txjzgGWA+Yep3dSwA3qyVPAC9yvbbV80I4B6iEddzlpNYY/HfK8pNSwus5j+2YBsl3UdYKzjNDNnIeU7NEuMm3i1yCliiGYbRtlFGC03wuVDLwC9G+1N7QExIyEW17xmHy4KSwXQ9B9DQgC+KimtbsFY7oZYtDmMkzAtQrQdcOjnG237i3+JPf9mfxePvey9++qffhT/z5X8G73vfz2KzKRiGoQuoGsahBAB4A44YY9g2Gd1/9QrAAbdv3QRxwNWrD2C72WIYZrHbfB84iXFsZ9epwPjWb/3f20I0DJpsfMKmAJcuHbDZAv/wH/wTCAdUjSK4iv41pUFVBw31gKHu8c//+ffgaAeQQztRlVJReI4r923wz/7p9+DpZ54AKVQN071SA2FOAK7cdxnvfOeP40v/+z+G/+r3/B78hb/wtXj/U+/DyeXL8qS5sAnnetvH1yTKZrRSHh+f4E0f+mbUKtThEM0WIk6OL6NsyrT5DxGlE2b1+caIavgWSGUpjsW6Mb0V3dvBvYug4K1nbvqFoJnlUh+YfVxeJrpgzwu6oPhFiPluvnS56j6etLliYMlrjgcXxU9snvOzd1KaLiAlBdryREaQjjwIyUilIbvDArGCoLd6iaHQkp/lvVJs8feResU69i0dPhp7xOKiTcfYuhBUCFpq1x9LTKs3hERUshz6Lx2mY6TNT87nbnKMCgYwgmhxEQ3wnXzxRt0v3Y/Ny5RK9Gz0v4xLtAv9IMfT/zB9AEMBVC5dEqXtRqoFOCewLYDKdgCx2XTdKCfV+QalopSCbSGxPRz2h5OT+z+ulM2nARrGnjtXKACdkQ1DryY+aBemJFFQa9kbJcyi3BanMA8SCR2EcGxb7PzGSp86GEzrexMXzmeO0hXOjJnw89dc0OcSua//HE89rWULx3siPdx90dluN/ihH/5hfMu3/GN84zd+E37ibT+CyyfHySI0thTLdovNZuNhO90CHHgHYQwzivHKZoLo1C5QS7y0MSIyajouHR3jJ9/+k7j64AfgF3/GxwEQNpsBx0fC5ZOC++8/xl/7H/8B/vzXfi3uu3ykOog2cxy7FJMIqtbK3W6Lt7/9J/HhH/YWfPqnfxSGWrHdVlw+EV7/+kt461sfxR/6Q38U+/ObKKWYrqJf9KYur8B2t8PJpSMcHW1x6dKlSVsxxLRCc5AV56TTWCogCreoqrj/ykP4r/+bP43f8oVfgu3uEn74h/81jna7frhmx99PMlKsUTTmFds3maY1gBMgDYfMErDTi82PUdrFFaAPoFF1PuknljzWjgmOOF4bQ9ifW/VmUeZMiCvZPPor/oxIiXy5UP1YZ2YZBESPOzYNRO/o9VjtQsbirz+c06nPnBbk0oa1AIjUpXgiMe3o3U16fkX8nO9Okp3XHss4wQKPOHE32RUbba3oUmsXhtItj+M9VMjNjX09+3YNujUyHTd1Q1VJdfJ4iFtqGOrk5K616wOoS5f2Oj+fj3NzWJ2mEcA1XNzNvlD5/7J3C55LAaDnOL/n+oZ+YQHAiy2Ass2/FgA8Pq5FOuJYAKgAW844R2y2jM/8BqzirpQClEJqNwyHw+VLD3xc2ew+FajDOMku9LDLeFiab7KSqC6MLUKL182boybbUSPeqXv226LD5bxdK5tvAG8wHRymsUEm7rnCwBUytGaQrNiPVDbn3BOLUim1mdeCbGK7tS/k5AbHx0c4HM4w1AOOj45GfWZy4rBscPvOHZydHnDn9i2UIowWN02xpX4am73M1gaGa+EsaCEImQrbvJbzjJLYbAq+6zu/G489dg0f8eFvxP33XwEh/Oxjj+Pr/sLfxJ/501+pzWawWW0NqQf04RXHx+47v/Of4eyUeNOHvgEQcOvWbXzzt3w3ft/v+8N473vfg6OjHQwlNG1pfWGb+uRT86KOwsRW3NTk7e6tcNiJMYCZWLDZbHF+doq3fNTH4wu+4Euw4Q5XH3oNvus7vpXSwNIcGWbUUphw8WKmZ7a0dmCUF58LVLR94bbRKSFjvdBJPneSpnvpN7TCyda6EIwPwVJNHiE1C3QulOAzXHrjmTZYMMB2mB6goDHgSt4fuQTOy9ckE+GVFru5GA2F95QRyEjaimyVDMtBOglcMMPvU0QPMVLsrLIr+2PhaHloafNH1i3RcrzGX9gQfAaHs28bqk6BLch9JVnHO3qrccMfrYLjxn9UyWH69yLSC4B89R/CSkzgy630x79LJMDncEGiFkDqH8IZgKOzyQ7oTfLdfPPtp7et2YhmgpMoWgrJfOKiKu9KHpsvzqEX5GLS5UK+aq34sOAlYZCMLBjJoRFdG5Uk3e4U2oOSKWnTosba24me1Z5apwqaAaxwvM2fjZXRhfpc0klgtVZsyqbRu1AI1tJCZEDh9Owcn/crfjU+67N/Kd75zkfwN//m/4ibN57C7ugo5DT43LIpFNtJlViQhIJosU5FXp9slulrb7fE//hXvwF//+9/Mz7s4YfBQvzMz/4s3v/ke3FysgO56QdQ9vAIYcl432w3GOo5/sxXfBW+/uv/Cu6//wrunJ7hyScfx2ZDHB8fQ0PtibBkT4s3b7Z/Lr7hL6+Hz0CLYXndgjcCl7a7Hd7xjh/BP/nH34Rf9Om/GP/o2/9XnJ7dwqXj48nvRQuERcJSy6h4bqZRBOyEmEhG0boiEEbRpYaZBkRz4jC1fVonTV48qIFiqJg6V1wEab59hc3O8YEMDIrxHu76IE+kg+WGREHmUhPWi2Mtf3flpO6nbxrwaFF7teAp2zCVQA3wEajzFBBsvsin8pXsKoXNmIY3Zvzo46ylO40M8BTupwxTC691hSrfbM0Ky9a08g7DhCIBDs95P7JR8qSE9hHAI8/OcX4V/Ni+RLYDPoewoDUwENc3/cr1cAaAPBVwND6PxwsKNAVwD2CjLSfhB1FUGmCTWJ1TkorIXXKlaadwsggCuznBrdlY1sZejK3YOfKydJogDQwUBpYFMQzHFnaRyyFlgOhMX8CCjhg0gYoxqaYpqJKdWcb3WGb0pi2YPa42phr2E0sXndWmNo9dg0Li+vXr+HW/7jfjL/zFL8P5GfDA/cDH/nsfgd/5O35Py4ZpBZZ1OGZAST/h1BC01FCt83XRpOTwtDXjH1y9+gCG4RTveMfbp9RB4sqVKxiGvZHHLLJeRjujtUSnz/T+Kye4fecabt54P0Di5OSo8QzC6S8BziPXJabOSVrsLgwZ9EDZbAGMGoc6eOzv2MU4O7uFr/u6P46//bdeh6eeeZJHR2NgUoBFZaZZaFuZvTaI6qauyvxM1c6d6JwIy6SHe9oROkh5YtxGDYorxGw3jStCDdFWcnqmCQFYuKxjg/bABXw96nt+VSUkJ1TogmW1/a5iIiTtOJA1BHEPNQGmfd4KBZpCvkJwKtlIw7U+iPpNcHWZpnEeYubJ/M2LCz61MjKAixC9YI4Ew7mbFm9uBRGln81afymKpic0WrUwH+Iunerpx+lMmUx32KbGPABgtAE+8orw/V8NIkC98CLiYbNVuANAvLpIngaAk1aRnZ11G6DbAXchYk+sVWV6KBpl3Sb/LTVLwXvb/xdncZEV0GIl5Px0tA09+NldLAhX+PcTiVvcugKdXeTHpbwi0wtcUCUfDDtXvKnujUAaylh1pkEc/Ddqof8tWpoiE8FFcyjMtDjU2mN9pzNVQ4xsWPB5n/e5uH0beOaZ23jyyTv4pZ/5i/CWj3wLTk/PVcig9pacbuYbBc3h4W6NGcI0CffUITYyYMzhMJoad0dbHB3txsJlOKi1tyOczYNOuvrDoUSHAYVbbLZH2G62qEPvEoVJdG/dj6+Ok/PdOiS1iRgDyzGXyiibDc7PT3Hjxk3cuH4Dh8O+hxTV8XMoZYPNBrh24ykebXfjTLkJEadxw7LU93yXYAlUaL2b+4W9yHUxn6agH1Gxu0A/eXu7OqZWIuNh/XQ5Q7d6T2DZoVi2Nqy4VGhnSy4gti6aXICo0BwP8/EwRmhs+zaK6L2p2gWrJpjkyrhEqesYxpUG+/HnJFhAZVp9xghvP/HLsho8HY+0lY2ygPNJUtfbtpRt+u4uUiBy+vhDBlw0oJTZoZzLNDs12j8tjbWUzaaUlfOwnPn/7PtYvaBoePhuOoAXo1vOl3ME8HwrGD2PCGFMUYoEPohdYTle6GtXgauel0WqVvGuYwXN2GASOcvC24xgOMFWOz3bFmJnGgR8MBcIHO8XlMZk68OvLFpWm092kEa1xWxp9UMO03A/bzjjTOCX2imDnhhGRsvacn4Z4r3RXHiMIR8LW5md5Ci2JG8mC5PTP5xdR0pVA69du4YrV4Dz04oHHriEp5+5g9t3TrGbAm9CDLLyNji/jhJ0SGTs6sxU2QY4pFBrPIVLxDAM0wUbGlTMT5nhjhq99JpLTTk/IibH2ynOzNuKd1RhhDqFzUnRYhpWH47xwfv9AR/7MZ+EX/krfz0ee+y9+J//zl/F7TvXsdls8yiKmylu+PT0Nghgd3QccbftmCllWh8X0dlpgW7sdoVMAE/CY7Kgdj1AacfMAk+3yxoCtbETCU8vDBG48OyMZgX2Lrkhd40RsnyPWZbD3Cm/OPYECrhfgilBM7XlF92mC4qX1AtqAssQX73GUesF3Mxm4KS/UBBzKnYJrOPS7ve86Jst0xEouigBNaYsLLsjqr2b6VHrrbup0EAbaxCpdYOhaQxQ3E2WLFgnGofM9xJb/6hegAvgubAB+EKEg9tX0Zxfy7CEhwEMFgJUxjvyGqgH+hBP0l0Kih1GftuOffPdQtttE1T17hBjXKY8/SpFYnp8p7zFqpQaOIFElCA/VJhPRbGccfeTgG9uizmIY2ESmElcwWc9hfVY/3AcSxTb2KdcdiMTZn58n48ywthCcFE/CsqivDS368yiUBQbgW5Zcrb70fFOX/+X/zL/vZ//Fnz0R38U7pye4c9+9V/Cz/7Mz+Dk5BKq9r3NrpEox34Qm9vwQRo9t5p7oPl0mkEUZ7bTWbFku0lT4F0bHzjJxx4pdFoenepdHjhGmiCr8imWa04+KSKeGQWsvpkMw4ArVx7Cf/Vf/7d404d+OMgNb90+4K/91a8YxxsdyN8uwGHY4y0f+Qm4eeMpPPbed2G3O4o4XtrdTyUWf7GDZ2pBI1r3WlgRPTwpjhXEKFOvVdOobEUQqBWL6mTfpY2Ru7/dEjHl1lgkH3x8xoOAAdF2hxCmhEC6oXLHoetRyWyZpLXwGRgTXW7SnmZkOIKYjUdx5OJEQIcANdGz2rwxfu0VjYKDmUxvwcxU8RjxVhgKK6OdCFfK97QP92W6rJBMZhXpDGUrBVup7jYblWHYagzwUdCXdTwwV7vaIwog5wDMlvVVFsC9HKaf72H7Of+97YsrznvOAUBKNKT0+48IeONkq6gJuTggCgH7784kwD4GQHITiO4mqakbrpkyNi/sfvPIjGMLwIrJ4Cym1h+YEZmKZTswC6jlIR8mqaEnaCXKoKLiN5/CZoDK/FBQyxRm+qrrVUfAonIlQykvggydlabutXN/njEWz0q3/rJEXDo+4U//9Dvwm//jL8QnfPwn4Iknn8Tb3v6T08x8MBdFwaYQd87u4M7tOxzqgMsnl3B8fNKTHX2ArvmaeFFjvHKZWVDOHlPqHNnJXfaV3FKmGgEwipoRp7vQvrgWnZcsUWHQWPRgKF8bx/e835/h8n2XcfXB1+PJx2/ggQcfxGte+9rux6/TJLjdCFWHYcAnfvJ/gEff/Ta8690/ydwFyF0PpkWZGXGl2YaKiHMMhcCSxB/jZ7EMpUkM+Pn9FwvnCsr+JrTrIKkmVqODaRwClEY87AFFztOQFXN9Fq/YKaL/t483atMiZNfdGuO4QZPMJRCso7b3ao5TVNe9tJulqfWt2NAF81wtsx7L1DFVtmaGqjWCQ5yVgHCIYoINwYBgMjGxc4YUwoZhwmwYkM3GGhuUsjmcz4uAyoFhLq6zs3NdmDvTUACVwFbL3Jr9KyH+e05FwOY5bvT3Yu17tgLiXlgA9nsPYcn7Fy+dgTraFaAWqRbywNEKqLLZbDZdtr8hjsDNeH4rADdk2RYdhkuXHvi4wu0nSbUSLG6Ro51eC6MNe5Gj3XzzlqwFJUa9FrGXTJGYy9aezMfqbTYGwU+A+ThAxMDnXLniIY8bE4c9nEhjZ6K3lVOsMNdCrNjSuvr5t4eItJCgsmolmmf1JGcoDLk72mG/P8M73/GTePrpp3By+XjCBM+wgQ23mx3Pzs/5ER/+UfzN//Fvwid98qfg8cefwvvf/wSOLbY25q0jXvtAG7HRDufzV2l8qSYMnU/ubPEw4+DGNx67DkK043VwwyTLkvKBKSy87hnjBEYqmzGsZzjswY1/7n1zKmWDp55+AvddfgBvectH493v+Wn+9f/pa3H9+pPYbLbWAu//lE3Bj/7I9+Dd7/lJHB3tEGXm7Ol+oZwv0z/LkUDkSPQ+O/334PqXJQOjy7biXFc+Cp6hzIoaGaaHISjjkdvRjP9NrmA4ooU3nHXCey1BSBuL6GImpJ56F4aKqSBQ6LxFNoc848OKjzbLb3qZqViculslbCG5w2lSlva9SxMMV6YihWkA6QPYoNlxLZM6ioRcXFKFkKWoewiko+Z8mlImAoKAc1rHrcP+/DtrHW5tt4VSHXQYBrIcSA0ka7cAlmG8F4bJAshkA5xZAJw6AA9MB65rwIujocNL5QJ4OdSJuoeOwAU/P6JpFBAfrQfmYfLYpskq32f7sc+RE8FLn/2v1vK3ClKLihPLWbYyCgch+rKn5kWhHWNadzhxZKCbguDJ1b4xkzOfu/tZfCJ9N3tVPHVRSYiT/A/OKO+Ohe5EaJ0Vty0qtxGXTaGpPclwmisb3HflCiDhsN9PgURTsNeGuH3nFJ/6KZ+Cv/z1X47Xvu4hnJ8D/+lv+S34nV/8JXjbT/wwTi7fB9UKLBLl1jYGRexpGNnM2WSatnpOrjgFF3gcwzBFzGsR8jQLE2WCq8VZ2znV876z2aBKuHPrJq7e/wCu37zOsqEuHR+PjgI7a+82BX/1r3wlvu0f/l3euHUDN28+NdoOXRA2zSk0QYw2ZTRROnK5US/piY/Jp+4jHrdpNcW+Z9y3kcz0WZRO6HQth5A6EFqHfmralELbnlkeaR0Y2UhbASccQUZmD861iRjGVyFFM3TnZPeCgpP8oqWTXDlIiIuo8ahEpYkf52evqZFDHDjy+sJ43wScF3100B8SuZ5AsSHoLqpoUTSB5AUdh56KGp+JmPUgWyPVukgJGSXzpmg6BU9fdQtgv/LtPQ2w6NXk48eL5ALgq+zN2M715hUUcE5s4t1RwgtB5wHY74MJTHmBQbdwOVZPNhecTQUMkaVMsyuL7zUl/0WttWWaqdG+ghJXoSsQH74YnELFNr1SIlgg+Rlatal8k4pcc4qcQTdEmxNaQdKV0Dm6OPsLfDavGEPKSOesVVPymybi3RhBW4cBhcQX/47fhg/84IfwxBO38MQTt/Dmj3g9vuiLfiv25weoDkn5zfBBNciOcc2t3x7LoIBRDRPHoE5mCGkKyBlHllqcqhgPvBPgZ5IE0MiNnPQOqgN2my3+yB/8I/hbf/tv46u+8s/jAz7gg7HfH1DKJhQ8pWxxfHyMJ554j/bnN3Hp0kln6s//FMu0nzbbMlkym3EqFDe2MUQ4QXoiGUKxOjTHr9lcFw4G/GGUg2keZsk+B4Y42P71XOmuOIrwgCz2sY7irCA9P2YnRYL/BBqhMcTJRQtdsefTnUbqMeKroDx1x41CWCIRJpatK2hxvs2uWFb7rd0g0y2JLf0zZIPE7k4bh4gLvEYM1/JYcJkug4mnE3sklIUiMb5WJSrpAhlthIUuMhYI1XG+L8PDL2KAWwgXaTJCiDdxBQ88f/rtC+mav2gj+1dbHLAuVlW6EBC4dq1U8qYVAbigGFDur9qHq8rGhqs2n1Q/RdOjMw1QQUV4hUF3lPUBaoYysSfnpJo6t3iVskAVnrYeHWBJljZLjP5aBiY/YjJ4U6VX2dfM7Te5Z1hLnvs8OzTPttJpzBcE55bHK1BCgdVQzIsZFNPrqhiGPU4uHeG1r3sdrj1dQY7pfNA53vzmN+H45MqYWKcISZpV/KVMGe+bETecaPDTFmi2rQQTmim9TTxIP+XLwnFkjvCVjUGWJTF91pvCGYCXY/1EStdvPINf/St/Lf7L3/MF+JAP+XD82l//Ofjtv+2LePv2ad8AEnx+d3QJpeww90dLmQegvd8d7ZQEWdgWYuXHjg2y7rG09KmsKWv7TJaBUkhfqymDQTF4wd0NI5/zp7FaXElNUGmn0bnQ72hfQTnPwkdd84aYnoUacFg2ZgppldahUz9whMAeq+yjZojhHOvM/rB2tOrQQr0ag19BVEIbi8npkW2DL4il0zjgWjqeFFIS+yHAyYsRNe7dUHmgl4krpWWEHrMvoI1Y/NfK0pXDFDuAqgHUJCnj+r4hRvDP+PN9EutEph1/bWbVzHvVI8+3vc+Xix/waisALpIqaBkGVBnFGVmo0f99doklxowkHDqfG2uemT63NkRoq3LNPtc2b7kQrG8WTYmoxSMTrDv0XdLacnQVsCdj+QKCdDL06kShqR2U+JhCQfo82lrgCXzU5tXZP0zEluMFXTQTdC8wxeFhJVYtdUoz9Y6zHU+tTz/zNL7/+34QDz5UUMoBJyd73H//Ef71v/5hnJ2eYrPdhQ2UJDZlxAlfv34Dp3fOceP6Ddy5c6udZme7E23xaiVhwOvS8mUYxU3tdGgCpbaVcjly0PwxHnjjxjN48skncfvWbZQyztZ750aodcBhf443vumN2O+B23eu485t4APf8AaQhR5iIy7FZJzSEK9fewbnp3emeOJhLkbCaF+eY2GzXF2A8GqnPDJuiO4ZIVpmffP9kytOXoXRUsRxKSnqZX55J1PU+GuWoYHAFZw+T6a7lIpobK56juNm1To2NhIw0mBvBrERAGndLy5a/P68KQSEeYckPj3yvXfRXp9fbEkrpcyRE3Qciw5mDz3rDotppk8uxH/5Z3lS2toILlj6llbrEPg0d6IYRbR59FPtV4Z72pQv3eVkLWPVVL5M4/MX/Hc2r0Drn/fY7pjumvtLDAPq55hLl0TgiIDK6OfclFEEWOaqrAClDAPKZlOmv1tKKSzDcNhfunT1Y7nZftoUZVbAwiyamoFAzCf0fPM3kEyyBDLhfKdGMsjV6Yvvb87C7mry2JZ01W+nmFlBIYZQDV/gvFU4xeXE2WoTtzHkry/YnVySDbkWXGRQo9mmtx4agkAqJD3qtHu0x43QbWTjKfkHf/CH8NqHPhgf/hEfBlD4e3//O/CVX/G1IIYpMGUudgo2paBKODo+5m/9bb8dX/TFX4xP/IRPwrvf8ygee+/PTsLBEJUUIk9KKdxstihlQ7ce0TNik92LhdhuyriZZ259+/oVVQecne7xaZ/yi/nv//ufRW6O+dhj78XR8U7tGmhSdhfgscee5C/5xb8UH/Km1+PWzXN89Vd9Nd7znv8Tu92mt7tTNnwpW6oKu0uX8Rt+4xfhsN/jve99N7a7I7d3sldbSkS27nhhypJgQtYRke++GLHEOzJuIovSXGkbSWYiMuJvVzsuTAJUJkEtgydf6NTCgAduzz0XnH6toftWnwytRB+5kM+EvYyiPzGJgYnlM+dofq5VLqULGl27EpCKcEHscjGfb5OUy+DCw94NjPZlmqB1UUvScxKKAcVm22PAZVuQt4lL/fAyl6Qst4bh7Lsw8M6Iu9Cw2ZRaq4ZR1V9V6xbAMBf6GlkBEyaJ1K39XutZdgDwICwykHhulvj/S2YBPAcGwHP6sitdgGwBBHLmM8khIcJsg9FSNayLUB4MwiG5yjfYlqalJiw4UTSIkD6oyPHLvmEbSfSo8ij4E7WAG2GOQnbS14T3LSFhjA3JQ2vNutlKGQ9KQ/2uRM+GxEPGuFWsJqHVXniYGLEvUM1VIAjYbrZ45pn380u+5Pfgo37uR4PbLX7qHe/AZlOw3RRUDXatp2tQhT/5x78Uv+XzfwWfuQZsNtDnft5n4wu/4LfjJ9/247h83+VJSNctl6OPmDg7O8XZ2YGbzQ5X7rs8Bv1oGEl9Kt3YrVG3QAq3b93Gfl9xdHwJV+67f2xCzl+XIwCRFE5vn+F3/o7fi//Pf/MluHSp4Pz8gD/we/87fPM3fyNO7jsBMLQ2+8ml+/jOn3o7ftN/8lvwSZ/wSXjPo+/B2972o7h8+T7U4RD0IQENTGKowoMPvAa/5tf/Jjzz9OP4kR/917h04m3xHlCjBoThwscfNSZKoUF+irMXU8Ig1zQljX8VxZDEhKHOjIFF5lQACYVces6ArYzJXkF7B32CmgMkn36LjRbAzqZ3AWwP0tJyhBIxROH5g4OhEumPa9R1+fMRC+feXZe5kObXpIZrhlFLaajyWT9I9rBzm7AbP8DdC+FPhY6ELNlyfY2ldXLYHQyhaxDhT0xEwTVbciFJqkhlOmB2tdZuty2HQy2ARgoWjgTsJamQlwSctS98BcDNoKBwHPDwqsT/vprigJ8tFZBjHLBW/xkjgY8mtr8IbCnVzWazmSx/KMB4zBo7AGOpW0opw3DYn5zc/7Es2184dgCmgFRy9ZQgYBEHDW+nh5uSk+FnvneNEq5Yjc8rhNxS6Eae0D6MreKuADJLmQcI5Rk7Q3xWgwV1+zhjmx3MLuKQ1a2USIyUErg4ZcyL7Xz6N8UufTNf4wpk5gDDwKP9XlXFdrvFbrfh448/pqeefAInl45RCjFMbe354FoKcPvObXzsx3ws/vif/P24eeMcp6cVN26e8g1vuMqj48v8tm/7R7zv5DKt9z9ehSLcvHkDb3rTh+OzP/uz8fDDH4ZH3v0z2O/PsdlsaIGR07erAAbcuXMHH/fzPwGf+7mfg9c8+Fo88u5Hx/RqGa99Kiw++IM/FH/yy/4UNmWHWzfv4KGHLuFDP/RD9ff+129Grft+1TgG+e52R7hx/f34sR9/K555+klcOjmBqkL+ioJmYcpi3G5weucW/vG3fzPe+Y4fxWa7Td7seJrvokza5rBsCIfPNPkZe2KkP3JcZaP1qZSPDUpI4yAxahgWSYQKA20y3jNuxwxAHypYaJeWQFPjcxmJWZLeIgUWJp6oBSwpdkaa+C5padxix3Dy16IL0EifVqAUK3gKOzyHVEoJTbjv/Hy30SEixyFDK9xdETi9XC4TcZJvltQVLySYAoq42m2KEu0RilK4uXU4nH+Xhnob46RsIFUPYOWUCDhsqrilMAwiSyXPLA2wdQBcdBFFEL0LoBeD3Pd/9TTA53r61ygEvDytP3cE7JZDwNjH6uYbmUpkCo+lVqjaOb3LyFs+V/efqiFcPahScxvKGxWjU3XMqqMsJrXPi0OqWPLWxgQ4q7PJBkEZ7Xh1OoWmILwpPrj7tUsT84UTh4NWzC4YTIuhzbxkA8xCNqWZx6In4oFC84nPsa3qAr4OcalgKdNpGzq+dAmFwDAcOnqUHqUD7Pd7vPZ1r8GmELdvC9vdFkc7gjjgzR/xRux2l8LrIYlt2eL6zRv4pZ/52fhzX/un8IYP+gAcbYF/9I++B7/rd/1e3LzxNHa77YSHHmvR7Za4fv02vvAL/wt86Zf+Ply+7wjHW+DP/rm/gj/1ZV+NS5c2E5Bm2sxYcHR8CceXttjuxo1gtxtQymDj106THJ0CA3a7HY6Oj1C4GXHF4bNYzmsqKlhHQNWtW9dBatREBFsDFzyepKTq8BlEvCyN207DIoQNUF2tHgKxZEV0O8F1+5yH04UTJInlfCqH29Ternae9Ur7O3LnmTqCXCB0O4in2x0dZ6DU0WM6nS7Q4A4qXrTeZR0yD+CilTdcRJfLZjWa5WCsMey0CwDauSVAqxQzRTs+2bJBspvC6ZdY2oADwicAmex95M9YSHkLOWHVxk5trFQhith0od9mI9Y6RsoHTcD5OThjYnAJCQf8XPY14YKy6JXSDJRXh8p/NS/gope86sMkS3UyYEBOr4YHgcWkRGNsEJvyGDZjzceSbm3pnmU6dWohVLKDCIy8FU4evUXncZiaA3VsdhvUs+EUVKZqnqaSbua5praevdDhfZQIwpGYPPkJgCTj1iuGljSRYvWHMmXTw2h6bhVEtPbwAqGV5hwCYZqX265gCW11CjhSrR2/qpHrW0VcunQJb3vbO/DoY9dx6b4THA5nODo+x333bfGvvvcHsD8/Hxf0OvajCwsk4DUPvg5/9L/9w3jdB3wAnnjfLTz+vpv43P/wF+L/9Z/8Zty6fScol0ohDvuKD/ngD8Xv/31fjLLZ4MknbuH6jVP8Z//ZF+DNH/HmUeBneQyXTi7j0Ucfxbf+w2/H61+/wwd84GWAG/yN/+nv4s6dGyjbja9tbEFKADSMlkjU2lIqSI5jkO2WZBmTsFE42gsHDHVAKX2OXVim+4nIjsk1TrsWT7GAGJ01uWki0EXhuVKzRSp03XL3hynq2hwBrj9h5/PTwV3hLqzm3JGx9xlP3Cbam8WIWkRlmV9dkyfAUugYtXkpag9mQY0sCmWtfTP8yCx75jAIUDA0CqUSQbCbE+JZScmW2oKbfIBKRHyyDE9RFTIT8tI+61GCLgUWiiYkayVTZHT2D8kUE1onJmbZoIBaKzGgTH2NedOfQ+QKIB4BAI4vQBNQV66siQFfVEvfc8kT0L/LHYALdMQzDhi4F4UlyWdJIpxr2S1LiXzq+YQuE5lIS3HQHEaiBZh9yfnSog21/NzI0nsTkp2WegYnbTYHcaml5ZJDFDDAUzohy7qYyNXgUeA3M7jnxySCVNzOFBX9DFt+0ycE9j8SpXAtLNVPCDWATVxj4Wz3ZWrRRUAT4Pj4Et79nnfhj/6hP4Y/8WV/FB/w+oew3QDf/C3/An/lr/wt3HflBIfh0E+ehdjv9/jwD/9IfNiHvQG3bx+w2Z7gfD/g6acrft7H/Dxsp1CdOUAFpWCoFa957Wvx2tce48bNA8ATXL9xipPLl3D1oQewP5zhEo5NKElcOtrhq77qK/H93/f9+PA3fwR+6Ad/GN/7vf8CJ/ddZh0JZcg777wYVtSRS1bGTZxly7PTU+z3e5xcOgHLlE3fisRhPEkWGoZWuCjDi2GWO8fIsvH6Q3N6bvVXrU90MhHT/NvLdKHO5GfgCpi2xFkbdi90bY+HxZgSvU4a0eSQyBZcOO6ZNvNfUnrNHjep/JswOMvgVqJ3QxeupusZRYxKlmIXZS51EtZllA/5PLcjjX/assPATlt0W5Ie06O/sej+MDGwlNT/JY6tFhTo+auUxRorOVCqwjMplcZN3I4nqc10lS+2lAMzDIikbgK4chMpFXDG1vtB9Y33Gg70cjoFnlcBoBehgnmOX+PNE51psIvai4DrkxAjf2A5HyAgyAAABx0Abg3yIS2jND0UqO+JbKeFuK14iy3Otr1RPiJwe/UrEwU2kEq7SWtI3KKH0XhXwOlxLpiREkq2Br2Az/w8Uc5FRAxzXy0Wqib+MUBOROv2hpMad9/FjoibeWEgyzknHcyWxEbPszT4WX61zFh3/nxhwTBUXLnvBP/wW78Zb33rW/ELPv7j8PQz1/EDP/D9ACp2mx2qDpPwDKh1wG630c8+9hifeOL9+Hk/90342ffeRinAyckO3//9P4rDcJgS0SqmyF4eH+3w6KOP4Sff/rP4xE96Cx5/3ymOL13G9/3A2/Fvf+zHcPnkvjHYJiyQBbUe8K3f9i04Pz/HZktcvnzfvOExE/kiYIZzvjNKIc7PD/wFH//J+NiP+Th80zd9I27fvpXa9vMTVLpMxaygtBFTbzOnVLf59wMzXxfMd41XH6xu1bq87IE3iwjPGJAjeR58HE/1GpVwQ1vP73AKIJO2JQzV2vAoRAOoX6MYRtODhRgyC/JpVNEBc4EeLnwvH5G0+8Dsx1rjiSrpj0JX3jZMJv2devcwzgj65x9IoLZOdrhVsDBSsUDpUFVZloXS2MjX0BWKqlb0D6njLgejjhUGh2EYNputhgF1jIYZA4BGg4UDWeLNfAXAzfsp3GiKVkMC+49HX8qW/wv6mpuXkjL0HNsg+fenf56ahIAOZ6h8COIzl0RI5QhHlGoBagE2ZTNmmJaWBTBaAznDIkopm8Nhf7h8cvUXbDa7T4U0lFEwGCy3uXXXrColo0WYaaXQCnMcyUIje9pL8Au7chYJzGEn8MIVqRyD5xzNrkVTOpiq3zjkJILQLwh7tPZOLhD7ea+TzCC1RXDKkqHI1bpWVjTEEyaDS9lPBIHF0AAuJFMq4PHxEZ659jR+7Ed/DI8++gguHR2hlDJnDbQNharabIDrN67jvY+9n5/5mZ+GBx+8H7vtDt/6bd+Fr/mzX4VNmU8v/X1uNuMJ/Pu/78fxwW/8EBwfHePf/MCP40v/u/8ejz/2HhwdHQfSmYvrjo52OD7eYbvbjqK+ZDFzaJPceTZZu8pmgzunZ/zi3/lf4bf+9v8M3/LN/xDvf/J92G43RmPr0cjdI2/W0z7rSvjpdJpabDrW1jabmHyxD0pyrlTt0a3SN2pFsV1T+LC1qOmgIecwpgPrIs+CXggrYYO5IHXSxYwpKWt+vVnn2K2Sc8hYxihnJV7k68NcBWtGUiYHkTmRg325px1GyMC8fxcXm7rVLuVnKKUCLld5Lg5KCF0syy6wtckW4p4raMi/ICIFsifZvyZN+ESWcjrUw3fUoT6tzaYWcE/icDiUgVQlD3XMA9jXSfhXyVrHn0sliXPuhXMC2EyJgRvFz6JgzAW4/nKOBZ7TpsyXuQNwL3hEf10FeJjA+dScO5SxA3DYXL0K1lpLrZc30rCR6qbW3fb4+GgjDVupbqTtRlLZ7VSAbZFq2WyOjs7O7tx56KE3/ufb7fGXVB3OCW3QT5HTKEuJVR4tbCHil0kBPZ3ctYCFjqf3av5pBZ2AFiIrZLGMc9Q9xiC8JraGloupmOLFiJifrSaw6+KaloyYZpZB4W28/B4ZnJj3XFmMVkNOlBNZ1m9Ci4f1+N7CsQXuqXpxEqy44KuHoxAaLX/tNZQ2phmNkrV93menB7zxTR/GT/iEj8P7nnwS/+pf/UtIA45GD31v0U8b3YYFd87OUIeCBx96kM88834AB1y6dN9ELY10wdny1k6tNWNfafdPHXsvySMtjAXAUMUP+aA34QM/8EPww2/9PtR6sGsWeRZd/a7QYo+NV2sTuypea7WgVgxrCa0dxH41plO2cU8cp80HbU32VZkXsHHzLb5bOaoj6ASXbWlhoTUz/PbytBlHX7XnIlhHBepCcdUYQUouR43eeozm3AQsk0GNGB/RxopI9MPFd5u8lySXz5pPQhRjp/3VMKWfKj/+2SbCfpqPl5Px2s/LXrc1Ux4tvOhE3W1ELEEsLJunzvY3/uDh7PDIFtBAnQ8se4yBQHtyOOzJAeeHA1kGcnMgzwZyM8xFwM2bNwWU2v8BgG3tXYCNpg5A7iLUlRn+ywL/eb4jgJdq838OlVFNjhhRusJ+LccfZ2fi0REW4T+7GATE7Btt4JBEEPOHL9r6tRJjkz27CIrgcFKi7gIC8U07tVRz4RGCdRR8sNUWQazAeeRK7aRXbQyBGUkbLJF91VGyH8UNI402rKAZQ2SYrjMCRGj9UVYAzsQNJp5+YiitgiahuzmEolH/UFW7M0OuOXUx1ihAvHRyhPc+9h79vb/3TpYCXLp0BHAL1TppLVxMVnGoFUdHO6hWXL/2hI52W5RyQtV5MeXSyQGZ9Suls83/XthS2UiO6n97y3UYUErBu9/9U/ipn347Ll++vMKFUETxtOJKi/S5eLhaI/dlYQqCWwHLDEvrp9dQwGoag8ltYLLUP832T0VUk5JMzAvQAPGxXIwUT+vR2LEQUNxIp5pFVlg6Fpxe4bfCmnLGdajLOQYvBdX7gk3Q1wFZqJfgrA5XLDNQE7FgDZjmw8wNQQZC03oEu3C/Ny5QaIP5c88tRdn74XIMEgLagjPL/psuCLRlUktWwNgE6tXYYRyi2ia9B1BwBOo8sWa6zuzGvEBc0PrfrABf8KpiA2yfh43hpdYArPz+wIuVluNYYCwGxqf+6GipxNxhN2ehcSuVM4kkaheLENVPGPnwzTiXVhIo9cVSqwMaIs3sGME+ftIJ0JCVKMwmaioxYS8GsBDKjVRlT6xCYtv8FuqELs4nEUXnYti1uVLCrA8n+kLh8cJSjDzuHU8GVbKc7MQLnq4AK+IFr6Vfo+Jyi6Y2Lqnb0AOdmiSxCtvdBg8cXRkDiuowBQOm9rF1YOqhTrG8u/G/qyaqX+m7jJgWuUSKNA2ER6neuXPK/eFcV67cN7kVag+PGQ7YbjfYHR3NanGXxpnfXTHwyooOb1XLQU+FYaNpJ0HXyAQcbJ348ohvGcC6JJRjgWat527/i1qEksBcPca6W2N7LoYNjsQIkUndjKZ3MbiPFwk0YSo94thVQjJn0HTDm/yOsC5GIdclFFhjbjiBxATEPv4i0zE+Cg0jFTQXbehiQVkpLIaNnIsnKxqe8htiQAEvOx5ILoa542AGm/g9Jeu4aDGGbADAJmFRZeVhO8bDjRvi4YCBZUVRn8OC7uXHMIkCL1wYdUFB8LIVCeUum7AQDUAvZgdA994heDg5AMYuwNWrmDf8KaRBE6t5URC0D7D/miZM8IiAbqErnnmbZ9FumWskr76ptkO6CV5akpoy7EMLNrWUo3ytSRpCOrogR4rq2NjXkPkg6X7w/pWCBS8GIY2BtzWEcoQPkBHUkeeALixajjOiT1eulPbWJBUpA4qnim5jml9rjEXuBQstb9754FZ++Qy80BbgcR4g1hA5Pf/9OgwYhr2kg2buOQ1f7J+1bw4rsa/yNNtM7lvDUI/37FhQnJ2d4mN+3s/Hr/wPfx13m5NxcssSYwim1zsHDo0ywegiml/fbA+bNQcMdrXYocpOmHUdRw+rEpkMghX06Fl/XqbCpE4vbgJpq3Ev1AECNHucmMKv1U/40mJhm361aqnfn99TbQLWrmvIMCBzwPf5dEsuFTin5fgR3a78mhVPFpwVfGrtvqKL8WAF2mwhTmp7TURK2Oa/yCPx66bOQ9HKvdIPH6YRsJjCfs1bQhNnW2hLKAwaEc+J7LbHORCwhquXbJn+71xuaIDULMFArajDYQtsty0ndloyxpd4jnP0zJlTTdFu7Gm02SngXYC5A/DGe2nd8wWO51+UAuCiauXFrEbupQPwrPyf8ef7cUHy38ISuJ8a/7u5ebhbtpQ1954CTSoueL3155ulUuI0YlRs2JyVwit6y4paF755MdHtdAp2RSK15RQX3VnRUEzH3Qsbmc1vLmbS/L3G6+DdslBAMJ2sIDCPt4jFiZYWJCTDOM3cHs6xpjmEjlhy5ek2R416jL6IpPl/fC2KwMLedoYWN2c6JBJa923HsQmDtTO2MV3uruDSbPbQFgTUK4T9/gz3P/AAvuIr/xz+0jd8NT79038J7ty+g1I2KTORVm7Gj6XnSKzxSrT0c2vZhfGYZzFXixHj6q9E1kTtUbAlnhppqXXBj+cbbXo9WcWeCs8kxW0PPt2+xpTEaRsXwrnbrxpXb5BwlG7nkJhs1+/NfqNLicC30LJ4R4AhUyfciwuxTRTytvKhhZzZWkengc6zfsV10DMmDB/dc7Q6kioUTmm9RYIEkUvNQ2h5Uo1VoBCUthI2Ot9JbA+ZcIAOh7BATTUUK86XM/ql1bxo3TKI7AJ4peh/FxYT23t8Ya8wLniwpCXxqmkBpJWWzBmApgHYi9xqiyMJFfvJ+oA9UOtAsk4gsO7jaWEZWhrrlsEFDPP8VunKQziQIlBli+5aj08xBCPYjDQGcc4zanCapccF2NYg2y9rq9Jlc/iG0dCFSgSzWnnwkJAgcdPJxMVaZq/MNmExENWC79nzwFVaVrvPD1vMsbNqpJDp5u1F0keCC7zKInRF3nCv/X4rmw1KIarGNpJCv1ntdNa+xxqtVAzazkifq0FqLwksY3BROIXVCTTDgjt3buEff+d34F2PfBTe8VPvwNHuaD7dq8z7jfriLUYLVR8paIlQlQeyOLY5NQedqeFCzml0UNt+WpMyP47eWhxFNeyebBOYbbClJ1PKlYF+LzJ68f25HM+AWkHR9hEH7ZRZplCuPKPm2uGAMSaE8HvOQpYm715/FNhhlUHFxzgGtIMDVkS3/dlT0NMy8H0CrzpUzz6ybPfmPNqyz4IudM6RBFG33FY9JRtJc25kYmCgrGZBalIlzoFMglkW0WPKVWcf1NT8r1CZs68PphBLVQVY546An/pvgrp/mQY4ff2S02uzAPBeaIB6ifZWPRcNwKshKTD8eM3Ut9c1UVfyXGb60I79wDbO/vfYa4sNdjtgGMQ4ja4ANtHiwzWtbXL8u9/d/LnzhiUj0vUZVV8VlPUG+ZNPmFyf98/pAhUJrpMbSqpN4Q6VcfpKBHUS1051K2x3BC/DBXqCLPBJUaZMtsK20JS4YHRMrOkMEoSobf4roUNZmBm0BTZvVoYGMVVh8oUEFCquXbuJ7e4IV+6/QtSq9bGgYW1nCbORKMTs+RZDrLS1hUshzvd73Drb4/J992G73aHWYdpwKkoBhmGPr/6qP47ddgeh4vjoEmqt4xJN6yAIa6mGiUcR7Vkz7VFTB0Iu1FtD7yY2gXsTlWNphVWIy2zVlJfYba8s469XBdqmOHU2monctmTzlsvo7VqECM7jo9qT6bwBwJ6PvECES9Hm6BPu7L4xklH02Ch0fXx2v/BSzBt/QiuHC8/kj1dMqJShorug00S28nCnXhwvdBPZ2ZPEoGtZh4qSl5A1HHXEccTR1rtuBUhF4hoQjcuExsqyGXIUMNU5APOGX2p+uq/gBm4stAKZU9McAC+Hp5930Rpc+OfKKxxKwAvCEayBOAQNwFMQr10FdP9FYoz2AcaEwOnD3O9jBiY7jDuAf3zzTRTtnvs1zzJb3npEXM4L77z4KBDAEAN9hMV82XnaTBvxCBpl5IUrD/GqwsM+WnzY9AeM3vvKaHVKOX/JC04bWSyhqGrt3a7LL0EvYK1yMijbIcRwHCVRgemFatrVwyjG28bso46m1egXIiaSUW2Tq2GeKEEFn/9bvgC/8vN+NQ5nA0rZzp7/phJt22MpE1KXzZOP6BImpNZtrfNs0sYOhcT54YCP/IiPwm/9z78Ir3vtG6AqbLixkBRiu93h8qVjbLfAbrfFUA8pga6jNXqQjhbd9DbfVurQkgG32+Ouzfo1z9gNia2UF+GwILroWmkcBC8awuGeqtWYBb2FX9SCiPtTNfXPafa7Dluqzc0TNTZq+ok+X4+DkAYeCqsVk3xAdnI2SqgC4NYJ1tGbRJr+p4ArrQpdpM5SP61XIFkRkaJyEUS/Tj91aSFW2CRaPvRdY0HnJ5S+1sh1BAwdmahFwloVGUWKvakfAUYNAjXqg9rSPn/t6aA+bMI5eJZPCIDOzs6VZjea7X/A/Z70q2cZaa+d/vUy7a96NWUBPNsp/54tgBezl9cLg10cFUzJgSoTFCSuhcwCvrV5Li9M9V7AexLEe9FkT0r+kkRvXaTYZ2/zw03byD0fYG6dL9S5jPE9tJlZaA+y2xYZmnFaZopLQeDWT00K4B8hnibWEEAZkBTgjaDh4FeSCgP/uGNOm5WOM+pZi4WyHeBSxOH8KjabDW7dvMP/6PM+D3/5L/4JfMNf+Qp8wid8Em7fusOyYScbTq15SLh96xZOT09RSmmPW+kiAFZVgBW3bt/Ards3p4Kj2siHqKo4Ob4PX/7lfxp//n/4A/hdv/uLcef2GcqmhFOrz6NVlaAzc+pbGbMxpfh66WPnGDUrt3zZip9dKjQVNj3xL7guvN0/fW27NZjkqLxY2LogzYjxYYsp4FrJbHc4bAw8WmTcQwu2zEKcqbUVNxZNjHsJcgOEK/tGS2EMvP+ERU6ZBdIKSEmJDcCZm09b32qk6ymNB8gF/yuxQfv5Q5PLMVgQhXyw7592PHiEMQGyU2RtakrEBxmhK6NYgs2B8MLQ7vznILoTyZvePuOzFAGv1N76rKOF8jK/MD6/P5M2/2sN6MC1DsD5+dqHsZtogSpTxUeSO26SKslyysl8rrS1koohvcJyBiezdKVFpIE5fN7nGdzEiia4OxCcz60p9CaAv9QallPhUadkwCpagJGSz5k2d+5zarey5VNPHBnQ8o0obzbXeLqbxyy0c5cUgnxCbn171LhUrSf++WjXshOAoWxzMS4/FTJxlnzrkrA72uCx9z6ORx59Au/4qXfjiSffj82mQIo4GG6I8/M9PuajP5Yf+eaP4p07ZyQ3DPFNGpXvp6dneMtH/ly85c0/F+dnZ066HSlsZYP9YY+3vvXH8O5HbuAHfuCtqBgmXoG5PNqLLyl0RggKyMbsZyzicueYPcGqdXEo018o0aTUN3TjJdDssUwaNMrSrGRNZvVeAl001ropnXg7LgQmYEsnzASqkyVsxZkXVxShvqEm4WgTpDZnQ8aGawVwN52L2z0+XVBKoSuFnt8xjwsUwES0+Bu/PpwCq2L6YHhOGNeWQFo0gfFcMAfhb3pOkQOT4GFcjMXpCiERwRUTn80mYkzo4dB5QQQFhUXJGAm9LlDQaElQKcMU/DNHyKvMZ63j46PJNVZLT5Adf76hNZ9O0fMA7r1QANBa95zP0oVYfWF6CWf+fA4n/rS1vLEA+9ItgLVcvVpZa91I9xWpzv9spKONVDfHx0fTf9ci7Qp2dbPVdiMN200tR3WzPa719PShqx/0hWVz/P8e6mEvjdrAQPuzFryUD6MMPUt5K1wMeWeO20SK7Q3qMIP2iCk6NLS+ubiifQYXFc+TeE4MbUhQljjoAKSOJI2UOOX3jjTjtFmwe5ApBPV30JUrnuCX6NOJTBbCXzQx8xlJgMrxyAy2Yi+6ZuhL6NkEAk7tnHj1NjhReLbf40Pf+DBOz/Z48onHcXS8G61y04awKVvcvHULn/XLfhn+8td/Ba5dO8cXfMHvxI/86Pfj5PLlERIEoGwKbt64iV/6mb8cX//1X4nbpxX/yW/+bfiJt/0ILp2cjK6LQpCbKcJ5g9c8+Fq89/FHsTvaNIQsEO+9BUA+0E+1bDxRi+Sobh+MrAqvlIor/RUFo2hCLLMVBuidKUGmcYvrNEwfQHpF6XoSC7aahXjG+lF8PyuXJXbtJkd+rlCwGM0xMfDpBUQcG64UGGCGaCiQqiJYJ5xx6ICjFMSjWHRFC/EaU385H4/sDJfQRmKj0rw9Xo8g6o/+cbmbICNAIxtAi+AuLfo6nYbZO4L+HLhLZoUpKkgbsrx3v7/z+8/P909st1sNQz2vFXdInZHDgSyH8/N9JTkAZShlvy9lexhHADd182aZ8L8zBXBbeyEwiwAf1T2OAvQCRYDrngfcuw3w1SL407P9mWt3/7JLgMM+DNs5VnmihEOcOzIX/22WmXh1ioo1u8VsNECLxm1AGPWYW994g3mMWrZDplMAC4PftZ/K1YQ5TPhOBiALqGke1xu9pfsXpoWm2nzfCXgBl+7yHhYzINAoexYZHER9c7GhxUa1VtTSvPQl4Ux9DwvLFxVPaLPPeKY9KkHrppMYLeyhWK1XJRwfH+NnfvY9ePqp92F3tB3hP21UUrDZFNQBePjDfg5e+7r78drXvxYf+MEfhPPzs/CZkQVVBa9/wwfidR/4EB567Wtx/wMPoA5+tQBpmN7vAe9937uxO3J+P+K8NIyXzP2QZvwAV84JeQM0QEyyWWqeKy84D32m2xLn5kazuLIJ52a/ApIaFu4X7z0GQSjnvAtZK8g7F/acIIUmtbuL68uNVo9SXFo95YORFQuwUkGaLx2ZSHndJSOGW6efqi0CuAHE1OmWnS3CUJBTbhVkiOyWELd6qgllg9rGI8sz/8MCloSlxx8huCmeYpxLQV8rvMrUzO5AEkx6pLJXpStJJh32NaqjD2N2zHar0manyVY+h8bf+xb36LPtey/W5o+XKw3w+QgQ+DxGBPY0DFyrAG6AunLFP9jL6jyn8IFLOxHaQyrUllQFcQBI7MdDJnMf0lSsJSTlkW4g00JVuyjytPQDaxET6vUDw8mLizjduWJna9fFwJtibV86/arBOaIzUbHb3k7bxlFXP9X7HHFJiLcztbh+FydssDt/GmkxHCHS11EvLly059oDpXNmgN0IFiYTzZz9F8bzLaWojAegWrHdbUFxCgqKIS6Hw4ArVy7jG//u38duexnXb97Cd3zH/477rtyHOoyIYLCgVuCBB+7Ht37bP8Lv+i/vw/Ub1/Fv/s334uTyMWqtpAkjKwZIwG571MA8CqAnO3dyqbOQd2IWFbY5IVaAM2KmtGU+ZeS6SdHZ0sYxit71gDwwu1o7wc6fZ3G5eMYMawntSnAppslyEJunDr1ozpKWJ6msJ0jsg27Ta2JJ6cJ7XmnM0Lz7o2Mj6P1hCX9dwNkCEFbsi+x/viGLe/sldhStXVLTGM+aEb27wqXbpvQUUlhHc/61Pq7AqpcK6h5/xyuPL7ksOotByuFURzq7JSYmjJKYqOVjfyg245BtQ21EVJV9ix9qUJjFHjY2VO8XcGtlv/HT/8MCHnnJonxfDAfB9iU+2b8IXYU5Xzn+eAA5AeA2u/nfJ05awXGIGNfwPX3XSIjP0QbUPeTeckaw9Cl+F6UcbUXPrN/IzAlgLgbkpFNWBOX0BxIxbx0wC00XeM2eexZO7eoktqs9NtXFN8EzfpcpzuiIV/D8Lht68aREDxVxYZh66mJvPa4QM6UAOWA4g6pbtkJntSx4BPnZkWNHJ0snWaNwaVCcnTZ/8gDUsa19drrn137tV0MYcN/ly+aLM9HWpMb/63/jrwE64OS+S/CAE78m8+fGbC5XB6CQLgZbyYLncmNUSKhMgwImk6cXCXOWw5p4M4Q5KRScS6S036edrCm17+Om/ygMVQLnjH/Ovmf2qDOMihTgHhaNncVtSvhaalGUinPSppKNluvytXmUpxpm9XPHo9BvARqKmnHckVvpqaPSu5MMFFGGAwyNXbIE0wmZcraW6WD3qheJCc/gxbLrHAL3wgpOHxulXPPA/5g/89pGuF4gq49iw4Rx/O9hcygbbAWAW4mDZlKsKnDEKT2Gy66AOHEC1k7/Ah5+Phu3Xo1ZAHiB4gTieY8Gcgdg2rLvn4+YTEiouuyen4PY7QAMOBw2nEXZtVZwowRjifT5HG2mXMHOEkUZ95sMgTWLWFHmmzgmd8Pzy5kiOmX+V/b41K5RsPkdyyi+k+WlFy7kIEwPdsgab/+hqZHgWfA5FjiIAmYSqa2h1Rab7uX1dnxYgEsURfaOBaejYb3AqohwClrIreeMAdawZtJpb26ETptC59ynsJv5qlWgsODBhx6ENOBwGKKPet7w6hhyc/Xq/ah1wDAcFsfTRmabl2w79cR7USEVzrUUsixE+Ox00clZCvWCsG1F0OWwGC4cHFiaw2XxPIpFCAOkQYbvNWgNs1aATUTG1CTibMlUQt3aTdn5/FrQA3OsN9VP2BF90HU+nZdgIDGtd3wXOg7mQ67N1mPf0Y45MsKouQZ8MxWhMmGB6WAxmw9W9c7iYhuqCfmtJcQsFGNK4B7GpNA8YsBKOnBw9WjJJ2HsGijpWNp1mxV9U7GdIekAoMNUGTb3qN+IIz5+vGwzq8Mt5i84pe/FFgHixcgCwIvwQnSXLsCL1CXwecwJs1IziRwJ7LDd0lCPm032sa+sgEFQMvfLHGbChXUoOVJ4UVBOf4lKjsC+DspcB071qn3+p05H89V5Fld1ryz7XFeM89DkIkAjekshVA1as1MRTTjGhPO0VqeBQ5bxgwwIg3njC+ljVcFS1FgEaaCtYHzUBSV33CnZip8aVN30WbtvGMG4rYAin9/zcDhgGNQU7OH9tc9wwOGwn7QEy41Tia3q45cZLOUY6YUU2LzbFwUpNbFcDnLI9Wo4na1s/Om+cvk9F5wqpg4Qw07Sle24aDwfkvI6yrtxHrgeBdVnbpz40oxhmqFFzsYVaIy5leLGqaEMinPkGOrE5Ne0+bbvMl3b0H0wG2Fci3qHi95Ja2xlf5lMRPwaPmf6NTf2/xLzpZCYGgoZ2cmdDFjyYDGeC03TDDE5SAgmoJhaB3T1dsg+zS6aYCuQfNYpoKoOALDdbtAl4PmrntE91aN2bHYFeCdgzQHwiF5GfR1fLQXAvcAOdBf4z0qk4oxX7Jv+ehDDWvCPFwp74nAYH/wDgKoS554+u+7xo7L0kNb+nPO+mxpO8LhvltKFU0pxtTMPoJ1+zZ6yGJNVAYOkuoiVCeVsE+REe2LjB0C+Xobv5ckqQI1Zi2EW3y1XMVp4XgXLWK+I7CurbcVmlWqvUp5qJouDjQKvzExzsdOcChdS6phiaWg4Wy5Sh6ybMtroimkfYkgLwnhQjbSo9tL9HDF/q5JQ0mjpDNHhASQRk8cXh+uG0Enx5YghJ8KKl0a2U7Tqzd/DmFSidXrGqxEsrzRwUpguG1QHbutM0KrcHIyR3NX0uog4GllGQlWyp1tuZCnjIjE9kGqoWA+1saa7/TTjIubLYMOoietFOeLaBWfKtthgw0tKGTUhyviFp/ctRYo/2UOMIqcgsrXnz6vBq+Ywr2nO79mEnvw5r2XO6eA00oCjyJQPvjRCXyyP5LF9s5DQPiXR9DXquQHp4+iV3DSiYcxn6+81wdNcuUHFO31+GxsWAUN7U5tn3UgvhUPmlSuenlL5Um3SzwOsx5eiANBLVCQ8F88kAOrq1Xu8GlMJudtZZbAb69HDjiPWLfCmEY9x8lMmFvG6WoluIy0aOGhI1VusxRaJlInBpKZ1gzpXTrVkPhHbyoUequLYzw5HjBnv3QqUhEwhuJIhkjgGHTEa6p0q1tTHjL5rpiT6RfclnmxFhpFqDA2J+rDe9ehK4lDMKbe5e+BSxLwydYi0EL+Bdw8KHQuUYl9XzmvoxQLjaCVYILl8fAPEKUjI2QSsnm0RXWOKToLgKvB7vIZvkN7C4pTYcLqrWj377HLoViLQKWTJWuE2B/cREbvrZ+2EFXQ7IkI0ric59KK0u1loJ1JErgGXM/Iw5otOVfted+n6LvI1GESsolZPwfLrWtbGco4jVyNxMnQgGYNvY75gm4gRS73IQjfiYkjbyEMxaBVyc0IRSw1GHn04QIxe5PdobF7UKbapR1b0cxnHJuD4ubT7n22/0wXRvy9FgcDnWwAs4I4vM77Qfjz8HP7sHQ9waHGOALRnS3dq7X/sIaFOaa8W65NPvzFf0LIAaJhVddzlPIfPC3Ko1k3YV912OM7gZsZLW7CZG98lwC3C/T1zjZSFc7aYq2N6RxFS1Zy+osanHXfCxqllIVVSTjwSzQ+L6FHSspJb5pqaZbKd5DOnXLlb4CJstzm14kVuYiI7G4wsNt/vPuyK5WfkkLmmZG4oX/YixlqnAT5mUWOWLo82jKF3k1J0rgWxuF+DC5sYG8hpiWRTCzlLecxdZLeqa4nt+LlQJLlYCHowFJavTT568Na44oBGc1mi/jhx/OFmrpZn64WluND7r657ARNdwutkC94p3eAVQLYRIlgXqvbuyw9eebdiTsV1bfeaFoVCDqQSovWtn8in71M7+CdwKhQJepxyG5yoKVNfzgyOZrVbyaKWkzIB1KlhoWz4D7a7dIoPZPApvNtQT2xPIROIzESjM7JYCKRCpmhq4xD1OOvOK2CEGnKKhdu0L3CIiX913i84q4CnOOB4wBSBoazTaluUfV3pjL8ayIGrccAv9olfz5MOyIu8lNcWsYzhWGab//QB7vuFPxxYgUG7HStR6PCSKjvFh7YjI2VhsQDl9KxuN2HYXxjgJH5aC+wSixWkjR1sJewzs06WbYtEtuSNKn+Z/S2KtenPs6pCZrpkiNxEG3SVtwxVyuwpZ2rr9PVcwZvOTj9jtFYSmQyWhBZIueViijpSFyLKGtfON297zfxzSQS0FKMTA2Fa0zRxAa1Y7I3JVkeQsUCT10Fmr7JxQVMnsG9gspO+Vo5kIRSF8Zg1LobFTryxkyi62K3T5Lx747TIuuDq20bjgpKWWFejq6FDqOgQJ6mOpSr7le0IasUTfRsN0UZJdKIcp1wMerLkEiMcvC5dRaBEx3O9/zLUoIOmNf6Id3B0C3ksdYRreViRmutMSWs5T0cCWbMvJpHr14bz7JqOmRQZEqsYeIue+TCjoVKURwc1roWKCcvneMWi6gRAAasR3pg/G62cW+mTiFCIaolvXdS6As49Hli+76wzAeqcX8O7jMVfMdX/3QqAl/KF3GvcIe/++5MO4Fq54AOYT/5n64FAlvN8OAy1K4Fm0bfChudpdIG+RwW3oaAUZMEI8JkfRJm/djr/ibHd6po2cgngkSmnmx9Y8VQpOKSHyU7TUwKBFFNgNkUhqeLpM3rbHko8vSJ0H9zyk4hfWpjBTZvQpNRBPqWV8ESZMEhrUeG+PLPPFaWIKs1sg5kTIIQDatMsNFnwOFztn9N0Pep0ChdyUlxWeyox21d0IN53Vs5a7d2U3p0qqy1cIV7yGF2dgpS8cHBWe+o45c6EwhWzw2GJq187tdIEYGI7LcekxtS2V9Q2yPMngm0sJXrKDfWOKu7/7+f5tr9Nx3yGfuB0Ei5rqqcY3uWpeuYKUHYg+90WDMk28pK/Se/OKB40GJ69ca8rzAPPDg7LqYYinKyYQqBMa9Lu5drGNkQKJWMX2rIjpYWsSQhdF3XAGf1QMOdIpC5rWPViiJGUSopWS2narPuB8XDwE3//95H+1zf/nhTYNv50mH7jRe3/V83m/3xFgHoJZhF3+TNvfNYZf64ycbb8M5OX05cJWcXbe6PiQmAjupo9W5UYZrn91BxdiuPppRrVS010GL6Gan8pQBPohJa6zQrJqYnWlqeg5JoW7RpDS9jz4IPoWQlcUlLG+dxKxRLBmwjwcS7cGh9MGz1TQpkC7nQxAWwphOkRZyCdaTWWNElMQns1TRiDtzh1Q1Y8I62NQEyuYLrVrnYBlBL5Lm3ciwCddt3qIoDF70PDwPdN33zvTOvQ/P/FBjeZCb8K+bGhhf+Rqk6QDCdLMvu6Rfdvd+xfu5kKetc0IY4W46e19MiF7dN+TTJhubSIjg5FuJcGVh3JQrVGhkYcsGEtPEnZJjRZZOM2tQhj6jqh7vZhOsR2gWccLwbmw0yyr0YXVOiNLQKi/V/mrkBU0jM7bieRHoMQD+kZUx9VMMxZTedCKxxCeSxkvC+WfS6lECkFrZHLi+vKiXyHg1YSZSuW+oCVA2jD1fPlVvM/3z365QgD0gWUIt79vx++SyhQDXa/8ef+YZzZB2S/lzoC8+aqqcbWBWEiSthdFxkRyxA+xvnTTHHhqFziDIAh06ap0H6eUUBUmboI9ON269nPgTduq2kRu1SI1e2nOBqmU2kG7G1A2UaYux+KimV1D7mWydttc2c4LaLlD0QBURiDWHZLTKqL5vYyuQ9W6IH2OXLOXwkBQ7qQWChHqMLBP7ZBsxdyjSbnTPeAeCXWMEQIgk9rZVdD1XJNjHrBS59eR4Wpx+nWQrb33bQhYf6ghZiKtmozAd894raYEE82h29ttqnzxtWVQq5WTfkOPVyIfkfHBl+kerZCSN2Jymhi9dTP/hhYCVltY/YxWj6FLwRrFo+k3lbqeVqMttCp7U4QxaE6Zs8QQvsmDJiypXj+NJQ8KE1DM61/yi46u8Yw/zwU10aZR2DtfFvApViUXgjY6lcRkONcxJJbaTQtqcrV6mrY0Frc+jxeZR1QKzC0sfFht+vv5Cx/1XCj3cWWPo8BBj6PTV2vVAfgpQwC0j1GFT7L6yiKP99YqDwl8Tic/s/H8/8+dgVIisKeTSygLn4L/uhE24sD84TwXWJn3abHthQMymrVthgkhK7IEeHHwkWQrmcA0FqFC+peXzyqtf/np6mE+RtDLjITUUFa0QBqSdVTpI02sZS656efomzcQWv7usjPk+16K7t3JUz/y85CnxfK2vOU5aYsLnj2WmzIbiOcvmdVYNIjiBER5qUzF39Ml4wRRF5QuQVLBm5auL1SomFog6vrILAST6swXJZR2+pKWgrDB+uFasjNTtHPWbvAhel9fuBqDJVvoT2MmhAbFzFMUcdhgZRRuLBCVG2Q08znPaLLesFzZ3s6MBgIyzG6nB8gOuTGMEaSheS0nMvWWuxjJ12YrOefVesK0MceNskg4khRKVtDGYI1F2Lmdihl7um18CaG57DzAgqXwWfjYaImxsKil5bueobMB1qWCpNbpPXNZGijtjYpWLF7RkKf+8sj2BVAAIQwsLIOA3Q4DCKHisOhnf7Ppvn/uF+c6qIOdNyzhpK6AK/E5n/P37s8Nwvey/3jLhzl6wBw/2oA0NmiRROUmxWAdjtIwmGeaVIWEkMj1IU6oC4COHo2kKIgKi26YfJmESfIGdjUkrfuBmBXxdPCSdrrnjxSqukBNK0yA/FOcjFcTGhd4Ja6zJBY+M9M8N/bkTMYZIUcGPAkvCAKipYrnqhgyZqVvzK9F8gVSJN34le6PHlGL0TKnrpFzKRzHrda2qbWoEaaMeq9IJC1cqW7GIOEMKGeBXbzVkMu3RlaGYfkiNjgKIHbMiNLYbaWBjU9V7IvQqHH8EIUCgSn2HXiI1x8CiNFOm/DhGn0oJweRCUmZXhTp8+zgLA/Otio2+SCh4Friv2ICBdifkAkTiiMNS4QrcQZ9kr2Rvrui/s13z40BsbaGKmvBwyp0bkgrAm0ya7b1biTaCWTzjt+TCFQvgJgcS9kLloroKx76BcnBj+t7Kp0HLSgkSxWAU6Jf3eb0Z88y15VV4zAw3Pl878Uey+fzwiAL4EAUM+hW/AcbYDiwrB3PldunD/gOs5y9gAOAnYYdDifLHAB0UXLuovh2a5mzg96nN3O83vapi7DmfYbnH2DTD7qnBZMsS1MkzcpCfPVTgEdYOIBLamVbjneTJCUMskiZjQoiUC2UfDA0xqLPbfd9QDKrVn332MZK9thOD2Lfj69eFs5iBTdETFvy2WyMM6an/lER8WShgXgeBoqdvInEr3Q6g+mDVuumFaOfqHVP65uXnqi4ZunlrbU8JpojV9fBJPfXWH23UOueqPa5siInGAZf4FJTaCUzEbToPTxN5va3LYBhSRDC26SdcdaIVHm61q6MxBtntOfH0WnfRvBBMprztHuG2QM/+Hq4FIhi6afnHvDPzY3Eu0gqvYZmRiBsWk9hKq0TC2OEFq4873wadc1OlQXJ+7ZdtcSF+fOAi0xMIA56qhnqFGYuxQCBn0Lo3nSnRAp+TCI+Kb7baaeglGgmPprDEJW2Ov3Gr4M4+bPCsw/nwcJ7sWK/zUiLRLEboHDfyUO2MQFkKDyHP4SX6YOAdcvZFkBMtzwrLP265dATX2AqYWzn3aQ8ecDdpJUyHoOcT8ljXR/+GxVDRz2WV+jILKDcdZpbbZ2g9pmXmLI3bQJWaKcsFTMk2E5nCdrkjOztchAmgRoTeiohNWdK/J40mefC0q2SbirPuPd/STIEHscgufjMSqCYTQriplsbym7foaRIGJHscIfkM2+l83I7j7OSmKFrIMwwwiSMa1AeYJ63nPsGTeAdppeGprjqUhLLdqotq5Z2Q6w2PVjcEHAkLqKEHvbC4LfImrXuCx882fMucvtYgv0uZrfwdO9xOZA8GvmhRLDpVFgcyhxXb3r0H6jBOCWgi2MYaPv1jb7lBQZGlJ0lvQUTrMR5hRMe0+zBqPM2x8RNkpmkn4es6S8bDeH1DyiDxbZfsNWeQQ4kO/MfJiY/35ZwozD9UIQCMYHN8CTIu8XWqnFLJ1zspQqiayjuyMbCBl5U8g5bX5sH4ZJGkkOh+b9B84dxn7B5i+JeMD3pLrWAbjbnkm8PF2AC2F75WWuRO4lGEG9/f/IhYFAvOqCPoXh06lNGh0I1K0bh8lzVG6D2sOqTzT/d1YxW9tMilnjKRAkRVi2JcHRljJITXMBkG6gnR5S900zBH4sTo2zY2BWnysCMWgnyG5yMyKgpnlcY6E2MGpiga/dqiVaj5AQnW0TEnKUqozRExqvzBu4jULS+D74l8mFvsJ3E4LNksQ1kP68sFcFPUNQOnu30wfPHlSjMkUAMCyecr5NTjhFHt3KYXWToKukQooWdaoY1tQMTsaCyO1ZZa1ADBjgjL523UF3ZhjOKRUwVIghznZayjtKstjpKPkYKdgJ8jjfK3VG9JpoMfoMQ6cKWV/AfJ8kZBy70M1Aw5PXXtZd6KjqRU1nICwyW/xc/R7Fx0pCee/k0MYxzBhKcpH1ASYcOVNx0pKwJ+Qulh0/5cMso3JXhTGwCcv7eerIMHk2zQEUQ5FddKR4pk/6PJd/dqdQS5y0sZE6wG0/oYAFHLTDaA0nj5ZUpAtH0f77ngdQmToAL/cmf0+FQHmZ2xB3gw2lbeVhGwFstLzASD7M/EFdMh3AMdYiEA91OEjwPmz8clJgsQf7HkxcwjV8rJ88EKh2nUNBi+c03Ob8ADLaWpgU5UvXQj9JCKNwkHT5drflVAOzx8Rz9+x21wEtbW6J3XIMk0Kb2ndr5Rl3+LsMGgMgF0Mz+pYBA8qMYylatFOXhkLFmaKYfNWpDWwFhSwIxU9lnpHQzSZxrBGIbnbCb9rioHqnCSRbUG3sIi3GK5ZiaAWNrLuyeD09MFu9q+WBKTLnQ/y6DbLD+E+rh8QUlsXQ33AIVxtfsHPse0YBF9GubcRPZmmJ/PPy+fk0BEqKdL8OWT+uZXFmkX2BE3JRTI3f42mEtLRwMskCtIIlCsjJ7mDPivl2LvKqSSEsJwYP9bGYa0+dhhHR44jxwRam50199eiKqXkn9oTAxN9wTG8O6DQxH5erSycb+hiq4Z9lsCgzAgvnYxFwUE74O1oOfsI/4/13f5ehvbIZAHg5OQAv5umfF6CGNSYpPXKhE+DaSkTwYi5zFmWB5+fTI34AJBVR+yjWK5xDrZ0JrwxtsRPGgm0NU7RPuz5VLKlMbiHizOYWY+vWxT/NV54Y4SEPXr0XKZqZcKKsuTo8RskXegrmhHnN4D4g2YgyNkEhmtjnhH2hCYWRtLAKuliSOenZlww60Q8dl6s4cViS8Ayjys5H759vtQSznrzIJGBq16m3dsTkeBjPxabOZ1LxN3U3ps/eT8yT6jr2SsbSQp6UaIWIrE0qE9vNQYTEgp+gGBrEdj2MkbCIexWnroZykmvfEM1yiBwP7FAWxpQ8dynI3HilVTpVgSfRqsB+t0tLxXmqV0WrP8oKq0WpAc4g4lULPGLQTbBjgPOEioQWJ5RWSEoKrK9ZJRpdAkrR0ybcZCr2+htVLKTzyMZBIPLPIp3w8+fHGAS1ONkppxn2NKvA1FhbAwJmWcEd23RNdIqk6YiUAWMMWp9AJh3x3mdAPUxHQvVp7aEurX6aQ5ssZO7GSlQ982FVr+JCQOVVWJQkEeCj63/q2sKKEUrwM5wBxzEWeLcb1+rD/FcHnRIYSK/Bewt9FeAk54jTQi9oLc4pa74l1NXEyfcMtrRipBCVNdw7g8Tbig6uNVpK91PbZsMmfuztD6MCRLmRFvl8cIR4VOHfRS5C15/HcUaMp8Xy74dI08wAILLGDQuPhWPK60qqrJ2YLGZ1EcnqGzkLZ3ET5aOIPhJimXMEYDvx3OXpkyslijBpnq817URMSTXXtVJR5Zt8FANOr7VZWGYXSLFWeWEfL7TAFtdQBER2tIvC4mX7gpycLVJ3sfgZbN5gQ91CKlja1A30vufU2pwBClouxbwMdLZ9oh60ML3GofAGsxjw1z66mLf6EjQ80yqg2IUrXFr/EAh9tMJfoVkfJLbZCQLTIUnRisDpM2WmB6qp/JEKsUDozOJBJYtsCONWiEn2hMqFF0jqELPeHVPoJtIEnY4dt7lWnb++2XZKwpFbusGhnpd9fye75A+626YtvkjKfr6Se2x5dW783gWYf93HAE4ApIX8sH+Axx4NvBvvmj0IqEgqUt0MqneqdFbbYStjJF0ctZKjbtUnZxSm2glZPZSlt8VMu0TPlie7cKyHqOTs8bhFd0/zxel5azIZLXwPxc5QcyCL8mShxb3GU91c3HPpoqHhUCwgBMFG6VQxDzXyU3NsezN9EExfg4lc01CiWtoP51WeoSALLczl/WALHpdMmJA/QPPc9wXa0+JTANWqLCgR2oLzwNn3M5V9pjx2RkIbPwXQzkqKna29iOfgADdqnntHTzN04eH0AKQuRRvnWJeARqMjiyA1HQYKkqfC+fMxspkklm7K7lVvugR2K+Ui8x49Yppr8ZRrjX/GAr/rcjJTIyZ2LIveqKagWyuD0ZDNUeSvZN7QxSg09KwJha5BFxrWoNBj6qRYvG/ivDVrHeyQ0RwFWkR8a5GyyYW7YY1I2ccmrfnjeUWBi9J3e2M50BaCWs4OGOqsDdvvDz6/nXkyurfN38fTHl//rJu8XuaiIByYn2sc8IudYrSy6aMugxN886/EShhQg/uQOj5uto2+balt/tztxO32eLuv53ek+iS5pGKDXMBB3efM5GXucVWOuyQSrSNw7eOXpPmZlQywtQemWKIbfeE261X7Wj7XtEhYQnncOI3QCuesYpJY2sozh36uubNEaD3Ikyn22BcwGUQgY2QcGqI0RKWyVVB9c1a36lFBq9W/xyzCZLRMKmQq2CA7zXDnXUxuhUwgOrlFr1YFmXdYlRmEhF2AlQpQ9sFqOCIrY5YTB6IrT+Foeh/mtmtlsdIdedsJimxhPYxuxez9VtZSNV22M59SocuQ38BFB2n2pSv4Z7oocIU8Z/AoLcQhLqRVY0e15396tQzPKFd6MpFg6LRDpTda13o5TPOwEPq1wgBQtxazzeAVP3+tLd4R9O+jICp3OwwEzSQwtCjfJi5uRzCjjdLzJBDooRG8hWiJDQVpCV5aWfeGNQp4FYrOMCRuJd1YnNRnSB6Syl8rRHmsEWeBK7h7IXBPmzpfSRpgeQEb94uZFrgWO6x1IFCkAZI3cwdg+vRc+Dd2ebTdEthybHyrFOGUxBOO743qHiYGtSeSxgD3DL0N2gJTtda5Rg+4WvYTvlLXQS7AyqK46JduAp0JTMIgZfKTe6EL7XKAkGWtzSm78pOgL+w2fY0nkUUjIBVXrr4nsTSnRSdBVvaH04LbCNImoaDA795mZDhQAqbMLLf8WfQDINvJuoYwJuMPGHWNHU6dkqYqEjDdih4rhRhDX7ImLPi7seQHdOpiCfYsMYk86fFWoacWNjmaxZUrCh6l+7Pv5aP9b11+zM5/0Ao2KsCaaovGXTAzvMMUFPop+tbSDd1LTtAdsJ2vlQrvbAWMeR49QhcoI9rX6y2ziiqGA2sKnFLuR8rFbvYcEeba0ZKuOOpRqrXSJVcBMo1tgocu97TC6Vzrm4KU4xgs0jxc5VAw0oWPLTKRxgJgOlAYw6Ek7oHllSD5jmanVym8PQoAcbeWv8HkTtKs/2aH0fYeCu9SBLzSIUB6MUWALwe1aHrBb36WCzaPAW6Pe/8ZheMm1iCwswBW8HAYp67DsN8TvBUKbMaTaTfwe5a4aQWy95VLS1XCwRDJyuMKYTF6V9uhrdjC52pc24jrdK6gRaXO82z7upJvGW0eiQsWOCQD29rpZ8rsLoxPe2r6rW/a8WRP0xhQNOXvnCA2rkJSJLTlUxHlEPZpnqwOQyKje2K2YzLb66ZNuhUE2cUwz1QX7AMEUWdFnU5XPXPOOfA9Ic2vWumdHHWldiCx+etaCNEt3c3JgSFKNxZlojtJGKNxjO5YTSmyUALmadD0RiutQJp9HTbD7fZ+JqBWbNAXZO1HL2a6rRPB8DbJ99na1eoemOV8ZSQXZDilg5dyGFEvotVn8tICTENLHaFieqgC0dwe76mwKIphUbkXmfMmvCgUCxYGEXUAsDMjgl2UxEqGYLSYtvusOiFpnNz0wIzeXTKbbx82sulwJB+fuSQ0woyE5KhJkRIMIUdKI0JBVdeBbVn3bOSyVhxxwN5LhPBADgkqNrJ+9CLHG18t9vvyHL/ASw0Dyl2A6fu8cyUQaNQBRisgF3aOixHHm/HIXXgYKXDmw23BNrRI3miMyaOCpZJdAdahia8HlahahZb2w3DqnDcuhnm5n4x7+bvka3V/eAwUbAQA8/ynQBM150DrdpTpqk6Rdyzpe9VpzRrkFqXQyszGPD81B3GYnYC1MgKIbyac88v0eeZbgEwgodZKN0ojHAlbjcAzCUXSqCApEhKQSQnUU5ib5L3LxBA2EzQMabmLccLLk1EMs2Kcx3f3BiklLppfgoz4VXtf0Yrab8+YVGwWWIuAU0qGsdVVsu5/p9Myfk17JtxooBTHG6IL0UFTrlvt2nwTz3Urm/WYY3elOwOs2uESRtNKGukC6+6yCRqEdB6V7MODFPC1eNtyMaBtzIppfjMD3PHniy8YcieQdA3JA8zlflO1HGfELTOb+oQcqNxwE0DSPMx8iuTyCQ4HJ4O2uRdJqerwxGbTR8U7bHkBvVbxVZsG7TpWcPRFo3j9jfeCAn65NAB6MUYAL7T1/1yKB7t4b54qqpkIOFZZV5dWwMz9n/793D7Eg3Wq6rYezm8G276a9zoqapHdJEt7jMfL+pB19tT3k95yrqtMibUwGWRRIH0rrKk3rSCxaQSDOZFQnq095Y65WkiTihplElUgcNhSQ3I6Wc/u+MkON+fxMHcTe15BJ9SV8KDPwrKurUBE1Grqz87WOTFYo8Z/amvf+99tOwwjipWWVeD6jD426G4mxwTD4po1ZwHPG7m6ldD5crKEw4V4LtHeGAQaSKR3V4T3djZdNGjhNHlc00z0HfXMmMVO5M4Y8glxenNMp6+u7I+bc1mJ8LVv29CIfdzBpWA0tczlYh+5k01WQ6nNpNNArIvV2j0XxWPKzvam2Sl99GWjBnk+SN/MmvSfJmKDOpRKQYHElnk/uvnYLRENRmVhOtk6HFh8hOYDAq09nqT8NGBU7ypp8Tn0+0nGwEDkaQS8srEyZJHJdPGmBR/19Y0xMYVGR0QIYlJ+Npg0RFps0gXCqYb6hN/i+92eISzukovMT9V/r9RFBP1C/PfGWbjO57HJCy+y2O+FdAD0crQi7v4G3nkXkcUDxgXqH8qlc/+AjlwLkIKB6lNM8dR0z53cN4vQ8k4NokDsayrV8aTM8ICTOV+1beWuQGeCgzMJrBiwwbITFc3LPC96JQRhLRC5RjRsX0cje33uiAJZ2R1xHQzoY7N3Odd+VldlGlA6OS16Z+3IzR6cQwAYQoStAjZPi41VNQ8p44B17vyE71/VPMWtjVoQswra4yQsd05rsaaZcVtUF4pLRkpMaI7Mr2X2pCc2k1aubD6JBUMEWXOUaknz/LS4G+2PYkx0JmNkEX0zWaQhBgS95egyjQBcC5OKJLp0J4oWRHdJ3K21uezkdKcBF/YZBbHdknEgmvWSWKYWthm1WpyxFtqOErNEsARL5dR1BkGuguySSSPiRFHREdd5vdMi2z3QHJXYvi4UZQz0bfIOrZ0s3eo4O2y7YDRcRC7hxUyHsTwumZYQUSyCbqLoGrApTeC335nY72xSAc77yMmiw3zjBoWrlDvTnmXP0wVAvJcqEVCvJhDQcx0dpD+705oV0CXGnv53dnyWHyexsZ4pYKjAMByqnpDKgSxsJ0Ehy0ziQzMp8eks+q60QlGL4zGTlymMfWBbtVgc4BW6YUTnTWc5YoictfFhn2jnc674hBamIUXJ6GyI/jIlMqBxB+iugvk2KuzKyDI+uEp+7TFwh1SJhgsw4o17S1+Yo0CZwa2WZpZS+ihfHFxRLI8CHeXDU7B4i47rHQpNrIQWeuJi+ybR0oqFLs3VR3mBLPon9pVkJnqaIr1KCpntM3jG5sbzZ9Kz34303jolCHP3VcYTsfy8V4o0eRJb5yXYKdweTYXaNBWv6TNpokfRUqyC510x+aq10xT5GQxjMBPFEVFP0fd0o3rmkoApRKcYtU5cGsIUi4NQ4UxMuobc7rTpNM93JnN3Wiy4mW5f9GKJWVa9SGYMG2vDpZOIev3Oi+i6jJJw0X3dExXplIpyva57qUt8r7HCOt/J710Ev3/EQjPaSrPDtXej2DugvDGcH24aC6fNf8Yo4ONgXyFP5ad/8qauupp0af17PpuyXm0kwFdCrXiBLeKdOWEJ166VOuYCr1RfZ5c0JTzVMQQI2O+pTnxi3eKYw3D2OFRvEmXD0ETrCVbZs8s1gZ9ZXZyvrZBYF+exBpNPKtg+m47mfa7Y6+KCy5AU5K1fzZiMRiWcrWteotDxscbTzgsqMyOgtfM7tpdz6zGcgpOP3uN4MYURsWqeHnqb1j+bOa3QQpVGFzPV0J9aHIUnDYMKphTILg9q4vwZPzZvB9PoZMK8+ebvnve+kmcx4PhKSBnzXl3T4OE16mDVpreey0izx3URFOC/F0BEnlvg09HFYmo6k4RZ7m4FJmOmdVKdu1Ljfdz+bIExEiW/X7USW1tiYlFTbbYNZGrRKjH1x5dYlp59KzC4OI8pSCo88jbT87zjHwJmxCVaIbQLFbs/ZBC9+rDOdVYKHS22VEWnV8qq0rUIZ2TQGDvUyX+PYwCaYkJhFwR3xK5CE9Pb8hnO1TRDTG6J4CDxyOOVE3tw98TyWWtblNimBy4aMbkJSKJCT+xrvSG1uT+32z2B8/EgeXa+sgfN44DReXYNAK7d9fT/XPbTF7vTrlcbCvhFHhtQDyURYKQCnvpJcYoFnpenEf6ALXA4nD8B4GnaBhZvNoQ4ywbRCG356LGVEcdyTGpW6Qs9bcsh6dHfr6hphqf+Md3qPmdjFM75N9TcxbD2m4iK6qEEwQZJo7kJOa2WS91dCgfKfnEF3kKIQbMBeO2beRCPSWNKzFgs0Hr7s4edhTELnBEX46E3lk/XFcT9T/bwW0XgTCnTPTM1QOidGjt5Uq4zMFVEzVg1GwFxGdoTyYglabYUhkhcFIwIpzMmr3WLBEaESEQdmkKXYupRBDdAw2iHgKyVSBBOz2xjE5V+klS0W7bEBOdT+fydjqH1LlZZamy9iFOkQTZ6rmF9mcYX7bFuUKXOmjfwX/RgykZUU7UgF9IZmavhoyN+qQtBMxEptOw76Cmo/leQwosuvHoYj0JOdyoolnrdWPy21y74OcZjmSX16QyZ8lOMZGCjHWUsqokC0aFcaXS4yIoY77OK9w9DPd9uDRF5wOqmv9h5SF2/TgGl3n3zf+SlttC/4EKivIxWvxfhTT8SdABPr4gAHQ6USA5J1swKbMp+f36z1uF9YJkERepLjtntYtwsjflR+jh/Rr5aFV4I84NHehdkhiwqpJPRqF7NcWyxrExzNGYxoSvH59fIlkAQ22lKoBZVLJttTIMcLoBI7X9kmo7bKStlmpsgDX3QZ879mSY2jwPbqxoWMJeJyKiG2ZVs07VTT0Pntq4Ec0CMqkOIGFwEDjRxhbfz7Gme9jnPXYoOotg2pjWvEa4EcqQvIipNIYwFgZCGFb0qQy8bQRSqzJ1v7ARFO1wIBFLC0jLx5fsIQJkQP18TdY2IvDikoggy3EOMEzCZDdCJmorpiGKedCkm4AhpbBREG5O9uGtSPEHT2fXupphJxrNkIsQuBVkPY9rlqOCnvAx1e1KLPY5dmkVx3y5g9UfMtBnEPBjwCGF/WqsUpKdtHbHIcpmYLwKT7LJKrrNRsy0Yktl1CbmbEcA/UrA8+2inHT2YE0GBQcPPksMQ1P3bphcjcLQYKvq/X72QCljkXepXoMPO57J3l+cwu3+hFsAXoZh42KyA4tWr1YIZekjDXAT0+F8sugSHw1AB1lJ0WjH8bBwJTotOKVA2fjM1+bNLR2kTX3wcMRGM4ZA/aemp4I9vKiuFYt0Ne2GOPEdnSkngp/ZbvUgJ8sdpqKEVc1kgfdEy4Wk+Z88Ajxv9vCmZ5ztcw4CQDcjYbIdaooCT6XF658O47WqQVDsUYga7tKWqtLZxEJEVXfCIetpK7KzWtlkQ3o9whnqGy7oJAqFIKFzdOomYAahZrzDnOiiy/d1H7o6+xoywLgwDW3nJ9YcVFlxpedtp1Dsh0cPApW2RMFEjW1SyH9OrFGh0Po2S9byVUh+1dlpVslE65CozARTTMm2sxNq0AzUI2MJQm1wHnbY8itrgPuPCU4E8qmgBXI7DMNdGcxupyXAakleM+ovYhnL3dK8oGiQh55PY50gtnNDqqWO2rtRlHggZuhTK+O1WtChs6q0TU2KmgqaQbCc6MnQIsHBzlqr3AtAwDPML1OGwS/FmF2xkc/v/ar3gzwx8hUfp91wElFdPS/9efv+RcNdeuxZFF+H0D+oMZzg7m+/K/TQG2E9iwMM0CiiHYTh/RDMrnAKLRueMa2eEaLvKYHbShDnFnC40UfW4kZWQIgbz8CMEsXCW8hExxzprStpi4vhPTSLa0qug0WzdvFsxZ45tzylcUYd5i1VK5C+bw3bDN5w47AE8SqbzvhG56WfB07dGrEIrO2DGRKwpMdS0QIo+C1q704sTxdiVfjCqMZ3QNqRiNjx2t0iHz4RglXj6j7yIcOnV00gRZIRM9MDwZU3V3YBB6q3/Wd0ullDVk2FOlAj5Mya32qeh1bUyEAIRs+j9Gs/XtzoJsIRNl0l0YXW20sjIgEmK5MieDxC7URF+1HUvFMe9mE5sXhIrA1kyy/9a3EAuJt19M0OS3I8jVXVU1txpks3Sgz2U2XbXDyGzS0TWdml6DMoMwLS47miWnNe80k73USelRpI2l4aFLoXmqa0dlBiDBZfcAdeqNIuw/ODgjiYt80DM1SVQhdxIOtsPh/dhuy0AKzkXAXv7Tue2xJ3a/B+4fn360K5dtE81CJCwksX4MhcFfLXFAb+AdKSH039XLv2Yd5riH2A9Pu4ZAQC137OSZQA4jD/vNAz7dwH1dJKymwBIXcjHsFf3eavyfImBQ0IjC/bygSlkiB5XalYemS/Xq3IiNDYKoz+afhqZxVMbTojRwOFv7bsG1CnB0khLdGtoTpaY5e3URAf5en/WhWvuiWdKG7PrHf3Sy3klZ717G3G43iLHFc5ff5BY7bTR441lFkAhvyYTO86vvyQDumDsBisEVJocz8FlfhCVlrYmpPG/QtDMwgSSkpa1aF7KUbuZlJPJ9ooAJST3BQM0ejnWjB0wGqeXdrmiK4AO0EgcOE4d6ha4lToTLlQM9YICh9ie5WU3L7IFFameSoW/ifCcwN8fcUrMHR9ZqDUj6wJxBNh7NMHAuVhIq917ijnY0QKoFG9GTiWAkwBjPEIIzWrP5Vwo5Y2d4Zm6iBvHoF6dC9s0oBIX24WUxAezTFgp28OOFFpeh6lu1LX9/vDkRpsSyudtOEDWFW0ZRvbvciTwErX6iZfYgVdeLDXhc/Al6lmqIV38vR9ZgBfc+oeABR4/RLLUzvcs06Y/FgHDMAzb7abs96fvluoTAjY9FyPMqQIlsJ/IGITGalV0XY03UKAKyivy1JJMLToTJ/XNg4GnLUfPVsZBpPtiGTkC7eDfEt7KCLcVAkUumhe87ZjH2b3tyuhUaC1q0gCommj6VLKGc+pFbAiULiejBa8qSrbVQ3Km1v48LNWoe5BLkSwdLdQVY4+mm+7KlEg/ne9rEjKYyKjrMLO1s5HZ2iCkwyIKs6p6fptMQINwpiVyjAqDDV8LOmqPqGx7BW0OkRCzlmLZMfnFkMG9wxPT2CI025+RAMmpWIizXBXuw5XYfp+z5jy9QuvWUGhBZGQebVgLX4tmSgwCc/ZFcPPAWvYGeloLxIqb5KzrYbMRV4/q1CKzOvGIteAWBO6Bn9+ZkMEhlAAplpuLHAnh4iyKvH5RiZGR5BVIXaZJ58G4vqRTvREElWiBWsDJxwMTkuVatYrjI/wu7Q/XAJXx9D/Zww8QcKguGPdxMgDcBIAHgKtXL4IAzfP/h5/LaP1uo/YXk767+DrlZRQr6DkUG3f5swOXbf8bWBNrkBTOTmflZx3bOqw8zB/yMADgMJw9VWt9VxkXQi0j3xDFUap9yVA+uVubdm4tckmCCIlXYIB0NzGdYqzlArtJP1NoBdIj5MjZLvhJSxtjDpJStZ3FujGLN7Y4qTxmNUzfzCBokFAtqkOyJdN36I4AabADIqMgjkz0vtnVUUBsug2zveMaIpW97BB7NkC3ZCYhouUN1GD7ZxRkI0fE2pO9INNp1dykAFWhcxNMV6XozPCujTqoibmgdcWhtenl4Cj6KKWn6jEFx3oXq2041IJdj2TpXIBqmKC5WjQl5uekU5TcMueji5J6KkqFlFUzY8ueFnyVU+a4NAcFiq0WnMHmO79w1VPIBgwKmeDeUyt649Vbo8zEFA8ZLVJBDuCjizrdISXwFhhEnIsPINUnQtZiSElgaXhqpjVsEQzV7seOP/aEkkU64SizjIVZ5i+hoGJ4x0Ddnhaw6bR2cNyvLZ6nAWF6xTD0663/+edHnsvh+eXOBvh3ygaYRgBJYXnN0I300/94V5yBOkvBDvtFdbc5H+rwk50NP+fgKZClvBVG+VzK2vwkSoqXqEKIA0Z6qDLPnC52U4oSCkfNWUbEBDhJtrmljLoVKR5bGubQtNDWqByM55kgBEjLH7GQ5klZb2/CQSRYiwf7cLaJKZx7Axs/vM1+4hulBYUhvIleNGRf1fj1Somah8Bnn09VVEw1o4FZAuuATRPX57NJkNXFeHJaIPst2dsDqpKFN9GOaTmTUlAETOWNQ9Wu+eyQMDKLXdOkNUdCvVmaYm/T1+bGsHP2ZJ+u6ifrGA9r8/oAzuxqETbpuiUXQgsMgAIfQUGPMnEklDoJYmc4hJAst0n2TYmIDlGmscEKhTDF/CqBtlJ9ohrKmyTUrSv4R3WrZE/JLj0IyTURk2e/tKJ0IoCHsIXo1eX0LFfkCPTsRGIQLrN1l9wiawW9d7Zs5Dm3jNoYi1hmhvqbDeaN9odLRT2vw/CO7fgXKgAdyHo4sIl7zs+9l3GytJlfnyuAmExrm/+zdbefbxHwYncCWF6hCuX58JFXfZXXAPBGFP+NqYBs44FLq9zmCQu8B6S6GfZn75S078HTPlBN+dsCFr3vZHkz53IQ5oTNyUAb8fcRg0fsrKUAyFYLGVZT3nOVM5BfM4Mgqsf9SnNYcA9QCx2G8P6jejdiTINl2xbhsLwHNYNCOh+7GCuJjjq8xYAiXehFbxDWYZJ3NmVft/91XUaMVW72JyGoQNVdVLRebyQj2aLfWru2yTc2QdO6zUKsngwXgDUMSF0B1ToIIf02bDwxV4BLSqGprKXsstAypHsWD8p96+wnMnWCoAyCoQW82sdcXGwUlDjLV0cq0MTdbBkF4wbubRbNjCb6JNyrjZmeM3pBaCfp2S9BY3hMwj4tNEB2rVi6gJTI9nSR7gKQaQ+YSYu0olIdqhM0DXBnhCVDdpExp/u6a4C07oagYRm1FA92PWMaQ7QuUImOAEv/7E8y47ggzMgYGpqY+Q+TbqMAEeLlhSaj9a/NnloBzMRxCcWCOCZyXRuGw2OjAHB69YfQ5veyjLMA8B7O0tOfeUQXxNvfbQN/qdkAL4gDQLx0ikS94MLj6nx/3qpRsHEHK4ENXEiWdwdtNke7/XD7Z1SH95HczDthu8erTG1boxDLdetTC7AqireR2m60ZLbxNMIFcAjJjgxFJX2IvVR3DPRWaO0bfIK/sBUN8ypQJzRB9LovZs1aQ57aiSgkwfW2cUkjir74MNVYbWFuO+ZE9RtLL2sBqmGWN2Qil7U5dSLj+aakaRDdyHqON0Yk483q+TlJDMhRDkyStSkJnlVyWxIR4DzN6jSRygp9CY8ZSNHoHqQiCsxcs4D6+EaUmVNFF9dzIWZjU3ArFXhK9ucyx0TYBuP58jQPuYK9M5LwPN4HAmttUQdNDNp6P02bUFuW8uxOmN0Ybc9H6KHPp/2x+8emf5uI0NUFEqPGyLtIjQsRN+Hcjm9Ggpn/mHI8ZAeMwI0wsJcYrLtTdOP4KZXZz2uFuNh7gd0XX8363oWYnHUGnS3dPcITEKI1srwl14qvSECdLYjjAIWB9rD8d6FGFIF1FSdeSgCnqeWrSElAbOOEmewJykBeskNOFQsLUB89Pz9/ap7/HzjUqf3fhFtHRyttsunHzZu8y5h6o7vsX7r3MffLosl7RUYA2RLxbAVBEgQ+nKot6uo19HNWsAGetGyAs7OzCwuOA6AtNmUYhmuD9u9ia4ShbTksiJEkhttdLGjzjS4/7XvbvoaTsCSbIisujB7vqaSonzdQXwAYBXgemdlabZauNuNeGcRJWCxusuwAj37zrkHqvk42aK0q3Vsj2VDCbqAK7dC5RT2fJsUR8BxO5q2pvkSgMrQ5qcIw+fYFrqdBMhwgXfxfJrxxDLeRpeDlcJ5+nJdbmazJIAXNW+zgJOF5xEWH620Xu1q0cNBSM6SlEuu2Kyk6oTmLqpzG2MmIDTzDlFRMBEANjAw3e8SDUI/diDgjnoOgcq4Oi6u6p64I1YBX3fgdQ5JC29g2X6mPrxgKd4EOwsjdCs4xzjHkx+/N8HC0ZF4fF5jnxGGkIZuDnY9vTypdjqxZaTs29GZDnitsNPNEjAjtHYzm/1dnBzlAi2HtSwLJOQ905fjoosAskKRpkPrrKCYAXDo0aJTAkGXiUKaIV27jtjrUd5K4PX33gQ0Kh2YVn0YAWiTL3ryp7hAo6h3ndvrnBZs9Xm0n/1czB+Auf+6RFAgEXEMRrs5jAF7ABcgSNVbuJ4fAgTqMy86ZhsNbhVoRmP1yz48fXpuFTFNQjDxKlL1d2B4M9ZZ28J4nAVubl6m3BCP8YnE0DJ2A0iBA7oRHRwM3T3nts9c+VO2twirz4WcrzsTSo4e4O9Wv97z7vLHQ/dd9/jnH0o5hQQiBJjR7lVbJuEv7UjceTGdx+ErQFQ9zXyGeNqC4obuYa+YJtMxjKczR2dgCRK3eu7QuwbTJFne6mzyjp8dykccmjmcdd3G6RdGhJ7JukDrz2CSYbg90tYCNLqauBGXAqR5DND8B5gfv7XIyToWbl4HmgEnOmBgtR0u2rGF2rMYJUuiQ9Jz7aWlmHw/PcUxSLGBLt8OEzdaivxv614X4bgluup25eORycDXzHif+sf/NOYaCjT3SCgnP9JRp7crUFjCxZXSGjEMoF84Fj39k8JMRXewNJJKLJEfBw8BoOcdG82tamd7BadAeRrSvowDmuOUS7cjqkcsKLgqPfpbHfnuRLhRA54fD+b/FwMO0EtQtdurJsIs9xHRlAPGAbfh5898822auF7Dpv2SFwistArzbG+O6iOKR6WL3D+HatVIJKmY137nAGbCvwIR5aF/zAGlTzg+3f0zS+whubQWbTipVYJ2cs7XT10JGqEKqGy1Eo8fMehKgteeWWumG+Ow+XtuEgMgYoGdupzNxSNkriCy5mI4bTpyogkainiHlLCHMcbhsKFna9+E8+G4a+WkIoZgoN8nr+8jcRYpC66WGc5ihdVt7u8ZhT1ei004yhS0tEYIwKEBWvIEwBye5ql8+yOnvn0F8SLaoVe9+KNopg6uLPV/ZstTpAXtdbjBDeRjSZGannutWeltW83C7F1gsbWNri6jZ/LrWwrs/fegOg+E02I56YE2tlonAflps3SnRKXr0/acqASJtONRKXFvsq+zoyig8k4UJtX8KGmrYLCjTOCRuqCYu7sFfFmE3F9AN6qVMv2SUAs7fx50D1kSUFqrgVqAV9h7U3E2UcfQ9OEuzzmR6iHp4UO0HkKquaOmGiJbJ0Fv8M5GRjZ1BEwVmJHbvsKQsiK72s/ssFuFcOrHo/AbvcLagJD8NmS6HkDYsmyK891AP78QGBDgccKgjERYGioOAfe3JsbZ3PHBT7gjo1r9dvcvJX/cwVr/o77zkHYJXgwuA91gp2a+vxgKLvLkWDIRjQDg7n+FAIpvXU8BBZBm2W5XDYf+YNLxtTGVjaKGRGXxR41C8WgiHlu3OJiYqUTntm4ZHu4g5UtMWaWZZ1dRCm4sMFxt5miEZCoc5TCagzultbPdfdQC3ok1rGdfKaNXr5POu6mbLPijIvkatoIC14k1uo4OOSqRyyReqiAAVmTRB7J+ftxPF1FtIPyudnGwR7mr24tfPMUeWweoxqEEIssD0cO2BcecF0xwaqbDT0jPtqY/xU80fCwMUKjIpvGsSVe39tJwm5ewuF/a2/EQDdhTTeDauU8EsRYKl/H4wZiSVxGiKyZm6QK9OKVpC1bG3aof3vHQbEYNzukS8rYLuY0F7nL5kYcgEiaLMrs2oiOOY7pbIwUsKKHMfV84t8RBIFNaVyQkgSz1dHBSKdRkV8ge6a8fiuZ2Ourj2lpjoiiHvKrmjyNfZ4D+N2xvnNM4CDKo/omF4ctIN1Sn8R/30D+3pXYDTFADk6p/sAHhUz3J4vZdD7wvVCPw7VwDwggoJF4gn1LsAnr9c6jUUBwAZIAg4m/85S4mB+0MlqTkXQBpOD8PZ21C6eq+sRKfOylW5otdiOtmOUYjsdGTEAOPDahGy7o3mbM1qIjJZ5vvUim8bK20my6gbCK4za9E3AHE/6JdA9WijiKZQi3pEBtdutv/Pa5sSCZDJO0znpC2jvafkPMZmizQ7lzulzJ2BVXDzWgQYtxYvw3Vppzm1IsPC2TsuVzFyWCmYZw0I1ONcHWwSUiDF8UjWOkzuFlwI/OXBbbqARljb+ZNp92oHPlh4Q1JpZQhUOGm5RXLeeGP0fFzcNbfSq7kAaDjoHgRNd8WJCz1GJ22qbypOGIoRhOOXqWqZlhSnMVaSB1NBOGDuy7bdKl4ZkZHiJzFlg/a1RC2Cd4UAo6iXgLWxaUU+wvdaIpd7cidTl0roqqnECpEmzNYUGK7aRhntE2xFXQkGi/DB5LAy67RUrGzaSIpDt1Ynl0uPXVe2AnruWdA0zTfH4XB4K4fNOTBo/CctcqB6a7gl/aWxQLng3x9+Ni3bcwrp+b8TB4C4NxdCUlRulAWB3gXIDoDxv8/hhcHekgGHgXUUDN7+cWl4ZnQDhBChVoEvEKBU7BCoz8LaLHrlXTKu/O5nRd4uPWLYOHbxJBhOo3HcQMefLYbnvequas1b9dwlr9oniA5qwBVjpTvRLU4xECh4lpmfGsZZYDMfkTMHAJY4hiAg9OK5in7qH1/39E5qusEY3AIMOQGjeayr7CZFO1Y83qLFMGfjm/H8M5kuZ9N4EFQCtyFqyiwdOae4ZdhLWhYNn586zNGqph7W5mpuZSFihlos3ommnr7PjSPhIklDUiLhHKvA5vorwBJI03wt/TPSigCbzWqYYT/5U+uqeiUxIXMmo590A2xHQi746dQ+6zblz9tgQRlOVJkaUqAlDze2Blu17h0A9Na7WgJoD2GqZgMMMby95Ym4Dy969YvwoRwrHZ56+iioOWnyUTriVGU6EKYPpAt1BW42Eh4fhuHHsVUhRw3A3U/hSqGlepaNe/dslFu9GkR//y6AgC6ahdiPN5sOoI8Crl3b1HDCx5lW1ZwmCCSHOi4uddhsjjbn56fvUa0/UcqmgKU2Wa6WOPOeQ1ICEEdQhFhAUh3UbWnNlpyiR2P+uyu+XeEfIkpbYBob5ITNUJsgLXNbPqw39Mi9ud1JpWzubkvSpLVAt+Yx5g84VpSWVhhOWkI8mdfY9gzBQlQ4+00LVhxJBEeCGcNtT3a9MwxnHDGEpR+t53F/bNeq69lK8DB3u5opzYPhORKfanTqQVpNCoZSsZSp1LCIaHoiG0sTYSnbskLEsJaJboC1FiJqV6lqoWlfhCXG2scpneRmka/TBscWdsuE4eh8bq4ggNs4KGwwZfaGG/PJqIC1Hd0JlDkcumclzJZARBQ27eQuK6RkqZgN4hye5y7l6+JRBqsl1FPyunDX7it1zQ2lRbhSZHSwG21KYZC0Rv1eH1fMhb28EyN76qYOFgP5KUJ443KSumPTo9PEUYpdAzHCjgIUnFjmqfaxh5MgFQFjKiSl+oNnZ6ePbaQNMFyE+hWwz6ewNUF5Ov0/KuCdLySlj68UFfDVSgK8WxGQLnaRjwNmIWD8ANdADuOv7fcAcBAOqDigbsRb5/XsewVUNmp93vDtzMzszo6RPy12dZa+NbIdbe6mFLzRp7PjeXOYEARKli0kPhjT3BMrC7IFfdBCigxlWquAOrSTKm2zXNiCfLJoyt6W9RHsX93z3AiKDZespKuY7GwmxBtfY+HohC4ZXm+o1llM1nyI8tNc4M8G32RwCwCVIcqI5i4rQZ8RN1FauaLFZqgA7LnQJ3RB6ds1U5HX0B0oBrpNc/lIHYyo9tr1BHLnRZOzhs+GZsNCzJ0IjoWYVjDFHgQORsQmssXiWhhe5yX4WMOJjP4EEXY/KRaUyZJLCztaMP9BS3fs+ON07G/8CCa2fbvP258pAWhD27hy+CYXWgw2Wp+founPHQOhYtzbAt3TgsqseGQscXqXc0UYLLlDBG58TMzJPh5j+OpUpyYq4C6jadGw1f7gIZHTmeyeqUAzyFKtdfjB0fa9ndJgWe8W95s70DfvCv95VvH6KzLff7UXAHyWCol3UU4abnH5IfQiYM4AWGu9TMOe3XhjDqyHgTpoU8rh/NYPSHpU4LYnz5mQL2l6i4NkFtloU/KJn6tXMqt98Z6oJG1TH4v/ESzToTgKlD9Fqe3ss1aZZsit3do0DC4g7A8lQaAo2IJ6i3zaDhyzS439j3GA2FwJMZlMRrZhItMFgVXMIvEN2rMYWg/BA5HSRt4+jBq26SlWvQPX5kIiuBL8JDi/yjnEmdQUv9gaAiZAmyEuoVvjQCEmfUO6y32fch/1YpodW7NjjVajhtoX6xCCE1IP0OAwxpqYAh6pHtNCiSXGsTTjhdnxvGUhQx/LyPQS1WizRqqbWklzSm+ZNvLw+QYiHoPrphUnKf9dUhBN9C5YXG5kFEN3biCBqmZjSwfqKXZqRkGeYA7ZWn3exxRj3I/kTXAX/EFzOoMCP1/hvU/3Jnu4MUQvsVod7XMGCQuIR9AcOHMkDB6zLcUNIoyGQXrehIJiKCRessOQvDhsFsi+hrG3Hs0gOVewbNdRhdzWqvednp69bbMpR2MMPIR98P/X83PW/X5eoEX3wgDAFdxEVP9XTkOYi0709xr281Lk7vw72wG4mwNgBR60URwFANeume50WeUtLu5u31ztA1kOm82mHA63H9fh7HtKmRlg5kXvAbK2GMW8HquNFaAgKOM9N3Lc1YVLfqKu8v2LtEVvXq5nC3CaXMYxnTH1FMMxiDSHNx743KGQfYkFDc5IhZp8Z3bw7i1EiwqVP9gt/d3z7a1bbBP0GClbrQ0ucp702q7JJr60n91pPtU6dHeXYlCNUqxwY83nRc4KvupYM9ESGO1MyRTk7tA0RHJvnkY684Q2T1GgJjKx793KVnp3xhN9DKMcZiHN/siAnvAFnUrCSyaZoHyvMWBUt9F5Im5sqbM/YyKXM3ERcbBcwxmeIYUhHx07v58mYqPn19OcOE4Ztw7cTK1rnRJZsKIV8PDNy0gFxe27YdTQRjmtigBpyP90FmrIwXTrsHEP1BiD7PDt0DXxnIw0NqRxHcYVyoglFgVJez/N+Tt3mBg1ThFjYk6HlKMksx3PcljFG7cVgkxzMhJ1HH/oRw8angDKBhjTYA8cpi6AO8LiviMdd8POzdxNdhH6XfUEL3f07/8lRgC8t2Jhs2qzIG82R0DnAkwf3NncozsCCe0b7AHicFaHYaiHA+t+uPNvBN0isRlPpoUzx6MLk0o7OjRi3woGk67SlUWpKIaYaIzF7W6CxvF2pni6TxP1TF38Mj5yVWHUDU+Lo7f+1fzbXKDTOvWgRXlSXd09s8gZlWqMOPSA2GUC+nQ/s0mR5Jrz+STYF+bxZczXx28ea1dTnVEePpLJ0KVZ8KgYhqQaU9F8hkzLl2d/r/ProLdL4wfT7FrOiyQWwYs5dj7Uai5HYlDMzyhUhUKNXOT2mWQMYXbq2XlpQh036MgFdgs8vLLwaO3UeF8EMbWTPc1quxJ4LBMQ0k7ObEAr70h4PkLKfeBiaBEjM9RbzWwbzbLD25MzxueNoTcvI/u5AHF20tgaYJ8h8ua8goWKoVRIgU7TIkAb2c2t96qG/A4CPzGnBFvBESFJrakSZ/OLCT5NP9XuNzHoBpXFj5MJuzFNDFoUOA65AWFdzOn3iqDzw+Hwz7bkMNpbUA+HYUAgAIYIeZv7n9e5I3BzGf5yEf73Xjd+vYJFgMV+vbra/3f79bt4Kyt9LrMOBJoqueOx+0/uFcv6Aw6AyDJsNkfb26fXf6Kq/hi5LXTwtedNtMfexFe9Casu6om+7Hn2JktLcXafsVAnB42fwjjpn0sLJ2nnHYVAeAUoRmj4Rr79rLN3XxmDEl+9ZTqHoaiY0MryakpxYl5bqEuKNVemv2EZR9zhORFY1JrELFQpbaEkl/75+C1GIj3H5rYqHWIi1Rk941Iz9dawQ3tYLRJ4LobCaah3T6YxjND0c5M4KXs9RPajL9OEgMGNSl2gL1Yf1fQCQmFePDs35rfbQFXBiR3xyBZB3IubdtItXUyIdKFg5Mv2rTqXgmDc2PzkCRpB07UvniNRw/3pqo0W6kOr0pws6J+VwnOZkNY2qw5RUx1yJFrgj2l8fDzUAqv6uMqlDlbm9vQMsjGlUoR4T8uTcboQMMEOJDLmBQmp9IOHzPvr19m4+17ch4hoBlZfsDfHoOPWt6M6ub+9RmndN+fwM83FjBNZDf4k+tpWK0vZUvyx4fzWD21UdiSHUfTNgSyHGfjTn55zdS5AVxWQ1JVQdhe9gI39XhgAL8f+ywaYfZk3fj6Hi8fnJpwYb+nrdvoff/2sfY2zM3cJ7EUehmn2M1WEwzBaoYebh8Ppd6hZekcCoKQmxpPJsLstcFp6i8Nd2BatOcFLecOy6aoK7ev39qNM+CJjpoeAlHBur9ZirFrkCRDmufdjT6cgcm2jVirHSIiFYpnm0MtJjjETQwekN0VNg4CoPo4HOJlowkGMtAXKKYKF0TmueQzT/MQdYyxLDVzerfJZ5rRGOMsgbIDpZMR8REIMmowbKK3xLM+f7iGOzBnt1qQ3ln1ZHNflgPYUxtKLPvn7pexUx5VlTQbNVkBYByNfyJlo/RxkZYfbwiZ4foqIRiu8ZD2U1jHyzkT/5JuZ09X3WVseNh6fZIcY6RVdrXKml1a0xzFdlE3f41KDmfCXxHRaGui6nsfPFzIdg0IucpTHqCF3repOwAmZpdGeFaej58A/pVMb0xixRs6HFrp/BQAisxbDxTLGepYBBea/V0jVOvyjfcWtA1jJsh83/t76J8uw37MC+9o7AaWS50P46K6sCQA3Ah59rps3/x8R4N03f14AUMDSCrhWkVFXAZRyq05ugNo3d4o81zn2w/Rh17HiGwZgVIZyYCXrfrs93ty5c+P7gOHRUjZbdHx3R57mc5qiBNAtYWghMghhQVH1y9bmzleCCAV6EJeFOb4mu8BcgUuBqO4q3IYPbAxtT6TxSE3vYMj61iMRoHvD0Rar2Nb2ZFas9O46eywswFqrC0v7DDjR9FtMbWvn9yOR8jKvFEmlXgi5zY7+SdquKPczNvBTWQkzih1ONybN900Nnz/7bDMUQtnswC5LECmu6I8cz9zYwN6K7afVQFtHDDlabmpJ/a01FBRj4NNC7BgLwv6MxLhnb+UyEe7H+J/aQVuSbfZc8U9m6J4a+lkp2ROeb5DJhSb8dCcNLfmSYowzQA8bQmJbWHBmwwxwIXodWwBaQS4oFOlT+ZPWjoQasa6J9Rw6hAosakmQs+vAI7ex9vqN0ovkIAiIZWdM0BgeziewwKs4ElPiM+TkQW8eVbGULaD3np2dff9ms9mQ9YDDUA+HYeinfrf+zftB3y96DsAt8SZ1wclfL8JcXy/zPqtXMg1QeP6WQPvxzhVf5hQQdK3Ujv0tc6U3fbjtg7WbgHUYNgeOToB9KdoDwDDced/+cPbdfaTKcHKek8iih6e3X+MAN4qIuqJ1imaxh5mpVGSOEZ0tbuzD/XZSS1Z3NuFdX6TCGbmt9FXE8jX0ha4EtXJfnNq8VlRVYaST+BJOLlcx3x09+jPxbrMd3c4OpX8VTncAPcOtt2q1+PvJg2+UxbAQ+evNKXJtQW0lGjxHioown4xyiO0A3yBlbWNEBHWbXyvpOlJOQtOSeF5EgbhSXYYI54hGCNcnEJNX4pjoHvCcKrgEEy0+ESlAq+RFdMISyrfrNrOP7l+F7OaInpPnS00nYbeQkV0XwaBw90hDV0gywH1C8BWwTMoLYB7R9XBxHO1m2hq/JTpdr4s5EdQzNOOSXBeBTufzw0zTs1hwGK0QnjtMdO4JIhEz9UIQ0qdsdJLBU1y7+TzEOmWcLCMfNa/VHIb6Lw+H8yem6N8DwQPAdvjrrf7FIbF2LgAFXMGNdf//iyXm4ytlr9+8wmhC3uOFuAAZfA3AQwsNIABcOhN56RzS0bSb7AFsWxLO4XDgdrudhRwEBmw2m/FsUQs2VSgsGFSv7bbHv5AoVzRyROn2oqaQxeoeNc9j7a/JaGGMWfG+4bliGsIyUU5tjjqSi2ua0ZlYjbYIWAfD+N9q+FgxifTYfcxpzpoSSxu9y6xXjJndLnaiFyCja6qpi8w7Hv4cpjAUJu+DwnGNZHRUK5Bzk+jMoEic0cjs2gBGNi3jVL7rIgrT5hPhNLJFLOAfwoTfxV2+zTEAbgImcc2AHJjsEcWblAUdsOuBEInq53z8QvdmZ7SEfEYfY+fC6+8YiqYhyBRJxknw3Dqh7Hsz7tnB0BLGAwraAE3O2MDAEuPcnvGkyxAM1HUTFhucN9ys8OgPl+jELNu3LT0PDPP8jvvnQoAYauowRaPTDkeTAsfBL13rEgz3DvXqv6XgWGZwhORlukyfcejieMQxo9iQJgTsz6TAEvkSQYAbbtcyP4saQx0LS+Ht8/Ozrx+Gw5OlFJE4DNJ+3PiHsQjYs54PY+xpb/2zAsOkI9sMJMVbt3WOUoFN7a1/INEBiFe34l+v1jTAe7kodxkFPJK6ANsKUNdQxOtscY5jB8A7A6xnZ/P3H8Ug+/2hkmUgh+FADtpsNufnp/9nHfbfQZZCFh8UN4ueRZlkEHtvTHoQD5fkN599e9AMvZXq/jX1cUFuxc1CItoJXHm2GhJd6ig8Cg8XE+08LESLuWagFq7INpQ8w018SG+2+3GJwesMpg6jktRPGkf7KGwLvwfSzNfRW/npiNED3hRanIVYeJYJJgaO1jWrGl8Pc3yxEi3VbZlTYVmyCIHxzIcEHJafsgMCmfGgb1MZx9gu7X3+RRNcOsBhkrwnKsKWuFtXhzKrTDhSAVWXyinlDAD24sFEcgygQ+W5PZ04GZhIWioA5JW5g3Ta9CjGHMUAOUduWveAGWjD+KRY357h2V1ZGIOdt7UGrfdV2/JCylj8fULUD+Vp+J6cH9FUKaMTWjFoEc09Wtxjihk7cUx6FltHWp4Cc16q7My/uEsqS9lI9V8fDuc/tdnwiBzNXR76A0Dn09ofZbRn6h1j58gwoec3z6X1r1fK5/9s3/PVygF4jiOFzYolkLoGgGxaAJGndQx56Ca17hY4VIAaBYGcUgIP2m6Bs7Nb/1SoTxDczE3DOSqoa3NKO9aPc7zNeCycQ2ftIGAJ6d2vnJXE+ZKIWAT0+Qbc8q9pGQXBFDxpyxS9xKq90V2rWam6GC0sUnLfuPUl5taiY3fCg61U5MjCbmM3kNkbZ+fgZo5swenjtdZ0XChc2Zx7NjnlASlLgFSbrbYTibWRO1gwpum5h723KemdD2ok3E4ZweRCY5ioenLQj7khuhrRA1esLpVib9zawWZ7iw5F404KQXmFBpFyrLE5Ki0sKQY+MPQdwmaVn4CFp4tsSXN+eWZoUI8bHmUf3tFyFEULX7KiStLSjhjd34Gq6SdzLzrdlbDMwUDTbc6fdx7nZMBdc5v0/OKZxrSgOEaHjL+3XsD2WALGjpoX18FnqmgxTQU2TVisVOjLiuXQ8wkdpI6o6mJX+0p1JhWla2rIaDXnBxdKHZsoFACnh8P5dwwDagpWwTzvB4CjwIspdWr92+i41Js3b+omchHwnEfafJZutv4fEeAL1hJsdDebRucCOP/5XCMXoI15BezR/syekrg7P7v+6KD9vyJLaYK5KQyHqTSnx3AqtcimgRvd4w8LV1GekaU7xBbgrKOTRxEr+qyZffJcahQyGM2T+UJMLBUWCFMvea57EnrFiNXed1SbnzMrkeNMM5ic2cLIarOBja3T0pXgweVgGgRuQm9TqUuRo3PWjCvkUjk+Fz+UYZO1EuhjLFj1kDvDB8WqgCtNdHhICyMroXlKlaFP9CZvmIXnqKCLynKKKTYXaQijbtrUfPr2+GtnaCQ8bxp9KUclGlnQUg8QZmWNMNm/PvNAmZhjhxd2ugUuWZlvn/lZikmhAXRsZA/PCYlAztCBQEL39u/PBPHoxUygHVr3roQyJQoBYcRLc9U1X0ZU+LMXRFNhFlC7SdAX1iXlQQVDB6FTGwO20XRWaD2MSB8NF0f2GWizKRug/pvT0/Of2ByVoz7fj2gtkjrHuXJXYNSITQfGW7d0BReq/+8SV39RhvizJgX+374A4PPrDjxiRcAsBpxmOjco4KbBHu404V/3fobYR8fmCdgC2109O7v5HVX1GaCUubYHF01C6+BrxS5kAkIVa0/3xW+ONp25FAp9AhsdIp6uAzSTTCCO/mALVVAdI2dR5ZNxZ2nJJpuSR71GjCgnd0NXQ/c/F9XB82ZZ0zR+fldlDlsPQ3TZ5t192gxQF9lWrrXtjC3YJ7oIAwGPMfbU7IlBIDe1wqvkxuOlmG2+tpYQ1xde899jVHg3T7pm+u5UUsyaPyqC6BOBbbS5GTEitBZKq0o8pkoGVbIMLab9cQLh9Bl//0gVOxBdv6YQbz2BdIplVSCjZl0IWn3rUkOWKEXEFhOWMGktcrpfj7NVpw47k56xwuv3cCqUGUOvm2tCCrOBqbIirRNAw0A7bk+r+0QNGz2s68EII4k4Ijm/o4bYiaBZpOKBZc7GEayFM521yeBbVeaDyFyq0lqbcnJOB9x0XPtmmJGNSuUTk5YkioQdbgcijStIOa2Hw7eSOhtDfw46HIKikgBwfh6UWrPwr84nf/JWJVgZ1JjlXjd8vIpsgXq1FwDPdiG5yod41jbM+GFdR9YBMJCfzhm6AuOHvR8ToQ7gmBKIDc9vX3/7cDj9Tpay0cykbTd9sUCaZSaEVl9w8zCFXHm3JFHdVCVrX4pKbQE7r5Ohzu6iKKvoWfvJ1Oe9tjAx+qLGxZuJyAVHhWKh6PVPimvL87hdsW8/Y+ivkGfQCQ3ip/ylMQmeydJHsDInhs2RFW8hGjtJKeverUkRD8yQUmonSDGjjT0Upi+E+bYJKPSApaECkGoSn4hpJYmdIRda2VmMVAMAKd5P8WvlNoRiq0hcBJ0pO1e89Ege8nZ69AlAiJNmx8f6xCAtB8LSkkulBMWgR+HqQY3Zlpg9dUQCGOVMDyX6AYITReGMEU8J8tROzyeY5YFWuCCM21zQp3yoUL/bbfwir4dTpK5H5HnOULYqh1jsnMuwkhKIqJURUtAQcv7CMg5zHlehQ5bGZ6BsNqr6vjtnt358g01hHX3/5CF1AWgHv+4ImMfBt6b94AaoG5hZMrMAEJhO/3dD198L3h7/Dwfg3ioWPQtJicsxQAn96hs3aPG/pY5aAO8CzP7PvUY88Nj+H2ERw1C5Oedut79z5/rfk+q7gLJrJBhXryYvlofL5OB7urUluL471UorFX4UE0+/XrooKpLFivmq3Qu0lufBHjE6goO6PmGi7reNtFEFiYDmcQEarTXMdNIxDaKH+TBYJENm/WoB4eCZfIpf40+5BbHYRkVzRmhCAEfBFtd7dVT3T9t4hFSuTww5WNWxibUrCrgS+LOAoSSxqH0OamMH30wYTlCu9gobjwn9ZOkMrT0rhs5IuA2ljiAOWFnrPksxXZB9/tw9/KXPcl1fwp4jJ7OpdZNB3mwVux/EypAnFnjFUMk9nCjfvwv4TpA8+Bgk9PmDcHThP+nFfIoezlyKpgHR2sjRDwcr1STYnX89EyvNEOlTIYvXNnGzn4bd5GGah8V97EWQIYuxWDOCiSsjpzz/y65Ng4GJZCF163x/9o0kblXqnCzn5HAYc144gd+o8fTvXd8zswCWCt6q5vsDWhGwKv5b5XE+h/S/V+z07zZAvZKBBPeQDoj/f3vv2mPZ1p2FjWfOtXf1OV19bAyK8yYnenGEgATJsSAKUsjHJH8s3xMRRBQg+ZA4FkpARBCFJEJKCCAUCWMcB2zLtvCFA8eXF/ye07uqq/Zaaz75MG9jzDX3tXZVV/Wpgtenu+u299przzHGM57LnmQlJQn8UXsX5UxXEVxdXTU/Y1VEWvM8YZg9ZMi2ws75dYCIQwhenBMR4TCFux+uVutp8Ks/TdrAUxV51sjEnCkkOrK0HLL6jZIn8iYtT7RGX/vNt45zgJnikWLAGhGiCtrTY3Jj7FEtakWn72q5lpEs5UjXqt8x8j8s0AppNXglGzSnLNtZ0amzAGUKt4LD3o2UIXnVZBitd8OE0FMXjHSO2ZlOYBuf7PW05AkkaZRrmqXuzQ4ssqthCxe0JZwIXbNfhzrgdZ5c1QNU++bF9QIWv1LL4XoPegHmFikdoK1oBa1bXJWokpZhbu5pzUthS0jLBcGVxlZHTbeRtdVSt3kNUB8nDXmzkWDC5CeaqMbSgEM6ilS9L3fL/fnisMPyRqIkY558wZZyVFMW0aA4dWuEZpywXIQm86LmfBlMENarBCYfo2240SRgsuNsAlkqHQDNY4K+ZmzcUugHP8zk3/pwe/M/O+cHgFtM0wRiDgXxJQEwBDeLhADEYCDnwpygf+LmhldX4PttRovzOtmHWPz/xTHqNT7hjp8PRQA+tkThgQoA/b/fFKsIqHwAYKPjaShy1zJECwcgSgIzKjAR0xyAMHm/Xm1ufvh3yPnnnHOrJCs0kDbMZGxgMhbFb1QHYCGRoXV1adLTa6O+BBukbu7UPhVU0bLWIKWJqtHKxXRAOpOstYjJbeDyErHXWtPR5rSLikKmHXFKCEA+40JH8lRN2Pp2e2wsXO2iNugy08CwvcmrgSJBgxpDDiyqKFU73zg3sj0ZCOzUEFHtRZXbE3QMb3MmoTV0oojtHbSuGks/FevfrrASBcPDro+4ZHrVJxtoXd9Q9SrVisJoWJTZjKSsCgURF04HFFoEsfm6bd6sjf6VTqyPZehBGvdm9Rtopnf7YDW0TQUKQKRZWDDUr6d0iInUkVENX1mslz+RMR+nXuvF2pCaxcDGe6L6hDRwSkMKad0pdlForbEVM9uni+aZhi+bXpn3DXu58YxrWfnB/fbub8RtGGZgmie4aRQ0qX8I2hkqBf7Um/L6aOv5Y78Oz8D7/+gVAORlyQD3PGa9BnAB34LYbIrsL/7vviQF3kdGaOYGBBHhNE0EECZMYZqSyDTMt3d3m78q4AZwrg6pmf0cYhpdmXpT+nzrc1/edg5L4x4rhSuxoWTbdzerSRTYt0IL8YAIpi5hydANKvWvmQucaOc7qnwBrd922rN+YQHbwvIwFCiYScFSyipXwuq3UUxxACi2f+sfSNN41GJKQ+02hD+jZVBTO5t1R3PHko1cH5XUGVQOAtHqqtGEu9r1tPkzm4R61Em/ToLxlwXS7rthZaO58IZu8DZNcrFu1uxdSr1BsN7uDCW63UyGQMvYMES8+PVOvSY6sVBlXhBKAVLLvssPBjRoWFmTaCmhiKWRLtB7ttKLZi0FE3eM4l8Fg2wDTZMPK4lFE/1o1ROVn0zt3IOGB0MFR2UnyWJBjmJaat8nLktqTHR2NdqhMY5Um/sUam4XlCSXDQHZvKNkp7IGBqlBY6e8NCUSkN57F+b5f+Hd3a9779ZATHStwT4jbejPOMPa/ipemF4ZOzUwLqJ/d5H3+ISFnt8lFcCxSEDTBMQX8Btx4X3Rfbpgd0D1xa8hQenmGBVHYELwfrW6vfvhz8/T/d92zvns3h3h6KBd2FX6KrO/eVVNo8ceanS1aofJRaAIloWKWOzMch6AiuRUxiehMcLhwnmvzH45XU0njxRJloM94Ow2U+mPFq6dhYBEpTwgxcEcQgqexpKgpZbWWafMxqNO4k+sueOBnSBYNo8/2Khhdm7QHNfWsfptr4Ro8maUVMFG2KlZj9I9INmSh60goKgh0JnQ0PhI1DOVZt2jTQrQyNM6KxazrIaifEBQEtxpGOJW5kra3QikialtJ2fVbGABONFEAWuynjaUyfdzbdZsCqA5UkxhVqFFbKyY2PILoKKuG8kf1fytTLGWazbruVHDwKxrnvKpIFUEMZMYxdkFaB24QUKCTbwkm6Cvmi+xOItquO/Cs9JkkEsvlIoLAKrB7tSlR+NuGJ+uc34llF+8u7v53+lX61rYEfLeXxf6hOwmpPdeEcRTbdho1r8u/o4iX/OMgoxHGKwv1lS4Z1b8eaSDUo94kf7+m1x6ApRxILjNTdAqgIQCBBGE7Xacc3aAyDSLuHlCDI8A5nlGmDCHeRhWYXP7w78eOP1ABANr2GmxdaOEFN5nmUCgpQq0kitrFFK1ujAMbXQPKizSzWqsb3TaEKMZB2ADU7AIhFWNCi23e0EpooqqU+E/mdGsXBPLslxtI1uAo3rhNxIxdfHaBU75HrYphtWQmOb5sSgsesSqon3Pv8O1BLskXUzFxjWIgTQSdWmUg2ycH0XYNIZL9LPk0xsOxhLwpiFTat380hKwSjRblp8itsPOf7D1H9BfpVdQ+qt1oVAy19r/whz4LATasDSKVAUdjZZeN2ZcpBhSFN3QyOvRWiEX7/9GkqEUfzbboWYXwJhY0WjdqeSHttA3MhD1vcDyvc86vpg621roUtUyWF8UtR+EceGMhV2JgdFyFFiairzmQHNdtQRYAxdU8dLGCgLWD4FGS1Kb8/z1DoCD347T+D9N5Dfxsc0zJjvdZ61/Tv3Lxj+1UUgD4WbD9wvJn+tN/7v+jB2D6SWLNx9zBfDsZAqdC809UItYtqZbvJjfiggQVwHO+ZQCuJ0zIeT+fhvUmiA2AdMcMLkZmKcZvBcRmabbX7vfbv5KrG2Odq9bNXI1VIM2nETLzKC9smHsREnpSP/aua5DBBQ2kj7FvE5FGIYRLPZwr7bgeifY7pph3uhKv49FkI8yKsm7vcTgb6ePDJOijRyl/T3U+kOnHfg6YSLFDdGZ8a0a2OhYBFivf0AEgW2QTz6AXRF8K05zu7ZV5iiFK6m9zozkUBZZgLp/skhP8+YAOqJIml3sEtlu9OmguTf0IW0plBWhsepw6+KmOShUky9UembllrBZcaEJOlzyq6jVHEb2l5sfZ3ARKjOs3LwZ2araO4Nt9rUoRcOCUBEtH4ubZJMdQdWMGHQFRrWh7bKtoRdaFrTybEBnKWFJqq2ltpb+pSFBGwIb86HqNFl5M3otVJCXlrink4jQenYsdf3SJExSE5MtvDa7YfCU+e9++HD7c2tiLRJGAPOEeW5PjLQK0OhAsKZwZjTT6+P0v3U4ArneJ19/lh/+GYUV7FMCsHMe7kEOvoHIF7BqgCpW3m4F6/UagO7AJ5EoA1BBQXP0JYdnENIHT/FBQljJIG74cH/z1Xp99X3nr76P+MUwqXfI9pZ505/jW2FgyCrBatjj0LpniMqeaUX2hWEMJePhgtXVjC1VZ520hFYuVt/kKnENTDQeV9nIDRlRzEHXsKRNaGEs4lBkxeIayCA1RgGihL/NBlax3W1cYtVGq4PQ6OIzDMw0SbMYDuk0B+qEQGYtf2JIk2LIX3WCir/R5UbB2ZYpBQTQjMzSCiIsl2LRHLRRAZ343vIapOvjavWBtn0qTH11E0JF4BrDpGL1Gz2O7RGoXHl08AF1fG6hqMTNGVxmlUAaNQebYVLU4+HCqACt3IVtUKHAEl71+4xB3bNmm7b01kCzfqrXRHtaN4bCao+d+kV29fKssT9GTlvfXprEWV4Y56zDNIyjBxayHMNJytA6wA5FVtk2t87V6dXIrwuh3leyJPkCC5asJSDqF4/mfqsDEui893Dygw+3m/+KlN+Pydjzdp7dCHCOU/1UOF7jOM2RHOjSsHefBz0BXMDNDTcFLdaOf/l//0xOkPY966J/TAPwHBoBdmR/x6QGps99K1EWGNBwSyECubq6h8hWgCupXJcoDQQgfpqAmBaYkts9AoL44CAeAmJwg5d5vvtn69XnfxLwXwCci6PFwiaUxtUTjVOZVbdY/fmCMKOmAUMAa/bvC91xkiWmqCCpQWTO+hNAuhs5oKgDrFnPjpeiay5EVeGgxmEjlTTGXTC7Vl3ldPOww8TIxCGQ6uCDrdeNWYnJJsgEL6gCwqrxsqosZZjkqh+cJguAlp2w6+5HxxPA9FmdN4TJP2gFZ9BiS6hquhT0mahhwMDvxmwws92o0CflHAPWiVdNpKihPLCYQnHhE2XdaLklaBCIWn506iLyvrjhMaDN3KpumVr9obMdYlGLYBgVS15HEaLnCVQ6ECvSI1oMppEFlm5UNWM0+QUAjFR18QAoDeSvtZ3KwrxJGqK+xmhoK6YBoBStbkMHsf16M/BoT2Xt8qlz1Bhp1BC72hCVJOqc57jd/nfb7Yef8x5ehPcAtuQ8RXWWm+PwhoDRhbnI/lwAtsUYLsv/NtsxI8ZZOabg/39xLEoNeZ48ubM5AHymhEAeR46YIbuyAd5XHoA2CKrBQdokSMrfc2c5Y55JDvM8fnW/ff8/Ruq/08WhTvRQoSeELNYF5c52ArpySNQo2aBqO+LXsCEe2beuLRDJCrcQ6s3xrk1QYKVNpUHJsiIYcTDadJPFi6cWy9rhVzpBIy2xysgLl+Q6Me5yuZZFdl+x4tVwfjnwnCS3U5CWtWzsXJvAhWpIs3AjV8XLNbn3JWq2bFwZImzbJsaykez1IdIqfuhijFhcfeUIp9Y81AjRUvWgC0DZM5uJroN46hKsXCJ1C+pyYFUbbmR4E+xYfrAaAqLZNavVQnHNLAZcoe7xFQcxl62qRogIl0NdKNDuOKDjhbRNF40cTyM0trdqib/dycbUY1SCrHp/whAT+7wV5chUMykatI5cslp1rsbC06TdGiW36hqQpTxP1aBftxoaQaDxS6iJnxDSqmRatFJEgnfeB4Z/eH978/edG96IYBIJU1zZVu//vPvfFujfBP4UV9jNZtMJ+gGP3NufUiNfnQBPKPzH+hPs+dzXuyyC+a2AsQnYNJvieKLcC3h/X6SBpQkYZUoSEzcDYSRX/sOH3/9783z/t5wbVoLsDQDjmY7GW9awr6vOOidbJAYTUP2ztaEHa1FXsKNNdqGZ0HNUajkmoZK9qZjJFAnBiq4WQVhkM6X2ZHhs+ACBVNT76FHQMq25PMGAHbeEtBG5NNxhpkSchq0IqOxCoMikNPROvcqgCAOKCwDtcb2oV3VqoUpDSiUjxEfVGsstkHJtmdB8Lajyb3a8Q6ATG/VOdiFDo3rZ2YI3xUWeEsyDg03HoX6eUqkdYqldeidtO7qkTtGpRpnAqrAfmhAk0MhZsxusqml6A09pVJ86Jqey3XUMN9ROo4GwSRUDUoQuMPZ2S8SJi6LWBiG3sFtxukRN+9TrLSwcG9LrG7hYlVVOQ/WDqDEXSPLlvmdCnTOSl46OwxQL6GnZboUC2Laj9kwTbRaWjRhT26wOIgB0znkCP7j7cPtXxYdJREIIYZxnN03TnDhdU8gxv/rs1mOFXb/0lGOF+S970Od9roDPCVF/MSqAU7qkdh+z4zh0jaazfnwrIu8zAUSTQVRyYEwL1HISBGAOwBQwuwngFliN7zc/+JnAu19xzq9FXKhTIEpE7HLvCOPRbv3YpXmztwIZ2NhOwqgKoA65YhgDvcVV0Cq0vwhtAh+W5jIaumPHIA4L6VaTgtAWy4b5nV37JAcNGfSgd7ewOvSVbHvlVxDtfTv2O1wYodCcpMgWiGBAWVpX+SQlniv1cdZZ0RnynNMSsqaPMsSy5l3AJR+rMq5hPe6XpwzNNKpVFPUUr/CyErAWSpdpyECDupCN7W6Gu1nDqNHIxnTkknr1mZsMKyODBpwLfZDtckq/aDW/WoXwKXRMy/MYX0u0ykpa+2IdcGUcLdB476qEzNopas+eyuQ3Ajk0Lp95GZjQC41UFSa85sjHkC8JTJFQxliLhY9AcqF+EEFtnbvmE6IlnNCEYML6DoiybQaUtbgWQAaaRqvshFglkTAyweIySoiIc27ebu//h2n68BsiPob6iZtE5kmK6U/971bqtJ9lfyLqrL+50XWBJ07/kNPNf14UB+Bjdi448TH0UDWIvFMLvqBWAvHfvtiKcH0PkXX6uhEiq1JRZ8wyDNkxeQYQL5n3DkEmeHqKcxKC/BAu/MYwfPZnIPJZGkmhI3ULv6i83zUW3FB8644MbH+G0USr3R1hU9kEltBlxlsoK78W7aOyAoWSnrm6yesQzqQzsSaqcpJ9lcnAuAAv5T+aDoSOvK3Rx7nGRrnAkC6x3Vzl2zWhJGg19tTr8oZBhjpZGztkWRq+WLeSNuK02ddzERUh6NFf2UgKpeEHqAkMLR+ipizVzzUEzsaGVS8xsHh+mpUOWFAXxbTZRPK2Nr06Ic/yPKDFCUpqqPPhd2UjNC6UgJ3asSPAZwEAs5LslNMRqGKmLVuiTOnaQLdwEanNHrngd+SKmpZwaG1CsNiXwTgx5iVPJ5dJhXhpb2emMK5K/LEySJhYJwojobX1ZlBwFNB5RSBG1WS9HqTRi5D2dVUmV0L6YRgCw9/8cPv+bzg3eID3Ifh758I9KVPc8RfHvyj7m0fW3X9IzH9XguFuxlHt+8ugqFRkm0ODp5yAWOO1AXi8BmAHGXAjIl+ooyEX//hC34vg6kpSA5A/RhFZ1yZgnmWYvciANPF5CSHQey8EgicnN6wxfrj9LTesfrAa1v8RQynG1TstJfE1erbMnkW1ye1N0FQyNwcdUkLqnXxjDazfbWiSYQzjurHYKoXQ1XWEqdyVzR1Z8dLYC9sDZMFjhGtEY9ZEBNarTwu9lO0xjKGIpXnb6gZodliHu1AijV0KFhUF+Dc+5wvSIU2jtUi764bLd/JiOrB/uwJFK6tXoTxGJ948L+1tDCXHguiAHYNKYCH3a6iFaAPyFHoE5T+Qu94apWsmXfNkmzUSStNA3RzYUBwsJLBNzgOXr5MlxKEIbd0CrVMuB2YXrQJxQfVccqeFRQCQ8awy25rambFDYq0x2zANgVpjGIYxG1GGIxbphOW4yeMFrGwT0vwuJMFGsQR3qnFDUdgALWMAna62A9+opgMw1tcilOC9XwHy925vv/nzXtwIL2MIcg/M9/PsJkCSu18IgEtW7hG1Bfycdv+Z70UAcnNzI9bv36n/+Wz8c0mrfD43IuBzbQBwxL/xyK8TkQ1FbkTkR5RHQAVRt1uRq6utiFypDeoIkXU5Y2bMnOdBhgEiMjM2AQwD50APkhI8/Prmw+//yvrq+ovBX/2kCKfKyaMsyXPQbTIKedAoq6DiQaPLR7L4zByhrN0BjIZdBw0ZFnQVAOUpQDUekcdWtIHljUnYwJ1CMdLZACYdUGvpDWu8mv3X6VzZ7EJx0OyUaidWY1qUHqyPCxw0xvZo8wSNXK8ZThzs10OZJrlOoKlmS2eqU6Fwl0fgUAh42SQW1u2Poi6LtPxK7HkXok1e6yzTivwRqCTEDgSR1zpSHI4KeqQiKLmQIbCR5ukgXEB5Ouh9sTLGqVCvQp9EKeUKt4zR7DchS851iHCm5sKkVJrfVfZYhEJ9YLKIWRsH6uQ/266qDtniVbltpWsyiS0PqCgpKnaHvoWcptjrYA0TZwW143WNgRaWkkiiwdxsclO5l7ukXyV5TtbcukGDadZgJSawfAbTNlSALzjnVt6537i7v/nPwnb8JsSt3AiEaZ7DBNjpf7vN0e9hriuBOVTWP4ib27BdOP0hFf4hNPyxU+R/56wGPloT8JwaAJzwu7AnxRDSTQsUsWmBxiMgeQPcI8kC4yoNE0QGhX7O4qdBEJuAiAQA9CGI+Eg/Xa/9cH9/86ur9Zs/5t3qSyGnonIrsrHMrRcDwyPxkPNEocKCSpG3/gFBTU5Os/GsCAxJ6leD2mTpdI5OimENAbRlXk1TtLt/mig9MSYvVGsNhZJar3o2RV4Z8Oc9IZwre1mdrmYtU3t6Z8ChTmxGOIbcSKEFQSzpzXwvVGauU+ZqNqewmWp0ZDuMbEOWiYIGy4AVeVoFBXQ4nVi1NRXfRPJUDWVEYN9RUFF2JuxKOu43sAZMOmhW/UyoJrJld+vmz9oYtYiTaSsyRUTaJCODC6C1RFb3qdVB9jGbJtJ2GdAN0xgvpHm0KJjV3jQICyxSYBms1dlQGY2Z5spsLNp3t7J0XFgbqbeZ026gRvjC6kba2HaiIeRikcVUDh7u2hmat5iCBwA45zBu5+1/eX+3+SX4YQ24USQ6tIYgUzT1mQLg5q2ACKDIlCKAC/O/8LoAx5txFBsOpxsAJOT4aNe+U7wB8FxyAJ4jAoAHrAT2RAW33gBt0HTyBtgKZH3V/OwRQG0CZswyTQUJEBGPWSA+eKGb4dzKY+a8nbe/vrr67Ccdhj8IwSTaKLwN16xEPWiNr4nyBRpL00U2kJ1sch5J0khTn+bQCCptelwz5msbWIhTmG/9c44lxgLDzl8cSsBLkX9rYB/qd6B1mislazkTKVMYKDiXgDFrKbbKcBUuR/0+mFZH12XWSbW1f6uaM1RRu1N6dR1ApIUYCSAuq2XYZPS4aS0oQWFgmD6pseOFkrapvmzRHZMQg9iofD2og7teO0jDPC9jcDmxg4V89Z4i4zhQOe5mxVWPeh0WRBR5H7CwaIaBsMGOwZVqNHSTWSw6sge9zdpVKUyQtjdti3XbZFjyriZdagmf2SsYyNygWqy5z8YfA6rzESp7buXIR9s0mwhyiiEF6rROZuchGK8BtcGxplr1lqXdKrLfJBfe/yLDQSNPqK6UKXbE+9UQwvjX7z588384t/JAGEUYADdjcjPBNOFzxgiGMM0iwVj8xum/7P55c3Or9f6N8U9+/TeHpH84cXjlSzQCeqoG4FzCX+/iY8+fReRbRQykGR22YlGA+j2DIhKCwCR+GkS8AIjugbMEGQYfbz0/rEO4/xACv1qt3vwpiPtchHMU9+vBGaKzSTX2XEpQniXZHPsL2dnykhnCFuvBJ4r9DTURIZqyWTc6vRskm5jZRsaoEgiXqv20YYXy2Bc7FkEx5bH0BjWBO2hNiPSZBixJd0BD+6Ny7s3nsLPNvJnesGDopzWMoczFRxVE2QQ2ynp7Di8C21vjJot/L1ztZDF1ajIjazBkfO1Mzasoh5LAGcmoQpzsD97zhmTNe6AYLUFl9dldvtOk1Sydo/IK0ugDa6NTLy/F8myWShoR2xAqvgHMvr5x/YOx4WZHXrlExbFACKy1N9DP/hDFcbHyYFOY06YPAivJMaS5hakRmmTLNiWyfKvLImRYd0JkR5Bkc6zwQCyDiVqWCGT5frRM//zOZF6OBe+HdQjz3/vw4du/5v1wT2Ib4f4I68+ck7YfFAkcAwIQWIu/C5H5X7xdBADHSPxTxj8+1NWv3xf6sysJ8BgEAM9t+j+lAXjKJgBnOgZyz89oLr5GAYKhVMVVwJXy5yaAVcvfwoxZ5mEQL3NqAujcHES8OBdm53F1NYWb34OT316vPvtTkVWYmgDR0LXezpf1WJwmFbNW46+A5ZRV+q9lVwuXmEMe3NsdsJ606Kpxy5IgTTGU+GZJHWH+oFPstaYYsF1+LQbqYG+NQurBae1RDRQOZUGqFo25vGtnMnNw6tkzf14n4iliEo14tho+iXPmdIVrIGcnDZKQq7JTl87pRGhDfdTYPlsovjDu20ppbxubXqxZ6BYqZ8NZi592yhBJFBS9bDxb+M0Z5jmMhfMCurcEPuj7ktB8AjFJcjUJEoppD8M4t2J160CotnNd8Spg7uHKk4CC402oY//IJFpSIBpT6/aworJOpBrxxfgdqCsA4xLa+tqYQCG70IN6EjBrgvocnYkUwBKJ6ktZqPMEiJp9UUi31gqZIgzer9ci/Ee3t5ufBvAewL3IfA+4WaZ5nsm5FvoxiIAhgID+d7DH/I8NgA8VBXCqrT7I/D+1Rh6KD5aPaST0XBoAnLkfwYGMgB3/9q1EFABtzEoiBW7FZgVM5X+5GRARYJ4RJYITolWwiPceQeDEOTj6YXt/+xtu5X9ncOv/AILBgJXUAx2WpqAtU9rgu6iPnJYoBwOZVxgbWDCkLOs3/Qxd+GHSybATB8tFHJm324SqNGa5FqdtbUlbs15qz3FRFq8FxYiK6WqQBDHJhFJhFMOVR8NGt1apaIaVdl3efeXAkgynhXQLeJowE7htyDr+axq8cbIjRlU6xb/Fj9spmbopMgTE2Pzq0CoYpzppzWgakgDqD7L3l7KMNWRR26wu4H/lXWSsdo0VLnZtAKnf4o1pMIzmX4/1bLkYUAsjoile2OFVpdcHMPRStHkCjSaiBohVrKldNTTeg8g3iyXeu5wFkdYh9bqxBpAX/pBZSrDjU2HOFnsiqOfEBUzSnD2wNtMEGJxbrwD8/N3dt3+JlH8VAkcR3DqHrcg8zYwhbQmNDSII44gAxATXiBBss+xPNQOON0X3j6CSYiUS/wzz/xjnv0PptTu4aC9vBfBYTcDS83PptIQzHtsRjcFG6iognwyOFQnYKmWAfjPPEn0CogDLT0OiCMwQ8XBuhogghAB40mM9fLj55tdWV6tvnFv/++n4toolqR7x9Y2boVAD/qns8Pb9BCPvMrOGghKhEUNaZ7b8X31AsyERaSDbmZ29tmCr0bjNIrY2InYCW0rnDdu6bCMLepDTeZHG6yWzTp33BnrMroxotAH6emgRuLIwNXhT43So5FBloQIqBQFqxgyWtq+FVyGtHhBGPYElS9qePtpsMlL+LdJd1txOjG5BW+9bs34VWCXmNa73ZeQuoL+JsuVEm1qhsS6Uzoarwc3ZrkbaIwDSCZlRaywn1hALNXRGDGoGc+saWX+TdGeeKZZchNp6EMs4b/T7FYUG1lGg2HaqdQZ2FNf0PtZr/1YRRBsfDBVmpnulnrLE8AGlSeFM/AWrgjZLDiP1q1wcBudXa+fcP7m7+/bPhRB+D2AQkQ8A7+c5jKQbE+wfcvHH6OaAKYi4CXBTLP6u+AHggyNGF27Gm1BJfz40BEBR5L9Dun/uUKUdGmofQgLkp9YAHCPhwwVWCbuaAFSPABO4WrbJn30GEdlK1JNeqa9ZlUN1wATxPv1sjxAiCiDiJAQKPAk/rD7cvf+V1bC+9cPqT9WgO83FtuprwhQnlfBLmtKu991oTFBh+NTKA6gQv8g0tVdxlR7ooCZULSy3pC3k8ZQ1CLXlWJejvzGoIa1RCbRpSSYom8MubyK1TLtMMDa/HRCTYmrJhxBogpqd1MyZ3jXwgb1t0CgWIItWLAE3rIRoNMY8qkFrMBMjetyNmRXrJgKWGLqMzlM12CrfKmIEs7J1i1AXVfZIs81tc4eqt71+R7LmXhT3OENQ0DSN8rtdo5JYrHCkevw7YNmKoHUKQF0ppB/sKiuWosxyjGKjNtCwOhmXrldxH6RTuyiIXUOIIjRq9QCsjYjyM9D5UtreoqhzsHBvAC3/YJEVXFoGlNeLPUFVWjvBnhNKw6ieFhSBkEaSuUCEhAHOr733v357e/NfjOP9bzsHhCB3AO8BN5Ki3P6yxh9hDFny52ZV/Occ9IO1Lv5O7fsz9O+17a+caO7DPSTBZzfxP7cG4NiO6JS0pUPrgKbf7iUGxlPpzb2IvMlfexXpQEYeSDcLMfkBXuiAiALM8yzeC0S8uMCUETQM4903v7JavwnDsPqT6UbUFCMYtjFa9xdR4UDlXWhlWk0A6IItpoF9JSNSWnfUdD6n9q5seAOKTb1cGC9A/6rUd7KQIajo5GxXmt3WNGEJBXNooVXamF3hQpMFRRykYVy001hmy5kFPsyOui1xjebcFjYtgTLTUMEXHMQ4urXqyqWt725A0QooTQ6daE2BsWI1qxA9B5bgGymks44IrnrCKlla6btAKL6IrktsBnwtz4PajaBnIkMldaXYdY6O80Vl2pssvUJup21kW78ITRZpMhWqmqByeAE0ufV5hHcqRgGWftJrIHtSOS7JrGiyP1t7Tf08rMtiL4XR9OEKY9gV3duwbwHjUg7DNqRFEI3vp0Akav3h3e/efbj5z6fp/p9674YQuAUwzbOMZBgjvD+FFHYQMCLIjBAwMn4uuv3VcDeIYv2LTfnTTcCC+X9K+A8O2Nrjue39H9IAXKoJwInmPnLGKmBfA6D+/LaxCq6fvhfi/h6y3RLrZBccfVQIkaGiWJELkH7OLICHDwHiowDOB1AC6IeV//Dh/S+vrt5gNVz9e4zdBCm6sqXpo/PwoRLcUoeOLuvfJMx07L1zIIhZPbtiNGQIbQrdZ/NznLY7VyoFQFRQaEM/VhDqAqLJk79Dg4yiDy2jgY9zEk1ruVqOazaAdDJV0lkEoi2DVcXSByar5BANpdvo8gs1y6khEjCxwqWAsLcMqYx06tk+a6aMlQrQFPvaVLDqv1NMMQp2qzXuC55ShYT1aoBlVE8wirYfLhLUch+bOsdehDFFy83yMOmgHDLRmhRUcqc21tI4iWNDnIWVoMAA5bv2ktFcH9a0obE2pmi8pLQKQIdGmwSXS0Vr+ilu4YFZ7uSSxVCaNfNGt4+AZtfXZ+F3TKaUDAc11hmolpPK4Kin4oGxfIZOyNT8kIwWOsTi7/B+3N79he327v91zg0h8D7C+WEiw5RNfEQYSk7LjDBiDJb1X0h/8etubzkaqF+4tIopDQCOYPbjifhtzxIBuCQKcKzb36GLiCO4ALvkgVhaBaPh7cY7f72WJA/Mt/aYTYIgQkzTIN7nujYwQMQHingvQTy9BAlO4Ffr1e2H9788+NU8rK5+Kr21QyGoLTLt0dW9s8MioOV4lyfpoG1BYG1Rc7PgTJY3YEhV+g2uaYw0MLuGUrOLB+AULV4ZHrWSOh3ygl46TqO/zuQ/1hREcvmSs0O/VdJJDU6qryla/Opl3yMqsO74KwlSWkcTRcxE80xh5ZgH7EPQRP1COS2aFMG2W1IhLV03Gz2Rt6bz1HxNaN97YLHhlxLEZAgHqHa+1PckuBCMYfGOLXvzVn5fOZFOzCto7JDReuEb1l3HeV958BWehCVytkid8viH8a/H0hDYOPuTBhVB665HNsg7us1wQRW4iJvQLadqIkUpXdCQCKW8ULkZqydT8xLox15Ny5a8i2xUhka6QgneDSsR+Vfj/Yef3o4ffs5xxSDhrpr9uCmEpPvPhD8geEEYQ475RYL9t0GZ/QTcgjcyKbOfHhDs00vz24em7mMTAWWZ2nF23eSn2gDgxCf+WD4BUpuAa7V9J8RGVmC7FVmvt6I8AiSy/4d0Ds+YZy/eZ6JgkIAhhBDEe0GQwBCAQeDg3fDh7ptfXPn13bBa/ZRQPEVmqBVey46WNr8blYJmfAUoCy/+oAk4iT2X9OqsMDxUkp6D9ZivYbidVJ5F8AhSWc4VFGKzzSmuWgZUt+ElHN9A6lgQtKngcy1mrpHDorXbrSsaq2VO8VWunoGLhgRtsqOIcpKlstE11ssV1oaxW67+jpWZp+xhoSkXxiHNHN7arjdNbzFZD8XcB80+pOrToW1+TZudoBEIsAOXoPXaVwmRrW2PVeY1QQZNQ6NheQKm7e2xHUyzzMZRT7qvDYrPATV9DaahqsFVRXpS1B0miKp6GhQNnlnCoSG/6Q4Edv1CpfHUqhCarIny2jSyYDSXH0Z9WZp62EzGfE86VM+Rev4oFKb1A02x2oWaWpYy2itBmvtMO4NK8H5YOSe/fffh9r/d3t//42Hlp5nyAcAWiBG/Icx5nz+LcAYQhtHNY9DprC5J/0JNcv0AQsr0r/b9beRvvmA3p8j9jhlkn53kb1cDAPn4SgCRjpvm8V7/R3/Nnn+/UYTAvtP61VZEtlvIeq1iWFYKPZgwz0GGYUhvkhgcFK2CPUSCiHMgwUHWcnP/zc97t/rK+zc/JeI+F5HJ5o6gjXqrvv3iyujBsm2t6BZ6jachOyt7UqIUSy2Sb3foZk4FlhSDMv3HzTbNTpXo+R5A+rG3OrDQZqcGalmWGlgMcgA9xWh5m9rd02YxmvUKzb4YyjlQlsEsNuKxGSgNBVJMZI/y96VOJKVU50fd4Kj/tvRuTfCCbj5YGzctn+smD5rO0tImaWn7rQJOFpK9tCqgtrU2MsRWqxIpLdSGU5AYZFM7AvP4bVMJVbiaRgo2ZqrVMUjLb6G2eqywuANMjLOSK9YeAJWBUYtpL6DATsjWUx+WH2N4fSwsPONkodZr0nKJFPqh/QWg+AlQBk6QIpkFjVEIpVlqoF7JhsSqwRbjAikUkTD41Vqc/PLd7e2fux/vf8UNq1lmfhA33wGyBdxEzmnyn0N2/xtHF+ak+6+EwGL3G0SE+OB4K5BRptBM/w3jX2uoby5ZnF9E8dcNAD5iA3BKwT4HUjmBZKhVAY4LfwAhrgSUcSvRMjivAmaIDOXNPk2zDPNA8bEJCDE9EN47kLN4MtAzOOfkfrv5JUJ+aT28+Ulg+AMMHNOBw7a+WLm1rpCdAxiNFahyhqNx2EOxc5VqGazS5TShLZv7tCkw9jAtuLiyDYbyD9XWooatnx6vawxS6lkcFOvZLSZMoEsSsEW4RJuzntywU+XCy4xiyV2KKV4OvRo+n5lfxqG2Tst1GtXcA5jFTcN8TzkOmj7V8j6ciQt2zedR4V/Vhyn6qd3nVvi3yY1o06uxzGAw9re0en6y7txzg6b+X2iLl7aoptj7vSoroHGEnFgnGhUzLovZR8CVzIY23rmxuxRBFpsarh1quqJSsNhERiqGQ7J5bhY40MnfJgO58U9g5chofSIB428lHbMlbSOObCWsuAWU/GOAmi/ZhEKIMewqDQpkkUCJxk65EjMZRCB+WK8F8vdvb775s+O0/XoYVgiBdwK5B2Qb5X4yxRUAZ5GIAIzjmG1+WTkB2wCU0B9++ODS1H/bYfu7dqRJF/N3ZQf5j2cW6xehADgXAXjMJuCxGpFjDIJ2cAJsrFxxBrhaN5yClUEnJ5kLEiAyA8hNQOQEhCDBkwF+WG+3N/+c8/SL66s3f8y54ceT8YWrsHFNFnYwSdxFbsQFnKKSzwzqGrhTp12QTDTMbzaogpQjO/sVWOo/FuwByp6JMQkaFgb3mi+cjnrn8nTl0gVwVWvfasP0JNgYt1BHEil7dEsjcHVHv2BtuabpYJVMKsakkWmqFEZ9HYxyQRZaOXuQtt4AAtM+FB2XtNYCXMTudklcljUOvdu1zrON+Q0Wm18tX7SWwun6uJ5xQLF8RCPdrOTSrFyR1i1Q+dD3QoLYCYnutHvNu2iZsKersAMWYUOKPKHCu2zwZ8zbqp83nAKp6JVhSRhTMBtxDC3JNatAvaGBIQao2xPL1GqLelXbC2szTBMeRjUy0DZWkAA4593gBfK/bjbf/IV55o0XB8i8JTACYQuEiXRJ7sdi8hPClPf9BJBMgNycSX959z+O4FsBRxmlgfmprDLFNgbvROSGR+z1T53i8Zyn/+fWAJxiB4wLmATtaQbeqWMioBHgIWYGbEVkbfIC9CHxBiIyDRDPZKznk0GQF++DiAQhPH1ITcA4fRO297+yfvPm3/Ju+JJBZoG1TDGzT8mfc8bQs4U0sWMPW+BTOGvOQXVKFxhdyxBbNnzfJQTtUWsHH9ktGbIHXjna2Xq5a86Czn1nQ3jsqQioChNLsTewrcgiAx7o3HJUJqxsXemqzS8bDxE9g5R/cXZVYYOJUMxhWiNdtitHLMl+miNQdtrGr34ZSyPWEt6o+43ktNlfiylgDTFyAcuj8MqdukEd0XIplc6ByzWU4aSpoCFtdQzL9SWs5bP1tl3yWzQvB5rEJx1ebHM/s5Hrsk/nUwx59CFQ8zra9ySzwkPHOkPEOVhVSC9Lg1SNlmtimqsLI2A9CGxaJKqpkLXRDHDinRvAEP7yt+9/+DPOkc4Jg7iRIhPgRkCmeeZU3fwYAIR5Ls0A86QfG4Rt3vkHfABlBNdv439HGdVkglYQrP7+e2yK/yV5bjyx6ONjIgA7XB+edTogj2wGcNqfN1KJgSbFvHzpdiu4GrcpPZAQmQhMkpGAiFvNGGYP8VkeOIjIjMQJIBAY0QDSe79mmMcP280v+9Xqi8EP3w+BEEhw0Pm5PeGPpUmxxM1oRj6PoKk6APY8XHoTVAEQO/bzypcfgiZhvWUxo7ES1hmsqOkrZu/dSPmsuQ+blLWl2XORYsE4rFvQczGBQ9rcGQu3dDIaGggejR2ucUltHr+hcepg4XZhQL1jXibMsDPTAmILvzS7CFPwZJe3rXRzcw0XxNXXAQoghzSPl4rbVkd/ZpsLqfyGwmagVWmBsBIB7ZipiWdcMBF2nTRAl33kDOqhme1QqYyk9ajQAUPImtk836NJaSDNykVv4MTmIVnUgg1hGE3WaMulYUPr1BM/pGmE2zwMFBoIWkRPIwXxvRicdyvAbeZ5/O8/3Hz7N533ToQhhDBFeNRNQJimaZ7iVO9mkSnu9LcIAWXnnwp+tflNPADKCN4KOI43qfjLAfjfMRb/i/nOPGSK/2h2wf5M3f1z2G/gjOJ/rDww/fmLxrTUlExshbi6GmPOTymSkxh5oMziZw8Mkj0CZBaRqA4YUqRwEOfgwHDlwPHu/v0/Fue+WQ1Xf9Q5/3nskEMyIYIOIGkWAJXFbBqCBAu7JgkuhtgYOBmlEGlom9YqlColjzoSlBo21EY7zUyLZRSxZXezmeMMX84CzIQxyaFYEmRrQbroHwqcbIOFlP1u+Xm2gDcErw4ZYSFHawyTipK7mc70QRxZ/VDgbltwIIuANeser4po2sGbF4KN4b0VkbDd3aTvx65jshsqZDsl6myaxl4qYzGx3loZnsv5BE3oFbHvSEVH6d8Ka0w4dV7TYEG2lCaYB33rY1mk+FEWNrhQbyJYQ6/yPjKuhTTkxza42nj4mxhs7Ri4EKCqF1oRhNmsh4qWH8Z9sPW+yL4cUMfI4N0g4Nd3d3d/6cOHm78P7z3AMTv7xck/bOd5nmIj4GaRsRR3K/XLHv9OFf/k9jdC4u5/rLIla/Wr0IDcDNzuYv7jhJS/Zxnz+1JXAA9l+p+iGsCBF10qH6BrzJOCg0SuxpERCVjmBQCCWWaZZy/DECX/gJeYXhXEex/PuiAuuIgWAxjv7jb/BMAvD379rzvnvxd3EbCh7+iMZMoKwLDBF1I7HRXo4MTm0FEbdkC7yjnY8LAm6jU+PCw8dJvJWIzzXJsLsGP0hM41QI2azaYwhovkxJrHsZne9GJWw/xaKq5AdvPzsXxMWnHQeI1QBzL1pI5tZF/MgFCKj27yULPbodnTtmZz2fxH1xpY291FlAvbGOSOBr5VFYiGyZ2zmTCKIm+Jbsng2YYnKbCgaXKc8uhTjhWWVYmKmqGRqeqC6Vrvg7LOqZl4Dh2CW8M1ABoirqtvRTY7CkO+RDb3gZaPLpMFNekVC75PG6Jg1miQBSkURqev9vyCLplPYFYeNJHOGi2MplfBQVbeewSGv3N3c/cX5/Hu15z3QOB9EG5FJBX+aUvKCPgRmCeAM+DCOLq093fBEv6cmfxvbyHjeMtRJoqMxebMFn9lNVr+/ns91z/930s4AT7Lvf9DGoDnzm7Emf+O3S/MBtUjQDsFVn3SVdEIXkl2CtTrgPieKUiAxCZgrhJBBxfEi2cg4WZSJufW3I7vf+t+fP93B//myvnVH09eurOIOOgpoWDBbQYVFHOYyXM9HzApygcOeeYqAUSuMpbglsY2i5ze4kWQC7Or5wTJAhAYH3t2JqiyFWZvTaBCZmE8CQpcSh2ZYhCQkm1QmydtnC7ajYU6nVBLC4t8qrGzC7R+7bAPANzlcAA9MS1CCFge85KkBmukq0J72cETqQoUjTnRQpzZFDK1H67mvMpK2O7f0aAX0pk3rftwUZDoXXP0zhY07Q+Lzz6ylKRcHbTRvlSsd1nAUVlTCPRijY2uvQIlmmzYNj7LNZMUOSMVqgbVFWaOhHbbq4S6lhQqS35P64OgZKuVf+EKR0NLAuOqwdokt34cTpOAizESCGCZY1TYi8LB+RWc+91pCn9+c/v+r8CFb+BA59yHQG4BvwW4dbMbCWxr8Xep+CNH/DYyPxXwkyb/cbzNqQmq4OeJXxf+du+/t/ifWvDlJUj+HtoA4BkU9XP4Cdiz2znSWfCLxiTImptuKydAcHWlDtBJRGZGiaBglhl+9oKhiIswp+RA70WSWRA9PSUwQNzgvB9vP7z/BQF/f7W6+iPODe+EnOM9rksR9GmHwtRe6NMhmZAo7UQI5aem+gk2e3tdVF2CRFnKqFNLWAMvVyOSIjODnZ6URS7V1BMfjgdQiQXmVIfNfIcsswD08yuEJrFcAZd+fH5OWTZnGfh16nI2ctcUxnYK0+kpdXWidNgKooXVeSiveN230DgI6zKG4hQs5Xc0/vYLdzkpJkK62Da+99UIqQ0CblY4VYmAJn5Zh8QQbBoc6mRY63wFbZxUi3C9aZi8J1zjW5EVJjpCujoMs0nbhGbX6AHYYZnT0ZgvLNZNJu6Zyh2hMdXR/jiqItckBRhvADOdo00sZCGFNmt5JUPNulHXGBtjEUqlnmMxBARppMbJITQAcH4YBoH83N3d3Z+9225+zvvVAHAOQe5FZHSOW0DGeZ6nAJmAeQQk+viPLmCOOv869evin+B+ON4CHE20byn0oe78XQP77y3+vQaAnxrk/xIbgFNZlTgymAFHfE+ODk7KgNYiWCcIJiTAqgPSMVKQAMwywfshvafyOkDEzQ7wUZMfBCSCBKGEAL/2q9X2fvMbY7j7BT+8+cx7/4chzpMy16NeRbeShRZFKEC9Fie0AkcN1qJleQs6Ey6V/M1yBkwOntIwavsCUcXFGv65vMBAluovcMwF+a+RtXVlWfXQ1v54Zp9cI+CWZj6lTlJ5oi/DhgzZSnbzHIoLEZrsoF23c8oUkF50cms+aKBiyMLttvemySsaHUzJNgEyyjB1hUuBK4up1IJGUKxyMZmBLbFV21tArPmMUBXihXOk9si2fAsYGUrjNKaKseVTqP0VTUaYwhCS54BrwpGae2Pp69AfNFV/u5N7WVAodpQKjWKDjc6iQg0w79TW4wJFP5qvvautKZpQoQTzRaKf3wSGv3Zz8/6np3n8Pe+HdQjckhzTfn+KxT8kpr+bYuPgggjCdh7DLHNl9sPNielf9v0R8ndBxhtRk7/UcDXt9Cc92P+URL9ziz8/lQbgWFXAYxP9HupWuM+XGUf8buw2CapLvYIEXOUmQBMDZ0lIgERlQFkNQMQjYMY8Z07AjDyPDhJAR/FYD1OYf3h//+3Peu/+xTBcfQnn/0A8VkPeapOwx5kdThWsXWD6Jk/Hpuyx6gKdNAFfZUJtoF3lxteuCVyOQ6XTBl3UdryNpUkhWrOMhw6d7BwDo3M5jdsgOcW517JCV3Lidvnpk8oESPG6l2kru/dMNLLNFlrpySpKkWYuTC7V7DZ3tFWL2DVLaoAgppmwWZEo2QQsGnNrRiQAbKOwlJahTWgsGAWNm54JxVNlVFn4FgjE6tlpTXPKo2fpGV1HKETCGE+xplZERAKlj1hQFIVWceGSA9OiGJu7K8dq7+KVoVhPm+5co3MqsbMNMu7qSLAjIrKROBRbcCjEKcmCEym27JMKlVL3ReTsHAbnvBfI/3e/vf1vPny4/TvOuck5JyFwKxJS4Z+naRqnRPybjbf/6MI8R+Jf1fRvZ5G5gfzBce0o40ZsgW+d/nbu/GUP9C+yI4vxET/43MKAnuN+/5w0JZwgtcCRzYfyB2Cnwag+qVdbEa7XnXjfaBs8yYRhnhHtgTNpMK4J3BwgziVXy9gaOzrQh+A5DPBwd/ebXx/n6R8N8Gvn/E845weSM9IByOVmsOVBiTYodYgQPgUda19qYLk5yFwDZarDQaEEGZaNZIDWyU7D/M7oC6uUKIvAMzkOzW6+E4KjtNLGoKRZCEGtIHTx1GsR7eKiFQyKJtbivFZz3UrgZYd+UrHjap5BiaUnF2tgGB8eKAxe+/3bLkLrxtkgJ/a1d3pdAxMkBc2rQGMIBFkslcXY3apPsUGatEygJc/Vo76FyVGdo9XeGi0ZRLtMt0x9HYCr6Smwz9/K3RoxLa001IBtoP2+lhgo0tol1StCNjoFnbOEprFU6zjoxMLWlldKJk8l8KG8JPb+MemFZOL1eOdXAvxgDuNfvru5+cvjNH/lvXcyhxmCLSVMQJgAGTG5iRHqn0SmOYagYk77fiXxK6E+CQFwdM6HEus7jhbOMQVfdqjaHRuv/2Pg/mP+/iLc/l5iA4A90/tjqAhw3Oc3aR2wKzNAWQZfbSGybljTE5NEUGZA5jnIEAYRL0irAASIBO/ghBAJABycOBEnCAI6kvDrNTl+uL/b/EKQ+XedX31vcMMfEBFHYtaguUbQaU5o5jw9y2Y3ATaaC2BNYbUfP+oK2cDFej3LFC8q6Ewi2XzExNOiCYeR2oxkS1k45A9dNNA2MhrpgE3+q7tUB2OWAizY/gaO1pa0iypr9faLWOSOlQ9lYVPXXw/YkbRz5AFirGk1QpKIoDqwpTgKFDy19ZQz7sT5/xR6CZwyAuq0xe2bGNZ6F1Sugg15DoAJpzG8A+NTwdzJgo35UwSwFZkQVgdaff1VRg+kMddF76qY6bp4HrDlWrR7e2r+sA5zNhmVBhVBta2CNFC/aW4oxjGZqt9QwVC9xi8lhhb3BCR+sC78iTPqATeIk23g/H/db2///Hb74R/AOTrnCHAbyK1AJiCMUeY3T1Oa/GPxj+E9O8h+c973O+dn3LpwM95yHBcMf138qXz+G/OfH8iB4n+O3e850nN5KXHAeEYNwENSlXCif8AJqME7HAiBwtVWRMYYHGT3ZpOIDOWonmVCCB7eJ/Mr8UAIEh0Do2wwiIB04lxAENJRggDOw2PL8Te395ufpeB3Bjf8iPPrPwRxjoFBnOsax2u//1qgyJyOxpyVZqaFTNamIjHp1HRVGKnEZLTE+FoPVTwuVGSpjkptDkiysAnT/3Xa9KYUKC72RhBp3AZRstezD14nU8FsFRrL2SbxzGxQ9dSUWN4gq81wIRm27oatiR+aNMKF7LPAArBcwUV8dBuP0JI2zIq6FDMs06jj4jv/x6IYjXeEdjCwxjzK2xL7Bi0j86NuVNtfXVSoxi2h513k2kTgxsba0gDMykH6pjc6kY8ZVqeVF4KdvOHSfLJ0RrXY67AkNE6CyrKZ1L7TKUBJCkYDO5vYtD9zE8I4POpWkCLBAd45P8DLLQV/e7vd/tf397d/3YXwDbxbhYAtOY9R3sc49SNM8yxTCG62Ej+EEMBa/N1ciz9S8R/mm5vbEAN9XOho+jsEvzb211Hk9hRJn5zBM+MjqNY+qmzuxcMaZ8YG77serr/O/fGKX8vkqkogOBHiWkJE2K6vhQyOJMjgROhIOnLtJEYCDOv1ypPBk6v0+eBl8H4QetINJP0g3lHoxNOTdF6cp3MeAOftdsZw9SPv3v7on/HDm/9EiH8bFBc4b1PtdlHGmJR5xh6fuuYnfVLgIu6PrO5kKUSIzb4zGHhU49jQ0xEqkWm5N62dA6U1BIAVyZWgEzJ/PVWKMc3evsr6ABsBSKvhL485E+9qfFKRO7LYuZbpjwxNmA0llMIXTPhR/IpAY11MYBH2QxUAZFksXCQ8UgTiE8WeXYtmHS2bA54Wcw0F7Kx19DqdelUgThr/utoAqNen2ZGkx6LgcG0hrEQAgIvNaeKmkfGaGwFGDpqLiBPzfUoL2JRrUIunvkvRxB7VQOJIQUHmxi2Of2YyrI5/FtnhmJjuV23KZFZ2bTBqNuOiduiWkqelpLhWFUJNEWChkJA0nh+J05JTslguDini4OAHeHwrwv9zmsf/bbO5+6VBRtCvrpLSKRVoiTv8CdOMea7FfZpzpO92m1n61exH5D7B/QjODRPgwmazYS38Ldzffrhgo37zf3+nfaV2Tf+nrALkEcyB+NoAPL5KAGdegz1OgSIi30MsrPl/hMjsKi8g/u/6WkC+jTF/DC41BI5ce5EwrDgMXAUfi//gc5MgQu+9G2IT4h1JpxoBR3onQue9G2QSmbGdV/7NH3zz2Y/+hyu//o8B931SHIWTMFBIr9LFo+ZAV+xUxAyhWvPqTB4dU59QcdR4bFRyn8ler1OYzUPXpLAFV1MxtxlEu6vlx2gIUgy6ZAoZUvk1UkEsmGiWv6gqh8qZL6M4RegaPoNlmAuDLYn54Cab3iOwXOtkwKCbl6paqFM5wcjlg02IrTLMKlSwkUqNf7ZKeGwgfND4OzTTdlPETX9AmGCkPlqaMyltBLL2iGArK1Fcj1z8rYjB2P0WCh9JtEeDvquqba9QmydTx+Bxl/1FbgRp3hUt4pLTJ0kx5IL6nkATmqWMrkS/75rurDQT0vazshAaIpj3mFH7VJMAVrgGzsEPIpgp4WcZxp9+f/PNL4isxPvVVSz6UyLtxTfFNElQxL0EaU4BwDzCzbId52LdK2njie2s9v0BcOHm5nZORb3R9LetsWkC0tf+Tq+w9hoBHlns2aktl3YG5OsK4PTf32YX8JGQAOyXCb5rTIL0gVO/bb0VwXglsi575zRHrZJN0IQhZHVAQCIGEABdCALvKBKISAVniJU8RBScJDFDnINzK0qYxrv3v77d3v+8G/zvD364huBHBW6dPM4W2jRFDO5a7+iUNTTodNX0N7K6FsxWiuuyZ2THUKSTaw+xSWTSWpnWkPeedipq9iv7HRb/VdG0UIYqZVLT+fL6hqNGb4tGuk1fgkY7NORqUZgiPVtkMAitsXHj196+hja4h4UE1omrVXvmhvup4HfIkkiXH7/TfjV9vkLvbrLadQPtozorOlCh021ugSJyspWctIW4rAekheaxlIPq3T+btgeGPAmdYiDGpluWmZjtpiQ+vqVvwXK3r2GOxmET1cZa7/9NiE+2RIZLPSas72cq/pGY553DagXn7ynyj6fx/mduPtz8zN39/VfDMFw5B4e435+LPG9yYaabgUlJ9hDS5B8wunmex1nD/an458mfUd/vw83NTahFv5XzFSqolvuJiGeM9L05dmq/pJyPfRfZlwuR4wU+bu7R+58rGzwyPjj//cfRXwVo2xziWgi5vlYoQHAkPbkayDCIrNyKwcuaLk02TmRwJH1eDQzDUBAG0rtBxMngHRm8pxuCw8oRV5QwhDkEDO7dm/W7P3q1/vxPO7f6kyLyeQgzSc51t8sEHNNMjQXiNtNG3hgEKblD0FIrypLv1IulgZ0hdRa9ZEhd2aV23pvFA5BtfoEC9NWkhvqP0UiJ1uKWmlincuSj4R/NlGYZYNb/II9iVG0JFq76cZalAhbiU7XO7RAaeXsmFGCvVgZiEhdoLRxcha01mm/jkGlE8cKelyHZIAIhQso6KpatB73+rdVHgmzVK5QFOFFWSUx1P9+1rqhWqvekGL+KhJ6gE9/LlnnJTqCiXkmBjQvl4iVobLBpfJYMbyATTKmJfawJnFKcNFnbRnLhRcQUOsU2XCubUAUqzgxZHz7gnRsSy/ZrIf/Rdrz9f+7HD79KzhsvVzJHOd+ICO3P04Q5kprrNB+3CVOa3BHGVPwj3O9Uyt99ahSEReJ3C97IbRBxcyr+au/fhf1p//w7xzL3TyUCnqoOeFHeAPgEiv9jqA7OaAZ6qwCmP2v/vNgE8O3b0gDEwr725DzEMzV4kZVbrehkK5A1ERuAwcUmgW7gAFmJpAYBIvSeztNHzoD3YR2CXHlxfpYQQpjuRdzqzZt3/+7V6rP/1PvVTzo3XMfzM0hK5qoKAbLA59Lk+RboVoPtJpZ3ETtmIc3swtocmVQse6qCDVMK8noipO+ZuVSRhwLtUpodczp4A1tdvn49nZRtvA4+KsU/pAJMZbTEOnGzPp4gFKFTzr/GuzH2YMi1RZc9l35s01jkX2wW8ctqRc3vbmEbSmZrlCVDBzchjet9E6RcXve6lKaS1jFP8R0iIw03g534OuoVFHf0+mB7n6XEI5hGhtJJYraFM28cOuQ+sVcJVZlCJVHVRRvW6Yc2oCNr7/ftLakaq8ULcmT8PNAkC2aSBEBhIEWcgx+iiiOMEPcrUxj/73H88A+32/H3AKFzbpBZGMD7FNoziWCa55jWl1336hpgjAY+I7itDUEMRoWfgO2UTX7y9yUTIOIG3MhNIvzlnb4LB3b/GvI/tvjv8/znmYX8xYYF4Uyd/XNw/cMTNgHHNAKujwTkU7JtBIJ7u2gCgievnEjI+//0M1eOpFuviYwSpM9DRGSQwclAR3ofEQLvybAisSYFXhzEC2QWhHmcgnNvV6urn7havfkT6/Wbf2fA8BPi/I9GikCQQM5xiV18BYx52WISZ511rTE6d17GeCB5aOrfgvjeTOeimfQM6ivUz8hGN2zzCyjBgKzLzzfsZyyxJbIc/qgTl+gEwsR3oFIsGjfGLP8gJXLVbKaBfiyaLVCbA9qM2MIDoILcF1RCKdbQrDY/hfRld/yoBdEskQ1voPWyoVKx1wJrYWyKcY9kRTwqis+Fnj7TCaVhQIZUjJ0i6QeaBQ0r2Q8HFryNdrMh7NV1kJM4uqKwM0tqIwhduRXqQcvaNKs03WBAe1OIQtdESS2bmEYoNEUxRpVtVSb1CcR5OuTOciMO/5wh/OI4bf/h/f2HXwohfOu99967YZ5FBpnnSRCilh+zTPM0w00V4hedvhcwImwFAShxvAnqz8W/wP2xsN+AEHAjG83sD5bp77h78l+Q/Hq7ejSTP3T3+8C1AI+oVS+iAZBnbgDER0YojkVCcERDkNCAKfX5PTSAeBepXB0kIBb23AjUNUC2HI7IQEIJkBGDlQyOQ/73wZFu8BIGoUCGMtU7Ee8yKwjzfSBX66s3n/1rV8NnfxzD8FPw/k9A/B+EyCpC/HOII0PmvWtDc1X8yeXLVOrMkhVty77e4jpjOxyoPfHb916gNN71uqhXnYIKAqLdT9ujWpvrK7gf0lgfi0lKbCdKUbB3mXg1QiKVK6CJcAt/fVRkwULmuUo3sknA/k5jTksTJ2Sbt84NjyYwsub8Uhp0XRvLZeOZ3ea4kfhI1EjgwJZiUK3mSLWKQeVqVGy4PO+aNdy2qBSVZqBDq2x4UskHSFfLSUP+ZK0eKOTQ5DMA61thyHjQbU/1oghcDp9LiaHKRzCRwdQvfSJzknVzAEhkFLksd6XIN0L+WiBBxbNBAAAt0UlEQVR/dpqnn7+fPvxWGO/fiwzw3g9p4EhFeGKZ7CeESebZ7vdTTO8ognV069tut8wa/6Trn4H7kP/NOT8Xw5/NJltr8X2F+rnbxreF/EVEvj4Foj819EceGRl4bQCekVYScr6J0C77qYQG5JWASCzotQkonAC5Rvh89qkJQC36V4gs5twUUMkR6VarQakGciNAx8H7uDLwrsrYiUEEMnjHiU68IIUCicgc5vv74Nzwdlit/s3V+rM/PPirP+Kc/wk49284cT9GwaoSABgCJdT7O4CF9W4jXNmRo1Vv8QqLE41yP+/oS8FLR6/5UawyKMWIX4TZaX2bccVNPnbZ144KWWeIx6jT6sFGWsjWd0AzJOrkn7XahaRFWjUAldER66NsJ0XunBgbN+FCXMzDKEQLDHWWjSEidtpsMwzriB6UyyVOSerajAItt4O6J/RrZcY0ZkfI+NPL/ZMrcigFP64AKCzSvPzzA5ONcGJZkJYh2W+39M5dPV8a0qNh+2uJqejoZtVYHhphuC+oga2FZOkZq1AiPz9x2RgjNbu3DvhtinwlIr8VQvgNmaZ/up3ufmsb5o0Ic9H3aocvMsWXYZIp7eeL+U4u/DQIwBbcypbAVUi7/jkW/q1uGAj4OTYUG8EG4b0l9zWTftsA6Cbg633T+LF/plwWuudLzQR4bQB2F/RT3Z46TcD3UFGAggh0mwC+fZuLfJEKZvv3WOSvSiOQG4S1rFySDnpyhegpENcGg3gvg24aBhfXBXT0hExD/LmezgvdRLdylCty8nNsCpxz/rP1cPVjw/DZl94PP+HjquDHIe5aBJ9HJJuScgyFUYIXpFDuEgOvom9INb3Y4wDZk0A54SlaAdkm++XDNVRWlpZLMX+ux7iqKKnyRLKStIRM76OTojwtLfEDaxGjFkbEozXt7UmziGfNb1MFu2AhKI73erzTUQzUPvui7eIqCtxz6WtxSyPHR5caV1sflSbTuN8aPsihvV5LYiQtwS7FRrB69mskBqbAIgUFsUE1LPpkCjNNrHOlIULDNUb6qkOcGAmPmmtn1lWqAWBjRW3vTUucLRP8QjoRgyprMACVmVaQQLkj5VuG8LtA+NWZ8z+Qef7VeZp+OM/j3SRCkcElSTGBOVTiHjiOwmxSpsh95b/Ztx9AkK1Q1mB08lO7/zj1T9rQJ5P8bm5Akaztl8YoxDW+/q20b1H8D035pzYCjxX689oAvIDif6pHwJEJggKRLxGDfTInoL8OsOqA3AAU06BUxN/AogDBF7Ig6WMjsBaR4HPjsJIBHDKPIH4fOZRGwteVgKMPnsSVY7gisaJzTkSAEMIsYRYhHPGZ8/5H3LD+sbW/+kNuGH4M4r4H5/+QiLwl+YWDfO4ELhHNXS1NpQqKM1a8mlgIG1iUDs/M4lcyAUvuKjM+FXmwPc9b8Ndupiu4UZeoUC0H1RqAyjiIgeKcmoD1QQ5rFIMOd6L9Gqcg9ErBc43AjU3hpNkda7BbIwJRNWqLD8oC3TXGSaox0Kw65twINhpcdNYOWt6ZVBRQxMF2RaEsi8v9kBCZ8vu41MdnVp2eiK1Vf7W/lXZpRGUx3djw5B0U9X1X9glEj1mAiMVD36ZtV9RQHIozpNJjaA+F2GGDM4iZ5A1FNiJhQ/JfivC3OfP3x3n6HWL+l5zC+4nTDwF/u4qsvXTBVxSZ58TiN4V/BaSJ3zBNU+FHYuOPAWMh8HHEWP6cYP2wnPyTrr9A/lD/a819XFA3Rqf4H4T8T2Hr84kS/14bgBdkk4gLNQmtP4FUJKDbBIg1DRK5lreOb00DkFCAPP2vC2lwLdFBsMoGV6XYq4Yh/uyBbpABMgo4EBEVYJIYBu/oVnRh7cV5EXET6cQ77+OGcfAx05AyBwbMrH26Wwtw7f3VF8PgflQEnwvc5xD5zMFfwfnPom2BW8HJGuLeCDkIsALonHMrESDkowQza9gd04qYPgQOST1AJxKijo5ztiGOX1m8gbIW3lnkt9D7qRBdZIIfiRDndNKJBDgXf0ogKFyRHFTrEBhNGwhizJQ/igyI+9e896WATHytkEt5cqzLIIjLbvZR/EgkCJuAhOjtinpII2iwgsHkNeaxinClzcq/XshIjaBIoMsWqgmzoMCZzIggiEv79L3Q/jeMUVWRawGIDAB8fLakQKbUvaX4yRhqkax8gsq18xLEJye5uMwqtpMRQ2ECvj2chPIpQEAHcYMTuCDBUYlOnIRAuFkoISZmOsYNviOIkYzJ2wIMEA4i4oXi0z0jMwMgjvnqxtuuNA4zYsQn03OPpF1KIrkxUJKffuYyRt+VIe8TZvIDiCCQ0YmMIfCe4BZ0WyCMcwj3Qt4F8EYCf1+E387kDTnfhhBuELgFwjyLF0fnvKefY6jWhMAPAXInMk+1iCenvjFe16kz6Vc6RP77lJuFsN1mgl8p/KGy+u9TwdfFP0n8NjfhvZ3wd0z9vT2//revL1H8j/k+XKgReG0AnjAB8CkajlOaAGf/3msCNHDaIALXkRug/QKU65nTTYAI/TorA9asQd2xGUAlFwpWQnAY8u9KTQWH6CgYBkeuxLvUTCSXwdhQxK/1LvMLoDp2yiwQmTEL4aOYlyIh5BARUiDBQxydF3F0LjUqzjnn4EUwC52j87PMqPtHoUjATKxArEToJCDAh1kEkZ08B1aVXjycgiDEZOV0H/kEm6RgZkljlRNCZsGcZlQEiYebr/tJF/+/o3AQckWBhyCIhBDAyYsPAWGSGSHaNIe1oxuYGjGk/eosgUD0iQ7lEC1ztq+NW3zczoMIwtmFIMGrOyq9xkFooFRXv1nEuc79Gc2kgg/xtQlB4EP8ep/aJufFz45Zuhgk1TlPSCAdUV/7wGjCUnkpaacMmSUI3ASRkPoNJwlVKkSzUBiXTlhfo/LcnKRbKN4H6ZpJeg3hhG52GNzMlXNuEMLPqakGJIhgFgkTAibxCBIQROb0c0IqjATpvAhXjs5TOKTrm66fS+9NB+fohOLmmNgxB8GU7iakRsml1yMS4XyZcuOFnDGI44pwPgQJwLxNxXUOgaNImCSECYJZRKJJhy7cIuJ9bia88a6O7bMEmTEHuBHgfSz+bsqOfBEFEJmmqdm/aymfSE7nExHBiCBrhO1WCCTiX5n485/vFTkwkvzy9L/pTv4Lg59O8d9b+PdN9LhAAyBHkDLkFQH4biEAp6wFsGMlICKjUgeEpgnQkkGmPAE6vn3bogGZJJgKe97904ms3FpE7kmsJXoIiAi4HZystllSqFCCwQ1kXhUUFUEuMj5O7vFQ91S8hPy8vH4OPtZy0/zUN9scD4BZySHzYe7VNSOVz66Od/MOsdFIzUUh6YNzPIiDyJAOopmJNUhbaM31tk2MiMg8J3/MXOQqmhOvsS5iIXgRhnp4sn5duQYZSk1DdPe9t7AlBUBOhPg5G3aqBlE0u6A9xCUX7PTnzvMXyiyEgFP63BD/T0s0bdAsr7hrXAoHkkJO5pmzj7/DCyiezTX06euTimOWAiWLl4B4nwg93ZyqoF9S9XLbAhHv6Ojt+6hcC2U9m+RfsWaHOTaEEE8vIo4TvWTJrLpH5xmZKcdiwOUWZ2emCbDA9vW+IhCYmirIHP8+i4T2dfdePfa5fm6OfhdhQG4MlnB9LMJztuGdpmmeV8A8SSXjNcYRQWQsfx9HcL1OP28rsi0rgK1YIuA2iLwJwL1BAdJ/Y/G/ueHGpvc1k3+r8T8I9x+zr+cDP39paP+1AXhBTQDkci6K2I0MfE81ACLLP8/KPyCrAoK7Lu6BlSOwXAtUEmBqBuLnVqkZkGoopAp5vlfdStJxIAMG0sWmgJ70aTqlIwWDDFXW7AUyZX58VhdwOX1O6W+DOe5ATs42EaZIo0NJo57i49fngjcTM4IMCHVqwpy/GEMuqqbAiUyVeDTJJIMM5fdTiPKcJkEqkjCH6SwUj4AZgULMqmBB5jBlhnUkZyJ+Db033q/xsJxLWuTM2CB5lPV3nkzrBQipiIuI5N0Ec8HwAs6lQSjmK2HPAaUSeet95EvxT5M6llb8qa6mojd3Dj523hvl9VYT5BwsFOsVf0Ur9maKePVvbFE3Wd5T9To0Lgb53na+IieIzepcp+HiR+UxyASK9wnxgprYQ24WZkEi28XX1osp3q2fffods2omtf6x+3zU96VmcAJFpjDViTwAmPMe30776edsUwOAMYi8CVey5f2yIQ21CdgG7eQXP+9qA3BzQxHhxkz5+Xf6dP39jgbg63P9+eUCf39tAL5jTcBDVw3HGgbtQAe+12kCek6CdNcS3EYEb+Ut5K1BAjQ5sPADFLzvRNYQiU0AyaQcyIfmWkS2EFmZwzytFtwQo4gHGfxAji5V8H5AXynaBLmzCTINQEIBEgQfD/Uy28XiI3P6Jx+nNj3lpp9fG4B4QGkTkgXUrpEGXchLlxKv29B5brEByv8+yMBJJLOm1cSXG6B4GCt4Nb1eg6vSziLxVofkpK7tILapM9c0NFBulrPrgzcU1vcklAHcrTOzK4aK9AxagbLrrVD04/b+GKCejxgzrAmUIU2ZE8IkkhsAWckgowgGjXgMqmkzjRtBXxq0Q+9P1k50yg8NyUjL9YR6tijXeyKuDrq25GJJdJM0e/ZuIcv34iQI8VsyVD+g3hdDvk8ZG9UJk2oYmns//bkk7+VJP903W64F3CpEQH9d+3jTxM+U7Ffg/vy1uLkJmwW037L9tcFP/t/XlyjM5xR/PKK1L19KFsBLSf+DXN5l8CH5AcdwArDneqf/filVKbCzCXAqWwBv376FIvm1jYBP/gHKUVAX52QxLIRsIzoQ134ishIgYpUppIg+rxg8vZfBwNpoJvVU4Dz6Ux53NEslkFibtqnPl3FXaZJ3TZe1CMepZ6aG4A++Ycf0u1cG4obOXdh94E8CrFgP7VKgYpFLxWqU5MdQig5TgY3fV+BvshazUtiy7fMEkUH9Luy0PVXWq5wmhJUIRxFZIX7vSMFKBpkAiowycMAoIjJkOWn+vRoxGqQp6u1USY34TFP+ObbVGmJR41TZ5s3KxhR8dc8PQHr8SlYJVSxTgybQjzI+amJQv2Oq0liXVXDNAyUQUZYhvpbxsUxxRdG8D5qCp4rnHIvulD4/VDRMXa9JJlPIm0CK3Wl4ahI30jwqvX5uhmUroMjW8EfUhM/s15/eu6F9jW3xj//dbDZ8Z019mvfHweLPM/ft58L6D5EAfhLF/yU1AJciBeKE7u5cUuAxTcGO6/69pgFYxgtfpyYgPkiNBpiGwJFXiThYZIHaTTD6CKwFshWRNdN/08MojcFKuxMa+2F1qEIiqVAWU+Q0gH4E5hVNwRgG4ZgeyyCQaYpowDAzTqnxgJXBq+kxHT6zgXCRCiWaAzvIgDkznieA8fBvp9PuNCx2z04MTA2ADPV3xaLMUjRSJZkmUb+rGqnEfxs0yuCSTBMyxfsh/QhIgfXjn+N3jdIWOG3gMghLsRvUcDsICJnmCbq4LiL10OFIVD5GtZyOj3MQGaZ2NTMxPr/YSOyGrbP/Q7uKQA6SCQmVSjckkRZTEFn1uAc9Ho1TtgGdJqLLCUmNmCyam/j1g5jmrpxJQ/O+Hlt3BdTXSGSyRY2yEsGkp+729SF2NHiq+ZoYCX6j2FVP1OyPZo9vkQhd+GNxL/B+r7mgLfw3lE38ms1eiV/P3GcIB4r/JVz3zinyD/kcPkLxx0OakJfAAeCFp/9Tiv6pZkDH/PsBnkCvCbDmQe+EeJ8OretrEW5iI5AnR20rHP985TRfoB4sKzPZpWMX6/VCQpiK/6ohoeVCRoySGQTgajUgF3h14LEOtGUiRC50y8MRTPBvRmnTrjjDoHmSio9xKkUKAYIwykRAOBSiG2jlTeZgYqeYQJHdmvVGhLUjTD2V4hOvgIZhl0zrJRGwdXkcmvth2lOwpVNoRVayEgoxpWKcrFjn5XOXXdY/WD7v+vM1SmMn1WMOoF2vw1j85NONyNSQokc4bNAB9d5alcZQXW/z+i0bIfM17UqlZ77Q8452/ddm19pkUfDTNRnTfbNKzcQqvSfGvKbT/vtsSawYwcraLz+PnWuvfnfc69vXxcL7iwYgWfketvNtn3Oe/H8nHEnSe0hB5wX8/J/7vh8PeSxP0QDgjO4Iu/eTjzL5n1P8jyn2vefQXvPOIfY92Z8sqCWExLWIyPV12wAghgvlJkAgcoXlflcf8KvyGFcr+/k6CZapLE9knd1wsW9xOw7NbjHZe5H3wP91yjMwqGjDEzv5jFwyou3rQQ6u1xTYJmrxfGCNUUyBS79/3RSdbfq5Q2/Hv4swtofEt3wtKgksOrpp7kO/uNKl19nZJuj4w8+uXPREOTbTp236ZCvEFbiNxDSsSBRwSgMD/Qagp1DQDS9IulQYFRM+r7xGqVyYUT3+Ferf100R1o9lpX7vWJqR5eUqvyejJ6HTFJX3c8YUVu11jdeC+Zpst71GwhBA1fsgf+29tvYVPeFncl99TV0ANpQo6pfddr7YQWBcQP+7OBH77i880Mr30hkAHxvyx0Mey2M1AOgYK+z7+75/4wN39dhT4A9dxEuSAw8pBZr/nuIbEP895wrwbbUTTg2B1wdVPCCv3G7SVyuTExFZl8+v8/esjWxMwZWrZvevj7CxV+DYL75jOrRWYg9nFZWiDvs88SUouTNdabi5KdDxEFU/k67fGBB7iHPpY02RUUYRrtWhu90K1+sotxIR6TRZ6K8hLBSbrsRxEF+H8a0KKnYx9e29sHJNcQx7mpLy+NQEWSbS9Vq43erv3UotrNsDHI/u2evspL3eh2hIlMamz23tddoqYugq/fe+IYrq5mktUW5bXvWyUtsF38ev3W7BdXoM2/QYrgBu4wM68Lpm0q7phlivY2vhu7vo6xWAIfOZBiBO+3HKX9j1djz8scfMZ7HzPzaJjydA3afs8B87C0CeO7r+GA0AjptUdsdjnBARfI5nP49sWuTEpuFcG+E93gHtOqCbLiiLRuCaINtsAbaFJh2eb8T+fXlPNIQ4sz4QEVm1E5c+AM2BqM6scu6XaU9EBOt1WVXYIrZN9u1rUDcdqixZLfw2/dvaQs+p+CZP8nt1YK7dlYjci71O6/X+17g8vS0h61qItluRzLCuE9kVr67u5f6+FsArWeNeoTl56hXNz8jXNcHi2y1CfljjVWp6RlBf1lSQGB+HLrUjK5Jjn8tqZRo/10eJJCW+tTI1VexikwE7jRY0Juw/JxZeDbKPsNvcmzx8Xuife8Ur2cp93wXu2HOsJ3HUhBqesA6Q02LQu6ugBknIEP990xRoX4Cm6N+Acr0R2QixJPbtCe7pRfbmid+nXKJu8T12WscTNADnFHO+wOIvT90A4Ig3GY/c0/MB7n2nNBiyew94ESvhfWsBWF6AbgDaRmCJCCSyoPAtnchbPdlCuwpa3XeOIe5eeizthXuHXy4u7YG33XMd9YQVMw1MMUt/WbeHXy6SItyuI3ysv2UEuFoReeJWTmfaGKVTUFofg3VzHTL8myHf7QKfrj9zq/kAYem61uUaqGK1RlPYNfzM/rqpB78udtY77sdVQXXW67QC2KbrsUpmMYKQiGWMEtOt1NWGtBB6iYjtyODQl8PdM4ZftRN+b41U1k3o7MU7aMHhe/AI1n0XMWnXKh3lCXc95/4Evet92CM1gkuexX2H8JdhfVX0b0QgN9xci1xvIqHv3TuR9+/32ffuK/o9BKA7+ff+jj2KgHOLME5IAnxtAB6RlXjOTv/YoowDvAMc+fPkmEPqARLFfdkBOxCC73WKv24C2tVAnuR38wN0Q7A0fykTUvs53QgcsR/u7mh5+FBdOVtI6Or1j+VwxZWC/kduD74ReysAhI5MEcvn1Zu02iKzFpF79A+d3nR2sKC4HdNlM43thP3FNgM7DX96+3KXfSPu43XWRk2pcUpw/boayewm+xld+hGH5R1V+BUeuAvFkTAyls3RzmaCO9QHSzSk+/27J/5YtEXIK9Q/Z0Lj1T5UpHxvr+jrSb/u9UHc5NfkfUPoawmybfH3YXfB7/3dIACHijFORGpPGexOdQb8VFcAj8YBuPTP4wX37sfCS3yAp8ApPIQjnAN7K4GeZ0A7IQRX/xwbgZ6RkC4QbUPQ2wfbQ4i6mXDtRN0vLqYQLtYMDVN+B8qQZ+LGxvfgIbF7L2q/N7je7n/HRNfjCByxj9dSuDsReSO28TDZD7Ach14DoAsPGgOXxTXtFDD7WlnZaFcu2ONXtNMv++5xezk+O1CRN7pBkOMaCULks0UDFK/hPePnPqjPvZHetbbP6b5Ze+TX7QNi07KPXR5f53q97s+E/nf6DmgCLDtkzDL130S3PrmWd4RsDuz3d/n2uz2PeaeXPw/s/9vhjacSUC9sGPRciv8lJIaLn3HpBuASOnsemPB5ZgPAI38Gz7joOOK5HWMdvO/r0JcK6oYgKAvhftKgCPH27dtYXG5E5K09/LWnQNMUoFeYU1SxLKem3RDpAWb7TtjWEg5Pg//Uga50z3dcTqW5ybmTPIV2pjnubwKJyC+46pDBlkQsfVBba+f882qDYH/eXfPc36CFfjvSw8UeuX7+jbTOh7u8/+1rmSdKNpbOCJZljp2N377Xfnnf9RvIZbHu/zs7xL49K0ruUjfsaXAP2BG3a6CW99DlQexboe6W6zUN8I2IXBef/vhvXwj4bZfN39Pv79rz9z6+lj3TPvdI8uSM818OXB8cgQA81+Ivj+UxcIkG4Cl8BPbtzvDIksRTv+9UXsKpfz4BEehxBBZ7RImTACERJsDmWuQtCbm5lhsR+fxzHUS0lL71C7NuIN5gCfF2d6QLmF0Vp866Y++uW2wRrgUzQ6CdiVTahqVX+HpoQK9INdC50Wz39daWh7CnOO4tTK1H+7LBO0Y+p3//G7WL19OsNA1UnojvmrWHmy30vERU+tfbkFcX8Pmu+6fdx7c/t98oBLdcl4C7vr77sz8Q8tlh974l+W4vCiZyS8jnu3/u7S34+eeE3IK3n4u8LVO+iLzdyDXAzeZaRDadCN59E3879bcpfWW6x4lhPdzx79ixsz/FERBHrhR4YD1w7u96NhK/x24AntJA6FBnfu4O/jHdm/btHk8s9PuQA20l3OMJ6H/XBVR/3nEpKxT5Igb8gNd05Fv0JpTKK+hq4ntTEvtT5OH1Sl9yeGhHvHv/3sKjB6B72VVEpOuDsA9ZWe5i7c/sFb6jb7uFgUvfO4E72OSaLNr1JZADzcfCv6A+1/p1Nzci1wIyGVhF5nncU21E5O1bwjaRndfrJv3x7a6JexEutbdZWP69f/1ubvLjU/ffDVgfB/ey/ZdNJCgbQq7BzUbk+prYbDa8vhaIXKdrskkKn1zM82MQubnZyNu31+nBxcd1IzGQ59078P37FoFqUaxd+v2ejC+nTH4l8ez5at9UjSMkfzwRpX2Mff3HlvzhY/3+cxsAPGHhPzT580wUQJ6oi5Pj9vtncRnU37+EbQTa4r+rMWgPrdl1ZU7viGsSsimQQT6sEQ+ia9k1adpi1pvgWjlZ30mtGhot74tdEPB+O9P+IZ/SzEREZHN9Ldn17Pr6nYi8R/pEPJs3G7mWa8mFLNaCG17n79+8xdu3umi0k2C6oBvhpl5WiemPRPy+g7CyeuygXOfrtiE2mdQVf/e7dyJ8T0gqLvF6bSByTYvc1OTJ/c2VMWDqchIA8EbAa0ToOV0bbERY7qf08S79rPdCJ3KtGoGYMreRa7m+3shmE1/TylaXHrGZ16qpiK+hSCyy18j/utmIXMt1KrLXcp1eELmOj2/TrIjya7TvfXqd7stNfRzlnNlswHeSaXfpWr0j5H36PV+IyLf6mhD5a+3zNY8FfUnlUh2wdOo7VPQXu3zuIXaHA/v8c4YuHliDPNSwh9/F4v/cG4B93SAeGOBzycn/FHUDjmgAzvEQ6HxPiwzsQwdahEAfpj33wR0xr9fp8NxE5EDbE58K4/YmtT6ZC6wIxHIlYODW2zylRfbzRjaxIggom/d7kID9SMP1dWyMNqkxerfJpin1+qTCU+/n63cSfycoX4D6wI8Nl4ikhuu6/KJSNrCR2piUgpOKW5z6wC/SJ7/tStyIdwnhKQ1dKljXcq0agIoYLJumXkPTXLObG96oifOd1GvzLrnJxQKnr7GR9kH1m6x/xo4itmtFlBog5WCnC2u/sdr184+6Y6EqeH7ZjkKcTvrZXXkguCT09Sb9XYY9i8J/jHHPsauAhxb+S5PJv7PT/8dsAPZB+TzSChLPbKdyyQbgGOXArq9RKYP54yvp8wV6zcDc2efPbnfwSu/v10l+SGxIvL0h5O1hePUmQalv3xI3saLwuoXPE+zLz/WONH7u9nORz3c2AREyvokPj7LJ0qddBf/QSsE+Zz20NQNcKbbv9fddi8TH0B7Iy0br3TsRvAdpCtY7eSfv5X1bYyQW/m/lkGKhFozFY4sNhfDtW4vi3IrI5yK1kWpfwPTvSVcu8o4beb9H476vqNrroKfuL8SFb08qorv28ccWdByzP0b/sYNH/KwLFI/uGmoHzO9DfN/rwl/WgOpri3RPDkzvPKFgH3O+X5qUhwtJ/vgEeTd8qL//c24A9sl+eCRZAycU33McBx/KTTj22uFEN0PuIMkcuVrIDYGOHs5v+h5fQB8ICzLhnkNIF7KaXHid0wtLsb8xB9T19XXce2YIPEPo70B5X4pAXDVci3Cz7/COPwHlsWwkQ8+brqwJPJN/guNdIg9B6T0y1K6Mhd0wfP+x62kuYH92QM9shpCyY+5dr80Bc53udT7gDnpIXw9e6H2M497n+v1wSAIXsP+8yT/L8ZjVynGcl/Z96Y5g8g+hz9rfu9s/lTx3jo//Yxe/c5EFvhSP/8dqAE4tVjwxje+Y/T9OgN6PUQvwEfwJjkUCHpI0yCMJhJ2vz83AVyp46NCBEnasAXoHT0+C2B5czpjwvFNL0fc7inKFtInlZBh/jt3Pgn1+AXaY6bSHfO9APWTpuvPa4FiJ2Jl5GzumnV6ROdTE9QxujjVy2vlv6n2YyY+9a+2YGscj9N/ugofirsdyDCrQvu6aZNsW+30GQcciUUs+TX2PLfwgOjB//vPXbJDCY+15eWCqvtReHgeaiMf2lvmkTH+eqgF46I7j0I11KvEPR0pCLlX0z00RPLaZOVdRoJ9DOmC/VF+ziy+w698Cjptwe6TCg80bT5i0zuiae9PRoQN5l8PbMTDyvoZp3+PaZX+rUZpd18XxNMh717XcpXA49TB0PH7NcszUC54P6R/6nl6B3ff7W/g8YH9s86nX7NRGp4dUdF355Ah2/jne+zxjOOQRluzPJZ2P38UG4JwUvoeS6h6LeX9uGMU5zoA8MLXzgd4BxzYDB6yMvy8iv6lkhV9LRAeOPWzCjgZi14G4L9O+pw44NMkSp01Q+mfunESx3I8eQgp2rVCOaZbaqbKdHvf9vEOF8pgCSRxGM/ZlvR/TFIH91/5QkWubmkONVK8J2ofu7Gtowf0NTfu49O/vIQH633a9V9qf72k5PXpy15/Ljbxu6D2b6R57tPiyY+oOO5AnXsDs7RLSPnykwsxPrQF4iMb+nOn7GBfAh5DtHtoA4ESv6hN3wxcNFZI964Vj+AqNv0B74LQHTw89CCciCft21L1UsV1oxK7D9diJ9Nyvyb93cvZAb4tKOGIFsEuK1RaHXT+X2C8T3OU4dwp5rt0l72pSdr2Ou5CLno987zrmr5vc7gJ+1NrjAR+9BsM9UiH4Otj38Pch8ptHoJFfYg+kjx2BPKeio3ygZTsvRLY+hYNwSVL3J9kAXJLpfyl53SV+N/bssx7jxT03OOiUiGPI+RwDHnE/dBCNL/OuECLfpy3+M+K0MePhDYA7cQ2w72f2Jrx98Pmhr2mf4yE+RFsgj1kDOC4bimMQl12TPHh6k3OoqTqmQTmlwTpEjjvEUTn2+Rzb1J3zHPI03k7g+b1xyodnKvbnxuaiU+BPge1PORv5EaxtT6kRh2TlpzQN35kVwCWn/6eEV3BGIBAvEDX5GI/xoU3AsWjAPoZ7hwSWVwZtE5APuxn71wH7GoBe4dsFdZ6yV28P1x6i8RVEvlTPqT3Qe4f4DDl5VXJMkdFZ6oeed8DuYtjC0rvg70OT+q7vP1SgDz3XXY9Nu86JQqG+h/On+1b+tuta7bt3W3Oc76Ga5LTI2akM9MXkfuq6EmewyPmArz1HfidPBL/zAo8JR7gcfpIrADyD6f/czvIcD4JL5kM/tAHgGeuAYxEDnkH2PGelgd0H9r6JRxfazEX4kv3d5y7EoVdsejvUrw4gNF82xUe0PCo1P78JK7HsNQhfKWOmU7gEWo+tn2d7jXY1Gb0d80NXHr0mSjqN1HzCGfD1qe+/TjDWPmRmXxPTu+e6j5H1dxkSnRyQNh87veLEyFqcEVG+z02VZ+rmP1YBfCyr4O/UB04oIo9RhJ9q+j/msfAj3UQP5WDgjGTCXRMCDhAVz1VfdL5n16SkuQY+Fdj2NShTEvo/r8dd+L6GU/clkB16vnuuwfelgWybf/8Su9GDfTDxV0e4YX6ffQJYr8gd+tCvx/ewu+h/n/3n2z5PM8Er9clXh14LnmCF3UEKeh9fts+Ruw20yv13ikHLOWY4+/JJjk2y23e284J79Kdk2uNIXthrE/CA4uOeaLLlhf2bHwN9eC5NwLFN06loxzHxojyAAJxDmMEJuQzHRD7zxCbmGMkTTvSswBkyJ5y4lrrkekkeAH1e+n3JC/hr4MD0/VAuER7BNnbfNI8ziXinekXwSETvoWuBU+PhH2t9wAuRDz/JD38BqB8H1gmHnO9w4ov3mPLDj9mI8YFyS15I0skjD91TD0OeGPp07HPaxWaWEz3JeQEHyFObXF6AWf0YRC08gqMaz/CNP6ahORY65yO4x+GIa8AzjG9OuReOXc/xkYh5PMPRDo9ox/4YkfcvDdFv/7e3AXAX9DE+l+z2UCUCTphW5cw3xsd6QeWCscSnmubgAkYf5+4oeeZhxRONn3gCfIoLZIY/lurkUEPICyJ4Dy0Eh0JljpXu4sB9wCPvbzyAl3TKvv7cJudcidpDGkc80f362JwAfIdWAifXUX+BFQAOdCIPhRnPaQI+pReUctlG4NB+8JQm4qkbG1zgMOIjFNwTnA1PPvTPscC+VHDVMWYu3FN4cSQigweuJ/gIhyjPHCbwwKJ5LjonR67HTlEW8RMrivwOIAAnf4N/wMV5KIGQZ9zsfGTJIZ4Z2/Whh9KhNQMe6bC65I71EgmQx6IAuNDr8tTuZLhQMM6xWR9ygovcOQRgPICf8VQN9qkGNKeYoOFIBOPUwn/JVcBLQwD4CRZ7PiRS2Fdf+Ac/EHxEq+KHvJH5Hen2cELmwKUOUj5S08ALEth4fkLcRabCU73P8QjT/kPeV3wgGewUpQoOkPwujSzxiJXKQyTLvBB5E0+8tuQLg7/5CU/6eCgJ0D1gssIj3XA8YuLHI8Dkz5UL8NixzIfIeo9RyE+dTM5dF51KCMQFsrwPERNbrkPv5/DMvR4vzBk5V63DB8avnsITeMh1wBnNs5zhPnfO47rkucYTbMz5Qgvnsavn72zBb7+/XQHgDFIcHgpDnAnr8ELQOOXld8B4YGLiYzYjfACb+9z0Se5RL8iZSoZjfRYe+/DEkYgIz/SHeOjrzAulgl7ydXjq5/qYcrbHkml+yh98QQ0OnloG6C4UVvPU++CHwqLyHZGFcA8HABcMz3iKvTWOaBa4Q3r6MV7/YxUEOBEBwSPsOHFkFvuprP5TyHvH+ic85v2HE/T0l1i58MIkt1M5Ft+l4v9Qxdgn2wDwATt/nCGnucQ+G0984fiMb5pL3mSnwmjHRHvimRwCl1YAPHWTiSe433Ek/wCNFE8uoPqRR5jiz+EYfewgtMfgxTznVeY5a2E8sd+KfIorZndB+PMUX3ocMbngQGHhI15ofkJvnKcoGC8BceFHNuU4RGo7ycBDnnbXeInHc06hveSkdij59NTn+FjNw0NJvg/lVzz34v8Qh8F9K8DvCiLyICfAY16EU960ONAQ4CMVN3xH1gT4xH/fMV4VH2sFcMz7BI9QFE9JkTzm+vERrIkfG93AmQFXTx3K9tj3KF7QSuCxB43nQCB81gjAUx+Wj1WsH4oefEoBUHzi3dsl3qznvn58oud5rNXwMfbIx3z+XLb+Qx3eeKLN7bnrl/Y5PuTxs3Pt+ID76xz7aO547T5WDsnrx/lIzlOs5J5NGNBjkP8u5aJ1ym7nNUbyvF3iJQo4zuQJ8Am6ap5IxuMznBQee6I+xRIYj3gOHCtnk48EVT+382NfYBKfWEr9WM6VT8G7uVQ2wSfTAOCRJvRzd/O8oBPUa+f9uKsRnJgp8FwagKdGuB5TQfFU3IpDuQqPLZvcFy27798/pbOCL4gYyGcS7IZXDsDj7yTlzLCPc2Jxn8I97fXj1SP8pZNK8dogvwiO0CUnY8jzbFLwTAr3J1kP3CMfopfook/dR56T4/067ct31hyEz4Bx/xyvDV/fLy/aA/8lvFZ8QbwsfqqdrD/SGlIOyJl4YtzrqdnoH1Nv+togvH48JjnyFXF6/bgkEsBn3pDykR4Tn5Cj80m8b3txwMfIkg5FAB9DGMSFbwBcaOe07zG+HtKvH99VVOD149NfTeCFTNJ4gEXy63tWlisAHCiGh/SReKRs66d6EY7Rf+IJ9eOvH98NGebrx+vH68f5Kyp+ZPfRF/8+1mFA58R04oESpWP+jc+UkPO6Fnj9eP14/XjuO+pTkzfxSFP1JZGJp5D78bvQCLgLp/Xhid36DoW+vH68frx+vH58qhPwUzUSD/19fOZkQbyw1+jRG4Bj9/iX/l4esXfHI8n2XqHZ14/Xj9ePlzDl40j5XM9P46GFnB8JKX1K19LvDBq8bwVwKonvlOhVHqH/55lvDD5RstbrCuD14/Xj9eO5Zt4/xI+CR0ZvP6aD51P6fVxaQfFiQoYgIsMZlpqnFP9jZH884nM4owt+rB3Qa/F//XiV7r1+vJR7kY9sc4tnZIeMCzz+SzYaeO4rgEsV/2MJJXwgwQJP7OL2+vH68SkygF/fN58+L+DShk77ApTkiDXDYycbPpc45xezTj60Ajh2H7/PFOHYSf9YMspDTHpwYWLMK+T4OgW/pNfiqcNJ+EBTl1ePhIfbTPOIGGAeWBvggvr9l+LTzxPRgRd5fw4PmMJ3wf/nQP6HXK2w52twoZTA14/X6fGlvxaXjknGM7q3vsvvY144VO3YHBfKyyHyfUyED9/1LIBTfAGOmfp5RJLYLhfC12L3tAf06/V5lZt9is0nn6Ff/uvHy8xjeJErABxJ9sMJN++haeWUrHHuiY3FGUQtnBhIxO8ovPwKzX43D57nZhOLJ85reMxkO54ZYvappBq+FD7OJ7kCwAUMfXBk4Ik8IEBoH6TPBxA6cMSk81hvlJcAa+Ij7I5fC/V5cq7XZuZ5cBl4gefI18n1VZHzVDLA3kXcl/x3yv6ohRIPQciPLSPBmZ4C3PFvn3ID8PrGeh5ErudweOMj58HzhTWfPGFQgryuHl8SCvDJnInuSGJf78+7/icHwoQukbiHMz6PE342zrgmn1r3/Vr8P/5O/blAjvgIvwdHDiSvhesVmXvK8xTyNGFhTyIl/P8B9W7OXPJREUQAAAAASUVORK5CYII=";

  // runtime-src/index.js
  globalThis.window.__PULVIS_ICON_DATA_URL__ = pulvis_icon_default;
  globalThis.window.__PULVIS_RUNTIME__ = Object.freeze({
    applyPulvisDefinitionLanguage,
    configurePulvisPanel,
    configurePulvisPanelSettings,
    attachPulvisPanelRenderer,
    selectPulvisWav,
    switchPulvisLanguage,
    applyPulvisEngineOption,
    attachPulvisPanelDrag,
    buildPulvisEngineMenu,
    detectHardwareQuality,
    getPulvisQuality,
    ModuleContextMenu,
    installPulvisRuntime,
    retryCsoundPreload: retryPulvisCsoundPreload,
    getPulvisLanguage,
    localizeDefinition
  });
  var api = globalThis.window.__PULVIS_RUNTIME__;
  var attach = () => {
    const system = globalThis.window.modularSystem || globalThis.window.system || globalThis.window.modularSystemInstance;
    if (!system) return false;
    const installed = installPulvisRuntime(api, system);
    if (installed || system.__pulvisRuntimeInstalled) {
      globalThis.window.__PULVIS_RUNTIME_STATUS__ = "installed";
      return true;
    }
    return false;
  };
  if (!attach()) {
    globalThis.window.__PULVIS_RUNTIME_STATUS__ = "waiting-for-host";
    let attempts = 0;
    const timer = setInterval(() => {
      attempts++;
      if (attach() || attempts >= 240) {
        clearInterval(timer);
        if (attempts >= 240 && globalThis.window.__PULVIS_RUNTIME_STATUS__ !== "installed") {
          globalThis.window.__PULVIS_RUNTIME_STATUS__ = "host-not-ready";
          console.warn("[Pulvis] CsModular runtime was not ready; restart the host after installing Pulvis.");
        }
      }
    }, 50);
  }
})();
