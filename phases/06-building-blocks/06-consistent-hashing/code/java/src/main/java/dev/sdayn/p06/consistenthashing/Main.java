package dev.sdayn.p06.consistenthashing;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.IntStream;

public final class Main {
    private static final List<String> NODES = List.of("node-A", "node-B", "node-C", "node-D");
    private static final List<String> KEYS = IntStream.range(0, 10_000).mapToObj(i -> "user-" + i).toList();

    private Main() {
    }

    public static void main(String[] args) {
        int virtualNodes = args.length == 2 && args[0].equals("--virtual-nodes") ? Integer.parseInt(args[1]) : 100;

        HashRing ring = ringOf(NODES, virtualNodes);
        Map<String, String> before = Assignments.of(ring, KEYS);

        System.out.printf("Ring: %d nodes, %d keys, virtual nodes per node: %d%n", NODES.size(), KEYS.size(), virtualNodes);
        System.out.println();
        System.out.println("Keys per node:");
        Assignments.countPerNode(before).forEach((node, count) -> System.out.printf("  %-8s%6d%n", node, count));

        // Add a fifth node and count how many keys change owner, with each approach.
        List<String> five = new ArrayList<>(NODES);
        five.add("node-E");
        int moduloMoved = Assignments.moved(
                Assignments.of(new ModuloRouter(NODES), KEYS), Assignments.of(new ModuloRouter(five), KEYS));
        ring.addNode("node-E");
        int ringMoved = Assignments.moved(before, Assignments.of(ring, KEYS));

        System.out.println();
        System.out.println("Add node-E:");
        System.out.printf("  modulo hashing moves      %5d keys (%s)%n", moduloMoved, percent(moduloMoved));
        System.out.printf("  consistent hashing moves  %5d keys (%s)%n", ringMoved, percent(ringMoved));

        // Remove node-B from a fresh 4-node ring and see who takes over its keys.
        HashRing fresh = ringOf(NODES, virtualNodes);
        Map<String, String> owners = Assignments.of(fresh, KEYS);
        fresh.removeNode("node-B");
        Map<String, String> takenOver = new LinkedHashMap<>();
        owners.forEach((key, node) -> {
            if (node.equals("node-B")) {
                takenOver.put(key, fresh.nodeFor(key));
            }
        });

        System.out.println();
        System.out.printf("Remove node-B. Its %d keys go to:%n", takenOver.size());
        Assignments.countPerNode(takenOver).forEach((node, count) -> System.out.printf("  %-8s%6d%n", node, count));
    }

    private static HashRing ringOf(List<String> nodes, int virtualNodes) {
        HashRing ring = new HashRing(virtualNodes);
        nodes.forEach(ring::addNode);
        return ring;
    }

    private static String percent(int moved) {
        return String.format(Locale.ROOT, "%.1f%%", 100.0 * moved / KEYS.size());
    }
}
