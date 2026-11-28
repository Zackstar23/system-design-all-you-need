namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

#region menuItem
public sealed record MenuItem(string Name, int PriceCents)
{
    public string Name { get; } = Name ?? throw new ArgumentNullException(nameof(Name));

    public int PriceCents { get; } = PriceCents > 0
        ? PriceCents
        : throw new ArgumentOutOfRangeException(nameof(PriceCents), PriceCents, "price must be positive");
}
#endregion
