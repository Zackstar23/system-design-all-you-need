package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

public final class CashPayment implements PaymentMethod {
    private final int cashGivenCents;

    public CashPayment(int cashGivenCents) {
        this.cashGivenCents = cashGivenCents;
    }

    @Override
    public String name() {
        return "Cash";
    }

    @Override
    public boolean pay(int amountCents) {
        return amountCents <= cashGivenCents;
    }
}
