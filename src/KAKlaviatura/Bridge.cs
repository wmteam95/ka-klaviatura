using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Win32;

namespace KAKlaviatura;

/// <summary>WebView2 dagi JS dan kelgan buyruqlarni bajaradi.</summary>
public sealed class Bridge
{
    private readonly System.Windows.Window _owner;
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public Bridge(System.Windows.Window owner) => _owner = owner;

    public async Task<object?> HandleAsync(string cmd, JsonNode? a)
    {
        string S(string key) => a?[key]?.GetValue<string>() ?? throw new Exception($"'{key}' parametri kerak");

        switch (cmd)
        {
            case "appInfo":
                return new { version = UpdateService.CurrentVersion, dataDir = Paths.Data };

            case "loadData":
                return UserData.Load();

            case "saveData":
                UserData.Save(S("json"));
                return true;

            case "layouts":
                return KeyboardLayouts.Installed();

            case "checkUpdate":
                return await UpdateService.CheckAsync();

            case "installUpdate":
                await UpdateService.InstallAsync(S("url"), S("version"));
                return true;

            case "projects":
            {
                // Loyihalar ro'yxati saytdan olinadi (umaxmudov.uz/loyihalar)
                using var cts = new System.Threading.CancellationTokenSource(TimeSpan.FromSeconds(20));
                return await UpdateService.Http.GetStringAsync("https://umaxmudov.uz/api/portfolio", cts.Token);
            }

            case "openExternal":
            {
                var url = S("url");
                if (!Uri.TryCreate(url, UriKind.Absolute, out var u) || (u.Scheme != "https" && u.Scheme != "http"))
                    throw new Exception("Noto'g'ri havola");
                MainWindow.OpenExternal(u.AbsoluteUri);
                return true;
            }

            case "openLanguageSettings":
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("ms-settings:regionlanguage") { UseShellExecute = true });
                return true;

            case "exportData":
            {
                var dlg = new SaveFileDialog
                {
                    FileName = $"KA-Klaviatura-zaxira-{DateTime.Now:dd-MM-yyyy}.json",
                    Title = "Zaxira nusxani saqlash",
                    Filter = "JSON fayl|*.json",
                    InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                };
                if (dlg.ShowDialog(_owner) != true) return new { path = (string?)null };
                await File.WriteAllTextAsync(dlg.FileName, S("json"), new UTF8Encoding(false));
                return new { path = dlg.FileName };
            }

            case "importData":
            {
                var dlg = new OpenFileDialog { Title = "Zaxira nusxani tanlang", Filter = "JSON fayl|*.json" };
                if (dlg.ShowDialog(_owner) != true) return new { json = (string?)null };
                var text = await File.ReadAllTextAsync(dlg.FileName, Encoding.UTF8);
                JsonNode.Parse(text);
                return new { json = text };
            }

            default:
                throw new Exception("Noma'lum buyruq: " + cmd);
        }
    }
}

/// <summary>Windows'da o'rnatilgan klaviatura tartiblari (layout) ro'yxati.</summary>
public static class KeyboardLayouts
{
    [DllImport("user32.dll")]
    private static extern int GetKeyboardLayoutList(int nBuff, [Out] IntPtr[]? lpList);

    /// <summary>Har bir layout uchun til kodi (LANGID, masalan 041F — turk) va layout kodi (KLID yuqori qismi).</summary>
    public static object Installed()
    {
        var n = GetKeyboardLayoutList(0, null);
        var list = new IntPtr[Math.Max(n, 1)];
        n = GetKeyboardLayoutList(list.Length, list);
        var items = new List<object>();
        for (var i = 0; i < n; i++)
        {
            var v = (long)list[i];
            var lang = (int)(v & 0xFFFF);
            var device = (int)((v >> 16) & 0xFFFF);
            items.Add(new { lang = lang.ToString("X4"), device = device.ToString("X4") });
        }
        return items;
    }
}
