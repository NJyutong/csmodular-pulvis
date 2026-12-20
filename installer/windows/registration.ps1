param(
    [Parameter(Mandatory)][ValidateSet('check','validate','install','uninstall','rollback')][string]$Action,
    [Parameter(Mandatory)][string]$PluginDir,
    [string]$PayloadDir,
    [string]$DocumentsRoot,
    [string[]]$HostUninstallRoots,
    [string[]]$StartMenuRoots,
    [string[]]$KnownInstallBases
)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$moduleIds = @('GrainFreeze','GrainSample','GrainOsc')
$owned = @('_meta.json','README.md','README.zh-CN.md','README.ru.md','SOURCES.md','LICENSE',
    'assets/pulvis-icon.png','assets/pulvis-header-en.png','assets/pulvis-social-preview.png','runtime/PulvisRuntime.js',
    'assets/pulvis-header-zh-CN.png','assets/pulvis-header-ru.png','examples/pulvis-demo.json')
foreach ($id in $moduleIds) { $owned += @("modules/$id.js", "modules/$id.txt") }
$inventory = Join-Path $PluginDir '_pulvis-installed-sha256.json'
$journal = if ($PayloadDir) { Join-Path $PayloadDir 'pulvis-undo.xml' }
$script:hostUninstallRoots = if ($PSBoundParameters.ContainsKey('HostUninstallRoots')) { @($HostUninstallRoots) } else { $null }
$script:startMenuRoots = if ($PSBoundParameters.ContainsKey('StartMenuRoots')) { @($StartMenuRoots) } else { $null }
$script:knownInstallBases = if ($PSBoundParameters.ContainsKey('KnownInstallBases')) { @($KnownInstallBases) } else { @($env:LOCALAPPDATA, $env:ProgramFiles, ${env:ProgramFiles(x86)}) }
$script:installLog = Join-Path $(if ($env:LOCALAPPDATA) { $env:LOCALAPPDATA } else { [IO.Path]::GetTempPath() }) 'Pulvis\installer.log'

function Get-Sha256Hex([string]$Path) {
    $algorithm = [Security.Cryptography.SHA256]::Create()
    $stream = [IO.File]::OpenRead($Path)
    try {
        return [BitConverter]::ToString($algorithm.ComputeHash($stream)).Replace('-', '').ToLowerInvariant()
    } finally {
        $stream.Dispose()
        $algorithm.Dispose()
    }
}

function Write-InstallLog([string]$Message) {
    try {
        $parent = [IO.Path]::GetDirectoryName($script:installLog)
        if (![IO.Directory]::Exists($parent)) { [IO.Directory]::CreateDirectory($parent) | Out-Null }
        [IO.File]::AppendAllText($script:installLog, "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffK') $Message`r`n", $utf8)
    } catch { }
}

function Write-Atomic([string]$Path, [byte[]]$Bytes) {
    $parent = [IO.Path]::GetDirectoryName($Path)
    if (![IO.Directory]::Exists($parent)) { [IO.Directory]::CreateDirectory($parent) | Out-Null }
    $temp = "$Path.$([guid]::NewGuid()).tmp"
    try {
        [IO.File]::WriteAllBytes($temp, $Bytes)
        if ([IO.File]::Exists($Path)) { [IO.File]::Replace($temp, $Path, [System.Management.Automation.Language.NullString]::Value) }
        else { [IO.File]::Move($temp, $Path) }
    } finally { if ([IO.File]::Exists($temp)) { [IO.File]::Delete($temp) } }
}
function Restore-Files($Changes) {
    foreach ($entry in $Changes.Files.GetEnumerator()) {
        if ($null -eq $entry.Value) { [IO.File]::Delete($entry.Key) }
        else { Write-Atomic $entry.Key ([byte[]]$entry.Value) }
    }
    foreach ($dir in @($Changes.Directories | Sort-Object Length -Descending)) {
        if ([IO.Directory]::Exists($dir) -and ![IO.Directory]::GetFileSystemEntries($dir).Length) { [IO.Directory]::Delete($dir) }
    }
}
function Add-HostCandidate($Candidates, [string]$Path, [string]$Source) {
    if (!$Path) { return }
    try { $full = [IO.Path]::GetFullPath($Path.Trim().Trim('"')) } catch { return }
    $name = [IO.Path]::GetFileName($full)
    if ($name -notin @('app.exe','CsModular.exe')) { return }
    foreach ($candidate in $Candidates) {
        if ([string]::Equals($candidate.Path, $full, [StringComparison]::OrdinalIgnoreCase)) {
            if (($candidate.Source -split '; ') -notcontains $Source) { $candidate.Source += "; $Source" }
            return
        }
    }
    $Candidates.Add([pscustomobject]@{ Path = $full; Source = $Source })
}

function Get-DisplayIconExecutable([string]$DisplayIcon) {
    if (!$DisplayIcon) { return '' }
    $value = $DisplayIcon.Trim()
    if ($value -match '^"(?<path>[^"\r\n]+\.exe)"(?:,\s*-?\d+)?\s*$') { return $Matches.path }
    if ($value -match '^(?<path>.*?\.exe)(?:,\s*-?\d+)?\s*$') { return $Matches.path.Trim('"') }
    return ''
}

function Get-HostExecutables {
    $candidates = New-Object 'System.Collections.Generic.List[object]'
    $registryRoots = if ($null -ne $script:hostUninstallRoots) { $script:hostUninstallRoots } else { @(
        'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
        'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall',
        'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall'
    ) }
    foreach ($root in $registryRoots) {
        if (!(Test-Path -LiteralPath $root)) { continue }
        foreach ($key in (Get-ChildItem -LiteralPath $root -ErrorAction SilentlyContinue)) {
            $item = Get-ItemProperty -LiteralPath $key.PSPath -ErrorAction SilentlyContinue
            if ([string]$item.DisplayName -notmatch '(?i)^CsModular(?:\s|$)') { continue }
            if ($item.InstallLocation) {
                foreach ($name in @('app.exe','CsModular.exe')) {
                    Add-HostCandidate $candidates (Join-Path ([string]$item.InstallLocation) $name) "uninstall-registry:$root"
                }
            }
            $iconExe = Get-DisplayIconExecutable ([string]$item.DisplayIcon)
            Add-HostCandidate $candidates $iconExe "display-icon:$root"
        }
    }

    $shortcutRoots = if ($null -ne $script:startMenuRoots) { $script:startMenuRoots } else { @(
        [Environment]::GetFolderPath([Environment+SpecialFolder]::Programs),
        [Environment]::GetFolderPath([Environment+SpecialFolder]::CommonPrograms)
    ) }
    if ($shortcutRoots.Count) {
        try { $shell = New-Object -ComObject WScript.Shell } catch { $shell = $null }
        if ($shell) {
            foreach ($root in $shortcutRoots) {
                if (!$root -or !(Test-Path -LiteralPath $root)) { continue }
                foreach ($link in (Get-ChildItem -LiteralPath $root -Filter '*.lnk' -File -Recurse -ErrorAction SilentlyContinue)) {
                    if ($link.BaseName -notmatch '(?i)^CsModular(?:\s|$)') { continue }
                    try {
                        $target = [string]$shell.CreateShortcut($link.FullName).TargetPath
                        Add-HostCandidate $candidates $target "start-menu:$($link.FullName)"
                    } catch { }
                }
            }
        }
    }

    foreach ($base in $script:knownInstallBases) {
        if (!$base) { continue }
        foreach ($relative in @('Programs\CsModular\app.exe','Programs\CsModular\CsModular.exe','csmodular\app.exe','csmodular\CsModular.exe')) {
            Add-HostCandidate $candidates (Join-Path $base $relative) 'known-install-location'
        }
    }
    Write-InstallLog "Host probe candidates count=$($candidates.Count) registryRoots='$($registryRoots -join ';')' startMenuRoots='$($shortcutRoots -join ';')' knownInstallBases='$($script:knownInstallBases -join ';')'"
    foreach ($candidate in $candidates) {
        Write-InstallLog "Host candidate path='$($candidate.Path)' source='$($candidate.Source)'"
    }
    return @($candidates.ToArray())
}

function Convert-HostVersion([string]$Value) {
    $text = ([string]$Value).Trim()
    if ($text -notmatch '^\d+\.\d+\.\d+(?:\.\d+)?$') { return '' }
    $parsed = $null
    if ([version]::TryParse($text, [ref]$parsed) -and $parsed.Build -ge 0) { return $parsed.ToString(3) }
    return ''
}

function Get-InstalledHost {
    $found = @(Get-HostExecutables)
    $ordered = @($found | Where-Object { $_.Source -match '(^|; )start-menu:' }) +
        @($found | Where-Object { $_.Source -notmatch '(^|; )start-menu:' })
    foreach ($candidate in $ordered) {
        if (![IO.File]::Exists($candidate.Path)) {
            Write-InstallLog "Host candidate ignored path='$($candidate.Path)' source='$($candidate.Source)' reason='file-not-found'"
            continue
        }
        try { $info = (Get-Item -LiteralPath $candidate.Path).VersionInfo } catch { continue }
        if (![string]::Equals(([string]$info.ProductName).Trim(), 'csmodular', [StringComparison]::OrdinalIgnoreCase)) {
            Write-InstallLog "Host candidate rejected path='$($candidate.Path)' source='$($candidate.Source)' product='$($info.ProductName)' reason='product-identity-mismatch'"
            continue
        }
        $version = Convert-HostVersion ([string]$info.ProductVersion)
        if (!$version) { $version = Convert-HostVersion ([string]$info.FileVersion) }
        if (!$version) {
            Write-InstallLog "Host candidate rejected path='$($candidate.Path)' source='$($candidate.Source)' product='csmodular' reason='invalid-version'"
            continue
        }
        $installedHost = [pscustomobject]@{ Path = $candidate.Path; Version = $version; Source = $candidate.Source }
        Write-InstallLog "Host selected path='$($installedHost.Path)' version='$($installedHost.Version)' source='$($installedHost.Source)'"
        return $installedHost
    }
    Write-InstallLog 'Host not found: no registered or start-menu CsModular executable passed product identity and version checks.'
    return $null
}
function Get-RequiredHostVersion {
    $meta = Get-Content -LiteralPath (Join-Path $PayloadDir '_meta.json') -Encoding UTF8 -Raw | ConvertFrom-Json
    $required = [string]$meta.csmodularVersion
    if ($required -notmatch '^\d+\.\d+\.\d+$') { throw 'Missing CsModular version in Pulvis metadata.' }
    return $required
}
function Write-Compatibility([string]$Required, [string]$Detected, [string]$Kind) {
    $help = if ($Kind -eq 'plugin') { 'plugin' } else { 'host' }
    [IO.File]::WriteAllLines((Join-Path $PayloadDir 'host-compatibility.txt'), [string[]]@($Kind, $Required, $Detected, $help), $utf8)
}
function Check-HostVersion {
    $required = Get-RequiredHostVersion
    $installedHost = Get-InstalledHost
    $detected = if ($installedHost) { $installedHost.Version } else { '' }
    if ($detected -ceq $required) {
        if ($Action -eq 'check') { Write-Compatibility $required $detected 'ok' }
        return
    }
    if ($Action -eq 'check') {
        $kind = 'version'
        if (!$detected) { $kind = 'unknown' }
        else {
            $actual = $null; $needed = $null
            if ([version]::TryParse($detected,[ref]$actual) -and [version]::TryParse($required,[ref]$needed) -and $actual -gt $needed) { $kind = 'plugin' }
        }
        Write-Compatibility $required $detected $kind
        return
    }
    $isNewer = $false
    $actual = $null; $needed = $null
    if ($detected -and [version]::TryParse($detected,[ref]$actual) -and [version]::TryParse($required,[ref]$needed)) { $isNewer = $actual -gt $needed }
    $url = if ($isNewer) { 'https://github.com/NJyutong/csmodular-pulvis/releases' } else { 'https://github.com/gleb812/csmodular/releases' }
    if (!$detected) { throw "Could not read the installed CsModular version. Download CsModular ${required}: $url" }
    throw "This Pulvis build requires CsModular $required exactly. Detected $detected. Download the matching release: $url"
}
function Assert-Target {
    $documents = if ($DocumentsRoot) { $DocumentsRoot } else { [Environment]::GetFolderPath('MyDocuments') }
    $expected = [IO.Path]::GetFullPath((Join-Path $documents 'CsModular\libraries\pulvis')).TrimEnd('\')
    $actual = [IO.Path]::GetFullPath($PluginDir).TrimEnd('\')
    if (![string]::Equals($expected,$actual,[StringComparison]::OrdinalIgnoreCase)) {
        throw "Pulvis must be installed in the current user's Documents\CsModular\libraries\pulvis folder."
    }
}
function Verify-Payload {
    $manifestPath = Join-Path $PayloadDir '_manifest.sha256.json'
    if (![IO.File]::Exists($manifestPath)) { throw 'Integrity check failed: _manifest.sha256.json is missing.' }
    $manifest = Get-Content -LiteralPath $manifestPath -Encoding UTF8 -Raw | ConvertFrom-Json
    if ($manifest.algorithm -cne 'sha256' -or !$manifest.files) { throw 'Integrity check failed: invalid _manifest.sha256.json.' }
    $required = @('_index.json','_meta.json','modules/GrainFreeze.js','modules/GrainFreeze.txt','modules/GrainSample.js','modules/GrainSample.txt','modules/GrainOsc.js','modules/GrainOsc.txt','runtime/PulvisRuntime.js','csound/GrainCore.txt','examples/pulvis-demo.json')
    $sha = [Security.Cryptography.SHA256]::Create()
    try {
        foreach ($rel in $required) {
            if (!$manifest.files.PSObject.Properties[$rel]) { throw "Integrity check failed: $rel is missing from the manifest." }
        }
        foreach ($prop in $manifest.files.PSObject.Properties) {
            $rel = [string]$prop.Name
            if ([IO.Path]::IsPathRooted($rel) -or ($rel -split '[/\\]' -contains '..')) { throw 'Integrity check failed: invalid manifest path.' }
            if ([string]$prop.Value -notmatch '^[0-9a-fA-F]{64}$') { throw "Integrity check failed: invalid digest for $rel." }
            $candidate = Join-Path $PayloadDir ([IO.Path]::GetFileName($rel))
            if ([IO.File]::Exists($candidate)) {
                $actual = [BitConverter]::ToString($sha.ComputeHash([IO.File]::ReadAllBytes($candidate))).Replace('-','').ToLowerInvariant()
                if ($actual -cne ([string]$prop.Value).ToLowerInvariant()) { throw "Integrity check failed: $rel has been modified." }
            }
        }
    } finally { $sha.Dispose() }
}
function Module-Name($entry) { if ($entry -is [string]) { return $entry }; return [string]$entry.name }
function Ensure-Directory([string]$Dir, $Created) {
    if ([IO.Directory]::Exists($Dir)) { return }
    Ensure-Directory ([IO.Path]::GetDirectoryName($Dir)) $Created
    [void][IO.Directory]::CreateDirectory($Dir)
    $Created.Add($Dir)
}

Assert-Target
if ($Action -eq 'rollback') {
    if ($journal -and [IO.File]::Exists($journal)) { Restore-Files (Import-Clixml -LiteralPath $journal) }
    return
}
if ($Action -in @('check','install')) { Check-HostVersion }
if ($Action -eq 'check') { return }
if ($Action -eq 'validate') { return }

$indexPath = Join-Path $PluginDir '_index.json'
if ($Action -eq 'uninstall') {
    if (![IO.File]::Exists($inventory)) { return }
    $hashes = Get-Content -LiteralPath $inventory -Encoding UTF8 -Raw | ConvertFrom-Json
    $current = if ([IO.File]::Exists($indexPath)) { Get-Content -LiteralPath $indexPath -Encoding UTF8 -Raw | ConvertFrom-Json } else { [pscustomobject]@{modules=@()} }
    $others = @($current.modules | Where-Object { $moduleIds -cnotcontains (Module-Name $_) })
    if ($others.Count) { $current.modules = $others; Write-Atomic $indexPath $utf8.GetBytes((ConvertTo-Json $current -Depth 100)) }
    elseif ([IO.File]::Exists($indexPath)) { [IO.File]::Delete($indexPath) }
    foreach ($rel in $owned) {
        $file = Join-Path $PluginDir $rel
        $expected = [string]$hashes.PSObject.Properties[$rel].Value
        if ([IO.File]::Exists($file) -and $expected -and (Get-Sha256Hex $file) -ceq $expected) { [IO.File]::Delete($file) }
    }
    [IO.File]::Delete($inventory)
    foreach ($dir in @((Join-Path $PluginDir 'modules'),(Join-Path $PluginDir 'assets'),(Join-Path $PluginDir 'examples'),(Join-Path $PluginDir 'runtime'),$PluginDir)) {
        if ([IO.Directory]::Exists($dir) -and ![IO.Directory]::GetFileSystemEntries($dir).Length) { [IO.Directory]::Delete($dir) }
    }
    return
}

if ($Action -ne 'install') { throw "Unsupported installer action: $Action" }
Verify-Payload
$payloadIndex = Get-Content -LiteralPath (Join-Path $PayloadDir '_index.json') -Encoding UTF8 -Raw | ConvertFrom-Json
$current = if ([IO.File]::Exists($indexPath)) { Get-Content -LiteralPath $indexPath -Encoding UTF8 -Raw | ConvertFrom-Json } else { [pscustomobject]@{modules=@()} }
if ($current.modules -isnot [array]) { throw 'Invalid Pulvis module list.' }
$others = @($current.modules | Where-Object { $moduleIds -cnotcontains (Module-Name $_) })
$current.modules = $others + @($payloadIndex.modules)
$before = [ordered]@{}
$createdDirs = New-Object 'System.Collections.Generic.List[string]'
$changes = @{Files=$before; Directories=$createdDirs}
try {
    foreach ($rel in $owned) {
        $target = Join-Path $PluginDir $rel
        Ensure-Directory ([IO.Path]::GetDirectoryName($target)) $createdDirs
        $source = Join-Path $PayloadDir ([IO.Path]::GetFileName($rel))
        if (![IO.File]::Exists($source)) { throw "Required payload file is missing: $rel" }
        $before[$target] = if ([IO.File]::Exists($target)) { ,([IO.File]::ReadAllBytes($target)) } else { $null }
        Write-Atomic $target ([IO.File]::ReadAllBytes($source))
    }
    Ensure-Directory $PluginDir $createdDirs
    $before[$indexPath] = if ([IO.File]::Exists($indexPath)) { ,([IO.File]::ReadAllBytes($indexPath)) } else { $null }
    Write-Atomic $indexPath $utf8.GetBytes((ConvertTo-Json $current -Depth 100))
    $hashes = [ordered]@{}
    foreach ($rel in $owned) { $hashes[$rel] = Get-Sha256Hex (Join-Path $PluginDir $rel) }
    $before[$inventory] = if ([IO.File]::Exists($inventory)) { ,([IO.File]::ReadAllBytes($inventory)) } else { $null }
    Write-Atomic $inventory $utf8.GetBytes((ConvertTo-Json $hashes -Depth 10))
    if ($journal) { Export-Clixml -InputObject $changes -LiteralPath $journal -Depth 6 }
} catch {
    Restore-Files $changes
    throw
}
