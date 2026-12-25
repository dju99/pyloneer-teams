using PyloneerTeams;
using System.Diagnostics;

const string url = "http://127.0.0.1:5191";
var builder = WebApplication.CreateBuilder();
builder.WebHost.UseUrls(url).ConfigureKestrel(k => k.Limits.MaxRequestBodySize = 128 * 1024);
var app = builder.Build();
var root = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, ".."));
var agent = AgentRuntime.CreateDefault();
app.Use(async (ctx, next) => {
    if (ctx.Request.Host.Value != "127.0.0.1:5191") { ctx.Response.StatusCode = 403; return; }
    ctx.Response.Headers.CacheControl = "no-store";
    ctx.Response.Headers["X-Frame-Options"] = "DENY";
    await next();
});
app.MapGet("/", async () => {
    var html = await File.ReadAllTextAsync(Path.Combine(root, "App", "ui", "PYLONEER Teams.html"));
    return Results.Content(html.Insert(html.IndexOf('>') + 1, "<script defer src='/bridge.js'></script>"), "text/html; charset=utf-8");
});
app.MapGet("/Setup.html", () => Results.File(Path.Combine(root, "App", "ui", "Setup.html"), "text/html; charset=utf-8"));
app.MapGet("/PYLONEER Teams.html", () => Results.Redirect("/"));
app.MapGet("/bridge.js", async () => {
    var adapter = await File.ReadAllTextAsync(Path.Combine(root,"Preview","transport.js"));
    var bridge = await File.ReadAllTextAsync(Path.Combine(root,"App","ui","TeamsBridge.js"));
    return Results.Text("(() => {\n" + adapter + "\n" + bridge + "\n})();", "text/javascript");
});
app.MapPost("/reply", (HttpRequest req, Input input) => {
    if (req.Headers.Origin != url || input.command != "conversation.reply" ||
        input.message is null || input.personal is null || input.id is null) return Results.BadRequest();
    var reply = agent.Reply(new(input.message, input.personal.Value));
    return Results.Ok(new {input.id, reply.Text, reply.ShowSchedule});
});
await app.StartAsync();
if (!args.Contains("--headless"))
    Process.Start(new ProcessStartInfo(url) {UseShellExecute = true});
await app.WaitForShutdownAsync();

record Input(string? command, int? id, string? message, bool? personal);

