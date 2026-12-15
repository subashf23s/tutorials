# Ch 24 · Geospatial and proximity

> Part 5 · Building blocks · ~90 min · Prereq: ch07, ch10

## Why this matters

"What is near me" is a 2D query on a 1D index, and naive implementations either miss
results at cell boundaries or scan the world. Ride-hailing, delivery, maps, and
marketplaces all depend on getting this right at high write rates — drivers update
location every few seconds, and there are millions of them.

## The model

### The problem

You have points with `(lat, lng)`. You need:

- **Radius query**: all points within X km.
- **k-NN**: the k nearest points.
- **Containment**: which polygon contains this point.

A B-tree on latitude then longitude does not work: it prunes one dimension and scans
the other.

### Geohashing

Interleave lat/lng bits into a single string; a shared prefix means proximity.

```
precision 1: ~5,000 km
precision 3: ~156 km
precision 5: ~4.9 km
precision 7: ~153 m
```

**The boundary problem:** two points 10 m apart can have completely different hashes if
they sit on a cell boundary. You must query the 8 neighbouring cells and merge.

### Quadtrees, S2, H3

- **Quadtree**: recursively subdivide space into 4; adaptive density.
- **R-tree**: bounding boxes in a tree; used by PostGIS.
- **S2**: cells on a Hilbert curve over a sphere; uniform, hierarchical, good for
  regions and caps.
- **H3**: hexagonal cells; uniform neighbour distance (6 neighbours, not 8), good for
  analytics and coverage.

| Structure | Strength |
|---|---|
| Geohash | Simple, string prefix, easy to shard |
| Quadtree | Adaptive to density |
| R-tree | General shapes, mature (PostGIS) |
| S2 | Uniform, hierarchical, great for geo-fencing |
| H3 | Uniform neighbours, great for hex analytics |

### Nearest-neighbour search

```
1. Find the cell containing the query point
2. Collect candidates in that cell
3. Expand ring by ring until you have k results and the ring distance
   exceeds the k-th result distance
4. Sort by exact distance
```

The ring-expansion stopping condition is what makes it correct and bounded.

### High-write location ingestion

Drivers ping every ~4 s. 1M drivers → 250k writes/s.

- Keep **current location in memory** (a grid of cells → driver IDs), not in the primary
  database.
- Expire entries by TTL; a driver that stops pinging disappears.
- Persist location history asynchronously (or not at all) for analytics.
- The grid is a cache with a staleness budget, not a system of record.

### Matching (ride-hailing)

```
1. Candidate generation: drivers in the cell + neighbours
2. Filter: available, direction, capacity
3. Score: ETA, distance, rating, fairness
4. Dispatch: atomically claim the driver (lease)
```

**The race:** two riders match the same driver. Fix with a conditional update or a lease
(`UPDATE drivers SET trip_id = ? WHERE id = ? AND trip_id IS NULL`), so exactly one
wins.

### Geofencing

Point-in-polygon at scale. Precompute the set of cells covered by each polygon (S2/H3),
then check the point's cell against the polygon's cell set — O(1) instead of testing
every edge. Fall back to exact geometry for boundary cases.

### Routing and ETA

- Preprocess the road graph (contraction hierarchies, A*) for fast shortest paths.
- Live traffic modifies edge weights; ETA is an estimate with error bars.
- "Fastest" and "shortest" are different objectives.

## Numbers to hold

- H3 resolution 7 ≈ 5 km²; resolution 9 ≈ 0.1 km².
- S2 levels 0–30 (level 30 is sub-meter).
- Driver ping 4 s × 1M = 250k writes/s.
- Geohash precision 5 ≈ 4.9 km × 4.9 km.
- Grid lookup O(1) in memory.

## Trade-offs

| Decision | First option | Second option |
|---|---|---|
| Geohash vs S2/H3 | Simple, boundary artefacts | Uniform, more complex |
| In-memory vs DB index | Fast, lossy | Durable, slower |
| Precomputed polygon cells | Fast containment | Storage, rebuild on change |
| Exact vs approximate distance | Correct, CPU | Fast, bounded error |

## Traps

- Querying only the centre cell.
- Storing raw lat/lng with no spatial index.
- Recomputing distance for every candidate.
- Assuming location is accurate.
- Naive bounding boxes near the poles or the antimeridian.
- Treating current location as durable data.

## Build

Index 1M random points with H3 and implement k-NN by ring expansion. Compare query
latency and correctness against PostGIS `ST_DWithin`. Then simulate 250k location
updates/s into an in-memory grid and measure the memory and CPU cost.

---

## Grill bank

### Round 1 · Recall

**1. Why does a geohash prefix query miss neighbours at cell boundaries?**

<details><summary>Answer</summary>

Because proximity in space does not imply a shared prefix: two points metres apart can
fall on opposite sides of a cell boundary and have entirely different hashes. You must
query the cell plus its 8 neighbours and merge, then filter by exact distance.
</details>

**2. When would you choose H3 over geohash?**

<details><summary>Answer</summary>

When you need uniform neighbour distances and hexagon-based analytics — H3 has 6
equidistant neighbours, which avoids the diagonal-vs-orthogonal distance distortion of
square cells. Geohash is simpler when you want string prefixes and easy sharding.
</details>

**3. Why is location data kept in memory rather than the primary database?**

<details><summary>Answer</summary>

Because the write rate (hundreds of thousands/s) and the access pattern (frequent
updates, ephemeral value) make durable per-write storage wasteful. Current location is a
cache with a TTL; history, if needed, is written asynchronously for analytics.
</details>

**4. How do you prevent two riders matching the same driver?**

<details><summary>Answer</summary>

An atomic conditional claim: `UPDATE drivers SET trip_id = ? WHERE id = ? AND trip_id IS
NULL`, or a lease with a fencing token. Exactly one request succeeds; the other retries
with the next candidate. Optimistic locking with a version column works too.
</details>

**5. What is the stopping condition for ring expansion in k-NN?**

<details><summary>Answer</summary>

Expand rings until you have at least k candidates and the distance to the next ring
exceeds the k-th nearest candidate's distance. At that point no point in a further ring
can be closer, so the result is exact.
</details>

### Round 2 · Apply

**6. Design "find the 20 nearest drivers" for 1M drivers pinging every 4 s.**

<details><summary>Answer</summary>

In-memory grid (H3 or geohash cells) mapping cell → driver IDs, updated on each ping with
a TTL. Query: the rider's cell plus neighbours, collect candidates, compute exact
distance, take the 20 nearest. If too few, expand rings. The grid holds ~1M entries
(tens of MB), updates are O(1), and queries touch a handful of cells.
</details>

**7. Point-in-polygon for 10M events/day. How do you make it cheap?**

<details><summary>Answer</summary>

Precompute the set of S2/H3 cells covered by each polygon (with a buffer), then look up
the event's cell and test only the polygons whose cell set contains it — usually zero or
one. Fall back to exact geometry for boundary cells. This turns a per-event edge test
into a hash lookup.
</details>

**8. Location writes are 250k/s. Where does that data live and for how long?**

<details><summary>Answer</summary>

Current location: in-memory grid with a TTL of ~30 s (a few missed pings). History: an
append-only stream to cheap storage (object storage / time-series) for analytics and
dispute resolution, sampled or aggregated. Never write every ping to a transactional
database synchronously.
</details>

**9. Design surge pricing per area in real time.**

<details><summary>Answer</summary>

Aggregate supply and demand per cell over a sliding window (e.g. 5 min), compute the
ratio, and map it to a multiplier with hysteresis to avoid oscillation. Publish the
multiplier to a fast store read by the pricing service. The aggregation is a stream
job; the read path is a cache lookup by cell.
</details>

**10. What is your staleness budget for a driver's location, and what does it break?**

<details><summary>Answer</summary>

A few seconds (one or two ping intervals). Beyond that, matching may dispatch to a driver
who has moved or gone offline, increasing cancellations and ETA error. The design must
expire stale entries and prefer fresher candidates when scores are close.
</details>

### Round 3 · Break

**11. A city has a huge event and driver density spikes 50× in one cell. What happens?**

<details><summary>Answer</summary>

The cell's in-memory structure and query load spike: candidate lists become huge, distance
computations explode, and the matching service slows. Mitigations: adaptive cell
subdivision (quadtree/H3 finer resolution in dense areas), candidate caps with
sampling, and per-cell rate limits. Density is the enemy of fixed-size cells.
</details>

**12. Your geofence check says a delivery address is outside the zone, but it is inside. Why?**

<details><summary>Answer</summary>

Boundary/precision issues: the point sits on a cell edge and the precomputed cell set
missed a neighbour, the polygon is complex (holes, self-intersections), or the coordinate
system/datum differs between data sources. Fix: buffer the polygon cells, and fall back
to exact geometry near boundaries.
</details>

**13. The location grid node dies. What do users see?**

<details><summary>Answer</summary>

Drivers whose data lived on that node disappear from matching until they ping again
(seconds). Because the grid is a cache rebuilt from pings, recovery is automatic and
fast — which is exactly why current location should not be a durable store. The design
error would be making the grid the only copy of something that matters.
</details>

### Round 4 · Defend

**14. "Why not just use PostGIS for everything?"**

<details><summary>Answer</summary>

For moderate write rates and complex geometry, you should — it is correct and mature. It
stops working when you need 250k location updates/s or sub-10 ms nearest-neighbour at
millions of points, because every update is a durable indexed write. Use PostGIS for
durable geo data and an in-memory grid for live location.
</details>

**15. "Geohash is simpler — why use H3?"**

<details><summary>Answer</summary>

Because hexagons have uniform neighbour distance: all 6 neighbours are equidistant,
whereas a square grid's diagonal neighbours are ~1.41× farther, which distorts radius
queries and coverage analytics. H3 also has clean hierarchical resolutions. The cost is
a less trivial implementation and less ubiquitous tooling.
</details>
