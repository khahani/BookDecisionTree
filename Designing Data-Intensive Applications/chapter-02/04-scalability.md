# Scalability and capacity

[Characterizing growth](#characterizing-growth) · [Scaling architectures](#scaling-architectures) · [Timing scaling work](#timing-scaling-work) · [Component boundaries](#component-boundaries) · [Adjusting capacity](#adjusting-capacity)

*Designing Data-Intensive Applications* · Martin Kleppmann and Chris Riccomini · Second edition (February 2026) · Chapter 2

[Chapter guide and Chapter Graph](../chapter-02.md#chapter-graph)

🟢 Advantage under the stated conditions · 🔴 Drawback under the stated conditions · 🟡 Depends on a condition stated in the book · ≈ The authors explicitly describe no material difference · **— Not specified in the book**

## Characterizing growth

**What should stay fixed when you evaluate growth?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n67("What do you need to learn as load increases?"):::choice
    click c2n67 "./04-scalability.md#characterizing-growth"
    c2n68["Hold resources fixed and measure performance"]:::outcome
    click c2n68 "./04-scalability.md#characterizing-growth"
    c2n69["Hold required performance fixed and measure resource needs"]:::outcome
    click c2n69 "./04-scalability.md#characterizing-growth"
    c2n67 -->|Where existing capacity runs out| c2n68
    c2n67 -->|What capacity is needed to meet the target| c2n69
```

Describe the workload first. Use the rate of work, peaks, read-to-write ratio, cache hit rate, and distribution of items per user where they affect behavior. Averages may suffice for some workloads. A few extreme cases may dominate others. The two measurements answer complementary questions.

Compare with the current workload and resource allocation. Doubling resources for double the load at the same performance is linear scalability. Economies of scale or better distribution of peaks can occasionally improve that ratio. Resource needs more often grow faster because additional load or accumulated data can increase the work per request. Use observed bottlenecks and projected growth to judge when limits will matter.

| Factor | Fixed resources | Fixed performance requirement |
| --- | --- | --- |
| Performance | 🟢 Shows degradation as workload grows | 🟢 Evaluates capacity against the existing target |
| Scalability | 🟢 Identifies limits of current capacity | 🟢 Shows resources needed to preserve performance |

**— Not specified in the book** · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 49–51

*Index* · load, describing (50) · scalability, describing load (50), linear (50) · service level agreements (SLAs) (42, 50)

**Book references** · “Use of Response Time Metrics,” p. 41.

**Related Topics** · [Measuring service performance](./02-performance.md#measuring-service-performance) · [Scaling architectures](#scaling-architectures) · [Timing scaling work](#timing-scaling-work)

## Scaling architectures

**How should additional capacity be organized?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n70("How will additional machines or resources work together?"):::choice
    click c2n70 "./04-scalability.md#scaling-architectures"
    c2n71["Keep one machine or scale up"]:::outcome
    click c2n71 "./04-scalability.md#scaling-architectures"
    c2n72("Which interface does storage expose?"):::choice
    click c2n72 "./04-scalability.md#scaling-architectures"
    c2n73["Traditional shared-disk architecture"]:::outcome
    click c2n73 "./04-scalability.md#scaling-architectures"
    c2n74["Separate storage and transaction execution"]:::outcome
    click c2n74 "./04-scalability.md#scaling-architectures"
    c2n75["Scale out with shared-nothing"]:::outcome
    click c2n75 "./04-scalability.md#scaling-architectures"
    c2n70 -->|One machine still does the job| c2n71
    c2n70 -->|Multiple compute nodes use shared storage| c2n72
    c2n72 -->|Filesystem or block device| c2n73
    c2n72 -->|Database-specific service API| c2n74
    c2n70 -->|Nodes own their CPU, memory, and storage| c2n75
```

Compare capacity growth for the same service against one machine. Threads in the same process can share RAM. A bigger machine can add cores, memory, and storage, although bottlenecks can prevent matching the increase in hardware with the same increase in serviced load. Traditional shared-disk systems have separate CPUs and memory with access to storage over a fast NAS or SAN network. Locks and contention limit this architecture.

Shared-nothing nodes coordinate through software over the network and require explicit sharding. They can potentially scale linearly and can adjust resources more readily as demand changes. Geographic distribution can increase fault tolerance. Some cloud native databases separate transaction execution from storage through a specialized API that avoids the scaling limitations of older shared-disk abstractions.

| Factor | Single machine or scale up | Traditional shared disk | Database-specific storage service | Shared nothing |
| --- | --- | --- | --- | --- |
| Scalability | 🟡 Adds resources, with bottlenecks limiting gains | 🔴 Locking and contention limit scaling | 🟢 Avoids older shared-disk scaling limits through a specialized API | 🟡 Can scale linearly with appropriate sharding |
| Reliability | — Not specified in the book | — Not specified in the book | — Not specified in the book | 🟢 Can tolerate more faults across sites |
| Maintainability | 🟢 One machine is simpler when sufficient | — Not specified in the book | — Not specified in the book | 🔴 Explicit sharding and distributed coordination add complexity |

**— Not specified in the book** · Performance · Availability · Consistency

*Source* · Printed pp. 51–52

*Index* · scalability, scaling up versus scaling out (51) · shared-memory architecture (51) · shared-disk architecture (51) · shared-nothing architecture (51) · Network Attached Storage (NAS) (51) · storage area network (SAN) (51)

**Book references** · “Separation of storage and compute,” p. 16. Chapter 7 covers sharding, and Chapter 9 covers distributed-system complexity.

**Related Topics** · [Hardware redundancy and placement](./03-reliability.md#hardware-redundancy-and-placement) · [Component boundaries](#component-boundaries) · [Timing scaling work](#timing-scaling-work)

## Timing scaling work

**When should growth justify revisiting the architecture?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n76("How much do you know about the workload and its growth?"):::choice
    click c2n76 "./04-scalability.md#timing-scaling-work"
    c2n77["Keep the design simple and flexible"]:::outcome
    click c2n77 "./04-scalability.md#timing-scaling-work"
    c2n78["Scale along the observed workload dimensions"]:::outcome
    click c2n78 "./04-scalability.md#timing-scaling-work"
    c2n79["Reexamine architecture fit"]:::outcome
    click c2n79 "./04-scalability.md#timing-scaling-work"
    c2n76 -->|Few users and future demand is hypothetical| c2n77
    c2n76 -->|Measurable growth exposes a bottleneck| c2n78
    c2n76 -->|Load grows by an order of magnitude| c2n79
```

Compare scaling now with retaining the current design while measuring the same growing workload. Early optimization can lock a changing application into an inflexible design. At large scale, request size and frequency can require very different architectures even for equal data throughput. Expect to revisit architecture around order-of-magnitude increases in a fast-growing service. The authors generally advise against planning more than one order of magnitude ahead, since the application itself may change.

| Factor | Keep a simple design | Scale an observed bottleneck | Revisit architecture at much higher load |
| --- | --- | --- | --- |
| Scalability | 🟡 Remains suitable while it handles actual demand | 🟢 Targets the workload dimension limiting capacity | 🟡 Earlier architecture may be unsuitable at much higher load |
| Maintainability | 🟢 Keeps early product changes flexible | 🟡 Depends on the added design complexity | — Not specified in the book |

**— Not specified in the book** · Performance · Reliability · Availability · Consistency

*Source* · Printed pp. 49–52

*Index* · scalability, principles for (52) · load, coping with (52) · magic scaling sauce (52)

**Related Topics** · [Characterizing growth](#characterizing-growth) · [Scaling architectures](#scaling-architectures) · [Component boundaries](#component-boundaries)

## Component boundaries

**When should a growing system be split into parts?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n80("Can the parts operate largely independently?"):::choice
    click c2n80 "./04-scalability.md#component-boundaries"
    c2n81["Split along those boundaries"]:::outcome
    click c2n81 "./04-scalability.md#component-boundaries"
    c2n82["Keep the simpler arrangement"]:::outcome
    click c2n82 "./04-scalability.md#component-boundaries"
    c2n80 -->|Yes, and the workload calls for decomposition| c2n81
    c2n80 -->|The pieces need to stay together or one component suffices| c2n82
```

Compare decomposition with keeping the same workload together. Microservices, sharding, stream processing, and shared-nothing designs apply the principle of independent work at different levels. The boundary is application-specific. The chapter favors retaining a single-machine database when it does the job and allows a pragmatic mixture of approaches.

| Factor | Keep parts together | Decompose into largely independent parts |
| --- | --- | --- |
| Scalability | 🟡 Appropriate while existing capacity suffices | 🟢 Independence helps parts handle load separately |
| Maintainability | 🟢 Fewer components to understand | 🟡 Added components increase complexity |

**— Not specified in the book** · Performance · Reliability · Availability · Consistency

*Source* · Printed pp. 52

*Index* · scalability, principles for (52) · load, coping with (52) · shared-nothing architecture (51)

**Book references** · “Microservices and Serverless,” p. 21. Chapter 7 covers sharding and Chapter 12 covers stream processing.

**Related Topics** · [Scaling architectures](#scaling-architectures) · [Timing scaling work](#timing-scaling-work) · [Changing system behavior](./05-maintainability.md#changing-system-behavior)

## Adjusting capacity

**Should resource changes happen automatically or manually?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n83("How predictable is load?"):::choice
    click c2n83 "./04-scalability.md#adjusting-capacity"
    c2n84["Consider manual scaling"]:::outcome
    click c2n84 "./04-scalability.md#adjusting-capacity"
    c2n85["Consider autoscaling"]:::outcome
    click c2n85 "./04-scalability.md#adjusting-capacity"
    c2n83 -->|Fairly predictable| c2n84
    c2n83 -->|Capacity needs to follow changing demand| c2n85
```

Compare capacity adjustment policies for the same service. Autoscaling adds or removes resources in response to demand. With fairly predictable demand, manual scaling can produce fewer operational surprises. The book leaves the balance open and allows a mixture of approaches.

| Factor | Manual scaling | Autoscaling |
| --- | --- | --- |
| Scalability | — Not specified in the book | 🟢 Resources can follow demand automatically |
| Maintainability | 🟡 Fewer operational surprises when load is predictable | 🟡 Operational fit depends on the workload |

**— Not specified in the book** · Performance · Reliability · Availability · Consistency

*Source* · Printed pp. 52

*Index* · scalability, principles for (52) · load, coping with (52)

**Book references** · “Operations: Automatic Versus Manual Rebalancing,” p. 264.

**Related Topics** · [Characterizing growth](#characterizing-growth) · [Automation and intervention](./05-maintainability.md#automation-and-intervention)
