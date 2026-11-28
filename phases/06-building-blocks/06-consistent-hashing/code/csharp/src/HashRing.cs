namespace Sdayn.P06.ConsistentHashing;

public sealed class HashRing : IRouter
{
    private readonly int _virtualNodes;
    private readonly Func<string, long> _hash;
    // Ring positions kept sorted, so the next node can be found with a binary search.
    private readonly List<long> _positions = [];
    private readonly Dictionary<long, string> _owners = [];

    public HashRing(int virtualNodes, Func<string, long>? hash = null)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(virtualNodes);
        _virtualNodes = virtualNodes;
        _hash = hash ?? Hashing.Position;
    }

    #region addNode
    public void AddNode(string node)
    {
        for (var i = 0; i < _virtualNodes; i++)
        {
            var position = _hash($"{node}#{i}");
            if (_owners.TryAdd(position, node))
            {
                var index = _positions.BinarySearch(position);
                _positions.Insert(~index, position);
            }
        }
    }

    public void RemoveNode(string node)
    {
        for (var i = 0; i < _virtualNodes; i++)
        {
            var position = _hash($"{node}#{i}");
            if (_owners.TryGetValue(position, out var owner) && owner == node)
            {
                _owners.Remove(position);
                _positions.RemoveAt(_positions.BinarySearch(position));
            }
        }
    }
    #endregion

    #region nodeFor
    public string NodeFor(string key)
    {
        if (_positions.Count == 0)
        {
            throw new InvalidOperationException("the ring has no nodes");
        }
        var index = _positions.BinarySearch(_hash(key));
        if (index < 0)
        {
            index = ~index; // Not an exact match: ~index is the next position up.
        }
        if (index == _positions.Count)
        {
            index = 0; // Past the last node: wrap around to the start.
        }
        return _owners[_positions[index]];
    }
    #endregion
}
