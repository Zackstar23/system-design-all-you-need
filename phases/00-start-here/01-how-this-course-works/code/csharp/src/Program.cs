using Sdayn.P00.HowThisCourseWorks;

Lesson[] phaseZero =
[
    new("How this course works", 15),
    new("Environment setup", 20),
    new("UML class and sequence diagrams in 15 minutes", 15),
];

var planner = new StudyPlanner(35);
var days = planner.Plan(phaseZero);

Console.WriteLine($"Study plan: {phaseZero.Length} lessons, {planner.DailyMinutes} minutes a day");
foreach (var day in days)
{
    var titles = string.Join(", ", day.Lessons.Select(lesson => lesson.Title));
    Console.WriteLine($"Day {day.Number} ({day.TotalMinutes} min): {titles}");
}
Console.WriteLine($"Total: {days.Count} days, {days.Sum(day => day.TotalMinutes)} minutes");
