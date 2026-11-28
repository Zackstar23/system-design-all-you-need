namespace Sdayn.P00.EnvironmentSetup;

public sealed record Requirement(string Tool, ToolVersion Minimum)
{
    public string Tool { get; } = Tool ?? throw new ArgumentNullException(nameof(Tool));
}
