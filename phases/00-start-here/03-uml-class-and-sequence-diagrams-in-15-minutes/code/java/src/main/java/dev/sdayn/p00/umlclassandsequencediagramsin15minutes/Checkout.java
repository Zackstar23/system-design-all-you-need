package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

import java.util.Objects;
import java.util.function.Consumer;

public final class Checkout {
    private final Consumer<String> trace;

    public Checkout(Consumer<String> trace) {
        this.trace = Objects.requireNonNull(trace, "trace");
    }

    // region checkout
    public boolean run(Order order, PaymentMethod payment) {
        trace.accept("Checkout -> Order: total()");
        int total = order.totalCents();
        trace.accept("Order --> Checkout: " + Money.format(total));

        trace.accept("Checkout -> " + payment.name() + ": pay(" + Money.format(total) + ")");
        boolean approved = payment.pay(total);
        trace.accept(payment.name() + " --> Checkout: " + (approved ? "approved" : "declined"));
        return approved;
    }
    // endregion
}
