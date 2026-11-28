package dev.sdayn.p06.consistenthashing;

/** Decides which node stores a key. */
public interface Router {
    String nodeFor(String key);
}
