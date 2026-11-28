using System.Globalization;

namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

public static class Money
{
    public static string Format(int cents) =>
        string.Create(CultureInfo.InvariantCulture, $"${cents / 100}.{cents % 100:D2}");
}
