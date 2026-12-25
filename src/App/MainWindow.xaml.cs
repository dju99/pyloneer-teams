using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Threading;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

namespace PyloneerTeams;

public partial class MainWindow : Window
{
    private const string Origin = "https://pyloneer-teams.local";
    private const string SetupUrl = Origin + "/setup";
    private const string TeamsUrl = Origin + "/teams";
    private readonly WebView2 browser = new();
    private readonly string? devUi = FindDevUi();
    private readonly bool installed;
    private readonly WindowFrame? frame;
    private bool complete;

    public MainWindow()
    {
        installed = devUi is not null || Installation.IsInstalledExecutable;
        InitializeComponent();
        Title = devUi is not null ? "PYLONEER Teams (개발)" : installed ? "PYLONEER Teams" : "PYLONEER Teams 설치";
        Width = installed ? 1320 : 842;
        Height = installed ? 850 : 580;
        MinWidth = 560;
        MinHeight = 520;
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        if (!installed)
        {
            // 설치 창은 Setup.html의 헤더를 제목줄로 쓴다.
            WindowStyle = WindowStyle.None;
            ResizeMode = ResizeMode.CanMinimize;
            SourceInitialized += (_, _) =>
            {
                var round = 2; // DWMWCP_ROUND: Windows 11 둥근 모서리와 그림자
                _ = DwmSetWindowAttribute(new WindowInteropHelper(this).Handle, 33, ref round, sizeof(int));
            };
        }
        if (installed)
            frame = new WindowFrame(this, browser);
        else
            Content = browser;
        Loaded += InitializeBrowser;
        Closed += (_, _) => browser.Dispose();
    }

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr window, int attribute, ref int value, int size);

    private async void InitializeBrowser(object sender, RoutedEventArgs args)
    {
        Loaded -= InitializeBrowser;
        try
        {
            var env = await CoreWebView2Environment.CreateAsync(userDataFolder: Installation.BrowserData + (devUi is null ? "" : "-dev"));
            await browser.EnsureCoreWebView2Async(env);
            var core = browser.CoreWebView2;
            core.Settings.AreDevToolsEnabled = devUi is not null;
            core.Settings.IsNonClientRegionSupportEnabled = true;
            core.NavigationStarting += (_, request) => request.Cancel = request.Uri != (installed ? TeamsUrl : SetupUrl);
            core.NewWindowRequested += (_, request) => request.Handled = true;
            core.AddWebResourceRequestedFilter(Origin + "/*", CoreWebView2WebResourceContext.All,
                CoreWebView2WebResourceRequestSourceKinds.All);
            core.WebResourceRequested += (_, request) =>
            {
                var resource = request.Request.Uri switch
                {
                    SetupUrl => "Setup.html",
                    TeamsUrl => "PYLONEER Teams.html",
                    _ => null
                };
                var stream = resource is null ? null : OpenResource(resource);
                request.Response = env.CreateWebResourceResponse(stream, stream is null ? 404 : 200,
                    stream is null ? "Not Found" : "OK", "Content-Type: text/html; charset=utf-8");
            };
            if (installed)
            {
                var teamsBridge = new TeamsBridge(TeamsUrl, AgentRuntime.CreateDefault());
                core.WebMessageReceived += teamsBridge.Receive;
                frame!.Connect(core, TeamsUrl);
                foreach (var name in new[] { "TeamsBridge.js", "WindowFrame.js" })
                {
                    using var script = new StreamReader(OpenResource(name)!);
                    await core.AddScriptToExecuteOnDocumentCreatedAsync(await script.ReadToEndAsync());
                }
            }
            else
            {
                core.WebMessageReceived += SetupMessage;
                await core.AddScriptToExecuteOnDocumentCreatedAsync(SetupBridge);
            }

            core.Navigate(installed ? TeamsUrl : SetupUrl);
            if (devUi is not null)
                ReloadOnSave(devUi, core);
        }
        catch (Exception error)
        {
            MessageBox.Show("Microsoft Edge WebView2 Runtime을 확인해 주세요.\n\n" + error.Message,
                Title, MessageBoxButton.OK, MessageBoxImage.Error);
            Close();
        }
    }

    // 개발 모드(dev.cmd)는 설치 없이 앱을 열고 화면 파일을 폴더에서 바로 읽는다. 배포 빌드에는 포함되지 않는다.
    private static string? FindDevUi()
    {
#if DEBUG
        var args = Environment.GetCommandLineArgs();
        var index = Array.IndexOf(args, "--dev");
        if (index >= 0 && index + 1 < args.Length)
            return Path.GetFullPath(args[index + 1]);
#endif
        return null;
    }

    private void ReloadOnSave(string folder, CoreWebView2 core)
    {
        // 저장 한 번에 이벤트가 여러 번 오므로 잠시 모았다가 한 번만 새로고침한다.
        var delay = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(300) };
        delay.Tick += (_, _) => { delay.Stop(); core.Reload(); };
        var watcher = new FileSystemWatcher(folder, "*.html") { EnableRaisingEvents = true };
        void Restart(object sender, FileSystemEventArgs args) =>
            Dispatcher.InvokeAsync(() => { delay.Stop(); delay.Start(); });
        watcher.Changed += Restart;
        watcher.Created += Restart;
        watcher.Renamed += Restart;
        Closed += (_, _) => { watcher.Dispose(); delay.Stop(); };
    }

    private Stream? OpenResource(string name) => devUi is null
        ? Assembly.GetExecutingAssembly().GetManifestResourceStream(name)
        : new MemoryStream(File.ReadAllBytes(Path.Combine(devUi, name)));

    private async void SetupMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs args)
    {
        if (args.Source != SetupUrl)
            return;

        using var message = JsonDocument.Parse(args.WebMessageAsJson);
        var data = message.RootElement;
        try
        {
            switch (data.GetProperty("command").GetString())
            {
                case "install" when !complete:
                    Installation.Install(data.GetProperty("shortcut").GetBoolean(), data.GetProperty("startup").GetBoolean());
                    complete = true;
                    await browser.ExecuteScriptAsync("nativeInstalled()");
                    break;
                case "finish" when complete:
                    if (data.GetProperty("launch").GetBoolean())
                        Process.Start(new ProcessStartInfo(Installation.Executable) { UseShellExecute = true });
                    Close();
                    break;
                case "close":
                    Close();
                    break;
            }
        }
        catch (Exception error)
        {
            MessageBox.Show(this, error.Message, Title, MessageBoxButton.OK, MessageBoxImage.Error);
            if (!complete)
                await browser.ExecuteScriptAsync("welcome()");
        }
    }

    private const string SetupBridge = """
        addEventListener('DOMContentLoaded', () => {
          document.documentElement.classList.add('native')
          const send = (command, options = {}) => chrome.webview.postMessage({command, ...options})
          const render = screenView
          screenView = (content, buttons) => {
            render(content, buttons)
            el('actions').querySelector('.note').textContent = ''
          }
          install = () => {
            launch = el('launch').checked
            const shortcut = el('shortcut').checked
            const startup = el('startup').checked
            phase = 1
            screenView('<h1>PYLONEER Teams 설치 중</h1><p>앱 파일과 설치 옵션을 적용하고 있습니다.</p>', '')
            send('install', {shortcut, startup})
          }
          window.nativeInstalled = () => complete()
          finish = () => send('finish', {launch: el('openApp').checked})
          cancel = () => {
            if (phase === 2) send('finish', {launch: false})
            if (phase === 0) el('confirmExit').showModal()
          }
          stopSetup = () => send('close')
          welcome()
        })
        """;
}

