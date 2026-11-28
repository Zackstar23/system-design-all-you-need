namespace Sdayn.P06.ConsistentHashing;

public sealed class ModuloRouter : IRouter
{
    private readonly IReadOnlyList<string> _nodes;

    public ModuloRouter(IEnumerable<string> nodes)
    {
        _nodes = [.. nodes];
        if (_nodes.Count == 0)
        {
            throw new ArgumentException("need at least one node", nameof(nodes));
        }
    }

    #region modulo
    public string NodeFor(string key)
    {
        var index = (int)(Hashing.Position(key) % _nodes.Count);
        return _nodes[index];
    }
    #endregion
}
