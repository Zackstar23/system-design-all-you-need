using System.Buffers.Binary;
using System.Security.Cryptography;
using System.Text;

namespace Sdayn.P06.ConsistentHashing;

public static class Hashing
{
    /// <summary>Positions on the ring run from 0 to RingSize - 1.</summary>
    public const long RingSize = 1L << 32;

    #region position
    public static long Position(string key)
    {
        var digest = SHA256.HashData(Encoding.UTF8.GetBytes(key));
        // The first 4 bytes of the digest, read as an unsigned 32-bit number.
        return BinaryPrimitives.ReadUInt32BigEndian(digest);
    }
    #endregion
}
