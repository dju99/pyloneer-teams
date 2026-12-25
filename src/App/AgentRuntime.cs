namespace PyloneerTeams;

internal sealed record ConversationRequest(string Message, bool IsPersonalAgent);
internal sealed record AgentReply(string Text, bool ShowSchedule = false);

internal interface IConversationSkill
{
    AgentReply Execute(ConversationRequest request);
}

internal sealed record SkillRegistration(
    IConversationSkill Skill,
    Func<ConversationRequest, bool> Matches,
    Func<ConversationRequest, bool> IsAllowed);

internal sealed class AgentRuntime
{
    private readonly SkillRegistration[] skills;

    internal AgentRuntime(IEnumerable<SkillRegistration> skills)
    {
        this.skills = skills.ToArray();
    }

    internal static AgentRuntime CreateDefault() => new([
        new(new ScheduleDemoSkill(), Matches: _ => true, IsAllowed: request => !request.IsPersonalAgent)
    ]);

    internal AgentReply Reply(ConversationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Message) || request.Message.Length > 16_384)
            return new("메시지를 확인해 주세요.");

        if (request.IsPersonalAgent)
            return new("요청을 받았어요. 이 시안에서는 실제 작업을 실행하지 않습니다.");

        var registration = skills.FirstOrDefault(skill => skill.Matches(request));
        if (registration is null || !registration.IsAllowed(request))
            return new("이 작업을 실행할 수 없어요.");

        return registration.Skill.Execute(request);
    }
}

internal sealed class ScheduleDemoSkill : IConversationSkill
{

    public AgentReply Execute(ConversationRequest request) =>
        new("현재 시안에서는 디자인 리뷰 일정 조율을 체험할 수 있어요.", ShowSchedule: true);
}


