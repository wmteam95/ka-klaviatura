; KA Klaviatura — Windows installer (Inno Setup 6)
; GitHub Actions: iscc /DAppVersion=1.2.3 installer\KAKlaviatura.iss

#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif

[Setup]
AppId={{6A1F3C2E-7B4D-4E8A-9C51-2D0F8B7E4A13}
AppName=KA Klaviatura
AppVersion={#AppVersion}
AppVerName=KA Klaviatura {#AppVersion}
AppPublisher=Kompyuter Akademiyasi (umaxmudov.uz)
AppPublisherURL=https://github.com/wmteam95/ka-klaviatura
AppSupportURL=https://umaxmudov.uz
DefaultDirName={autopf}\KA Klaviatura
DisableProgramGroupPage=yes
OutputDir=..\out
OutputBaseFilename=KA-Klaviatura-Setup-{#AppVersion}
SetupIconFile=..\src\KAKlaviatura\app.ico
UninstallDisplayIcon={app}\KAKlaviatura.exe
UninstallDisplayName=KA Klaviatura
CloseApplications=yes
RestartApplications=no
Compression=lzma2/max
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
WizardStyle=modern
MinVersion=10.0.17763

[Languages]
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\publish\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\KA Klaviatura"; Filename: "{app}\KAKlaviatura.exe"
Name: "{autodesktop}\KA Klaviatura"; Filename: "{app}\KAKlaviatura.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\KAKlaviatura.exe"; Description: "{cm:LaunchProgram,KA Klaviatura}"; Flags: nowait postinstall skipifsilent
; Dastur ichidan yangilanganda (jim rejim) dasturni qayta ochish
Filename: "{app}\KAKlaviatura.exe"; Flags: nowait postinstall skipifnotsilent runasoriginaluser

; Foydalanuvchi ma'lumotlari (%LocalAppData%\KAKlaviatura) o'chirilmaydi — qayta o'rnatilganda natijalar saqlanib qoladi.
