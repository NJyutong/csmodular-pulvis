#ifndef AppVersion
  #error "AppVersion must be provided from the root package.json"
#endif
#ifndef CoreSha256
  #error "CoreSha256 must be provided by the Windows package script"
#endif
#ifndef TargetArch
  #define TargetArch "x64"
#endif
#if TargetArch == "arm64"
  #define AllowedArch "arm64"
#else
  #define AllowedArch "x64os"
#endif

[Setup]
AppId={{A6A0B1D3-574D-471F-A2A2-35AFD4258876}
AppName={cm:ProductName}
AppVersion={#AppVersion}
AppVerName={cm:ProductName} {#AppVersion}
AppPublisher=CsModular
DefaultDirName={code:GetDefaultPluginDir}
UsePreviousAppDir=no
DisableDirPage=yes
SetupMutex=PulvisInstallerOperation
UsePreviousLanguage=no
DisableProgramGroupPage=yes
DisableWelcomePage=no
UninstallDisplayName={cm:ProductName} {#AppVersion} - CsModular
UninstallDisplayIcon={app}\assets\pulvis-icon.png
PrivilegesRequired=lowest
ArchitecturesAllowed={#AllowedArch}
ArchitecturesInstallIn64BitMode={#AllowedArch}
OutputDir=.
OutputBaseFilename=Pulvis-{#AppVersion}-windows-{#TargetArch}
SetupIconFile=..\src-tauri\icons\icon.ico
WizardStyle=modern dynamic polar includetitlebar
WizardImageFile=wizard-image.png
WizardSmallImageFile=wizard-small.png
WizardImageFileDynamicDark=wizard-image.png
WizardSmallImageFileDynamicDark=wizard-small.png
ShowLanguageDialog=no
LanguageDetectionMethod=uilanguage
Compression=lzma2/ultra64
SolidCompression=yes
Uninstallable=yes
UninstallFilesDir={localappdata}\Pulvis\Uninstaller

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "chinesesimp"; MessagesFile: "compiler:Languages\ChineseSimplified.isl"
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"

[CustomMessages]
english.ProductName=Pulvis
english.WelcomeTitle=Pulvis for CsModular
english.WelcomeText=Install Pulvis for CsModular 0.2.2. Pulvis Grain Freeze, Pulvis Grain Sample, and Pulvis Grain Osc include the Csound engine in their module files.%n%nPulvis {#AppVersion} installs in your Documents\CsModular\libraries folder.
english.SelectDirTitle=Install for the current user
english.SelectDirText=Pulvis {#AppVersion} will be installed in your Documents\CsModular\libraries folder.
english.WriteFailed=Could not update the selected library. Close CsModular and check the folder permissions and free disk space.
english.InvalidTarget=Pulvis must be installed in the current user's Documents\CsModular\libraries\pulvis folder.
english.HostVersionMismatch=This Pulvis build requires CsModular %1 exactly. Detected version: %2. Download CsModular %1 or choose a Pulvis build for the detected host.
english.HostVersionUnknown=Could not read the installed CsModular version. Install CsModular %1, then run the Pulvis installer again.
english.DownloadHost=Download CsModular
english.DownloadPlugin=Download Pulvis
english.PluginVersionMismatch=Detected CsModular %2. This Pulvis build was made for %1. Download the Pulvis build for your host version.
english.CloseInstaller=Close
english.ReadyTitle=Ready to install Pulvis
english.FinishedTitle=Pulvis is ready
english.FinishedText=The Pulvis panel and module-menu runtime is installed in your user library. Restart CsModular to load it. Grain Sample WAV import is still pending.

chinesesimp.ProductName=微粒
chinesesimp.WelcomeTitle=为 CsModular 安装微粒
chinesesimp.WelcomeText=为 CsModular 0.2.2 安装微粒。微粒 · 颗粒冻结、微粒 · 颗粒采样和微粒 · 颗粒振荡器的模块文件包含 Csound 引擎。%n%n微粒 {#AppVersion} 将安装到当前用户的“文档\CsModular\libraries”目录。
chinesesimp.SelectDirTitle=为当前用户安装
chinesesimp.SelectDirText=微粒 {#AppVersion} 将安装到当前用户的“文档\CsModular\libraries”目录。
chinesesimp.WriteFailed=无法更新所选模块库。请关闭 CsModular，检查目录写入权限和可用磁盘空间。
chinesesimp.InvalidTarget=Pulvis 必须安装到当前用户的“文档\CsModular\libraries\pulvis”目录。
chinesesimp.HostVersionMismatch=此 Pulvis 构建仅支持 CsModular %1。检测到的版本：%2。请下载 CsModular %1，或下载适配当前宿主版本的 Pulvis。
chinesesimp.HostVersionUnknown=无法读取已安装的 CsModular 版本。请先安装 CsModular %1，再重新运行 Pulvis 安装器。
chinesesimp.DownloadHost=下载 CsModular
chinesesimp.DownloadPlugin=下载 Pulvis
chinesesimp.PluginVersionMismatch=检测到 CsModular %2。当前 Pulvis 构建适用于 %1。请下载与你的宿主版本匹配的 Pulvis。
chinesesimp.CloseInstaller=关闭
chinesesimp.ReadyTitle=准备安装微粒
chinesesimp.FinishedTitle=微粒已就绪
chinesesimp.FinishedText=Pulvis 面板和模块菜单运行时已安装到当前用户的模块库。请重新启动 CsModular 加载界面。Grain Sample WAV 导入仍待完成。

russian.ProductName=Пульвис
russian.WelcomeTitle=Установка Пульвиса для CsModular
russian.WelcomeText=Установите Пульвис для CsModular 0.2.2. Файлы модулей «Гранулярная заморозка», «Гранулярный сэмпл» и «Гранулярный осциллятор» содержат Csound-движок.%n%nПульвис {#AppVersion} будет установлен в папку Documents\CsModular\libraries текущего пользователя.
russian.SelectDirTitle=Установка для текущего пользователя
russian.SelectDirText=Пульвис {#AppVersion} будет установлен в папку Documents\CsModular\libraries текущего пользователя.
russian.WriteFailed=Не удалось обновить выбранную библиотеку. Закройте CsModular и проверьте права на запись и свободное место.
russian.InvalidTarget=Пульвис должен быть установлен в Documents\CsModular\libraries\pulvis текущего пользователя.
russian.HostVersionMismatch=Эта сборка Pulvis поддерживает только CsModular %1. Обнаружена версия %2. Скачайте CsModular %1 или сборку Pulvis для обнаруженного хоста.
russian.HostVersionUnknown=Не удалось определить версию установленного CsModular. Установите CsModular %1 и запустите установщик Pulvis снова.
russian.DownloadHost=Скачать CsModular
russian.DownloadPlugin=Скачать Pulvis
russian.PluginVersionMismatch=Обнаружен CsModular %2. Эта сборка Pulvis предназначена для %1. Скачайте Pulvis для своей версии хоста.
russian.CloseInstaller=Закрыть
russian.ReadyTitle=Готово к установке Пульвиса
russian.FinishedTitle=Пульвис готов
russian.FinishedText=Интерфейс и меню Pulvis установлены в библиотеку пользователя. Перезапустите CsModular, чтобы загрузить их. Импорт WAV в Grain Sample ещё не завершён.

[Messages]
english.WelcomeLabel1=Pulvis for CsModular
english.WelcomeLabel2=Install Pulvis for CsModular 0.2.2. Its module files include the Csound engine.%n%nPulvis {#AppVersion} installs in your Documents\CsModular\libraries folder.
english.SelectDirLabel3=Install for the current user
english.SelectDirDesc=Pulvis installs in your Documents\CsModular\libraries folder.
english.ReadyLabel1=Ready to install Pulvis
english.FinishedHeadingLabel=Development build installed
english.FinishedLabel=Restart CsModular to load the Pulvis panel and module-menu runtime. Grain Sample WAV import is still pending.
chinesesimp.WelcomeLabel1=为 CsModular 安装微粒
chinesesimp.WelcomeLabel2=为 CsModular 0.2.2 安装微粒。模块文件包含 Csound 引擎。%n%n微粒 {#AppVersion} 将安装到当前用户的“文档\CsModular\libraries”目录。
chinesesimp.SelectDirLabel3=为当前用户安装
chinesesimp.SelectDirDesc=微粒将安装到当前用户的“文档\CsModular\libraries”目录。
chinesesimp.ReadyLabel1=准备安装微粒
chinesesimp.FinishedHeadingLabel=开发验收版本已安装
chinesesimp.FinishedLabel=请重新启动 CsModular 加载 Pulvis 面板和模块菜单。Grain Sample WAV 导入仍待完成。
russian.WelcomeLabel1=Установка Пульвиса для CsModular
russian.WelcomeLabel2=Установите Пульвис для CsModular 0.2.2. Файлы модулей содержат Csound-движок.%n%nПульвис {#AppVersion} будет установлен в папку Documents\CsModular\libraries текущего пользователя.
russian.SelectDirLabel3=Установка для текущего пользователя
russian.SelectDirDesc=Пульвис будет установлен в папку Documents\CsModular\libraries текущего пользователя.
russian.ReadyLabel1=Готово к установке Пульвиса
russian.FinishedHeadingLabel=Установлена сборка для проверки
russian.FinishedLabel=Перезапустите CsModular, чтобы загрузить интерфейс и меню Pulvis. Импорт WAV в Grain Sample ещё не завершён.

[Files]
Source: "..\..\modules\GrainFreeze.js"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\modules\GrainFreeze.txt"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\modules\GrainSample.js"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\modules\GrainSample.txt"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\modules\GrainOsc.js"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\modules\GrainOsc.txt"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\_index.json"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\_meta.json"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\README.md"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\README.zh-CN.md"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\README.ru.md"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\SOURCES.md"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\_manifest.sha256.json"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\LICENSE"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\assets\pulvis-icon.png"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\assets\pulvis-header-en.png"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\assets\pulvis-social-preview.png"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\assets\pulvis-header-zh-CN.png"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\assets\pulvis-header-ru.png"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\examples\pulvis-demo.json"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\csound\GrainCore.txt"; DestDir: "{tmp}"; Flags: dontcopy
Source: "..\..\runtime\PulvisRuntime.js"; DestDir: "{tmp}"; Flags: dontcopy
Source: "registration.ps1"; DestDir: "{localappdata}\Pulvis"; Flags: ignoreversion

[UninstallDelete]
Type: dirifempty; Name: "{app}\modules"
Type: dirifempty; Name: "{app}\assets"
Type: dirifempty; Name: "{app}\examples"
Type: dirifempty; Name: "{app}\runtime"
Type: files; Name: "{app}\_pulvis-library-registration-before-install"
Type: dirifempty; Name: "{app}"
Type: dirifempty; Name: "{localappdata}\Pulvis\Uninstaller"
Type: dirifempty; Name: "{localappdata}\Pulvis"
[Code]
var
  Prepared: Boolean;
  HostHelpTarget: string;

function GetDefaultPluginDir(Param: string): string;
begin
  Result := AddBackslash(ExpandConstant('{userdocs}')) + 'CsModular\libraries\pulvis';
end;

function IsSupportedPluginTarget(TargetDir: string): Boolean;
var
  Expected, Actual: string;
begin
  Expected := RemoveBackslashUnlessRoot(GetDefaultPluginDir(''));
  Actual := RemoveBackslashUnlessRoot(ExpandConstant(TargetDir));
  Result := CompareText(Expected, Actual) = 0;
end;

procedure UpdateRegistration(Action, AppDir, Script, Payload: string);
var
  Code: Integer;
  Args: string;
begin
  if CompareText(GetSHA256OfFile(Script), '{#GetSHA256OfFile(SourcePath + "registration.ps1")}') <> 0 then
    RaiseException('Pulvis installer helper checksum mismatch.');
  Args := '-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "' + Script + '" -Action ' + Action +
    ' -PluginDir "' + AppDir + '"';
  if Payload <> '' then Args := Args + ' -PayloadDir "' + Payload + '"';
  if not Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'), Args, '', SW_HIDE,
    ewWaitUntilTerminated, Code) or (Code <> 0) then RaiseException(CustomMessage('WriteFailed'));
end;

procedure CheckHostVersion(AppDir: string);
var
  Script, TempDir: string;
  Status: TArrayOfString;
begin
  HostHelpTarget := '';
  TempDir := ExpandConstant('{tmp}');
  Script := AddBackslash(TempDir) + 'registration.ps1';
  if not FileExists(Script) then ExtractTemporaryFile('registration.ps1');
  if not FileExists(AddBackslash(TempDir) + '_meta.json') then ExtractTemporaryFile('_meta.json');
  UpdateRegistration('check', AppDir, Script, TempDir);
  if not LoadStringsFromFile(AddBackslash(TempDir) + 'host-compatibility.txt', Status) then
    RaiseException(CustomMessage('WriteFailed'));
  if GetArrayLength(Status) < 2 then RaiseException(CustomMessage('WriteFailed'));
  if Status[0] = 'ok' then Exit;
  if GetArrayLength(Status) >= 4 then HostHelpTarget := Status[3];
  if Status[0] = 'unknown' then
    RaiseException(FmtMessage(CustomMessage('HostVersionUnknown'), [Status[1]]));
  if HostHelpTarget = 'plugin' then
    RaiseException(FmtMessage(CustomMessage('PluginVersionMismatch'), [Status[1], Status[2]]));
  RaiseException(FmtMessage(CustomMessage('HostVersionMismatch'), [Status[1], Status[2]]));
end;

procedure ShowHostVersionError(Message: string);
var
  LabelText, Url: string;
  Code: Integer;
begin
  if HostHelpTarget = 'plugin' then begin
    LabelText := CustomMessage('DownloadPlugin');
    Url := 'https://github.com/NJyutong/csmodular-pulvis/releases';
  end else begin
    LabelText := CustomMessage('DownloadHost');
    Url := 'https://github.com/gleb812/csmodular/releases';
  end;
  if SuppressibleTaskDialogMsgBox('', Message, mbError, MB_YESNO, [LabelText, CustomMessage('CloseInstaller')], 0, IDNO) = IDYES then
    ShellExec('open', Url, '', '', SW_SHOWNORMAL, ewNoWait, Code);
end;

function PrepareToInstall(var NeedsRestart: Boolean): string;
var
  AppDir, Script: string;
begin
  Result := '';
  AppDir := ExpandConstant('{app}');
  try
    if not IsSupportedPluginTarget(AppDir) then RaiseException(CustomMessage('InvalidTarget'));
    CheckHostVersion(AppDir);
    ExtractTemporaryFile('GrainFreeze.js');
    ExtractTemporaryFile('GrainFreeze.txt');
    ExtractTemporaryFile('GrainSample.js');
    ExtractTemporaryFile('GrainSample.txt');
    ExtractTemporaryFile('GrainOsc.js');
    ExtractTemporaryFile('GrainOsc.txt');
    ExtractTemporaryFile('_index.json');
    ExtractTemporaryFile('_meta.json');
    ExtractTemporaryFile('README.md');
    ExtractTemporaryFile('README.zh-CN.md');
    ExtractTemporaryFile('README.ru.md');
    ExtractTemporaryFile('SOURCES.md');
    ExtractTemporaryFile('_manifest.sha256.json');
    ExtractTemporaryFile('LICENSE');
    ExtractTemporaryFile('pulvis-icon.png');
    ExtractTemporaryFile('pulvis-header-en.png');
    ExtractTemporaryFile('pulvis-social-preview.png');
    ExtractTemporaryFile('pulvis-header-zh-CN.png');
    ExtractTemporaryFile('pulvis-header-ru.png');
    ExtractTemporaryFile('pulvis-demo.json');
    ExtractTemporaryFile('GrainCore.txt');
    ExtractTemporaryFile('PulvisRuntime.js');
    Script := AddBackslash(ExpandConstant('{tmp}')) + 'registration.ps1';
    UpdateRegistration('validate', AppDir, Script, '');
    UpdateRegistration('install', AppDir, Script, ExpandConstant('{tmp}'));
    Prepared := True;
  except
    Result := GetExceptionMessage;
    if HostHelpTarget <> '' then ShowHostVersionError(Result)
    else MsgBox(Result, mbError, MB_OK);
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssDone then Prepared := False;
end;

procedure DeinitializeSetup;
begin
  if Prepared then
    UpdateRegistration('rollback', ExpandConstant('{app}'), ExpandConstant('{tmp}\registration.ps1'), ExpandConstant('{tmp}'));
end;

function UninstallCheck: Boolean;
begin
  Result := False;
  try
    UpdateRegistration('validate', ExpandConstant('{app}'), AddBackslash(ExpandConstant('{localappdata}\Pulvis')) + 'registration.ps1', '');
    Result := True;
  except
    if not UninstallSilent then MsgBox(GetExceptionMessage, mbError, MB_OK);
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usUninstall then
    UpdateRegistration('uninstall', ExpandConstant('{app}'), AddBackslash(ExpandConstant('{localappdata}\Pulvis')) + 'registration.ps1', '');
end;
