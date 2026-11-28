---
title: Consistent hashing
phase: 6
lesson: 6
type: build
track: hld
flagship: true
prerequisites: [phases/06-building-blocks/02-load-balancer]
time_minutes: 45
---

# Consistent hashing

> When you add a server, only the keys it takes over should move. Everything else stays where it is.

## Learning Objectives

- Explain why `hash(key) % servers` moves most keys when a server is added.
- Find which server owns a key on a hash ring, including the wrap-around case.
- Predict which keys move when a server joins or leaves the ring.
- Use virtual nodes to spread keys evenly, and say what they cost.
- Build a hash ring in Java or C# and measure how many keys move.

## The Problem

You run a cache on 4 servers. It holds 10,000 user profiles. To find a user's profile, you need to know which server has it.

The simple rule: hash the user ID to a number and divide by the number of servers. The remainder is the server. With 4 servers, a remainder of 2 means "server 2".

Then traffic grows and you add a fifth server. Now you divide by 5 instead of 4, and almost every remainder changes. **About 4 in every 5 keys now point at a different server.** Those servers don't have the data, so nearly every request misses the cache at once. All that traffic falls through to the database behind it.

What you want instead:

- Adding a server moves only the keys the new server takes over, about 1 in 5 here.
- Removing a server moves only that server's keys.
- Every server ends up with roughly the same number of keys.

Consistent hashing gives you all three.

## The Concept

### First, what a hash does

A hash function turns any text into a number. The same text always gives the same number. Two similar texts, like `user-1` and `user-2`, give numbers that look unrelated.

This lesson uses SHA-256, a standard hash, and keeps the first 4 bytes. That gives a number from 0 to about 4.3 billion. For `user-1` it's 3,334,638,052.

### Why modulo moves almost everything

Here are six keys. To keep the numbers small, pretend their hashes are 12, 17, 25, 31, 46 and 58. Watch what happens going from 3 servers to 4:

| Key hash | % 3 (3 servers) | % 4 (4 servers) | Moved? |
| --- | --- | --- | --- |
| 12 | 0 | 0 | no |
| 17 | 2 | 1 | yes |
| 25 | 1 | 1 | no |
| 31 | 1 | 3 | yes |
| 46 | 1 | 2 | yes |
| 58 | 1 | 2 | yes |

Four of the six keys moved, and only one new server was added. With many keys, about 3 in 4 move when going from 3 to 4 servers. The cause: the remainder depends on the server count, so changing the count reshuffles almost everything.

### The ring

Now picture the hash numbers bent into a circle, like a clock face. To keep it simple, use a ring from 0 to 99.

Each server is hashed too, and placed on the ring at that number. Say server A lands at 10, B at 45 and C at 80.

**The rule: a key belongs to the first server you reach going clockwise from the key's position.**

```mermaid
flowchart LR
    A((A at 10)) -->|11 to 45| B((B at 45))
    B -->|46 to 80| C((C at 80))
    C -->|81 to 99, then 0 to 10| A
```

Each arrow shows the range of positions that belong to the server it points at. Here are four keys:

| Key position | Go clockwise to | Owner |
| --- | --- | --- |
| 30 | 45 | B |
| 50 | 80 | C |
| 85 | Past 99, wrap to 0, then 10 | A |
| 5 | 10 | A |

The key at 85 is past the last server, so it wraps around to the start. Forgetting the wrap-around is the most common bug in hand-written rings.

### Adding a server

Now add server D at 60. It lands between B (45) and C (80):

| Key position | Owner before | Owner after | Moved? |
| --- | --- | --- | --- |
| 30 | B | B | no |
| 50 | C | D | yes |
| 85 | A | A | no |
| 5 | A | A | no |

Only keys from 46 to 60 move, and they all move from C to D. A and B don't notice anything. **A new server takes keys only from the next server clockwise.**

Removing a server is the same in reverse. If D leaves, its keys go back to C and nothing else changes.

With N servers, adding one moves about 1 in N+1 keys. Going from 4 servers to 5, that's about 1 in 5, or 20%.

### Virtual nodes

There's a catch. With one point per server, the gaps between servers are random. Some servers get a huge slice of the ring and some get a sliver.

Here's a real run with one point per server. One server ends up with 4,616 of the 10,000 keys. Another gets only 233.

The fix is to place each server on the ring many times. Server A is hashed as `A#0`, `A#1`, up to `A#99`, giving 100 points. These are called **virtual nodes**. With 100 small slices each, the random sizes even out. It's like coin flips: 100 flips land closer to half heads than 4 flips do.

| Points per server | Fewest keys on a server | Most keys on a server |
| --- | --- | --- |
| 1 | 233 | 4,616 |
| 100 | 2,131 | 2,740 |

The trade-off: 100 points per server means 100 times more entries to store. Adding a server also inserts 100 entries instead of 1. Finding a key's owner is still fast, because the points are kept sorted. Each lookup is a binary search.

## Build It

### Step 1: a key's position on the ring

Hash the text with SHA-256 and read the first 4 bytes as a number. Both languages produce exactly the same number for the same key, and a test checks that.

<!-- snippet: java/Hashing.java#position -->
<!-- snippet: csharp/Hashing.cs#position -->

Why not use the built-in string hash? In C#, `string.GetHashCode()` gives a different number every time the program starts. Java's `String.hashCode()` is stable, but it doesn't match C#. A ring that every service shares needs a hash that never changes.

### Step 2: the modulo router, for comparison

This is the simple approach from The Problem. It's here so you can measure how many keys it moves.

<!-- snippet: java/ModuloRouter.java#modulo -->
<!-- snippet: csharp/ModuloRouter.cs#modulo -->

### Step 3: putting servers on the ring

Each server gets one point per virtual node: `node-A#0`, `node-A#1` and so on. Removing a server deletes the same points.

<!-- snippet: java/HashRing.java#addNode -->
<!-- snippet: csharp/HashRing.cs#addNode -->

Java keeps the points in a `TreeMap`, which stays sorted by position. C# keeps a sorted `List<long>` of positions plus a `Dictionary` from position to server. It uses `BinarySearch` to find where each new point goes.

### Step 4: finding a key's owner

This is the clockwise rule from the first ring table, in code:

| Rule from the table | Java | C# |
| --- | --- | --- |
| Find the key's position | `hash.applyAsLong(key)` | `_hash(key)` |
| Go clockwise to the next server | `ring.ceilingEntry(position)` | `BinarySearch`, then `~index` if there's no exact match |
| Past the last server, wrap to the start | `ring.firstEntry()` | `index = 0` |

<!-- snippet: java/HashRing.java#nodeFor -->
<!-- snippet: csharp/HashRing.cs#nodeFor -->

`ceilingEntry` returns the first point at or after the key's position, or nothing if there isn't one. C#'s `BinarySearch` returns a negative number when there's no exact match. Flipping its bits with `~` gives the index of the next point up.

### Step 5: counting moved keys

To compare the two approaches, record every key's owner, change the servers, then record again. A key moved if its owner changed.

<!-- snippet: java/Assignments.java#moved -->
<!-- snippet: csharp/Assignments.cs#moved -->

## Run It

```bash
./gradlew :p06-06-consistent-hashing:run
dotnet run --project phases/06-building-blocks/06-consistent-hashing/code/csharp/src
```

The program places 10,000 keys on 4 servers, each with 100 virtual nodes. Then it adds a fifth server, and separately removes one:

```text
Ring: 4 nodes, 10000 keys, virtual nodes per node: 100

Keys per node:
  node-A    2131
  node-B    2740
  node-C    2561
  node-D    2568

Add node-E:
  modulo hashing moves       7957 keys (79.6%)
  consistent hashing moves   1891 keys (18.9%)

Remove node-B. Its 2740 keys go to:
  node-A    1258
  node-C     770
  node-D     712
```

What to notice:

- **Adding a server:** modulo moved 79.6% of keys, close to 4 in 5. The ring moved 18.9%, close to the ideal 1 in 5.
- **Removing a server:** only node-B's keys moved. Its virtual nodes were spread around the ring, so its keys spread over all three remaining servers.
- **Balance:** the servers hold between 2,131 and 2,740 keys. That's not perfect, but no server is a hot spot.

Then run the tests. All 9 should pass:

```bash
./gradlew :p06-06-consistent-hashing:test
dotnet test phases/06-building-blocks/06-consistent-hashing/code/csharp/tests
```

## Break It

Run the same program with only 1 virtual node per server:

```bash
phases/06-building-blocks/06-consistent-hashing/break-it/one-virtual-node.sh
phases/06-building-blocks/06-consistent-hashing/break-it/one-virtual-node.sh csharp
```

```text
Ring: 4 nodes, 10000 keys, virtual nodes per node: 1

Keys per node:
  node-A    3906
  node-B     233
  node-C    1245
  node-D    4616

Add node-E:
  modulo hashing moves       7957 keys (79.6%)
  consistent hashing moves    183 keys (1.8%)

Remove node-B. Its 233 keys go to:
  node-C     233
```

Three things went wrong:

1. **Uneven load.** node-D holds 4,616 keys. node-B holds 233, about 20 times fewer. So node-D runs out of memory or CPU first.
2. **The new server barely helps.** node-E landed in a small gap and took only 183 keys. You paid for a server that does almost nothing.
3. **One neighbour takes the whole hit.** When node-B left, all of its keys went to node-C, its only clockwise neighbour. If node-B had been a big server, node-C would suddenly get all its traffic. That's how one failure turns into two.

Fewer keys moved this time, but only because the servers' slices were badly sized. The ring rule still works. With so few points, the slice sizes are left to luck.

Virtual nodes fix all three, because each server's load is spread over many small slices around the ring.

## Interview Angle

Consistent hashing comes up whenever data is split across servers. Think of a distributed cache, a sharded database, or stores like Dynamo and Cassandra. It often arrives as a follow-up: "what happens when you add a server?"

Follow-ups to expect:

- **How many virtual nodes?** Usually 100 to 256 per server. More gives better balance but uses more memory.
- **Servers of different sizes?** Give bigger servers more virtual nodes. A server with twice the memory gets twice the points.
- **Replication?** Store each key on the next 3 different servers clockwise, not just the first.
- **What about one very popular key?** Consistent hashing spreads many keys evenly, but one hot key still lands on one server. You need a different fix, like caching it in more places.

Common mistakes:

- Saying no keys move when a server is added. About 1 in N+1 still move.
- Forgetting the wrap-around past the last server.
- Using a language's built-in string hash, which can change between runs or between languages.

Practise saying this out loud:

> "I hash servers and keys onto the same ring. A key belongs to the first server clockwise from it. Adding a server only takes keys from its clockwise neighbour, so about 1 in N plus 1 keys move, instead of almost all with modulo. To keep the load even, each server gets about 100 virtual nodes. Lookups are a binary search over the sorted positions."

## Exercises

1. **Easy:** Let each server have its own number of virtual nodes. Give node-A twice as many as the others, and check it gets about twice as many keys. Add a test in both languages.
2. **Medium:** Add `nodesFor(key, count)` that returns the next `count` different servers clockwise, for replication. Skip a server's extra virtual nodes once it's already in the list.
3. **Hard:** Run the demo with 1, 10, 100 and 1,000 virtual nodes. For each, record the fewest and most keys on a server, and how long adding a server takes. Pick a value and write down why.

## Key Terms

| Term | What people say | What it actually means |
| --- | --- | --- |
| Hash function | "Hashing" | A function that turns any text into a number. The same text always gives the same number. |
| Modulo hashing | "hash mod N" | Choosing a server by the remainder of the key's hash divided by the server count. Changing the count moves most keys. |
| Hash ring | "The ring" | Hash numbers arranged in a circle, with servers and keys both placed on it. |
| Consistent hashing | "The ring trick" | Giving each key to the first server clockwise on a hash ring, so adding or removing a server moves only nearby keys. |
| Virtual node | "vnode" | One of many points a single server has on the ring. More points per server give a more even spread. |
| Hot spot | "That one busy server" | A server that gets much more load than the others. |
| Rebalancing | "Moving data around" | Moving keys between servers after the set of servers changes. |

## Further Reading

- [Karger et al., "Consistent Hashing and Random Trees" (STOC 1997)](https://dl.acm.org/doi/10.1145/258533.258660): the original paper
- [DeCandia et al., "Dynamo: Amazon's Highly Available Key-value Store" (SOSP 2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf): consistent hashing with virtual nodes and replication in production
- [Apache Cassandra: dynamo-style data distribution](https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html): how Cassandra uses tokens and virtual nodes
- [Lamping and Veach, "A Fast, Minimal Memory, Consistent Hash Algorithm" (2014)](https://arxiv.org/abs/1406.2294): jump consistent hash, an alternative with no ring
