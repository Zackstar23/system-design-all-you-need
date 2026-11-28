package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

import java.util.List;
import java.util.stream.Collectors;

public final class Order {
    private final List<OrderLine> lines;

    // region owns
    public Order(List<OrderLine> lines) {
        if (lines.isEmpty()) {
            throw new IllegalArgumentException("an order needs at least one line");
        }
        this.lines = List.copyOf(lines);
    }
    // endregion

    public int totalCents() {
        return lines.stream().mapToInt(OrderLine::subtotalCents).sum();
    }

    public String describe() {
        return lines.stream()
                .map(line -> line.item().name() + " x" + line.quantity())
                .collect(Collectors.joining(", "));
    }
}
