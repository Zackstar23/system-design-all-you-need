package dev.sdayn.p06.consistenthashing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class HashRingTest {

    // A tiny 0-99 ring, the same one the lesson walks through. Nodes A, B and C sit at 10, 45 and 80.
    private static final Map<String, Long> POSITIONS = Map.of(
            "A#0", 10L, "B#0", 45L, "C#0", 80L, "D#0", 60L,
            "key-30", 30L, "key-50", 50L, "key-85", 85L);

    private static final List<String> KEYS = IntStream.range(0, 10_000).mapToObj(i -> "user-" + i).toList();

    private static HashRing smallRing() {
        HashRing ring = new HashRing(1, POSITIONS::get);
        List.of("A", "B", "C").forEach(ring::addNode);
        return ring;
    }

    private static HashRing realRing(int virtualNodes, List<String> nodes) {
        HashRing ring = new HashRing(virtualNodes);
        nodes.forEach(ring::addNode);
        return ring;
    }

    @Test
    void positionIsTheSameInEveryLanguage() {
        assertThat(Hashing.position("user-1")).isEqualTo(3_334_638_052L);
    }

    @Test
    void keyGoesToNextNodeClockwise() {
        assertThat(smallRing().nodeFor("key-30")).isEqualTo("B");
    }

    @Test
    void keyPastLastNodeWrapsToFirst() {
        assertThat(smallRing().nodeFor("key-85")).isEqualTo("A");
    }

    @Test
    void newNodeTakesKeysOnlyFromItsNeighbour() {
        HashRing ring = smallRing();
        assertThat(ring.nodeFor("key-50")).isEqualTo("C");

        ring.addNode("D");

        assertThat(ring.nodeFor("key-50")).isEqualTo("D");
        assertThat(ring.nodeFor("key-30")).isEqualTo("B");
        assertThat(ring.nodeFor("key-85")).isEqualTo("A");
    }

    @Test
    void removingNodeMovesOnlyItsOwnKeys() {
        HashRing ring = realRing(100, List.of("node-A", "node-B", "node-C", "node-D"));
        Map<String, String> before = Assignments.of(ring, KEYS);

        ring.removeNode("node-B");
        Map<String, String> after = Assignments.of(ring, KEYS);

        before.forEach((key, node) -> {
            if (!node.equals("node-B")) {
                assertThat(after.get(key)).as(key).isEqualTo(node);
            }
        });
    }

    @Test
    void addingFifthNodeMovesAboutOneFifthOfKeys() {
        HashRing ring = realRing(100, List.of("node-A", "node-B", "node-C", "node-D"));
        Map<String, String> before = Assignments.of(ring, KEYS);

        ring.addNode("node-E");

        assertThat(Assignments.moved(before, Assignments.of(ring, KEYS))).isBetween(1_000, 3_000);
    }

    @Test
    void moduloMovesMostKeysWhenNodeIsAdded() {
        List<String> four = List.of("node-A", "node-B", "node-C", "node-D");
        List<String> five = List.of("node-A", "node-B", "node-C", "node-D", "node-E");

        int moved = Assignments.moved(
                Assignments.of(new ModuloRouter(four), KEYS), Assignments.of(new ModuloRouter(five), KEYS));

        assertThat(moved).isGreaterThan(7_000);
    }

    @Test
    void moreVirtualNodesSpreadKeysMoreEvenly() {
        List<String> nodes = List.of("node-A", "node-B", "node-C", "node-D");

        assertThat(spread(realRing(100, nodes))).isLessThan(spread(realRing(1, nodes)));
    }

    @Test
    void emptyRingRejectsLookups() {
        assertThatThrownBy(() -> new HashRing(10).nodeFor("user-1")).isInstanceOf(IllegalStateException.class);
    }

    /** Largest node count minus smallest node count. */
    private static int spread(HashRing ring) {
        var counts = Assignments.countPerNode(Assignments.of(ring, KEYS)).values();
        return counts.stream().mapToInt(Integer::intValue).max().orElseThrow()
                - counts.stream().mapToInt(Integer::intValue).min().orElseThrow();
    }
}
