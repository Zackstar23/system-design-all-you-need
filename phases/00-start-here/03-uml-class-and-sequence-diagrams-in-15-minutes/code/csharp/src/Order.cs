namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

public sealed class Order
{
    private readonly IReadOnlyList<OrderLine> _lines;

    #region owns
    public Order(IReadOnlyList<OrderLine> lines)
    {
        ArgumentNullException.ThrowIfNull(lines);
        if (lines.Count == 0)
        {
            throw new ArgumentException("an order needs at least one line", nameof(lines));
        }
        _lines = [.. lines];
    }
    #endregion

    public int TotalCents => _lines.Sum(line => line.SubtotalCents);

    public string Describe() => string.Join(", ", _lines.Select(line => $"{line.Item.Name} x{line.Quantity}"));
}
