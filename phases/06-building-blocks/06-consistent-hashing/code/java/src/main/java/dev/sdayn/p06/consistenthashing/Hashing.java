package dev.sdayn.p06.consistenthashing;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

public final class Hashing {
    /** Positions on the ring run from 0 to RING_SIZE - 1. */
    public static final long RING_SIZE = 1L << 32;

    private Hashing() {
    }

    // region position
    public static long position(String key) {
        byte[] digest = sha256(key.getBytes(StandardCharsets.UTF_8));
        // The first 4 bytes of the digest, read as an unsigned 32-bit number.
        return ((digest[0] & 0xFFL) << 24)
                | ((digest[1] & 0xFFL) << 16)
                | ((digest[2] & 0xFFL) << 8)
                | (digest[3] & 0xFFL);
    }
    // endregion

    private static byte[] sha256(byte[] input) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(input);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("every JDK must support SHA-256", e);
        }
    }
}
