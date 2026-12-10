using System.Diagnostics;
using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Windows;
using Microsoft.Web.WebView2.Core;

namespace KAKlaviatura;

public partial class MainWindow : Window
{
    // Virtual host: UI fayllari shu manzil orqali ochiladi (internetga chiqmaydi).
    private const string AppHost = "klaviatura.umaxmudov.uz";
    private readonly Bridge _bridge;

    public MainWindow()
    {
        InitializeComponent();
        _bridge = new Bridge(this);
        RestorePlacement();
        Closing += (_, _) => SavePlacement();
        Loaded += async (_, _) => await InitAsync();
    }

    // ---------------- Oyna o'lchami va joyi ----------------
    private void RestorePlacement()
    {
        WindowStartupLocation = WindowStartupLocation.Manual;
        var work = SystemParameters.WorkArea;
        var saved = Settings.Get("window");
        double l = 0, t = 0, w = 0, h = 0;
        bool max = true;
        var ci = CultureInfo.InvariantCulture;
        if (saved != null)
        {
            var p = saved.Split(';');
            if (p.Length == 5 &&
                double.TryParse(p[0], NumberStyles.Float, ci, out l) &&
                double.TryParse(p[1], NumberStyles.Float, ci, out t) &&
                double.TryParse(p[2], NumberStyles.Float, ci, out w) &&
                double.TryParse(p[3], NumberStyles.Float, ci, out h))
                max = p[4] == "1";
            else saved = null;
        }
        var vs = new Rect(SystemParameters.VirtualScreenLeft, SystemParameters.VirtualScreenTop,
            SystemParameters.VirtualScreenWidth, SystemParameters.VirtualScreenHeight);
        if (saved != null && w >= MinWidth && h >= MinHeight && vs.Contains(new Rect(l, t, w, h)))
        {
            Left = l; Top = t; Width = w; Height = h;
        }
        else
        {
            Width = Math.Min(1360, work.Width - 40);
            Height = Math.Min(860, work.Height - 40);
            Left = work.Left + (work.Width - Width) / 2;
            Top = work.Top + (work.Height - Height) / 2;
        }
        if (max || saved == null) WindowState = WindowState.Maximized;
    }

    private void SavePlacement()
    {
        try
        {
            var r = WindowState == WindowState.Normal ? new Rect(Left, Top, Width, Height) : RestoreBounds;
            var ci = CultureInfo.InvariantCulture;
            Settings.Set("window", string.Join(';', r.Left.ToString(ci), r.Top.ToString(ci), r.Width.ToString(ci), r.Height.ToString(ci),
                WindowState == WindowState.Maximized ? "1" : "0"));
        }
        catch { /* */ }
    }

    private async Task InitAsync()
    {
        try
        {
            var env = await CoreWebView2Environment.CreateAsync(null, Paths.WebViewData);
            await Web.EnsureCoreWebView2Async(env);
        }
        catch (WebView2RuntimeNotFoundException)
        {
            var res = MessageBox.Show(
                "Dastur ishlashi uchun Microsoft Edge WebView2 Runtime kerak.\n\nHozir yuklab olish sahifasini ochaymi?",
                "KA Klaviatura", MessageBoxButton.YesNo, MessageBoxImage.Warning);
            if (res == MessageBoxResult.Yes)
                Process.Start(new ProcessStartInfo("https://developer.microsoft.com/microsoft-edge/webview2/") { UseShellExecute = true });
            Close();
            return;
        }

        var core = Web.CoreWebView2;
        core.SetVirtualHostNameToFolderMapping(AppHost, Paths.WwwRoot, CoreWebView2HostResourceAccessKind.Allow);
        core.Settings.IsStatusBarEnabled = false;
        core.Settings.IsZoomControlEnabled = true;
        // F5, Ctrl+R, Ctrl+F kabi brauzer tugmalari mashqqa xalaqit bermasin
        core.Settings.AreBrowserAcceleratorKeysEnabled = false;
        core.Settings.IsPasswordAutosaveEnabled = false;
        core.Settings.IsGeneralAutofillEnabled = false;
#if DEBUG
        core.Settings.AreDevToolsEnabled = true;
#else
        core.Settings.AreDevToolsEnabled = false;
        core.Settings.AreDefaultContextMenusEnabled = false;
#endif

        core.WebMessageReceived += OnWebMessage;
        core.NewWindowRequested += (_, e) => { e.Handled = true; OpenExternal(e.Uri); };
        core.NavigationStarting += (_, e) =>
        {
            if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var u) && u.Host != AppHost)
            {
                e.Cancel = true;
                OpenExternal(e.Uri);
            }
        };
        core.NavigationCompleted += (_, _) => LoadingText.Visibility = Visibility.Collapsed;

        core.Navigate($"https://{AppHost}/index.html");
    }

    public static void OpenExternal(string url)
    {
        if (Uri.TryCreate(url, UriKind.Absolute, out var u) && (u.Scheme == "https" || u.Scheme == "http"))
        {
            try { Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true }); } catch { /* */ }
        }
    }

    private async void OnWebMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (!Uri.TryCreate(e.Source, UriKind.Absolute, out var src) || src.Host != AppHost) return;

        JsonNode? msg;
        try { msg = JsonNode.Parse(e.WebMessageAsJson); }
        catch { return; }
        var id = msg?["id"]?.GetValue<int>() ?? 0;
        var cmd = msg?["cmd"]?.GetValue<string>() ?? "";

        string reply;
        try
        {
            var result = await _bridge.HandleAsync(cmd, msg?["args"]);
            reply = JsonSerializer.Serialize(new { id, ok = true, result }, Bridge.Json);
        }
        catch (Exception ex)
        {
            Log.Write($"{cmd} failed: {ex}");
            reply = JsonSerializer.Serialize(new { id, ok = false, error = ex.Message }, Bridge.Json);
        }

        try { Web.CoreWebView2?.PostWebMessageAsJson(reply); }
        catch { /* oyna yopilgan bo'lishi mumkin */ }
    }
}
