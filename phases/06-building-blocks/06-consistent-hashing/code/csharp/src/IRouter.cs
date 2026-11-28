namespace Sdayn.P06.ConsistentHashing;

/// <summary>Decides which node stores a key.</summary>
public interface IRouter
{
    string NodeFor(string key);
}
