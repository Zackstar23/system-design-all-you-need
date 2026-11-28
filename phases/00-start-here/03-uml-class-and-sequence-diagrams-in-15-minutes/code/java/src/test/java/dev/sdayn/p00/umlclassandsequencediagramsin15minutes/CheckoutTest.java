package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class CheckoutTest {

    private static final MenuItem LATTE = new MenuItem("Latte", 450);
    private static final MenuItem CROISSANT = new MenuItem("Croissant", 300);
    private static final MenuItem ESPRESSO = new MenuItem("Espresso", 250);

    @Test
    void lineSubtotalMultipliesPriceByQuantity() {
        assertThat(new OrderLine(ESPRESSO, 2).subtotalCents()).isEqualTo(500);
    }

    @Test
    void orderTotalAddsEveryLine() {
        Order order = new Order(List.of(new OrderLine(LATTE, 1), new OrderLine(CROISSANT, 1)));

        assertThat(order.totalCents()).isEqualTo(750);
    }

    @Test
    void orderKeepsItsOwnCopyOfLines() {
        List<OrderLine> lines = new ArrayList<>(List.of(new OrderLine(LATTE, 1)));
        Order order = new Order(lines);

        lines.add(new OrderLine(CROISSANT, 1));

        assertThat(order.totalCents()).isEqualTo(450);
    }

    @Test
    void orderNeedsAtLeastOneLine() {
        assertThatThrownBy(() -> new Order(List.of())).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void cardApprovesUpToItsLimit() {
        assertThat(new CardPayment(750).pay(750)).isTrue();
        assertThat(new CardPayment(750).pay(751)).isFalse();
    }

    @Test
    void cashDeclinesWhenNotEnough() {
        assertThat(new CashPayment(400).pay(500)).isFalse();
    }

    @Test
    void checkoutAsksOrderForTotalBeforePaying() {
        List<String> trace = new ArrayList<>();
        Order order = new Order(List.of(new OrderLine(LATTE, 1), new OrderLine(CROISSANT, 1)));

        boolean approved = new Checkout(trace::add).run(order, new CardPayment(2000));

        assertThat(approved).isTrue();
        assertThat(trace).containsExactly(
                "Checkout -> Order: total()",
                "Order --> Checkout: $7.50",
                "Checkout -> Card: pay($7.50)",
                "Card --> Checkout: approved");
    }
}
