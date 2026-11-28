namespace Sdayn.P00.EnvironmentSetup.Tests;

public class SetupCheckerTests
{
    private static readonly SetupChecker DotnetOnly =
        new([new Requirement(".NET SDK", new ToolVersion(10, 0, 100))]);

    [Fact]
    public void ParsesJavaVersionOutput()
    {
        Assert.Equal(new ToolVersion(25, 0, 5), ToolVersion.Parse("openjdk version \"25.0.5\" 2026-11-17"));
    }

    [Fact]
    public void ParsesVersionWithLeadingV()
    {
        Assert.Equal(new ToolVersion(2, 40, 3), ToolVersion.Parse("Docker Compose version v2.40.3"));
    }

    [Fact]
    public void FillsMissingPartsWithZero()
    {
        Assert.Equal(new ToolVersion(25, 0, 0), ToolVersion.Parse("25"));
    }

    [Fact]
    public void ReturnsEmptyWhenThereIsNoNumber()
    {
        Assert.Null(ToolVersion.Parse("command not found: dotnet"));
    }

    [Fact]
    public void ComparesNumbersNotText()
    {
        Assert.True(new ToolVersion(10, 0, 100).CompareTo(new ToolVersion(9, 0, 300)) > 0);
    }

    [Fact]
    public void ExactMinimumIsOk()
    {
        var results = DotnetOnly.Check(new Dictionary<string, string> { [".NET SDK"] = "10.0.100" });

        Assert.Equal(Status.Ok, results[0].Status);
    }

    [Fact]
    public void OlderVersionIsTooOld()
    {
        var results = DotnetOnly.Check(new Dictionary<string, string> { [".NET SDK"] = "9.0.300" });

        Assert.Equal(Status.TooOld, results[0].Status);
    }

    [Fact]
    public void ToolWithNoOutputIsMissing()
    {
        var results = DotnetOnly.Check(new Dictionary<string, string>());

        Assert.Equal(Status.Missing, results[0].Status);
        Assert.Null(results[0].Found);
    }
}
