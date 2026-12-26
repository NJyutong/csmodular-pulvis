import { buildPulvisEngineMenu, selectPulvisWav, switchPulvisLanguage } from './PulvisPanel.js';
import './module-menu.css';
import { positionContextMenu } from './positionContextMenu.js';
// src/ui/ModuleContextMenu.js
import { ColorPicker } from './ColorPicker.js';
import { localize, getPulvisPreference } from '../utils/locale.js';
import { libraryStore } from '../api/index.js';
import { createPortableProject, openPortableProject } from '../audio/PortableProject.js';
const IS_DEV = import.meta.env.DEV;
export class ModuleContextMenu {
  constructor(system) {
    this.system = system;
    this.menuElement = null;
    this.currentModule = null;

    this.createMenuElement();
    this.setupEventListeners();
    ColorPicker.injectStyles();
  }

  createMenuElement() {
    this.menuElement = document.createElement('div');
    this.menuElement.id = 'module-context-menu';
    document.body.appendChild(this.menuElement);
  }

  show(module, x, y) {
    if (this.system?.locked && !module.pulvisControls) {
      this.system.showNotification?.(this.t({"en":"🔒 Patch is locked","zh":"🔒 补丁已锁定","ru":"🔒 Патч заблокирован"}));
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
      this.menuElement.style.display = 'none';
      this.currentModule = null;
    }
  }

  t(text) {
    return localize(text, this.currentModule?.pulvisControls ? this.currentModule.uiLanguage : undefined);
  }

  showPulvisAbout(definition) {
    const url = 'https://github.com/NJyutong/csmodular-pulvis';
    const dialog = document.createElement('dialog');
    dialog.className = 'pulvis-about-dialog';
    dialog.lang = definition.uiLanguage;
    dialog.setAttribute('aria-labelledby', 'pulvis-about-title');

    const icon = document.createElement('img');
    icon.src = window.__PULVIS_ICON_DATA_URL__ || import.meta.env.BASE_URL + 'libraries/pulvis/assets/pulvis-icon.png';
    icon.alt = '';
    icon.width = icon.height = 44;
    const title = document.createElement('h2');
    title.id = 'pulvis-about-title';
    title.textContent = this.t({ en: 'About Pulvis', zh: '关于 Pulvis', ru: 'О Pulvis' });
    const moduleName = document.createElement('p');
    moduleName.textContent = definition.displayName + ' · v' + definition.pulvisVersion;
    const links = document.createElement('dl');
    const addLink = (label, text, href) => {
      const term = document.createElement('dt');
      term.textContent = this.t(label);
      const value = document.createElement('dd');
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = text;
      value.append(link);
      links.append(term, value);
    };
    addLink({ en: 'Project website', zh: '项目网址', ru: 'Сайт проекта' }, url, url);
    addLink({ en: 'License', zh: '许可证', ru: 'Лицензия' }, 'MITNC-1.1', url + '/blob/HEAD/LICENSE');
    const copyright = document.createElement('small');
    copyright.textContent = '© 2026 Zhang Shengwei';
    const close = document.createElement('button');
    close.type = 'button';
    close.autofocus = true;
    close.textContent = this.t({ en: 'Close', zh: '关闭', ru: 'Закрыть' });
    close.onclick = () => dialog.close();
    dialog.onclick = event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right
          || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    };
    dialog.onkeydown = event => event.stopPropagation();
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
    const about = this.createMenuItem(this.t({ en: 'About', zh: '关于', ru: 'О модуле' }),
        () => this.showPulvisAbout(definition));
    about.setAttribute('aria-haspopup', 'dialog');
    const label = document.createElement('label');
    label.className = 'pulvis-language';
    label.append(this.t({ en: 'Language', zh: '语言', ru: 'Язык' }));
    const select = document.createElement('select');
    for (const [value, name] of [
      ['auto', this.t({ en: 'Default (English)', zh: '默认（英语）', ru: 'По умолчанию (английский)' })],
      ['zh', '简体中文'], ['ru', 'Русский'], ['en', 'English'],
    ]) select.add(new Option(name, value));
    select.value = getPulvisPreference();
    select.onchange = () => {
      switchPulvisLanguage(this.system, select.value);
      this.updateMenuContent();
      positionContextMenu(this.menuElement, this.anchor.x, this.anchor.y);
      this.menuElement.querySelector('.pulvis-language select').focus();
    };
    label.append(select);
    const panel = this.currentModule;
    const viewLabel = panel.pulvisFft
        ? { en: 'Show source', zh: '显示音源', ru: 'Показать источник' }
        : { en: 'Show left-channel spectrum', zh: '显示左声道频谱', ru: 'Показать спектр левого канала' };
    const view = this.createMenuItem(this.t(viewLabel), () => {
      panel.pulvisFft = !panel.pulvisFft;
      panel.setDirty(true);
    });
    const preloadStatus = window.__PULVIS_CSOUND_PRELOAD_STATUS__;
    const retryPreload = preloadStatus === 'unavailable'
      ? this.createMenuItem(this.t({
        en: 'Retry Csound download', zh: '重试下载 Csound', ru: 'Повторить загрузку Csound',
      }), async () => {
        await window.__PULVIS_RUNTIME__?.retryCsoundPreload?.(this.system);
        this.updateMenuContent();
      })
      : null;
    const exportProject = this.createMenuItem(this.t({
      en: 'Export portable project…', zh: '导出便携工程…', ru: 'Экспорт переносимого проекта…',
    }), () => this.exportPortableProject());
    const importProject = this.createMenuItem(this.t({
      en: 'Open portable project…', zh: '打开便携工程…', ru: 'Открыть переносимый проект…',
    }), () => this.importPortableProject());
    this.menuElement.append(about, label, view);
    if (retryPreload) this.menuElement.append(retryPreload);
    this.menuElement.append(exportProject, importProject,
      buildPulvisEngineMenu(this.system, panel, this.t.bind(this)));
  }

  async exportPortableProject() {
    try {
      const blob = await createPortableProject(this.system);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${String(this.system.currentPatchFilename || 'pulvis-project').replace(/[^\p{L}\p{N}._-]+/gu, '-')}.pulvispack`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) {
      this.system.showNotification?.(error.message);
    }
  }

  importPortableProject() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pulvispack,application/vnd.pulvis.project';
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

    this.menuElement.innerHTML = '';

    // === ЗАГОЛОВОК ===
    this.menuElement.appendChild(this.createHeader());

    if (this.currentModule.pulvisControls) {
      this.addPulvisSettings();
      if (this.system.locked) return;
    }

    const module = this.currentModule;
    const isPulvis = Boolean(module.pulvisControls);
    if (module.jsonName === 'GrainSample' && ['pulvis', 'granular'].includes(module.library)) {
      const slotControl = module.pulvisControls?.get('Slot') ?? module.components.find(c => String(c.id) === '14');
      const slot = Math.max(1, Math.min(8, Math.round(slotControl?.value ?? 1)));
      const bank = this.system.csoundEngine.grainSamples;
      const occupied = bank.slots.has(slot);
      const missing = bank.missingSlots?.find(item => item.slot === slot);
      if (missing && isPulvis) {
        this.menuElement.append(this.createMenuItem(this.t({
          en: `Locate original WAV for slot ${slot}…`,
          zh: `重新定位采样槽 ${slot} 的原 WAV…`,
          ru: `Найти исходный WAV для слота ${slot}…`,
        }), () => selectPulvisWav(this.system, slot, missing.sha256)));
        this.menuElement.append(this.createMenuItem(this.t({
          en: `Replace missing WAV in slot ${slot}…`,
          zh: `替换采样槽 ${slot} 的缺失 WAV…`,
          ru: `Заменить отсутствующий WAV в слоте ${slot}…`,
        }), () => selectPulvisWav(this.system, slot)));
      } else if (occupied || !isPulvis) {
        const label = occupied
          ? { en: `Replace WAV in slot ${slot}…`, zh: `替换采样槽 ${slot} 的 WAV…`, ru: `Заменить WAV в слоте ${slot}…` }
          : { en: `Load WAV → slot ${slot}…`, zh: `导入 WAV → 采样槽 ${slot}…`, ru: `Загрузить WAV → слот ${slot}…` };
        this.menuElement.append(this.createMenuItem(this.t(label), () => selectPulvisWav(this.system, slot)));
      }
    }

    // === LAYER SWITCHER ===
    const layerSection = document.createElement('div');
    layerSection.className = 'module-layers';
    const layerTitle = document.createElement('span');
    layerTitle.textContent = this.t({en:'Layer', zh:'图层', ru:'Слой'});
    layerSection.append(layerTitle);
    const current = this.currentModule.layer || 'voice';
    for (const [layer, label] of [['voice', this.t({en:'Voice', zh:'声部', ru:'Голос'})], ['fx', 'FX']]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.setAttribute('aria-pressed', String(current === layer));
      button.onclick = () => this.setLayer(layer);
      layerSection.append(button);
    }
    this.menuElement.append(layerSection);

    // === OPEN IN EDITOR ===
    if (!isPulvis || IS_DEV) {
      this.menuElement.appendChild(
        this.createMenuItem(
          this.t({ en: 'Open in Editor', zh: '在编辑器中打开', ru: 'Открыть в редакторе' }),
          () => this.openModuleInEditor(),
        ),
      );
    }
    this.menuElement.appendChild(this.createSeparator());

    // === PANEL COLOR (dev only — legacy Classic feature) ===
    if (IS_DEV) {
        const colorSection = document.createElement('div');
        colorSection.style.cssText = `
                padding: 4px 8px;
                border-bottom: 1px solid #333;
            `;

        const colorTitle = document.createElement('div');
        colorTitle.style.cssText = `
                padding: 6px 8px;
                color: #aaa;
                font-size: 10px;
            `;
        colorTitle.textContent = this.t({"en":"Panel color:","zh":"面板颜色：","ru":"Цвет панели:"});
        colorSection.appendChild(colorTitle);

        if (!this.colorPicker) {
            this.colorPicker = new ColorPicker({
                columns: 8,
                rows: 4,
                cellSize: 14,
                showReset: true,
                resetText: this.t({"en":"↺ Follow theme","zh":"↺ 跟随系统主题","ru":"↺ Цвет темы"}),
                onSelect: (color) => this.changePanelColor(color),
                onReset: () => this.resetPanelColor(),
            });

            const pickerElement = this.colorPicker.create();
            colorSection.appendChild(pickerElement);
        } else {
            colorSection.appendChild(this.colorPicker.element);


        }

        this.colorPicker.element.querySelector('.color-reset').textContent =
            this.t({en:'↺ Follow theme', zh:'↺ 跟随系统主题', ru:'↺ Цвет темы'});
        this.colorPicker.setColor(this.currentModule.customColor);
        this.menuElement.appendChild(colorSection);
    }

    // === DELETE ===

    this.menuElement.appendChild(
      this.createMenuItem(
        this.t({"en":"Delete module","zh":"删除模块","ru":"Удалить модуль"}),
        () => this.deleteModule(),
        'destructive',
      ),
    );
  }

  // ============================================================
  //  ЗАГОЛОВОК
  // ============================================================

  createHeader() {
    const header = document.createElement('div');
    header.className = 'module-menu-title';
    const title = document.createElement('span');
    title.textContent = this.currentModule?.title || this.t({"en":"Module","zh":"模块","ru":"Модуль"});

    // ⭐ Категория (справа, серым) — вместо дублирующего jsonName
    const category = document.createElement('span');
    category.className = 'module-category';
    category.textContent = this._getModuleCategoryLabel();

    header.appendChild(title);
    header.appendChild(category);

    return header;
  }

  _getModuleCategoryLabel() {
      const m = this.currentModule;
      if (!m) return '';

      const category = m.category || this.system.moduleFactory?.moduleRegistry[m.jsonName]?.category;
      if (category) {
          const labels = {
              fx: { en: 'FX', zh: '效果', ru: 'Эффекты' },
              sample: { en: 'Sample', zh: '采样', ru: 'Сэмплы' },
              osc: { en: 'Oscillator', zh: '振荡器', ru: 'Осциллятор' },
          };
          return labels[category] ? this.t(labels[category]) : category.charAt(0).toUpperCase() + category.slice(1);
      }
      if (m.isUser) return this.t({"en":"User","zh":"用户","ru":"Пользователь"});
      return this.t({"en":"Unknown","zh":"未知","ru":"Неизвестно"});
  }

  // ============================================================
  //  ПУНКТЫ МЕНЮ
  // ============================================================

  createMenuItem(text, onClick, variant = '') {
    const item = document.createElement('button');
    item.className = 'module-action ' + variant;
    item.textContent = text;
    item.onclick = (e) => {
      e.stopPropagation();
      onClick();
      this.hide();
    };

    return item;
  }

  createSeparator() {
    const separator = document.createElement('div');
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
    const srcLib = module.library || def?.library || 'user';

    this.system.showNotification?.(`⏳ Preparing ${baseName}…`);

    // 1. Проверить, что оригинал читается (быстрый fail до открытия окна)
    let data = null;
    try {
      data = await libraryStore.loadModule(srcLib, baseName);
    } catch (e) {
      console.warn('[ModuleContextMenu] loadModule failed:', e);
    }
    if (!data) {
      this.system.showNotification?.(`❌ Cannot read source of ${srcLib}/${baseName}`);
      return;
    }

    // 2. Свободное имя <base>_vN (в user)
    const copyName = await this._findFreeCopyName(baseName);

    // 3. Открыть редактор с ?module=<copyName>&source=<baseName>&lib=<srcLib>
    //    Файл НЕ создаём — это сделает Save в редакторе.
    this._openEditorWithModule(copyName, baseName, srcLib);
    this.system.showNotification?.(`✏️ ${copyName} opened in Editor (unsaved)`);
    this.hide();
  }

  /**
   * Первое свободное имя <base>_v1, <base>_v2, … среди user-модулей.
   * Учитывает также built-in, чтобы не было коллизий по type
   * (Csound opcode — глобальный).
   */
  async _findFreeCopyName(baseName) {
    const taken = new Set();

    // user
    try {
      const mods = await libraryStore.listModules('user');
      for (const m of mods) taken.add(m.name);
    } catch { /* ignore */ }

    // built-in (на случай если base уже занят в другой lib)
    try {
      const libs = await libraryStore.listLibraries();
      for (const lib of libs) {
        if (lib.name === 'user') continue;
        try {
          const mods = await libraryStore.listModules(lib.name);
          for (const m of mods) taken.add(m.name);
        } catch { /* ignore */ }
      }
    } catch { /* ignore */ }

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
    // exportName: 'VCO_v1' → 'VCO_v1Module'
    const safeExport = String(exportName).replace(/[^a-zA-Z0-9_]/g, '_');
    return (
      `// Automatically generated by CsModular Module Editor\n` +
      `export const ${safeExport}Module = ${json};\n`
    );
  }

  _openEditorWithModule(moduleName, sourceName, srcLib) {
    const qs = new URLSearchParams({
      module: moduleName,
      source: sourceName,
      lib: srcLib,
    }).toString();
    const url = `/editor/editor.html?${qs}`;
    const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

    if (isTauri) {
      import('@tauri-apps/api/webviewWindow').then(async ({ WebviewWindow }) => {
        try {
          const existing = await WebviewWindow.getByLabel('editor');
          if (existing) await existing.close();
          const w = new WebviewWindow('editor', {
            url,
            title: `CsModular — ${moduleName}`,
            width: 1400, height: 900, resizable: true, center: true,
          });
          w.once('tauri://error', (e) => console.error('Editor window error:', e));
        } catch (e) {
          console.error('Failed to open editor window:', e);
        }
      });
    } else {
      window.open(url, '_blank');
    }
  }

  // ============================================================
  //  LAYER
  // ============================================================

  setLayer(newLayer) {
    if (this.system?.locked) {
      this.system.showNotification?.(this.t({en:'🔒 Patch is locked', zh:'🔒 补丁已锁定', ru:'🔒 Патч заблокирован'}));
      return;
    }
    if (!this.currentModule) return;

    const currentLayer = this.currentModule.layer || 'voice';
    if (currentLayer === newLayer) return;

    const cables = this.system.patchManager.findCablesByModule(this.currentModule.moduleId);
    if (cables.length > 0) {
      const layerNames = { voice: this.t({"en":"Voice","zh":"声部","ru":"Голос"}), fx: 'FX' };
      const ok = confirm(this.t({
        en: `Module "${this.currentModule.title}" has ${cables.length} cable(s). Switching to ${layerNames[newLayer]} will remove them. Continue?`,
        zh: `模块“${this.currentModule.title}”有 ${cables.length} 条连线。切换到 ${layerNames[newLayer]} 层将删除这些连线。继续吗？`,
        ru: `У модуля «${this.currentModule.title}» кабелей: ${cables.length}. При смене слоя на ${layerNames[newLayer]} они будут удалены. Продолжить?`,
      }));
      if (!ok) return;

      cables.forEach(cable => {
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
      isUser: false,
    });

    this.system._voiceDirty = true;
    this.system._fxDirty = true;
    this.system._cablesDirty = true;

    if (this.system.csoundEngine?.state === 'running') {
      this.system._recompileDebounced();
    }

    this.system.showNotification(`✓ ${module.title} → ${newLayer.toUpperCase()}`);
    this.hide();
  }

  // ============================================================
  //  ЦВЕТ ПАНЕЛИ
  // ============================================================

  getContrastColor(hexColor) {
    if (!hexColor) return '#000';

    const hex = hexColor.replace('#', '');

    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness > 128 ? '#000000' : '#ffffff';
    } else if (hex.length === 6) {
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness > 128 ? '#000000' : '#ffffff';
    }

    return '#000000';
  }

  changePanelColor(colorHex) {
    if (!this.currentModule) return;

    if (this._changingColor) return;
    this._changingColor = true;

    this.currentModule.customColor = colorHex;
    this.currentModule.setDirty?.(true);

    if (this.currentModule.layer === 'voice') {
        this.system._voiceDirty = true;
    } else {
        this.system._fxDirty = true;
    }
    this.system.forceRedraw?.();
    this.system.showNotification(this.t({en:'🎨 Panel color changed',zh:'🎨 面板颜色已更改',ru:'🎨 Цвет панели изменён'}));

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

    this.system.showNotification(this.t({en:'↺ Panel color reset to default',zh:'↺ 面板颜色已重置',ru:'↺ Восстановлен цвет панели по умолчанию'}));

    setTimeout(() => {
      this._changingColor = false;
    }, 100);
  }

  // ============================================================
  //  DELETE
  // ============================================================

  deleteModule() {
      if (this.system?.locked) {
          this.system.showNotification?.(this.t({"en":"🔒 Patch is locked","zh":"🔒 补丁已锁定","ru":"🔒 Патч заблокирован"}));
          return;
      }
      if (!this.currentModule) return;

      this.system.removeModule(this.currentModule);
  }

  // ============================================================
  //  EVENTS / STYLES
  // ============================================================

  setupEventListeners() {
    document.addEventListener('click', (e) => {
      if (
        this.menuElement &&
        !this.menuElement.contains(e.target) &&
        this.menuElement.style.display === 'block'
      ) {
        this.hide();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.menuElement.style.display === 'block') {
        this.hide();
      }
    });
  }

}
