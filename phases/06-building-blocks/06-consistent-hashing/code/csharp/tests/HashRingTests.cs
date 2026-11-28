namespace Sdayn.P06.ConsistentHashing.Tests;

public class HashRingTests
{
    // A tiny 0-99 ring, the same one the lesson walks through. Nodes A, B and C sit at 10, 45 and 80.
    private static readonly Dictionary<string, long> Positions = new()
    {
        ["A#0"] = 10, ["B#0"] = 45, ["C#0"] = 80, ["D#0"] = 60,
        ["key-30"] = 30, ["key-50"] = 50, ["key-85"] = 85,
    };

    private static readonly List<string> Keys = [.. Enumerable.Range(0, 10_000).Select(i => $"user-{i}")];

    private static readonly string[] FourNodes = ["node-A", "node-B", "node-C", "node-D"];

    private static HashRing SmallRing()
    {
        var ring = new HashRing(1, key => Positions[key]);
        foreach (var node in new[] { "A", "B", "C" })
        {
            ring.AddNode(node);
        }
        return ring;
    }

    private static HashRing RealRing(int virtualNodes, IEnumerable<string> nodes)
    {
        var ring = new HashRing(virtualNodes);
        foreach (var node in nodes)
        {
            ring.AddNode(node);
        }
        return ring;
    }

    [Fact]
    public void PositionIsTheSameInEveryLanguage()
    {
        Assert.Equal(3_334_638_052L, Hashing.Position("user-1"));
    }

    [Fact]
    public void KeyGoesToNextNodeClockwise()
    {
        Assert.Equal("B", SmallRing().NodeFor("key-30"));
    }

    [Fact]
    public void KeyPastLastNodeWrapsToFirst()
    {
        Assert.Equal("A", SmallRing().NodeFor("key-85"));
    }

    [Fact]
    public void NewNodeTakesKeysOnlyFromItsNeighbour()
    {
        var ring = SmallRing();
        Assert.Equal("C", ring.NodeFor("key-50"));

        ring.AddNode("D");

        Assert.Equal("D", ring.NodeFor("key-50"));
        Assert.Equal("B", ring.NodeFor("key-30"));
        Assert.Equal("A", ring.NodeFor("key-85"));
    }

    [Fact]
    public void RemovingNodeMovesOnlyItsOwnKeys()
    {
        var ring = RealRing(100, FourNodes);
        var before = Assignments.Of(ring, Keys);

        ring.RemoveNode("node-B");
        var after = Assignments.Of(ring, Keys);

        foreach (var (key, node) in before.Where(pair => pair.Value != "node-B"))
        {
            Assert.Equal(node, after[key]);
        }
    }

    [Fact]
    public void AddingFifthNodeMovesAboutOneFifthOfKeys()
    {
        var ring = RealRing(100, FourNodes);
        var before = Assignments.Of(ring, Keys);

        ring.AddNode("node-E");

        Assert.InRange(Assignments.Moved(before, Assignments.Of(ring, Keys)), 1_000, 3_000);
    }

    [Fact]
    public void ModuloMovesMostKeysWhenNodeIsAdded()
    {
        string[] five = [.. FourNodes, "node-E"];

        var moved = Assignments.Moved(
            Assignments.Of(new ModuloRouter(FourNodes), Keys), Assignments.Of(new ModuloRouter(five), Keys));

        Assert.True(moved > 7_000, $"expected more than 7000 keys to move, got {moved}");
    }

    [Fact]
    public void MoreVirtualNodesSpreadKeysMoreEvenly()
    {
        Assert.True(Spread(RealRing(100, FourNodes)) < Spread(RealRing(1, FourNodes)));
    }

    [Fact]
    public void EmptyRingRejectsLookups()
    {
        Assert.Throws<InvalidOperationException>(() => new HashRing(10).NodeFor("user-1"));
    }

    // Largest node count minus smallest node count.
    private static int Spread(HashRing ring)
    {
        var counts = Assignments.CountPerNode(Assignments.Of(ring, Keys).Values).Values;
        return counts.Max() - counts.Min();
    }
}
