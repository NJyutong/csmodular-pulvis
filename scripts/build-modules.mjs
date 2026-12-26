// Generate plain object UI definitions accepted by CsModular's module loader.
// Shared scheduling/playback DSP lives only in csound/GrainCore.txt.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attachSettingsRestore } from '../runtime-src/restore.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const grainCore = (await readFile(resolve(root, 'csound/GrainCore.txt'), 'utf8')).trim();
const packagedCore = grainCore.startsWith('#ifndef PULVIS_GRAIN_CORE_INCLUDED')
    ? `${grainCore}\n`
    : [
        '#ifndef PULVIS_GRAIN_CORE_INCLUDED',
        '#define PULVIS_GRAIN_CORE_INCLUDED #1#',
        grainCore,
        '#endif',
        '',
    ].join('\n');
const copy = (en, zh, ru) => ({ en, zh, ru });
const controls = [
    ['Density', copy('Grains/s', '颗粒/秒', 'Гранул/с'), 0, 120, 24, 120],
    ['Size', copy('Size ms', '粒长 ms', 'Длина, мс'), 2, 400, 80, 200],
    ['Position', copy('Position', '位置', 'Позиция'), 0, 127, 32, 1],
    ['PosJitter', copy('Pos. jitter', '位置抖动', 'Разбр. поз.'), 0, 127, 8, 1],
    ['Pitch', copy('Pitch st', '音高（半音）', 'Высота, пт'), -48, 48, 0, 12],
    ['PitchJitter', copy('Pitch jitter', '音高抖动 st', 'Разбр. выс.'), 0, 24, 0, 12],
    ['Window', copy('Window', '颗粒包络', 'Окно'), 0, 2, 0, 2],
    ['Pan', copy('Pan', '声像', 'Панорама'), 0, 127, 64, 1],
    ['Spread', copy('Pan spread', '声像扩展', 'Разбр. пан.'), 0, 127, 64, 1],
    ['Freeze', copy('Freeze', '冻结', 'Заморозка'), 0, 1, 0, 1],
    ['Mix', copy('Wet mix', '干湿比', 'Микс'), 0, 127, 127, 1],
    ['Level', copy('Output dB', '输出电平 dB', 'Уровень, дБ'), -24, 12, -3, 12],
    ['Seed', copy('Seed', '随机种子', 'Зерно'), 0, 65534, 1, 0],
    ['TimeJitter', copy('Time jitter %', '时间散布 %', 'Разбр. вр.'), 0, 100, 0, 1],
    ['Reverse', copy('Direction', '播放方向', 'Направл.'), 0, 1, 0, 1],
    ['Feedback', copy('Feedback', '反馈', 'Обратная связь'), 0, 0.95, 0, 0.25],
];
const normalized = new Set(['Position', 'PosJitter', 'Pan', 'Spread', 'Mix']);
const names = ['GrainFreeze', 'GrainSample', 'GrainOsc'];
const demoDefaults = new Map();
await mkdir(resolve(root, 'modules'), { recursive: true });
for (const name of names) {
    const sample = name === 'GrainSample';
    const live = name === 'GrainFreeze';
    const densityLimit = live || sample ? 24 : 48;
    const densityDefault = live || sample ? 12 : 24;
    const moduleControls = controls.map(([key, label, min, max, value, scale]) => key === 'Density'
        ? [key, label, 0, densityLimit, densityDefault, densityLimit]
        : [key, label, min, max, value, scale])
        .filter(([key]) => (live || key !== 'Mix')
            && (live || key !== 'Feedback')
            && (live || sample || key !== 'Reverse'));
    const controlIndex = new Map(controls.map(([key], index) => [key, index]));
    const paramId = key => {
        if (key === 'Slot') return 14;
        if (key === 'Scan') return 15;
        if (key === 'Wave') return 14;
        if (key === 'TimeJitter') return live ? 14 : sample ? 16 : 15;
        if (key === 'Reverse') return live ? 15 : sample ? 17 : 16;
        if (key === 'Source') return 16;
        if (key === 'Feedback') return 17;
        if (key === 'Capture') return 18;
        return controlIndex.get(key) + 1;
    };
    const paramControls = moduleControls.filter(([key]) => key !== 'TimeJitter');
    const timeJitterControl = moduleControls.find(([key]) => key === 'TimeJitter');
    const params = sample
        ? [...paramControls.filter(([key]) => key !== 'Reverse'), ['Slot', copy('Slot', '采样槽', 'Слот'), 1, 8, 1, 0], ['Scan', copy('Scan %/s', '扫描 %/秒', 'Скан %/с'), -100, 100, 0, 0], timeJitterControl, moduleControls.find(([key]) => key === 'Reverse')]
        : live ? [...moduleControls.filter(([key]) => key !== 'Feedback'), ['Source', copy('Source', '播放来源', 'Источник'), 0, 1, 0, 0], moduleControls.find(([key]) => key === 'Feedback'), ['Capture', copy('Capture snapshot', '捕捉快照', 'Сохранить снимок'), 0, 1, 0, 0]]
            : [...paramControls, ['Wave', copy('Wave', '波形', 'Волна'), 0, 3, 0, 0], timeJitterControl];
    const source = live ? copy('LIVE RING (8s) · connect audio in first', '实时环形缓冲（8秒）· 先连接音频输入', 'БУФЕР 8 С · сначала подключите аудиовход') : sample ? copy('WAV ENGINE (8 slots) · right-click → Load WAV', 'WAV 采样引擎（8槽）· 右键 → 导入 WAV', 'СЭМПЛЕР (8 слотов) · ПКМ → загрузить WAV') : copy('WAVE: 0 sine · 1 tri · 2 saw · 3 square', '波形：0 正弦 · 1 三角 · 2 锯齿 · 3 方波', 'Волна: 0 син · 1 треуг · 2 пила · 3 меандр');
    const hint = live ? copy('Workflow: Record → Freeze → Capture → Snapshot','流程：录入 → 冻结 → 捕捉快照 → 切至快照','Поток: Запись → Стоп → Снимок → Источник')
        : sample ? copy('1. Pick slot (1–8)  2. Right-click load  3. Scan','1. 选槽 (1–8)  2. 右键导入 WAV  3. 调节扫描','1. Слот (1–8)  2. ПКМ: загрузить WAV  3. Скан')
            : copy('Pitch 0 = 220 Hz (A3) · ▲ marks 0 center','音高 0 = 220 Hz（A3）· ▲ 指示零位','Высота 0 = 220 Гц (A3) · ▲ метка нуля');
    const components = [
        {componentType:'TextLabel',id:'900',x:16,y:21,text:source.en,textI18n:source,fontSize:10},
        {componentType:'TextLabel',id:'901',x:256,y:21,text:hint.en,textI18n:hint,fontSize:10},
        {componentType:'Line',id:'920',x:12,y:94,length:476,orientation:'Horizontal',width:1,color:'#1e293b'},
    ];
    // Keep parameter and jack IDs in their original order; only visual positions change.
    // Widescreen 6-column x 3-row Bento studio deck layout (500 x 304 px):
    // Left Deck (Cols 0..2): Source/Buffer/Carrier + Grain Core + Mode/Snapshot
    // Right Deck (Cols 3..5): Pitch/Phase Scatter + Stereo/Mix + Timing/Info
    const rows = live
        ? [['Freeze','Capture','Source','Pitch','PitchJitter','Seed'],
           ['Density','Size','Window','Mix','Spread','Level'],
           ['Position','PosJitter','Feedback','Pan','TimeJitter','Reverse']]
        : sample
            ? [['Slot','Position','Scan','Pitch','PosJitter','PitchJitter'],
               ['Density','Size','Window','Pan','Spread','Level'],
               ['Freeze','Reverse',null,'TimeJitter','Seed']]
            : [['Wave','Position','Pitch','PosJitter','PitchJitter','Seed'],
               ['Density','Size','Window','Pan','Spread','Level'],
               ['Freeze','TimeJitter']];
    const colX = [18, 94, 170, 264, 340, 416];
    const rowY = [120, 168, 216];
    const customPos = sample
        ? { Freeze: [42, 216], Reverse: [142, 216], TimeJitter: [288, 216], Seed: [390, 216] }
        : !live
            ? { Freeze: [42, 216], TimeJitter: [142, 216], PosJitter: [264, 136], PitchJitter: [340, 136], Seed: [416, 136], Pan: [264, 208], Spread: [340, 208], Level: [416, 208] }
            : {};
    const leftDeckTitle = live
        ? copy('Live Ring Buffer & Grain Core','实时环形缓冲与颗粒核','Кольцевой буфер и ядро гранул')
        : sample
            ? copy('WAV Slot Scan & Grain Core','WAV 采样扫描与颗粒核','Слот WAV, скан и ядро гранул')
            : copy('Carrier Tone Warp & Grain Core','载波音色扭曲与颗粒核','Осциллятор, фаза и ядро гранул');
    const rightDeckTitle = live
        ? copy('Pitch Scatter, Wet Mix & Timing','音高散布、干湿混音与时序','Высота, микс и тайминг')
        : sample
            ? copy('Pitch Scatter & Stereo Output','音高散布与立体声场输出','Разброс высоты и стереовыход')
            : copy('Phase/Pitch Jitter & Stereo Out','相位音高抖动与立体声输出','Разброс фазы/высоты и стерео');
    components.push(
        {componentType:'TextLabel',id:'910',x:18,y:104,text:leftDeckTitle.en,textI18n:leftDeckTitle,fontSize:11},
        {componentType:'TextLabel',id:'911',x:264,y:104,text:rightDeckTitle.en,textI18n:rightDeckTitle,fontSize:11},
    );
    params.forEach(([key, baseLabel, min, max, value]) => {
        let label = baseLabel;
        // A new Grain Osc must start as the plain wave it names: warp depth and start-phase jitter default to 0.
        // (Sample and Freeze keep 32 / 8, where these knobs mean a source position.)
        if (!live && !sample && (key === 'Position' || key === 'PosJitter')) value = 0;
        // File and built-in sources start 12 dB lower to keep level margin when grains overlap.
        // Freeze remains at -3 dB so its processed voice input is not unexpectedly quiet.
        if (!live && key === 'Level') value = -12;
        if (key === "Freeze" && !live) label = sample ? copy("Hold pos.", "锁定位置", "Фикс. поз.") : copy("Hold warp", "锁定扭曲", "Фикс. фазы");
        if (key === "Position") label = live ? copy("Lookback", "回看位置", "В прошлое") : sample ? copy("Position", "采样位置", "Позиция") : copy("Phase warp", "相位扭曲", "Деф. фазы");
        if (key === "Level") label = copy("Output dB", "输出电平 dB", "Уровень, дБ");
        // Position jitter varies the grain start on all three sources.
        if (key === "PosJitter") label = live ? copy("Lookback jit.", "回看抖动", "Разбр. буф.") : sample ? copy("Pos. jitter", "位置抖动", "Разбр. поз.") : copy("Phase jitter", "相位抖动", "Разбр. фазы");
        if (key === "Pitch" && !live && !sample) label = copy("Pitch (0=A3)", "音高（0=A3）", "Высота (A3)");
        const row = rows.findIndex(keys=>keys.includes(key));
        if(row<0)throw new Error('Missing layout for '+key);
        const col = rows[row].indexOf(key);
        const [x, y] = customPos[key] || [colX[col], rowY[row]];
        const selector = ['Window','Freeze','Reverse','Source'].includes(key);
        const bipolar = ['Pitch','Scan','Level'].includes(key);
        const items = key === 'Window' ? copy('Hann,Triangle,Blackman','汉宁窗,三角窗,布莱克曼窗','Ханн,Треуг.,Блэкман')
            : key === 'Reverse' ? copy('Forward,Reverse','正向,反向','Вперёд,Назад')
                : key === 'Source' ? copy('Live,Snapshot','实时,快照','Вход,Снимок')
                    : live ? copy('Record,Freeze','录入,冻结','Запись,Стоп') : copy('Follow,Hold','跟随,锁定','Следить,Фикс.');
        const id = paramId(key);
        const originalControlIndex = controlIndex.get(key);
        if (key === 'Capture') {
            const captureTitle = copy('Snapshot', '快照', 'Память');
            components.push({componentType:'ButtonText',id:String(id),x,y:y+17,width:68,height:16,text:label.en,textI18n:label,
                initialState:false,mode:'momentary',returnState:false,csoundName:key});
            components.push({ componentType: 'TextLabel', id: String(299 + id), x, y,
                text: captureTitle.en, textI18n: captureTitle, fontSize: 10 });
        } else {
            components.push(selector
                ? {componentType:'ButtonIncDec',id:String(id),x,y:y+17,width:58,items:items.en,itemsI18n:items,initialIndex:value,
                    ...(items.en.split(',').length === 2 ? {binaryThreshold:true} : {indexValue:true}),csoundName:key}
                : {componentType:'Knob',id:String(id),x,y:y+13,size:'medium',min,max,defaultValue:value,
                    ...(bipolar ? {snapping:true,showZeroIndicator:true} : {}),csoundName:key === 'Position' && !live && !sample ? 'PhaseWarp' : key});
            components.push({ componentType: 'TextLabel', id: String(299 + id), x, y,
                text: label.en, textI18n: label, fontSize: 10 });
        }
        if (originalControlIndex !== undefined && key !== 'Seed') components.push({ componentType: 'Input', id: String(102 + originalControlIndex),
            x: x + (selector ? 61 : 55), y: y + 16, jackType: 'control', bandwidth: 'static', ConnectorName: `${label.en} CV`,
            alias: key === 'Position' && !live && !sample ? 'warp' : key.toLowerCase(), isDefault: !live && key === 'Density',
            connectorNameI18n: { en: `${label.en} CV`, zh: `${label.zh} 调制输入`, ru: `Модуляция: ${label.ru}` } });
        if (sample && key === 'Scan') components.push({ componentType: 'Input', id: '118',
            x: x + 55, y: y + 16, jackType: 'control', bandwidth: 'static', alias: 'scan', ConnectorName: `${label.en} CV`,
            connectorNameI18n: { en: `${label.en} CV`, zh: `${label.zh} 调制输入`, ru: `Модуляция: ${label.ru}` } });
    });
    const footerBusLabel = live
        ? copy('8s Ring · Stereo Out →', '8秒环 · 立体声输出 →', 'Буфер 8 с · Стерео →')
        : sample
            ? copy('WAV Stereo Out (L / R) →', 'WAV 立体声输出 (左 / 右) →', 'Стерео WAV (Л / П) →')
            : copy('Grain Stereo Out (L / R) →', '颗粒立体声输出 (左 / 右) →', 'Стереовыход (Л / П) →');
    components.push(
        {componentType:'Line',id:'926',x:12,y:266,length:476,orientation:'Horizontal',width:1,color:'#1e293b'},
        {componentType:'TextLabel',id:'932',x:264,y:275,text:footerBusLabel.en,textI18n:footerBusLabel,fontSize:10},
    );
    for (const [id, componentType, x, label] of [
        ...(live ? [[101, 'Input', 68, copy('Audio in', '音频输入', 'Аудиовход')]] : []),
        [201, 'Output', 426, copy('L', '左', 'Л')], [202, 'Output', 468, copy('R', '右', 'П')],
    ]) {
        components.push({ componentType, id: String(id), x, y: 274,
            alias: id === 101 ? 'in' : label.en.toLowerCase(), isDefault: id !== 202,
            jackType: 'audio', bandwidth: 'static', ConnectorName: label.en, connectorNameI18n: label });
        components.push({ componentType: 'TextLabel', id: String(500 + id), x: id === 101 ? 22 : x - 14, y: 275,
            text: label.en, textI18n: label, fontSize: 10 });
    }
    const displayName = live ? copy('Pulvis Grain Freeze', '微粒 · 颗粒冻结', 'Пульвис · Гранулярная заморозка')
        : sample ? copy('Pulvis Grain Sample', '微粒 · 颗粒采样', 'Пульвис · Гранулярный сэмпл')
            : copy('Pulvis Grain Osc', '微粒 · 颗粒振荡器', 'Пульвис · Гранулярный осциллятор');
    const tip = live ? copy('Records an 8 s live ring for granular playback. Freeze stops recording; Capture copies the current ring into a private snapshot table. Choose Live or Snapshot independently of Sample WAV slots. Reverse changes grain playback direction. Feedback (0–0.95) feeds wet grains back into recording and limits stored peaks to ±1; 0 is the clean linear default. Up to 64 grains at once.',
            '录入 8 秒实时环形缓冲供颗粒播放。冻结会停止录音；“捕捉快照”把当前缓冲复制到 Freeze 私有表。实时／快照来源独立于 Sample 的 WAV 槽。反向会改变颗粒播放方向。反馈（0–0.95）把湿声颗粒回送录音，并将写入峰值限制在 ±1；默认 0 保持干净线性。最多同时 64 个颗粒。',
            'Записывает 8-секундный кольцевой буфер для гранул. «Стоп» останавливает запись; «Снимок» копирует буфер в отдельную таблицу Freeze. Источники «Вход/Снимок» не связаны со слотами WAV модуля Sample. «Назад» меняет направление гранул. Обратная связь (0–0,95) возвращает влажный сигнал в запись и ограничивает пики записи уровнем ±1; значение 0 сохраняет чистый линейный тракт. До 64 гранул одновременно.')
        : sample ? copy('Standalone WAV source. Open a WAV from the OLED when the selected slot is empty. Use the right-click menu to replace it. Scan moves through the file (percent per second; Hold pauses it). Reverse plays grains backward. Timing scatter varies trigger times independently from Position jitter while keeping mean density. Up to 64 grains at once. Small jacks beside knobs add modulation.',
            '独立 WAV 声源，无需音频输入。选中空槽后在 OLED 上导入 WAV，已有采样可通过右键菜单替换。“扫描”让位置在文件中移动，锁定会暂停。反向会倒放颗粒。时间散布独立于位置抖动改变触发时刻，同时保持平均粒速。最多同时 64 个颗粒；可调制控件旁的小插孔可叠加控制信号。',
            'Самостоятельный WAV-источник. Для пустого слота откройте WAV через OLED. Чтобы заменить файл, используйте контекстное меню. «Скан.» двигает позицию по файлу (% в секунду; фиксация останавливает ход). Обратное направление проигрывает гранулы назад. Разброс времени отдельно от позиции меняет запуски, сохраняя среднюю плотность. До 64 гранул. Малые гнёзда принимают CV.')
        : copy('Grain generator with a built-in wave (sine, triangle, saw or square), no input needed. Pitch 0 = 220 Hz (A3). Phase warp reshapes phase progression within each cycle; phase jitter varies each grain start. Time scatter independently varies trigger times while keeping their mean rate. Seed repeats both random sequences. Right-click for pitch quantization, tempo sync, and spectrum view. Up to 64 grains at once.',
                '内置正弦、三角、锯齿或方波的颗粒发生器，无需输入。音高 0 = 220 Hz（A3）。相位扭曲改变周期内的相位推进；相位抖动改变每颗粒起始相位。时间散布独立改变触发时刻，同时保持平均粒速。Seed 可复现两组随机序列。右键菜单支持音高量化（锁定到调）、节拍同步与频谱视图。最多同时 64 个颗粒。',
                'Генератор гранул со встроенной синусоидой, треугольником, пилой или меандром. Высота 0 = 220 Гц (A3). Деформация меняет ход фазы, разброс фазы — старт гранулы. Разброс времени независимо меняет моменты запуска, сохраняя среднюю плотность. Seed повторяет обе случайные последовательности. ПКМ — квантизация высоты, синхронизация BPM и спектр. До 64 гранул одновременно.');
    const def = { type: name, displayName: displayName.en, displayNameI18n: displayName,
        category: live ? 'fx' : sample ? 'sample' : 'osc',
        status: 'passable', pulvisStudio: true, pulvisRuntimeBootstrap: true, pulvisVersion: packageJson.version, width: 500, height: 300, gridHeight: 20, originalName: name, defaultParams: [],
        tooltip: tip.en, tooltipI18n: tip,
        params: params.map(([key]) => paramId(key)),
        inputs: [...(live ? [101] : []), ...moduleControls
            .filter(([key]) => key !== 'Seed')
            .map(([key]) => 102 + controlIndex.get(key)), ...(sample ? [118] : [])],
        outputs: [201, 202], components };
    // Saved patches address parameter values by component ID, including gaps.
    const demoParameters = Array(Math.max(...def.params) + 1).fill(0);
    for (const component of components) {
        const id = Number(component.id);
        if (def.params.includes(id)) demoParameters[id] = component.defaultValue ?? component.initialIndex ?? (component.initialState ? 1 : 0);
    }
    demoDefaults.set(name, demoParameters);
    // The host parser stops at the first closing brace followed by a semicolon.
    const bootstrap = `(typeof window !== 'undefined' && window.modularSystemInstance?.csoundEngine?.getScopeVersion &&
        (window.__PULVIS_RUNTIME_PROMISE__ ||= (async () => {
            const system = window.modularSystemInstance || window.modularSystem || window.system;
            (${attachSettingsRestore.toString().replace(/\r\n/g, '\n')})(system?.patchLoader);
            if (!window.__TAURI_INTERNALS__?.invoke) return import('/libraries/pulvis/runtime/PulvisRuntime.js');
            const data = await window.__TAURI_INTERNALS__.invoke('plugin:fs|read_text_file', {
                path: 'CsModular/libraries/pulvis/runtime/PulvisRuntime.js', options: { baseDir: 6 }
            });
            const source = typeof data === 'string' ? data : new TextDecoder().decode(data);
            return new Function(source)();
        })().catch(error => {
            window.__PULVIS_RUNTIME_PROMISE__ = null;
            console.error('[Pulvis] Could not load the installed UI runtime:', error);
        })))`;
    if (bootstrap.includes('};')) throw new Error('Runtime bootstrap would truncate the host module definition.');
    const definitionSource = JSON.stringify(def, null, 4).replace(
        '"pulvisRuntimeBootstrap": true',
        `"pulvisRuntimeBootstrap": ${bootstrap}`,
    );
    if (!definitionSource.includes(`"pulvisRuntimeBootstrap": ${bootstrap}`)
            || !definitionSource.includes('"status": "passable"')) {
        throw new Error(`Could not prepare the Tauri runtime bootstrap and build-filter status for ${name}.`);
    }
    await writeFile(resolve(root, 'modules', `${name}.js`), `// status: "passable"\nexport const ${name}Module = ${definitionSource};\n`);
    const cvControls = [...moduleControls.filter(([key]) => key !== 'Seed'), ...(sample ? [['Scan', null, -100, 100, 0, 100]] : [])];
    const args = [...params.map(([key]) => `k${key}`), ...(live ? ['kAudioIn'] : []), ...cvControls.map(([key]) => `k${key}In`), 'kOutL', 'kOutR'];
    const lines = [
        ';@ requires GrainCore.txt',
        packagedCore,
        ...(!live && !sample ? [
            '#ifndef PULVIS_OSC_BANK_INIT',
            '#define PULVIS_OSC_BANK_INIT #1#',
            'giPulvisOscLen init 0',
            'giPulvisOscTri init 0',
            'giPulvisOscSaw init 0',
            'giPulvisOscSqr init 0',
            '#endif',
            '',
        ] : []),
        'opcode ' + name + ', 0, ' + 'k'.repeat(args.length) + 'o',
        '    ' + args.join(', ') + ', iDisplay xin',
        '    aDry = 0',
    ];
    if (live) lines.push('    aDry zar kAudioIn');
    for (const [key, , , , , scale] of cvControls) {
        lines.push(`    k${key}CV zkr k${key}In`);
        lines.push(`    k${key} = k${key}${key === 'TimeJitter' ? ' / 100' : normalized.has(key) ? ' / 127' : ''} + k${key}CV * ${scale}`);
    }
    lines.push(`    kDensity limit kDensity, 0, ${densityLimit}`, '    kSize limit kSize, 2, 400');
    if (sample) {
        // Pause at the current offset on zero speed or Hold. A different file starts at the knob position.
        lines.push('    kScan limit kScan, -100, 100',
            '    kSlot = int(limit(kSlot, 1, 8) + 0.5) - 1',
            '    kScanPhase init 0', '    kPreviousScanSlot init -1',
            '    if kSlot != kPreviousScanSlot then',
            '        kScanPhase = 0', '        kPreviousScanSlot = kSlot',
            '    elseif kFreeze < 0.5 && kScan != 0 then',
            '        kScanPhase = kScanPhase + kScan / (100 * kr)',
            '        kScanPhase = kScanPhase - floor(kScanPhase)',
            '    endif',
            '    if kScanPhase != 0 then',
            '        kPosition = kPosition + kScanPhase',
            '        kPosition = kPosition - floor(kPosition)',
            '    endif');
    }
    if (live) lines.push('    iRingFrames = int(8 * sr)', '    iRing ftgentmp 0, 0, -iRingFrames, -2, 0',
        '    iSnapshotA ftgentmp 0, 0, -iRingFrames, -2, 0', '    iSnapshotB ftgentmp 0, 0, -iRingFrames, -2, 0',
        '    kTable = iRing', '    kSnapshotA = iSnapshotA', '    kSnapshotB = iSnapshotB', '    kFrames = iRingFrames', '    kRate = sr');
    else if (sample) lines.push('    kTable = giGrainSampleTables[kSlot]', '    kFrames = giGrainSampleFrames[kSlot]', '    kRate = giGrainSampleRates[kSlot]');
    else {
        // 13-band smooth harmonic mipmap bank [96..1] built once per Csound session.
        // Unnormalized GEN10 (-10) with matched fundamental scaling keeps level flat across
        // band transitions, while gentle top-20% raised-cosine feathering (N >= 16) tames Gibbs peaks.
        const bands = [96, 64, 48, 32, 24, 16, 12, 8, 6, 4, 3, 2, 1];
        const legacyBands = [24, 12, 6, 3];
        const taper = (n, N) => {
            if (N < 16) return 1;
            const start = N * 0.8;
            if (n <= start) return 1;
            const u = (n - start) / (N - start + 1);
            return 0.5 * (1 + Math.cos(Math.PI * u));
        };
        const waves = [
            ['Triangle', 'giPulvisOscTri', (n, N) => (n > 47 || n % 2 === 0 ? 0 : 0.81 * (((n - 1) / 2 % 2 ? -1 : 1) / (n * n)))],
            ['Saw', 'giPulvisOscSaw', (n, N) => 0.56 * (1 / n) * taper(n, N)],
            ['Square', 'giPulvisOscSqr', (n, N) => (n % 2 ? 0.86 * (1 / n) * taper(n, N) : 0)],
        ];
        lines.push('    iFrames = ftlen(giSin)', '    if giPulvisOscLen != iFrames then');
        for (const [wave, globalBase, amplitude] of waves) {
            for (const harmonics of bands) {
                const count = wave === 'Triangle' ? Math.min(harmonics, 47) : harmonics;
                const coefficients = Array.from({ length: count }, (_, i) => amplitude(i + 1, harmonics).toFixed(9));
                lines.push(`        i${wave}${harmonics} ftgen 0, 0, iFrames, -10, ${coefficients.join(', ')}`);
            }
            lines.push(`        ${globalBase} = i${wave}${bands[0]}`);
        }
        lines.push('        giPulvisOscLen = iFrames', '    endif');
        const legacyBandIndex = legacyBands.reduceRight((otherwise, harmonics, index) =>
            `(kHarmonicBudget >= ${harmonics} ? ${index} : ${otherwise})`, String(legacyBands.length));
        lines.push(
            '    kWave = int(limit(kWave, 0, 3) + 0.5)',
            '    kCenterPitch = limit(kPitch, -48, 48)',
            '    kDisplayWarp = 1 + 1.35 * limit(kPosition, 0, 1)',
            '    kHarmonicBudget = (sr * 0.5) / (220 * pow(2, kCenterPitch / 12) * kDisplayWarp)',
            `    kBand = ${legacyBandIndex}`,
            '    kWaveBase = (kWave == 1 ? giPulvisOscTri : (kWave == 2 ? giPulvisOscSaw : giPulvisOscSqr))',
            '    kTable = (kWave == 0 ? giSin : -(1000000 + kWaveBase))',
            '    kFrames = iFrames',
            '    ; Only a host with project wavetables sends this per-panel selection.',
            '    SProjectWave sprintf "pulvis_%d_wavetable", abs(iDisplay)',
            '    kProjectWave chnget SProjectWave',
            '    kProjectTable init giSin',
            '    if iDisplay != 0 && kProjectWave >= 1000 && kProjectWave <= 1127 then',
            '        kProjectTable = int(kProjectWave)',
            '        kProjectFrames tableng kProjectTable',
            '        ; Unassigned host slots have only two samples.',
            '        if kProjectFrames >= 256 && kProjectFrames <= 65536 then',
            '            kTable = kProjectTable',
            '            kFrames = kProjectFrames',
            '            kWave = kProjectTable',
            '        endif',
            '    endif',
            '    kRate = 220 * kFrames');
    }
    const coreExtras = live
        ? 'kReverse, kFeedback, kSource, kSnapshotA, kSnapshotB, kCapture'
        : sample ? 'kReverse, 0, 0, 0, 0, 0'
            : '0, 0, 0, 0, 0, 0';
    lines.push(`    aWetL, aWetR CMGrainCoreExtended aDry, ${live ? 1 : sample ? 0 : 2}, kTable, kFrames, kRate, kDensity, kSize, kPosition, kPosJitter, kPitch, kPitchJitter, kWindow, kPan, kSpread, kFreeze, kSeed, kTimeJitter, ${coreExtras}, iDisplay`,
        '    kLevel limit kLevel, -24, 12', '    kLevel = pow(10, kLevel / 20)', '    aLevel interp kLevel');
    if (live) lines.push('    kMix limit kMix, 0, 1', '    aMix interp kMix',
        '    aOutL limit ((1 - aMix) * aDry + aMix * aWetL) * aLevel, -1, 1',
        '    aOutR limit ((1 - aMix) * aDry + aMix * aWetR) * aLevel, -1, 1');
    else lines.push('    aOutL limit aWetL * aLevel, -1, 1', '    aOutR limit aWetR * aLevel, -1, 1');
    lines.push('    if iDisplay > 0 then');
    if (sample) lines.push('        tablewkt kSlot + 1, 659, iDisplay');
    if (!live && !sample) lines.push('        tablewkt kWave, 659, iDisplay', '        tablewkt kBand, 660, iDisplay');
    lines.push('        CMPulvisOutputView aOutL, iDisplay', '    endif',
        '    if kOutL > 1 then', '        zaw aOutL, kOutL', '    endif',
        '    if kOutR > 1 then', '        zaw aOutR, kOutR', '    endif', 'endop', '');
    await writeFile(resolve(root, 'modules', `${name}.txt`), lines.join('\n'));
}
const moduleDisplayNames = {
    GrainFreeze: copy('Pulvis Grain Freeze', '微粒 · 颗粒冻结', 'Пульвис · Гранулярная заморозка'),
    GrainSample: copy('Pulvis Grain Sample', '微粒 · 颗粒采样', 'Пульвис · Гранулярный сэмпл'),
    GrainOsc: copy('Pulvis Grain Osc', '微粒 · 颗粒振荡器', 'Пульвис · Гранулярный осциллятор'),
};
await writeFile(resolve(root, '_index.json'), JSON.stringify({ modules: names.map(name => ({ name,
    displayName: moduleDisplayNames[name].en, displayNameI18n: moduleDisplayNames[name],
    category: name === 'GrainFreeze' ? 'fx' : name === 'GrainSample' ? 'sample' : 'osc', status: 'passable' })) }, null, 2) + '\n');
await writeFile(resolve(root, '_meta.json'), JSON.stringify({
    name: 'pulvis',
    displayName: 'Pulvis',
    displayNameI18n: copy('Pulvis', '微粒', 'Пульвис'),
    version: packageJson.version,
    license: 'LicenseRef-MITNC-1.1',
    csmodularVersion: packageJson.csmodularVersion,
    description: 'Original Csound granular synthesis: live ring, sample table and periodic wave sources.',
}, null, 2) + '\n');
await mkdir(resolve(root, 'examples'), { recursive: true });
const module = (name, id, x, y, values) => ({ name, library: name.startsWith('Grain') ? 'pulvis' : 'my-lib', id, type: 0,
    parameters: JSON.stringify(values), modes: [], area: 'VOICE', hpos: x, vpos: y });
const cable = (from, output, to, input) => ({ from: { id: from, jack: output, pin: 'out' }, to: { id: to, jack: input, pin: 'in' }, type: 'out-in', area: 'VOICE' });
await writeFile(resolve(root, 'examples/pulvis-demo.json'), JSON.stringify({ filename: 'pulvis-demo.json',
    modules: [module('GrainOsc',1,1,2,demoDefaults.get('GrainOsc')), module('GrainFreeze',2,27,2,demoDefaults.get('GrainFreeze')), module('Outs2',3,27,24,[0,0,0,1]), module('GrainSample',4,1,22,demoDefaults.get('GrainSample'))],
    cables: [cable(1,0,2,0),cable(2,0,3,0),cable(2,1,3,1)], stickers: [], textpad: 'EN: Grain Osc → Grain Freeze → Outs2. Record, Freeze, then Capture and choose Snapshot. Grain Sample stays an independent WAV source.\n中文：Grain Osc → Grain Freeze → Outs2。录入后冻结，再捕捉快照并选择“快照”。Grain Sample 始终是独立 WAV 声源。\nРусский: Grain Osc → Grain Freeze → Outs2. Запишите, остановите, сохраните снимок и выберите «Снимок». Grain Sample остаётся отдельным WAV-источником.' }, null, 2) + '\n');
await import('./build-runtime.mjs');
