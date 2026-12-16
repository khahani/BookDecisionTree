# Timeline serving and materialization

[Building timelines](#building-timelines) · [Delivering new posts](#delivering-new-posts) · [Handling timeline fan-out](#handling-timeline-fan-out)

*Designing Data-Intensive Applications* · Martin Kleppmann and Chris Riccomini · Second edition (February 2026) · Chapter 2

[Chapter guide and Chapter Graph](../chapter-02.md#chapter-graph)

🟢 Advantage under the stated conditions · 🔴 Drawback under the stated conditions · 🟡 Depends on a condition stated in the book · ≈ The authors explicitly describe no material difference · **— Not specified in the book**

## Building timelines

**When should a timeline be assembled?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n2("Assemble on read or precompute?"):::choice
    click c2n2 "./01-timeline-serving.md#building-timelines"
    c2n3["Materialize per recipient"]:::outcome
    click c2n3 "./01-timeline-serving.md#building-timelines"
    c2n4["Assemble from relational records"]:::outcome
    click c2n4 "./01-timeline-serving.md#building-timelines"
    c2n2 -->|Repeated reads dominate and joins are expensive| c2n3
    c2n2 -->|Query-time work is acceptable| c2n4
```

A query-time timeline follows the relationships from reader to followed accounts, fetches their posts and author data, and merges recent posts by timestamp. With materialization, the write path finds recipients and inserts the post into each cached timeline. The fan-out factor is the number of downstream requests produced by one incoming request.

Compare the two paths at the same posting, reading, and follow distribution. A read-heavy workload can save substantial work by precomputing. Follow counts at either extreme can still dominate.

| Factor | Query on read | Materialized view |
| --- | --- | --- |
| Performance | 🔴 Repeats post lookups and merges per read | 🟢 Reads served from cache. 🔴 Writes update derived timelines |
| Scalability | 🟡 Read load grows with reads and followed accounts | 🟡 Write load depends on recipients per post |

**— Not specified in the book** · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 34–36

*Index* · materialized views, social network timeline example (36) · fan-out (messaging systems) (35) · X (social network), constructing home timelines (example) (34)

**Book references** · The chapter returns to materialized views in later chapters.

**Related Topics** · [Delivering new posts](#delivering-new-posts) · [Handling timeline fan-out](#handling-timeline-fan-out)

## Delivering new posts

**How should online readers learn about new posts?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n5("How should clients receive updates?"):::choice
    click c2n5 "./01-timeline-serving.md#delivering-new-posts"
    c2n6["Push updates to subscribers"]:::outcome
    click c2n6 "./01-timeline-serving.md#delivering-new-posts"
    c2n7["Poll on an interval"]:::outcome
    click c2n7 "./01-timeline-serving.md#delivering-new-posts"
    c2n5 -->|Timely updates with many online readers| c2n6
    c2n5 -->|Clients check periodically| c2n7
```

For the same online audience and freshness goal, shorter polling intervals multiply requests even when there are no new posts. With per-recipient materialization, an online client can subscribe to new entries in its timeline and the server can push them.

| Factor | Polling | Push from materialized timeline |
| --- | --- | --- |
| Performance | 🔴 Repeats queries on the polling interval | 🟢 Delivers updates as entries arrive |
| Scalability | 🔴 Query rate grows with online readers and polling frequency | — Not specified in the book |

**— Not specified in the book** · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 35–36

*Index* · polling (35) · materialized views, social network timeline example (36)

**Related Topics** · [Building timelines](#building-timelines)

## Handling timeline fan-out

**Which delivery work can move off the immediate write path?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n8("What drives the delivery workload?"):::choice
    click c2n8 "./01-timeline-serving.md#handling-timeline-fan-out"
    c2n9["Update recipient views"]:::outcome
    click c2n9 "./01-timeline-serving.md#handling-timeline-fan-out"
    c2n10["Queue updates"]:::outcome
    click c2n10 "./01-timeline-serving.md#handling-timeline-fan-out"
    c2n11["Drop some recipient updates"]:::outcome
    click c2n11 "./01-timeline-serving.md#handling-timeline-fan-out"
    c2n12["Store separately and merge on read"]:::outcome
    click c2n12 "./01-timeline-serving.md#handling-timeline-fan-out"
    c2n8 -->|Ordinary fan-out| c2n9
    c2n8 -->|Temporary posting spike and delay is acceptable| c2n10
    c2n8 -->|A recipient follows many active senders and a sample is acceptable| c2n11
    c2n8 -->|One sender has very many recipients and delivery must be preserved| c2n12
```

Compared with delivering every update immediately into each view, a queue defers delivery during a burst while cached reads stay fast. Sampling reduces incoming work for an overloaded recipient where a partial view is acceptable. For a sender with an enormous audience, retain their posts separately and merge at read time to avoid millions of insertions without discarding posts. The latter workload can still require substantial infrastructure.

| Factor | Immediate updates | Queued updates | Recipient sampling | Read-time merge for high-fan-out senders |
| --- | --- | --- | --- | --- |
| Performance | 🟢 Fast cached reads | 🟢 Fast cached reads. 🔴 Posts take longer to appear during bursts | 🟢 Fewer timeline writes | 🔴 Reads merge separate posts |
| Scalability | 🟡 Write work follows recipient count | 🟡 Defers burst work when freshness can slip | 🟢 Avoids part of heavy incoming write volume | 🟢 Avoids per-recipient writes for the largest senders |
| Consistency | — Not specified in the book | 🔴 Cached view temporarily lags | 🔴 View presents only a sample | 🟢 Retains these posts for inclusion at read time |

**— Not specified in the book** · Reliability · Availability · Maintainability

*Source* · Printed pp. 36

*Index* · fan-out (messaging systems) (35) · materialized views, social network timeline example (36)

**Related Topics** · [Building timelines](#building-timelines) · [Fault tolerance scope](./03-reliability.md#fault-tolerance-scope)
