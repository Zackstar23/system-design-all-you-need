package dev.sdayn.p06.consistenthashing;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

/** Helpers to see where keys land and how many move. */
public final class Assignments {
    private Assignments() {
    }

    public static Map<String, String> of(Router router, List<String> keys) {
        Map<String, String> owners = new LinkedHashMap<>();
        for (String key : keys) {
            owners.put(key, router.nodeFor(key));
        }
        return owners;
    }

    // region moved
    public static int moved(Map<String, String> before, Map<String, String> after) {
        int moved = 0;
        for (Map.Entry<String, String> entry : before.entrySet()) {
            if (!entry.getValue().equals(after.get(entry.getKey()))) {
                moved++;
            }
        }
        return moved;
    }
    // endregion

    public static Map<String, Integer> countPerNode(Map<String, String> owners) {
        Map<String, Integer> counts = new TreeMap<>();
        owners.values().forEach(node -> counts.merge(node, 1, Integer::sum));
        return counts;
    }
}
