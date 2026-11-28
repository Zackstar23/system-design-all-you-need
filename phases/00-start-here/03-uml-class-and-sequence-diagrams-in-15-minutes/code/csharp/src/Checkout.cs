namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

public sealed class Checkout(Action<string> trace)
{
    private readonly Action<string> _trace = trace ?? throw new ArgumentNullException(nameof(trace));

    #region checkout
    public bool Run(Order order, IPaymentMethod payment)
    {
        ArgumentNullException.ThrowIfNull(order);
        ArgumentNullException.ThrowIfNull(payment);

        _trace("Checkout -> Order: total()");
        var total = order.TotalCents;
        _trace($"Order --> Checkout: {Money.Format(total)}");

        _trace($"Checkout -> {payment.Name}: pay({Money.Format(total)})");
        var approved = payment.Pay(total);
        _trace($"{payment.Name} --> Checkout: {(approved ? "approved" : "declined")}");
        return approved;
    }
    #endregion
}
