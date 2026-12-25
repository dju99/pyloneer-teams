using PyloneerTeams;

var runtime = AgentRuntime.CreateDefault();
Check(runtime.Reply(new("일정", false)).ShowSchedule, "The main agent links to the schedule demo.");
Check(!runtime.Reply(new("일정", true)).ShowSchedule, "A personal profile cannot use the built-in skill.");
Check(!runtime.Reply(new(" ", false)).ShowSchedule, "An empty request cannot run the skill.");
Check(!runtime.Reply(new(new string('x', 16_385), false)).ShowSchedule, "Oversized requests cannot run the skill.");
Check(!new AgentRuntime([]).Reply(new("일정", false)).ShowSchedule, "The runtime fails closed without a skill.");
var skill = new TestSkill();
var extended = new AgentRuntime([
    new(skill, request => request.Message.StartsWith("/test "), request => request.Message == "/test allowed"),
    new(new ScheduleDemoSkill(), _ => true, _ => true)
]);
Check(extended.Reply(new("/test allowed", false)).Text == "test result", "A registered skill is selected.");
Check(!extended.Reply(new("/test denied", false)).ShowSchedule, "Denied requests cannot fall through to another skill.");
Check(skill.Runs == 1, "Denied requests never execute the selected skill.");
Check(extended.Reply(new("일정", false)).ShowSchedule, "Unmatched requests use the registered fallback.");
Console.WriteLine("Agent runtime checks passed.");

static void Check(bool passed, string description)
{
    if (!passed)
        throw new InvalidOperationException(description);
}

internal sealed class TestSkill : IConversationSkill
{
    internal int Runs { get; private set; }

    public AgentReply Execute(ConversationRequest request)
    {
        Runs++;
        return new("test result");
    }
}
