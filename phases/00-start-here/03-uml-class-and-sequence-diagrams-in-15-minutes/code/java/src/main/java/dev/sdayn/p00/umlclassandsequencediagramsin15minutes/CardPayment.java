package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

public final class CardPayment implements PaymentMethod {
    private final int limitCents;

    public CardPayment(int limitCents) {
        this.limitCents = limitCents;
    }

    @Override
    public String name() {
        return "Card";
    }

    @Override
    public boolean pay(int amountCents) {
        return amountCents <= limitCents;
    }
}
