namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

public sealed class CashPayment(int cashGivenCents) : IPaymentMethod
{
    public string Name => "Cash";

    public bool Pay(int amountCents) => amountCents <= cashGivenCents;
}
