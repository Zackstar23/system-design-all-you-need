namespace Sdayn.P00.EnvironmentSetup;

public sealed class SetupChecker(IEnumerable<Requirement> requirements)
{
    private readonly IReadOnlyList<Requirement> _requirements = [.. requirements];

    #region check
    public IReadOnlyList<CheckResult> Check(IReadOnlyDictionary<string, string> outputs)
    {
        ArgumentNullException.ThrowIfNull(outputs);

        var results = new List<CheckResult>();
        foreach (var requirement in _requirements)
        {
            var found = ToolVersion.Parse(outputs.GetValueOrDefault(requirement.Tool));
            Status status;
            if (found is null)
            {
                status = Status.Missing;
            }
            else if (found.Value.CompareTo(requirement.Minimum) < 0)
            {
                status = Status.TooOld;
            }
            else
            {
                status = Status.Ok;
            }
            results.Add(new CheckResult(requirement.Tool, requirement.Minimum, found, status));
        }
        return results;
    }
    #endregion
}
