package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

// region paymentMethod
public interface PaymentMethod {
    String name();

    boolean pay(int amountCents);
}
// endregion
