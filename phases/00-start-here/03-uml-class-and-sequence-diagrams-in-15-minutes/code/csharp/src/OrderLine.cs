namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

public sealed record OrderLine(MenuItem Item, int Quantity)
{
    public MenuItem Item { get; } = Item ?? throw new ArgumentNullException(nameof(Item));

    public int Quantity { get; } = Quantity > 0
        ? Quantity
        : throw new ArgumentOutOfRangeException(nameof(Quantity), Quantity, "quantity must be positive");

    public int SubtotalCents => Item.PriceCents * Quantity;
}
