package dev.sdayn.p00.umlclassandsequencediagramsin15minutes;

import java.util.Objects;

// region menuItem
public record MenuItem(String name, int priceCents) {
    public MenuItem {
        Objects.requireNonNull(name, "name");
        if (priceCents <= 0) {
            throw new IllegalArgumentException("priceCents must be positive, was " + priceCents);
        }
    }
}
// endregion
