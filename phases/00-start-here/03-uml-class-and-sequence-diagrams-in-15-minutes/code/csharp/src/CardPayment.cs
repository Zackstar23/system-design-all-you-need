namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

public sealed class CardPayment(int limitCents) : IPaymentMethod
{
    public string Name => "Card";

    public bool Pay(int amountCents) => amountCents <= limitCents;
}
