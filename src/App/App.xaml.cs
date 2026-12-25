using System.Windows;

namespace PyloneerTeams;

public partial class App : Application
{
    protected override void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);
        if (Installation.IsInstalledExecutable && e.Args.Contains("--uninstall"))
        {
            try
            {
                if (MessageBox.Show("PYLONEER Teams를 제거할까요? 개인 데이터는 보관됩니다.",
                        "PYLONEER Teams", MessageBoxButton.YesNo, MessageBoxImage.Question) == MessageBoxResult.Yes)
                    Installation.Uninstall();
            }
            catch (Exception error)
            {
                MessageBox.Show(error.Message, "제거 오류", MessageBoxButton.OK, MessageBoxImage.Error);
            }
            Shutdown();
            return;
        }

        new MainWindow().Show();
    }
}
