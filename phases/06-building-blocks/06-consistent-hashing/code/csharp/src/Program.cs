using System.Globalization;
using Sdayn.P06.ConsistentHashing;

string[] nodes = ["node-A", "node-B", "node-C", "node-D"];
var keys = Enumerable.Range(0, 10_000).Select(i => $"user-{i}").ToList();
var virtualNodes = args is ["--virtual-nodes", var n] ? int.Parse(n, CultureInfo.InvariantCulture) : 100;

var ring = RingOf(nodes, virtualNodes);
var before = Assignments.Of(ring, keys);

Console.WriteLine($"Ring: {nodes.Length} nodes, {keys.Count} keys, virtual nodes per node: {virtualNodes}");
Console.WriteLine();
Console.WriteLine("Keys per node:");
foreach (var (node, count) in Assignments.CountPerNode(before.Values))
{
    Console.WriteLine($"  {node,-8}{count,6}");
}

// Add a fifth node and count how many keys change owner, with each approach.
string[] five = [.. nodes, "node-E"];
var moduloMoved = Assignments.Moved(
    Assignments.Of(new ModuloRouter(nodes), keys), Assignments.Of(new ModuloRouter(five), keys));
ring.AddNode("node-E");
var ringMoved = Assignments.Moved(before, Assignments.Of(ring, keys));

Console.WriteLine();
Console.WriteLine("Add node-E:");
Console.WriteLine($"  modulo hashing moves      {moduloMoved,5} keys ({Percent(moduloMoved)})");
Console.WriteLine($"  consistent hashing moves  {ringMoved,5} keys ({Percent(ringMoved)})");

// Remove node-B from a fresh 4-node ring and see who takes over its keys.
var fresh = RingOf(nodes, virtualNodes);
var owners = Assignments.Of(fresh, keys);
fresh.RemoveNode("node-B");
var takenOver = owners.Where(o => o.Value == "node-B").Select(o => fresh.NodeFor(o.Key)).ToList();

Console.WriteLine();
Console.WriteLine($"Remove node-B. Its {takenOver.Count} keys go to:");
foreach (var (node, count) in Assignments.CountPerNode(takenOver))
{
    Console.WriteLine($"  {node,-8}{count,6}");
}

HashRing RingOf(IEnumerable<string> names, int virtualNodesPerNode)
{
    var result = new HashRing(virtualNodesPerNode);
    foreach (var name in names)
    {
        result.AddNode(name);
    }
    return result;
}

string Percent(int moved) =>
    string.Create(CultureInfo.InvariantCulture, $"{100.0 * moved / keys.Count:F1}%");
