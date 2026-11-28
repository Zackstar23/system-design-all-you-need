package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

import java.util.Objects;

public record OrderLine(MenuItem item, int quantity) {
    public OrderLine {
        Objects.requireNonNull(item, "item");
        if (quantity <= 0) {
            throw new IllegalArgumentException("quantity must be positive, was " + quantity);
        }
    }

    public int subtotalCents() {
        return item.priceCents() * quantity;
    }
}
