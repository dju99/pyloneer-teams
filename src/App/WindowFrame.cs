using System.Runtime.InteropServices;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Interop;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;

namespace PyloneerTeams;

/// <summary>Windows 제목줄을 없애고 화면 속 앱 헤더가 그 역할을 하게 한다. 크기 조절, 그림자, 창 맞춤은 유지된다.</summary>
internal sealed class WindowFrame
{
    private const int TopGrip = 4; // 위쪽 가장자리에서 크기를 조절할 수 있도록 남기는 높이
    private static readonly Brush Dimmed = new SolidColorBrush(Color.FromRgb(0xB1, 0xB2, 0xBC)); // 흰색 위에 팝업 배경색이 덮인 색
    private readonly Window window;
    private readonly FrameworkElement content;

    internal WindowFrame(Window window, FrameworkElement content)
    {
        this.window = window;
        this.content = content;
        window.Background = Brushes.White;
        window.Content = new Grid { Children = { content } };
        window.SourceInitialized += (_, _) =>
        {
            var handle = new WindowInteropHelper(window).Handle;
            HwndSource.FromHwnd(handle)!.AddHook(Hook);
            SetWindowPos(handle, 0, 0, 0, 0, 0, 0x37); // 새 테두리 계산을 바로 적용
        };
        window.StateChanged += (_, _) => UpdateGrip();
        UpdateGrip();
    }

    internal void Connect(CoreWebView2 core, string url)
    {
        void SendState() => core.PostWebMessageAsJson(
            JsonSerializer.Serialize(new { maximized = window.WindowState == WindowState.Maximized }));

        window.StateChanged += (_, _) => SendState();
        core.WebMessageReceived += (_, args) =>
        {
            if (args.Source != url)
                return;
            using var message = JsonDocument.Parse(args.WebMessageAsJson);
            if (message.RootElement.ValueKind != JsonValueKind.Object ||
                !message.RootElement.TryGetProperty("command", out var command) ||
                command.ValueKind != JsonValueKind.String)
                return;
            switch (command.GetString())
            {
                case "window.ready":
                    SendState();
                    break;
                case "window.dim":
                    window.Background = Dimmed;
                    break;
                case "window.undim":
                    window.Background = Brushes.White;
                    break;
                case "window.minimize":
                    SystemCommands.MinimizeWindow(window);
                    break;
                case "window.maximize" when window.WindowState == WindowState.Maximized:
                    SystemCommands.RestoreWindow(window);
                    break;
                case "window.maximize":
                    SystemCommands.MaximizeWindow(window);
                    break;
                case "window.close":
                    // 메시지 처리 중에 WebView가 해제되지 않도록 처리가 끝난 뒤 닫는다.
                    window.Dispatcher.InvokeAsync(window.Close);
                    break;
            }
        };
    }

    private void UpdateGrip() =>
        content.Margin = new Thickness(0, window.WindowState == WindowState.Maximized ? 0 : TopGrip, 0, 0);

    private nint Hook(nint handle, int message, nint wParam, nint lParam, ref bool handled)
    {
        const int calculateSize = 0x83, hitTest = 0x84;
        if (message == calculateSize && wParam != 0)
        {
            // 좌우와 아래 테두리는 Windows 기본값을 쓰고 위쪽 제목줄 영역만 없앤다.
            var top = Marshal.ReadInt32(lParam, 4);
            DefWindowProc(handle, message, wParam, lParam);
            Marshal.WriteInt32(lParam, 4, top + (IsZoomed(handle) ? ResizeBorder(handle) : 0));
            handled = true;
            return 0;
        }

        if (message == hitTest && !IsZoomed(handle) && GetWindowRect(handle, out var bounds))
        {
            var x = (short)(lParam & 0xffff);
            var y = (short)((lParam >> 16) & 0xffff);
            if (y >= bounds.Top && y < bounds.Top + TopGrip * GetDpiForWindow(handle) / 96.0)
            {
                var corner = ResizeBorder(handle) * 2;
                handled = true;
                return x < bounds.Left + corner ? 13 : x >= bounds.Right - corner ? 14 : 12; // 왼쪽 위, 오른쪽 위, 위
            }
        }

        return 0;
    }

    private static int ResizeBorder(nint handle)
    {
        var dpi = GetDpiForWindow(handle);
        return GetSystemMetricsForDpi(33, dpi) + GetSystemMetricsForDpi(92, dpi); // SM_CYSIZEFRAME + SM_CXPADDEDBORDER
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct Bounds { public int Left, Top, Right, Bottom; }

    [DllImport("user32.dll", EntryPoint = "DefWindowProcW")]
    private static extern nint DefWindowProc(nint window, int message, nint wParam, nint lParam);
    [DllImport("user32.dll")]
    private static extern bool IsZoomed(nint window);
    [DllImport("user32.dll")]
    private static extern bool GetWindowRect(nint window, out Bounds bounds);
    [DllImport("user32.dll")]
    private static extern uint GetDpiForWindow(nint window);
    [DllImport("user32.dll")]
    private static extern int GetSystemMetricsForDpi(int index, uint dpi);
    [DllImport("user32.dll")]
    private static extern bool SetWindowPos(nint window, nint after, int x, int y, int width, int height, uint flags);
}
