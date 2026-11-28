namespace Sdayn.P00.HowThisCourseWorks;

public sealed record StudyDay(int Number, IReadOnlyList<Lesson> Lessons)
{
    public int TotalMinutes => Lessons.Sum(lesson => lesson.Minutes);
}
