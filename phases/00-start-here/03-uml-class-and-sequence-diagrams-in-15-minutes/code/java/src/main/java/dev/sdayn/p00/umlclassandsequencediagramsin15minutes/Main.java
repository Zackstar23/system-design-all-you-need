package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

import java.util.ArrayList;
import java.util.List;

public final class Main {
    private Main() {
    }

    public static void main(String[] args) {
        MenuItem latte = new MenuItem("Latte", 450);
        MenuItem croissant = new MenuItem("Croissant", 300);
        MenuItem espresso = new MenuItem("Espresso", 250);

        // One list is reused to build both orders, the way a till screen is cleared between customers.
        List<OrderLine> lines = new ArrayList<>();
        lines.add(new OrderLine(latte, 1));
        lines.add(new OrderLine(croissant, 1));
        Order first = new Order(lines);

        lines.clear();
        lines.add(new OrderLine(espresso, 2));
        Order second = new Order(lines);

        Checkout checkout = new Checkout(System.out::println);

        System.out.println("Order 1: " + first.describe());
        checkout.run(first, new CardPayment(2000));

        System.out.println("Order 2: " + second.describe());
        checkout.run(second, new CashPayment(400));
    }
}
