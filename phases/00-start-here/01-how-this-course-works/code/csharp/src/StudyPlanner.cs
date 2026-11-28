namespace Sdayn.P00.HowThisCourseWorks;

public sealed class StudyPlanner
{
    public StudyPlanner(int dailyMinutes)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(dailyMinutes);
        DailyMinutes = dailyMinutes;
    }

    public int DailyMinutes { get; }

    #region plan
    public IReadOnlyList<StudyDay> Plan(IEnumerable<Lesson> lessons)
    {
        ArgumentNullException.ThrowIfNull(lessons);

        var days = new List<StudyDay>();
        var today = new List<Lesson>();
        var usedToday = 0;

        foreach (var lesson in lessons)
        {
            var overflows = usedToday + lesson.Minutes > DailyMinutes;
            if (overflows && today.Count > 0)
            {
                days.Add(new StudyDay(days.Count + 1, today));
                today = [];
                usedToday = 0;
            }
            today.Add(lesson);
            usedToday += lesson.Minutes;
        }
        if (today.Count > 0)
        {
            days.Add(new StudyDay(days.Count + 1, today));
        }
        return days;
    }
    #endregion
}
