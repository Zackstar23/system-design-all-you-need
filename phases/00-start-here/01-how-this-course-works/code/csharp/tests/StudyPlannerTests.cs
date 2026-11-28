namespace Sdayn.P00.HowThisCourseWorks.Tests;

public class StudyPlannerTests
{
    private static string[] Titles(StudyDay day) => [.. day.Lessons.Select(lesson => lesson.Title)];

    [Fact]
    public void EmptyListGivesNoDays()
    {
        Assert.Empty(new StudyPlanner(30).Plan([]));
    }

    [Fact]
    public void LessonsThatFitExactlyShareOneDay()
    {
        var days = new StudyPlanner(35).Plan([new Lesson("A", 15), new Lesson("B", 20)]);

        var day = Assert.Single(days);
        Assert.Equal(35, day.TotalMinutes);
    }

    [Fact]
    public void LessonThatOverflowsStartsNextDay()
    {
        var days = new StudyPlanner(30).Plan([new Lesson("A", 20), new Lesson("B", 20)]);

        Assert.Equal(2, days.Count);
        Assert.Equal(["A"], Titles(days[0]));
        Assert.Equal(["B"], Titles(days[1]));
        Assert.Equal(2, days[1].Number);
    }

    [Fact]
    public void LessonLongerThanBudgetGetsItsOwnDay()
    {
        var days = new StudyPlanner(30)
            .Plan([new Lesson("A", 10), new Lesson("Long", 45), new Lesson("B", 10)]);

        Assert.Equal([10, 45, 10], days.Select(day => day.TotalMinutes));
    }

    [Fact]
    public void KeepsRoadmapOrderInsteadOfPacking()
    {
        var days = new StudyPlanner(30)
            .Plan([new Lesson("A", 20), new Lesson("B", 20), new Lesson("C", 10)]);

        Assert.Equal(["A"], Titles(days[0]));
        Assert.Equal(["B", "C"], Titles(days[1]));
    }

    [Fact]
    public void RejectsNonPositiveDailyBudget()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new StudyPlanner(0));
    }

    [Fact]
    public void RejectsNonPositiveLessonMinutes()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new Lesson("A", -5));
    }
}
