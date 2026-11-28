namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes.Tests;

public class CheckoutTests
{
    private static readonly MenuItem Latte = new("Latte", 450);
    private static readonly MenuItem Croissant = new("Croissant", 300);
    private static readonly MenuItem Espresso = new("Espresso", 250);

    [Fact]
    public void LineSubtotalMultipliesPriceByQuantity()
    {
        Assert.Equal(500, new OrderLine(Espresso, 2).SubtotalCents);
    }

    [Fact]
    public void OrderTotalAddsEveryLine()
    {
        var order = new Order([new OrderLine(Latte, 1), new OrderLine(Croissant, 1)]);

        Assert.Equal(750, order.TotalCents);
    }

    [Fact]
    public void OrderKeepsItsOwnCopyOfLines()
    {
        var lines = new List<OrderLine> { new(Latte, 1) };
        var order = new Order(lines);

        lines.Add(new OrderLine(Croissant, 1));

        Assert.Equal(450, order.TotalCents);
    }

    [Fact]
    public void OrderNeedsAtLeastOneLine()
    {
        Assert.Throws<ArgumentException>(() => new Order([]));
    }

    [Fact]
    public void CardApprovesUpToItsLimit()
    {
        Assert.True(new CardPayment(750).Pay(750));
        Assert.False(new CardPayment(750).Pay(751));
    }

    [Fact]
    public void CashDeclinesWhenNotEnough()
    {
        Assert.False(new CashPayment(400).Pay(500));
    }

    [Fact]
    public void CheckoutAsksOrderForTotalBeforePaying()
    {
        var trace = new List<string>();
        var order = new Order([new OrderLine(Latte, 1), new OrderLine(Croissant, 1)]);

        var approved = new Checkout(trace.Add).Run(order, new CardPayment(2000));

        Assert.True(approved);
        Assert.Equal(
            [
                "Checkout -> Order: total()",
                "Order --> Checkout: $7.50",
                "Checkout -> Card: pay($7.50)",
                "Card --> Checkout: approved",
            ],
            trace);
    }
}
