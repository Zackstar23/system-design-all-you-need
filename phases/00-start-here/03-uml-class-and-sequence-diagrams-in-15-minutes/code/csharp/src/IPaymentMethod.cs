namespace Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

#region paymentMethod
public interface IPaymentMethod
{
    string Name { get; }

    bool Pay(int amountCents);
}
#endregion
