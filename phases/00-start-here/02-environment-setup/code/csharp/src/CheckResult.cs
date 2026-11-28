namespace Sdayn.P00.EnvironmentSetup;

public sealed record CheckResult(string Tool, ToolVersion Needs, ToolVersion? Found, Status Status);
