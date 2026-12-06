; Inno Setup script for Humanaize 2.0 Agent (x86_64)
; SourceDir 指向專案根目錄（installer\windows 的上兩層）
; 版本號可由構建腳本覆蓋：ISCC /DAppVersion=2.3.14

#ifndef AppVersion
  #define AppVersion "2.6.5"
#endif

[Setup]
AppId={{HUMANAIZE2-X64-2024}}
AppName=Humanaize 2.0 Agent
AppVersion={#AppVersion}
AppVerName=Humanaize 2.0 Agent (x64) v{#AppVersion}
AppPublisher=Humanaize Project
AppPublisherURL=https://github.com/A113NWu/Humanaize2-Project
AppSupportURL=https://github.com/A113NWu/Humanaize2-Project/issues
AppUpdatesURL=https://github.com/A113NWu/Humanaize2-Project/releases
DefaultDirName={autopf}\Humanaize2-x64
DefaultGroupName=Humanaize 2.0 Agent
AllowNoIcons=yes
; 靜默升級時自動關閉運行中的舊版（自動更新走 /VERYSILENT）
CloseApplications=force
RestartApplications=no
; 靜默升級沿用上次選擇會導致新勾選的桌面捷徑不建立
UsePreviousTasks=no
; 所有 Source 路徑相對於專案根目錄
SourceDir=..\..\
OutputDir=installer\windows\output
OutputBaseFilename=Humanaize2-Setup-x86_64-v{#AppVersion}
Compression=lzma2
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
LicenseFile=docs\LICENSE
SetupIconFile=installer\windows\icon.ico
WizardStyle=modern

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "addtopath"; Description: "Add to PATH environment variable (use 'humanaize2' command anywhere)"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
; 主程式（PyInstaller --onefile，使用最新已驗證的 EXE）
Source: "installer_output\x86_64\Humanaize2.exe"; DestDir: "{app}"; Flags: ignoreversion
; MyGo 桌面端窗口（與網頁端 Dashboard 同界面，啟動時自動打開）
; CI 上若沒裝 Bun/Go 導致桌面端未構建，跳過該文件而不是讓整個安裝包編譯失敗
Source: "desktop\build\windows-amd64\Humanaize2-Desktop.exe"; DestDir: "{app}"; Flags: ignoreversion skipifsourcedoesntexist
; humanaize2 命令啟動腳本（讓用戶可在任意目錄使用 'humanaize2' 命令）
Source: "installer\windows\humanaize2.cmd"; DestDir: "{app}"; Flags: ignoreversion
; Skills 目錄（可寫，供運行時安裝/更新技能）
; 排除 mc-bot 本地依賴（node_modules 600+MB、ASR 模型、本地 vendor 均未入庫，
; 由 mc-bot 首次運行時自行 npm install / 下載）及運行日誌（會被運行中的
; bot.js 鎖定，曾導致靜默安裝中止回滾），保持安裝包體積合理。
; noregerror：個別文件被占用時跳過而非中止整個安裝。
; 只包含真正的技能目录；Tulpa-MCP-* 等第三方工具目录不随包分发
Source: "skills\*"; DestDir: "{app}\skills"; Excludes: "venv\*,mc-bot\node_modules\*,mc-bot\models\*,mc-bot\vendor\*,mc-bot\logs\*,Tulpa-MCP-*\*,qq-group-chat\state\*"; Flags: ignoreversion recursesubdirs createallsubdirs noregerror
; 配置與運行時資料
; data\ 內的運行時文件（memory.json、聊天記錄、情緒狀態等）是用戶數據，
; 既不隨包分發（Excludes 排除構建機上的殘留），也不覆蓋用戶已有文件
; （onlyifdoesntexist：只補缺失的種子文件，如 emotion_lexicon/personality/t2i_templates）。
Source: "config\version.json"; DestDir: "{app}\config"; Flags: ignoreversion
Source: "data\*"; DestDir: "{app}\data"; Excludes: "media\*,screenshots\*,uploads\*,logs\*,temp\*,ui_settings.json,memory.json,memory_db.json,chat_timeline.json,affect_state.json,causal_rules.json,experience_db.json,persona_self.json,self_goals.json,short_term_memory.json,user_habits.json,cmd_config.json,sensitive_words.txt,misskey_watch_state.json"; Flags: onlyifdoesntexist recursesubdirs createallsubdirs noregerror
; 網頁資源（虛擬攝像頭背景等，統一使用 Assets 目錄）
Source: "Assets\*"; DestDir: "{app}\Assets"; Flags: ignoreversion recursesubdirs createallsubdirs noregerror
; 文檔
Source: "docs\LICENSE"; DestDir: "{app}"; Flags: ignoreversion
Source: "docs\README.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\Humanaize 2.0 Agent (x64)"; Filename: "{app}\Humanaize2.exe"; WorkingDir: "{app}"
Name: "{group}\Uninstall Humanaize 2.0 Agent"; Filename: "{uninstallexe}"
Name: "{commondesktop}\Humanaize 2.0 Agent (x64)"; Filename: "{app}\Humanaize2.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\Humanaize2.exe"; Description: "{cm:LaunchProgram,Humanaize 2.0 Agent}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"

[Registry]
; 將安裝目錄加入系統 PATH（管理員安裝，使用 HKLM 讓所有用戶可用）
Root: HKLM; Subkey: "SYSTEM\CurrentControlSet\Control\Session Manager\Environment"; ValueType: expandsz; ValueName: "Path"; ValueData: "{olddata};{app}"; Check: NeedsAddPath('{app}') and IsAdminInstallMode; Tasks: addtopath
Root: HKLM; Subkey: "SYSTEM\CurrentControlSet\Control\Session Manager\Environment"; ValueType: expandsz; ValueName: "Path"; ValueData: "{app};{olddata}"; Check: NeedsAddPath('{app}') and not IsAdminInstallMode; Tasks: addtopath

[Code]
const
  HKLM_ENV_KEY = 'SYSTEM\CurrentControlSet\Control\Session Manager\Environment';
  HKCU_ENV_KEY = 'Environment';
  SMTO_ABORTIFHUNG = $0002;

function SendMessageTimeout(hWnd: Longint; Msg: Longint; wParam: Longint; lParam: Longint; fuFlags: UINT; uTimeout: UINT; var lpdwResult: DWORD): LongBool;
  external 'SendMessageTimeoutW@user32.dll stdcall';

// 判斷指定路徑是否已存在於 PATH 變數中（用於 [Registry] Check）
// Param 為安裝目錄的展開值（{app}）
function NeedsAddPath(Param: string): boolean;
var
  PathStr: string;
begin
  Result := True;
  if not RegQueryStringValue(HKEY_LOCAL_MACHINE, HKLM_ENV_KEY, 'Path', PathStr) then
  begin
    // HKLM 沒有 PATH，嘗試 HKCU
    if not RegQueryStringValue(HKEY_CURRENT_USER, HKCU_ENV_KEY, 'Path', PathStr) then
      Exit;
  end;
  // 檢查是否已包含（避免重複添加）
  if Pos(';' + Param + ';', ';' + PathStr + ';') > 0 then
    Result := False;
end;

// 從指定註冊表根鍵的 PATH 中移除指定路徑
procedure RemoveFromPathByKey(RootKey: Integer; SubKey: string; PathStr: string);
var
  s: string;
  p: Integer;
begin
  if not RegQueryStringValue(RootKey, SubKey, 'Path', s) then
    Exit;
  p := Pos(PathStr, s);
  if p > 0 then
  begin
    if p > 1 then
      Delete(s, p - 1, Length(PathStr) + 1)
    else
      Delete(s, p, Length(PathStr) + 1);
    while Pos(';;', s) > 0 do
      Delete(s, Pos(';;', s), 1);
    if s = '' then
      RegDeleteValue(RootKey, SubKey, 'Path')
    else
      RegWriteStringValue(RootKey, SubKey, 'Path', s);
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  AppPath: string;
  dwResult: DWORD;
begin
  if CurUninstallStep = usPostUninstall then
  begin
    AppPath := ExpandConstant('{app}');
    // 從 HKLM 和 HKCU 都嘗試移除（兼容不同安裝模式）
    RemoveFromPathByKey(HKEY_LOCAL_MACHINE, HKLM_ENV_KEY, AppPath);
    RemoveFromPathByKey(HKEY_CURRENT_USER, HKCU_ENV_KEY, AppPath);
    // 通知系統 PATH 已變更
    SendMessageTimeout($FFFF, $001A, 0, 0, SMTO_ABORTIFHUNG, 5000, dwResult);
  end;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  dwResult: DWORD;
begin
  // 安裝完成後廣播 WM_SETTINGCHANGE，讓新的 PATH 立即生效
  if (CurStep = ssPostInstall) and WizardIsTaskSelected('addtopath') then
  begin
    SendMessageTimeout($FFFF, $001A, 0, 0, SMTO_ABORTIFHUNG, 5000, dwResult);
  end;
end;
