package dev.sdayn.p06.consistenthashing;

import java.util.List;

public final class ModuloRouter implements Router {
    private final List<String> nodes;

    public ModuloRouter(List<String> nodes) {
        if (nodes.isEmpty()) {
            throw new IllegalArgumentException("need at least one node");
        }
        this.nodes = List.copyOf(nodes);
    }

    // region modulo
    @Override
    public String nodeFor(String key) {
        int index = (int) (Hashing.position(key) % nodes.size());
        return nodes.get(index);
    }
    // endregion
}
