using Sdayn.P00.EnvironmentSetup;

var checker = new SetupChecker(
[
    new Requirement("JDK", new ToolVersion(25, 0, 0)),
    new Requirement(".NET SDK", new ToolVersion(10, 0, 100)),
    new Requirement("Docker Compose", new ToolVersion(2, 20, 0)),
    new Requirement("Node.js", new ToolVersion(20, 0, 0)),
]);

// What each tool printed on a sample machine. Docker isn't installed, so it printed nothing.
var outputs = new Dictionary<string, string>
{
    ["JDK"] = "openjdk version \"25.0.5\" 2026-11-17",
    [".NET SDK"] = "9.0.300",
    ["Node.js"] = "v24.13.0",
};

var results = checker.Check(outputs);

Console.WriteLine($"{"Tool",-16}{"Found",-10}{"Needs",-10}Result");
foreach (var result in results)
{
    var found = result.Found?.ToString() ?? "-";
    Console.WriteLine($"{result.Tool,-16}{found,-10}{result.Needs,-10}{result.Status.Label()}");
}
var ready = results.Count(r => r.Status == Status.Ok);
Console.WriteLine($"{ready} of {results.Count} tools ready");
