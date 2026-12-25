using System.Diagnostics;
using System.IO;
using System.Text;

using Microsoft.Win32;

namespace PyloneerTeams;

internal static class Installation
{
    private const string Name = "PYLONEER Teams";
    private const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
    private const string UninstallKey = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\PYLONEER Teams";
    private static readonly string Local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
    private static readonly string DirectoryPath = Path.Combine(Local, "Programs", Name);
    internal static string Executable => Path.Combine(DirectoryPath, Name + ".exe");
    internal static string BrowserData => Path.Combine(Local, Name, "Browser");
    internal static bool IsInstalledExecutable =>
        string.Equals(Environment.ProcessPath, Executable, StringComparison.OrdinalIgnoreCase);

    private static string Shortcut(Environment.SpecialFolder folder) =>
        Path.Combine(Environment.GetFolderPath(folder), Name + ".lnk");

    internal static void Install(bool desktopShortcut, bool startup)
    {
        Directory.CreateDirectory(DirectoryPath);
        var stagingFile = Path.Combine(DirectoryPath, Guid.NewGuid() + ".tmp");
        try
        {
            File.Copy(Environment.ProcessPath!, stagingFile);
            File.Move(stagingFile, Executable, overwrite: true);
        }
        finally
        {
            File.Delete(stagingFile);
        }

        SaveShortcut(Shortcut(Environment.SpecialFolder.Programs));
        var desktop = Shortcut(Environment.SpecialFolder.DesktopDirectory);
        if (desktopShortcut)
            SaveShortcut(desktop);
        else
            File.Delete(desktop);

        using var run = Registry.CurrentUser.CreateSubKey(RunKey);
        if (startup)
            run.SetValue(Name, Quote(Executable));
        else
            run.DeleteValue(Name, throwOnMissingValue: false);

        using var uninstall = Registry.CurrentUser.CreateSubKey(UninstallKey);
        uninstall.SetValue("DisplayName", Name);
        uninstall.SetValue("DisplayVersion", "1.0.0");
        uninstall.SetValue("InstallLocation", DirectoryPath);
        uninstall.SetValue("DisplayIcon", Executable);
        uninstall.SetValue("UninstallString", Quote(Executable) + " --uninstall");
        uninstall.SetValue("NoModify", 1);
        uninstall.SetValue("NoRepair", 1);
    }

    internal static void Uninstall()
    {
        foreach (var process in Process.GetProcessesByName(Name))
        {
            using (process)
            {
                if (process.Id != Environment.ProcessId && !process.HasExited)
                    throw new InvalidOperationException("실행 중인 PYLONEER Teams 창을 모두 닫고 다시 제거해 주세요.");
            }
        }

        File.Delete(Shortcut(Environment.SpecialFolder.Programs));
        File.Delete(Shortcut(Environment.SpecialFolder.DesktopDirectory));
        using var run = Registry.CurrentUser.OpenSubKey(RunKey, writable: true);
        run?.DeleteValue(Name, throwOnMissingValue: false);
        Registry.CurrentUser.DeleteSubKeyTree(UninstallKey, throwOnMissingSubKey: false);

        // The executable is mapped into this process until shutdown.
        var file = Executable.Replace("'", "''");
        var directory = DirectoryPath.Replace("'", "''");
        var script = $"Wait-Process -Id {Environment.ProcessId} -ErrorAction SilentlyContinue\n"
            + $"Remove-Item -LiteralPath '{file}' -Force\n"
            + $"[IO.Directory]::Delete('{directory}', $false)";
        var encoded = Convert.ToBase64String(Encoding.Unicode.GetBytes(script));
        var powerShell = Path.Combine(Environment.SystemDirectory, "WindowsPowerShell", "v1.0", "powershell.exe");
        Process.Start(new ProcessStartInfo(powerShell, "-NoProfile -NonInteractive -EncodedCommand " + encoded)
        {
            UseShellExecute = false,
            CreateNoWindow = true
        });
    }

    private static void SaveShortcut(string path)
    {
        var type = Type.GetTypeFromProgID("WScript.Shell")
            ?? throw new InvalidOperationException("Windows 바로가기 기능을 사용할 수 없습니다.");
        dynamic shell = Activator.CreateInstance(type)!;
        dynamic shortcut = shell.CreateShortcut(path);
        shortcut.TargetPath = Executable;
        shortcut.WorkingDirectory = DirectoryPath;
        shortcut.Description = Name;
        shortcut.Save();
    }

    private static string Quote(string path) => "\"" + path + "\"";
}

