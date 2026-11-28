namespace Sdayn.P00.HowThisCourseWorks;

#region lesson
public sealed record Lesson(string Title, int Minutes)
{
    public string Title { get; } = Title ?? throw new ArgumentNullException(nameof(Title));

    public int Minutes { get; } = Minutes > 0
        ? Minutes
        : throw new ArgumentOutOfRangeException(nameof(Minutes), Minutes, "minutes must be positive");
}
#endregion
