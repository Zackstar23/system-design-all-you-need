package dev.sdayn.p06.consistenthashing;

import java.util.Map;
import java.util.TreeMap;
import java.util.function.ToLongFunction;

public final class HashRing implements Router {
    private final int virtualNodes;
    private final ToLongFunction<String> hash;
    // Ring position -> node name, kept sorted by position.
    private final TreeMap<Long, String> ring = new TreeMap<>();

    public HashRing(int virtualNodes) {
        this(virtualNodes, Hashing::position);
    }

    public HashRing(int virtualNodes, ToLongFunction<String> hash) {
        if (virtualNodes <= 0) {
            throw new IllegalArgumentException("virtualNodes must be positive, was " + virtualNodes);
        }
        this.virtualNodes = virtualNodes;
        this.hash = hash;
    }

    // region addNode
    public void addNode(String node) {
        for (int i = 0; i < virtualNodes; i++) {
            ring.putIfAbsent(hash.applyAsLong(node + "#" + i), node);
        }
    }

    public void removeNode(String node) {
        for (int i = 0; i < virtualNodes; i++) {
            ring.remove(hash.applyAsLong(node + "#" + i), node);
        }
    }
    // endregion

    // region nodeFor
    @Override
    public String nodeFor(String key) {
        if (ring.isEmpty()) {
            throw new IllegalStateException("the ring has no nodes");
        }
        long position = hash.applyAsLong(key);
        Map.Entry<Long, String> next = ring.ceilingEntry(position);
        if (next == null) {
            next = ring.firstEntry(); // Past the last node: wrap around to the start.
        }
        return next.getValue();
    }
    // endregion
}
