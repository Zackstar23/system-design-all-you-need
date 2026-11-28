package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

public final class Money {
    private Money() {
    }

    public static String format(int cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
