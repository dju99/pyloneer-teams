using System.Text.Json;
using Microsoft.Web.WebView2.Core;

namespace PyloneerTeams;

internal sealed class TeamsBridge(string teamsUrl, AgentRuntime agent)
{
    internal void Receive(object? sender, CoreWebView2WebMessageReceivedEventArgs args)
    {
        if (sender is not CoreWebView2 core || args.Source != teamsUrl)
            return;

        using var message = JsonDocument.Parse(args.WebMessageAsJson);
        var data = message.RootElement;
        if (data.ValueKind != JsonValueKind.Object ||
            !data.TryGetProperty("command", out var command) || command.ValueKind != JsonValueKind.String ||
            command.GetString() != "conversation.reply" ||
            !data.TryGetProperty("id", out var id) || id.ValueKind != JsonValueKind.Number || !id.TryGetInt32(out var requestId) ||
            !data.TryGetProperty("message", out var body) || body.ValueKind != JsonValueKind.String ||
            !data.TryGetProperty("personal", out var personal) ||
            personal.ValueKind is not (JsonValueKind.True or JsonValueKind.False))
            return;

        var reply = agent.Reply(new(body.GetString()!, personal.GetBoolean()));
        core.PostWebMessageAsJson(JsonSerializer.Serialize(new
        {
            id = requestId,
            text = reply.Text,
            showSchedule = reply.ShowSchedule
        }));
    }
}

