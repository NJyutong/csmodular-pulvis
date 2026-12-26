import { INSTALLER_VERSION } from './version.js';

const text = {
  en: {
    appTitle: 'Pulvis Installer',
    versionLabel: 'Version {version}',
    eyebrow: 'PLUGIN INSTALLER',
    title: 'CsModular Pulvis',
    heading: 'Install Pulvis',
    description: 'Install the granular synthesis library for CsModular.',
    includedModules: 'Included modules',
    engineBadge: '64-Voice Csound Granular Engine',
    modFreezeTitle: 'Grain Freeze',
    modFreezeDesc: '8s live ring, snapshot memory & feedback',
    modSampleTitle: 'Grain Sample',
    modSampleDesc: '8 session WAV slots, scan & band-limited sinc',
    modOscTitle: 'Grain Osc',
    modOscDesc: '4 carrier waves, phase warp & timing scatter',
    languageLabel: 'Language',
    locationLabel: 'Install location',
    locationDetail: "Current user's Documents library",
    selectFolder: 'Documents/CsModular/libraries/pulvis',
    detectingHost: 'Checking the installed CsModular version…',
    hostNotFound: 'Install the official CsModular desktop app before installing Pulvis.',
    checking: 'Checking installation…',
    install: 'Install',
    update: 'Update plugin',
    uninstall: 'Uninstall',
    copyright: 'Copyright © 2026 Zhang Shengwei',
    license: 'MITNC-1.1 License',
    note: 'The package installs the existing Pulvis panel, OLED and menu runtime in your user library. Close CsModular before installing; restart it afterward. Grain Sample WAV import is still pending.',
    compatibility: 'Requires the official CsModular 0.2.2 desktop app.',
    selectFirst: 'Pulvis installs in the current user’s Documents library.',
    absent: 'Pulvis is not installed in the current user’s library.',
    installed: 'Installed version {version}.',
    working: 'Installing plugin files…',
    removing: 'Removing plugin files…',
    installedDone: 'Pulvis {version} is installed. Restart CsModular to load it.',
    removedDone: 'Pulvis modules removed from the current user’s Documents library.',
    installConfirm: 'Install or update Pulvis in the current user’s Documents library?',
    removeConfirm: 'Remove Pulvis from the current user’s Documents library?',
    permissionDenied: 'Access denied. Check that the current user can write to Documents.',
    invalidFolder: 'The current user’s Documents library path is invalid.',
    unsupportedHost: 'This installer only supports the official CsModular desktop app.',
    hostVersionMismatch: 'This Pulvis build needs CsModular {required}. Detected: {detected}. Download the matching host version.',
    hostVersionUnknown: 'Could not read the installed CsModular version. Install CsModular {required} and try again.',
    downloadHost: 'Download CsModular',
    downloadPlugin: 'Download Pulvis',
    pluginVersionMismatch: 'Detected CsModular {detected}. This Pulvis build was made for {required}. Download the Pulvis build for your host version.',
    folderMissing: 'The Documents library folder is unavailable.',
    failed: 'The operation failed: {error}',
    unavailable: 'Run this installer as a desktop application.'
  },
  zh: {
    appTitle: '微粒安装器',
    versionLabel: '版本 {version}',
    eyebrow: '插件安装器',
    title: 'CsModular 微粒',
    heading: '安装微粒',
    description: '为 CsModular 安装颗粒合成模块库。',
    includedModules: '包含的模块',
    engineBadge: '64 声部 Csound 颗粒合成引擎',
    modFreezeTitle: '颗粒冻结',
    modFreezeDesc: '8 秒实时环形缓冲、私有快照与反馈',
    modSampleTitle: '颗粒采样',
    modSampleDesc: '8 个会话 WAV 槽、扫描与带限 sinc 读表',
    modOscTitle: '颗粒振荡器',
    modOscDesc: '4 种内置载波波形、相位扭曲与时间散布',
    languageLabel: '语言',
    locationLabel: '安装位置',
    locationDetail: '当前用户的文档模块库',
    selectFolder: '文档/CsModular/libraries/pulvis',
    detectingHost: '正在检查已安装的 CsModular 版本…',
    hostNotFound: '请先安装官方 CsModular 桌面版，再安装 Pulvis。',
    checking: '正在检查安装状态…',
    install: '安装',
    update: '更新插件',
    uninstall: '卸载',
    copyright: '版权所有 © 2026 Zhang Shengwei',
    license: 'MITNC-1.1 许可证',
    note: '安装包会将现有 Pulvis 面板、OLED 和菜单运行时安装到用户库。安装前请关闭 CsModular，完成后重新启动。Grain Sample WAV 导入仍待完成。',
    compatibility: '需要官方 CsModular 0.2.2 桌面版。',
    selectFirst: 'Pulvis 将安装到当前用户的文档模块库。',
    absent: '当前用户的模块库中尚未安装 Pulvis。',
    installed: '已安装版本 {version}。',
    working: '正在安装插件文件…',
    removing: '正在移除插件文件…',
    installedDone: '微粒 {version} 已安装。请重新启动 CsModular 以加载模块。',
    removedDone: '已从当前用户的文档模块库移除 Pulvis 模块。',
    installConfirm: '要在当前用户的文档模块库中安装或更新微粒吗？',
    removeConfirm: '要从当前用户的文档模块库中移除微粒吗？',
    permissionDenied: '访问被拒绝。请检查当前用户是否有权写入“文档”目录。',
    invalidFolder: '当前用户的文档模块库路径无效。',
    unsupportedHost: '此安装器仅支持官方 CsModular 桌面版。',
    hostVersionMismatch: '此 Pulvis 版本需要 CsModular {required}。检测到：{detected}。请下载对应版本的宿主。',
    hostVersionUnknown: '无法读取已安装的 CsModular 版本。请安装 CsModular {required} 后重试。',
    downloadHost: '下载 CsModular',
    downloadPlugin: '下载 Pulvis',
    pluginVersionMismatch: '检测到 CsModular {detected}。当前 Pulvis 构建适用于 {required}。请下载与你的宿主版本匹配的 Pulvis。',
    folderMissing: '文档模块库目录不可用。',
    failed: '操作失败：{error}',
    unavailable: '请将此安装器作为桌面应用运行。'
  },
  ru: {
    appTitle: 'Установщик «Пульвис»',
    versionLabel: 'Версия {version}',
    eyebrow: 'УСТАНОВЩИК ПЛАГИНА',
    title: 'CsModular Пульвис',
    heading: 'Установка «Пульвис»',
    description: 'Библиотека гранулярного синтеза для CsModular.',
    includedModules: 'Модули в комплекте',
    engineBadge: '64-голосный движок Csound',
    modFreezeTitle: 'Заморозка',
    modFreezeDesc: 'Кольцевой буфер 8 с, снимок и обратная связь',
    modSampleTitle: 'Сэмпл',
    modSampleDesc: '8 слотов WAV, сканирование и sinc-чтение',
    modOscTitle: 'Осциллятор',
    modOscDesc: '4 формы волны, деформация фазы и тайминг',
    languageLabel: 'Язык',
    locationLabel: 'Место установки',
    locationDetail: 'Библиотека в Documents текущего пользователя',
    selectFolder: 'Documents/CsModular/libraries/pulvis',
    detectingHost: 'Проверка установленной версии CsModular…',
    hostNotFound: 'Сначала установите официальное настольное приложение CsModular.',
    checking: 'Проверка установки…',
    install: 'Установить',
    update: 'Обновить плагин',
    uninstall: 'Удалить',
    copyright: 'Авторское право © 2026 Zhang Shengwei',
    license: 'Лицензия MITNC-1.1',
    note: 'Пакет устанавливает готовые панель, OLED и меню Pulvis в библиотеку пользователя. Перед установкой закройте CsModular, затем запустите его снова. Импорт WAV в Grain Sample ещё не завершён.',
    compatibility: 'Требуется официальное настольное приложение CsModular 0.2.2.',
    selectFirst: 'Pulvis будет установлен в Documents текущего пользователя.',
    absent: 'Pulvis не установлен в библиотеку текущего пользователя.',
    installed: 'Установлена версия {version}.',
    working: 'Установка файлов плагина…',
    removing: 'Удаление файлов плагина…',
    installedDone: '«Пульвис» {version} установлен. Перезапустите CsModular, чтобы загрузить модули.',
    removedDone: 'Модули Pulvis удалены из Documents текущего пользователя.',
    installConfirm: 'Установить или обновить Pulvis в Documents текущего пользователя?',
    removeConfirm: 'Удалить Pulvis из Documents текущего пользователя?',
    permissionDenied: 'Нет доступа к папке Documents текущего пользователя.',
    invalidFolder: 'Путь к пользовательской библиотеке Documents недействителен.',
    unsupportedHost: 'Установщик поддерживает только официальное настольное приложение CsModular.',
    hostVersionMismatch: 'Эта сборка Pulvis требует CsModular {required}. Обнаружена версия {detected}. Скачайте подходящую версию хоста.',
    hostVersionUnknown: 'Не удалось определить версию CsModular. Установите CsModular {required} и повторите попытку.',
    downloadHost: 'Скачать CsModular',
    downloadPlugin: 'Скачать Pulvis',
    pluginVersionMismatch: 'Обнаружен CsModular {detected}. Эта сборка Pulvis предназначена для {required}. Скачайте Pulvis для своей версии хоста.',
    folderMissing: 'Папка Documents недоступна.',
    failed: 'Не удалось выполнить операцию: {error}',
    unavailable: 'Запустите установщик как настольное приложение.'
  }
};

const languageNames = { en: 'English', zh: '中文', ru: 'Русский' };
const languageFromLocale = value => {
  const locale = String(value || '').toLowerCase();
  return locale.startsWith('zh') ? 'zh' : locale.startsWith('ru') ? 'ru' : 'en';
};
const systemLanguage = languageFromLocale(navigator.language);
let language = systemLanguage;
let languageManuallySelected = false;
try {
  const savedLanguage = localStorage.getItem('pulvis-installer-language');
  if (Object.hasOwn(languageNames, savedLanguage)) {
    language = savedLanguage;
    languageManuallySelected = true;
  }
} catch {}
let words = text[language];
let current = null;
let busy = false;
let librariesDirectory = null;
let statusMessage = { key: 'detectingHost', values: {}, kind: '' };

const invoke = window.__TAURI__?.core?.invoke;
const installButton = document.querySelector('#install');
const uninstallButton = document.querySelector('#uninstall');
const compatibilityButton = document.querySelector('#compatibility-link');
const versionNode = document.querySelector('.version');
versionNode.textContent = `v${INSTALLER_VERSION}`;
const statusNode = document.querySelector('#status');
const destinationNode = document.querySelector('#destination');
const languageNode = document.querySelector('#language');

function format(key, values = {}) {
  let message = words[key] || key;
  for (const [name, value] of Object.entries(values)) {
    message = message.replaceAll('{' + name + '}', value);
  }
  return message;
}

function displayPath(value) {
  const path = String(value || '');
  const longUncPrefix = '\\\\?\\UNC\\';
  const longPathPrefix = '\\\\?\\';
  if (path.startsWith(longUncPrefix)) return `\\\\${path.slice(longUncPrefix.length)}`;
  return path.startsWith(longPathPrefix) ? path.slice(longPathPrefix.length) : path;
}

function say(key, values = {}, kind = '') {
  statusMessage = { key, values, kind };
  statusNode.textContent = format(key, values);
  statusNode.dataset.kind = kind;
  statusNode.closest('.status-line')?.setAttribute('data-kind', kind);
  const showLink = ['hostVersionMismatch', 'hostVersionUnknown', 'pluginVersionMismatch'].includes(key);
  compatibilityButton.hidden = !showLink;
  if (showLink) {
    const plugin = key === 'pluginVersionMismatch';
    compatibilityButton.dataset.target = plugin ? 'plugin' : 'host';
    compatibilityButton.textContent = words[plugin ? 'downloadPlugin' : 'downloadHost'];
  }
}

function newerHostVersion(detected, required) {
  const read = version => version?.match(/^\d+\.\d+\.\d+/)?.[0].split('.').map(Number);
  const actual = read(detected), expected = read(required);
  if (!actual || !expected) return false;
  const firstDifference = actual.findIndex((part, index) => part !== expected[index]);
  return firstDifference >= 0 && actual[firstDifference] > expected[firstDifference];
}

compatibilityButton.addEventListener('click', async () => {
  try {
    await invoke('open_compatibility_page', { target: compatibilityButton.dataset.target });
  } catch (error) {
    showError(error);
  }
});

function applyLanguage(nextLanguage, persist = false) {
  language = nextLanguage;
  words = text[language];
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
  document.title = words.appTitle;
  versionNode.setAttribute('aria-label', format('versionLabel', { version: INSTALLER_VERSION }));
  document.querySelectorAll('[data-i18n]').forEach(node => {
    node.textContent = words[node.dataset.i18n];
  });
  document.querySelector('.module-grid').setAttribute('aria-label', words.includedModules);
  languageNode.setAttribute('aria-label', words.languageLabel);
  document.querySelectorAll('[data-language]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  if (persist) {
    try {
      localStorage.setItem('pulvis-installer-language', language);
    } catch {}
  }

  const destination = displayPath(current?.destination || librariesDirectory) || words.selectFolder;
  destinationNode.textContent = destinationNode.title = destination;
  installButton.textContent = current?.installed ? words.update : words.install;
  say(statusMessage.key, statusMessage.values, statusMessage.kind);
}

function render(state) {
  current = state;
  const destination = displayPath(state.destination) || words.selectFolder;
  destinationNode.textContent = destination;
  destinationNode.title = destination;
  installButton.textContent = state.installed ? words.update : words.install;
  installButton.disabled = !librariesDirectory || !invoke || !state.hostCompatible;
  uninstallButton.disabled = !librariesDirectory || !state.installed || !invoke;

  if (!state.hostCompatible && state.requiredHostVersion) {
    showHostVersionError(state.requiredHostVersion, state.hostVersion);
  } else {
    say(state.installed ? 'installed' : 'absent', { version: state.version || '—' }, state.installed ? 'success' : '');
  }
}

function renderNoHost() {
  current = null;

  destinationNode.textContent = words.selectFolder;
  destinationNode.title = words.selectFolder;
  installButton.disabled = true;
  uninstallButton.disabled = true;
  say('hostNotFound');
}

function showHostVersionError(required, detected) {
  let key = 'hostVersionUnknown';
  if (detected) key = newerHostVersion(detected, required) ? 'pluginVersionMismatch' : 'hostVersionMismatch';
  say(key, { required, detected }, 'error');
}

function showError(error) {
  const message = String(error);
  if (message.startsWith('host-version-mismatch|')) {
    const [, required, detected] = message.split('|');
    showHostVersionError(required, detected);
  } else if (message.startsWith('permission-denied')) {
    say('permissionDenied', {}, 'error');
  } else if (message.startsWith('library-folder-invalid')) {
    say('invalidFolder', {}, 'error');
  } else if (message.startsWith('library-folder-unsupported')) {
    say('unsupportedHost', {}, 'error');
  } else if (message.startsWith('library-folder-missing')) {
    say('folderMissing', {}, 'error');
  } else {
    say('failed', { error: message }, 'error');
  }
}

async function refresh() {
  if (!invoke) {
    destinationNode.textContent = words.selectFolder;
    installButton.disabled = true;
    uninstallButton.disabled = true;
    say('unavailable', {}, 'error');
    return;
  }

  if (!librariesDirectory) {
    renderNoHost();
    return;
  }

  installButton.disabled = true;
  uninstallButton.disabled = true;
  say('checking');
  try {
    render(await invoke('installer_status', { librariesDirectory }));
  } catch (error) {
    current = null;
    destinationNode.textContent = destinationNode.title = displayPath(librariesDirectory);
    installButton.textContent = words.install;
    installButton.disabled = true;
    uninstallButton.disabled = true;
    showError(error);
  }
}

async function initialize() {
  if (!invoke) {
    await refresh();
    return;
  }

  librariesDirectory = null;
  destinationNode.textContent = words.selectFolder;
  say('detectingHost');
  try {
    const detectedDirectory = await invoke('detect_host_libraries_directory');

    if (detectedDirectory) {
      librariesDirectory = detectedDirectory;
      await refresh();
    } else {
      renderNoHost();
    }
  } catch (error) {

    renderNoHost();
    showError(error);
  }
}

document.querySelectorAll('[data-language]').forEach(button => {
  button.addEventListener('click', () => {
    languageManuallySelected = true;
    applyLanguage(button.dataset.language, true);
  });
});

async function exclusive(operation) {
  if (busy) return;
  busy = true;
  installButton.disabled = uninstallButton.disabled = true;
  try { await operation(); }
  finally {
    busy = false;
    installButton.disabled = !invoke || !current?.hostCompatible;
    uninstallButton.disabled = !invoke || !current?.installed;
  }
}

installButton.addEventListener('click', () => exclusive(async () => {
  if (!librariesDirectory) return;
  if (current?.installed && !window.confirm(words.installConfirm)) return;
  installButton.disabled = true;
  uninstallButton.disabled = true;
  say('working');
  try {
    const state = await invoke('install_plugin', { librariesDirectory });
    render(state);
    say('installedDone', { version: state.version || INSTALLER_VERSION }, 'success');
  } catch (error) {
    showError(error);
  }
}));

uninstallButton.addEventListener('click', () => exclusive(async () => {
  if (!librariesDirectory || !window.confirm(words.removeConfirm)) return;
  installButton.disabled = true;
  uninstallButton.disabled = true;
  say('removing');
  try {
    render(await invoke('uninstall_plugin', { librariesDirectory }));
    say('removedDone', {}, 'success');
  } catch (error) {
    showError(error);
  }
}));

applyLanguage(language);
if (!languageManuallySelected && invoke) {
  invoke('system_locale').then(locale => {
    const nativeLanguage = languageFromLocale(locale);
    if (!languageManuallySelected && language === 'en' && nativeLanguage !== 'en') {
      applyLanguage(nativeLanguage);
    }
  }).catch(() => {});
}
exclusive(initialize);
