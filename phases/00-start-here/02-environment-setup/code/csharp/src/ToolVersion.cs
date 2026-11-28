using System.Globalization;
using System.Text.RegularExpressions;

namespace Sdayn.P00.EnvironmentSetup;

public readonly partial record struct ToolVersion(int Major, int Minor, int Patch) : IComparable<ToolVersion>
{
    [GeneratedRegex(@"(\d+)(?:\.(\d+))?(?:\.(\d+))?")]
    private static partial Regex Number();

    #region parse
    public static ToolVersion? Parse(string? output)
    {
        if (output is null)
        {
            return null;
        }
        var match = Number().Match(output);
        if (!match.Success)
        {
            return null;
        }
        return new ToolVersion(Part(match, 1), Part(match, 2), Part(match, 3));
    }
    #endregion

    private static int Part(Match match, int group) =>
        match.Groups[group].Success ? int.Parse(match.Groups[group].Value, CultureInfo.InvariantCulture) : 0;

    #region compare
    public int CompareTo(ToolVersion other)
    {
        if (Major != other.Major)
        {
            return Major.CompareTo(other.Major);
        }
        if (Minor != other.Minor)
        {
            return Minor.CompareTo(other.Minor);
        }
        return Patch.CompareTo(other.Patch);
    }
    #endregion

    public static bool operator <(ToolVersion left, ToolVersion right) => left.CompareTo(right) < 0;
    public static bool operator >(ToolVersion left, ToolVersion right) => left.CompareTo(right) > 0;
    public static bool operator <=(ToolVersion left, ToolVersion right) => left.CompareTo(right) <= 0;
    public static bool operator >=(ToolVersion left, ToolVersion right) => left.CompareTo(right) >= 0;

    public override string ToString() => $"{Major}.{Minor}.{Patch}";
}
