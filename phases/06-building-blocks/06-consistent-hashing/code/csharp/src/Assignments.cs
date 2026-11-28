namespace Sdayn.P06.ConsistentHashing;

/// <summary>Helpers to see where keys land and how many move.</summary>
public static class Assignments
{
    public static Dictionary<string, string> Of(IRouter router, IEnumerable<string> keys)
    {
        ArgumentNullException.ThrowIfNull(router);
        return keys.ToDictionary(key => key, router.NodeFor);
    }

    #region moved
    public static int Moved(IReadOnlyDictionary<string, string> before, IReadOnlyDictionary<string, string> after)
    {
        ArgumentNullException.ThrowIfNull(before);
        ArgumentNullException.ThrowIfNull(after);

        var moved = 0;
        foreach (var (key, node) in before)
        {
            if (after.GetValueOrDefault(key) != node)
            {
                moved++;
            }
        }
        return moved;
    }
    #endregion

    public static SortedDictionary<string, int> CountPerNode(IEnumerable<string> owners)
    {
        var counts = new SortedDictionary<string, int>(StringComparer.Ordinal);
        foreach (var node in owners)
        {
            counts[node] = counts.GetValueOrDefault(node) + 1;
        }
        return counts;
    }
}
