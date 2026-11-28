namespace Sdayn.P00.EnvironmentSetup;

public enum Status
{
    Ok,
    TooOld,
    Missing,
}

public static class StatusExtensions
{
    public static string Label(this Status status) => status switch
    {
        Status.Ok => "OK",
        Status.TooOld => "TOO OLD",
        Status.Missing => "MISSING",
        _ => throw new ArgumentOutOfRangeException(nameof(status)),
    };
}
