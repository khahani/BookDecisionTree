# Defining Nonfunctional Requirements

*Designing Data-Intensive Applications* · Martin Kleppmann and Chris Riccomini · Second edition (February 2026) · Chapter 2

## Topics

- [Timeline serving and materialization](#timeline-serving-and-materialization)
- [Performance measurement and overload](#performance-measurement-and-overload)
- [Reliability and fault tolerance](#reliability-and-fault-tolerance)
- [Scalability and capacity](#scalability-and-capacity)
- [Maintainability and change](#maintainability-and-change)

🟢 Advantage under the stated conditions · 🔴 Drawback under the stated conditions · 🟡 Depends on a condition stated in the book · ≈ The authors explicitly describe no material difference · **— Not specified in the book**

## Chapter Graph

Yellow nodes group decisions by topic. Solid arrows show topic navigation or decision conditions. Dashed arrows show section references. The linked topic list and each topic’s decision links provide Markdown navigation.

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n1["Timeline serving and materialization"]:::topic
    click c2n1 "#timeline-serving-and-materialization"
    c2n13["Performance measurement and overload"]:::topic
    click c2n13 "#performance-measurement-and-overload"
    c2n38["Reliability and fault tolerance"]:::topic
    click c2n38 "#reliability-and-fault-tolerance"
    c2n66["Scalability and capacity"]:::topic
    click c2n66 "#scalability-and-capacity"
    c2n86["Maintainability and change"]:::topic
    click c2n86 "#maintainability-and-change"
    c2n2("Assemble on read or precompute?"):::choice
    click c2n2 "#building-timelines"
    c2n3["Materialize per recipient"]:::outcome
    click c2n3 "#building-timelines"
    c2n4["Assemble from relational records"]:::outcome
    click c2n4 "#building-timelines"
    c2n2 -->|Repeated reads dominate and joins are expensive| c2n3
    c2n2 -->|Query-time work is acceptable| c2n4
    c2n1 -->|Topic navigation| c2n2
    c2n5("How should clients receive updates?"):::choice
    click c2n5 "#delivering-new-posts"
    c2n6["Push updates to subscribers"]:::outcome
    click c2n6 "#delivering-new-posts"
    c2n7["Poll on an interval"]:::outcome
    click c2n7 "#delivering-new-posts"
    c2n5 -->|Timely updates with many online readers| c2n6
    c2n5 -->|Clients check periodically| c2n7
    c2n1 -->|Topic navigation| c2n5
    c2n8("What drives the delivery workload?"):::choice
    click c2n8 "#handling-timeline-fan-out"
    c2n9["Update recipient views"]:::outcome
    click c2n9 "#handling-timeline-fan-out"
    c2n10["Queue updates"]:::outcome
    click c2n10 "#handling-timeline-fan-out"
    c2n11["Drop some recipient updates"]:::outcome
    click c2n11 "#handling-timeline-fan-out"
    c2n12["Store separately and merge on read"]:::outcome
    click c2n12 "#handling-timeline-fan-out"
    c2n8 -->|Ordinary fan-out| c2n9
    c2n8 -->|Temporary posting spike and delay is acceptable| c2n10
    c2n8 -->|A recipient follows many active senders and a sample is acceptable| c2n11
    c2n8 -->|One sender has very many recipients and delivery must be preserved| c2n12
    c2n1 -->|Topic navigation| c2n8
    c2n14("What are you trying to measure?"):::choice
    click c2n14 "#measuring-service-performance"
    c2n15["Measure response time at the client"]:::outcome
    click c2n15 "#measuring-service-performance"
    c2n16["Measure service time"]:::outcome
    click c2n16 "#measuring-service-performance"
    c2n17["Measure throughput under load"]:::outcome
    click c2n17 "#measuring-service-performance"
    c2n14 -->|User wait| c2n15
    c2n14 -->|Active processing| c2n16
    c2n14 -->|Request or data handling rate and capacity| c2n17
    c2n13 -->|Topic navigation| c2n14
    c2n18("Which side can act on overload?"):::choice
    click c2n18 "#breaking-overload-feedback"
    c2n19["Increase and randomize retry delays"]:::outcome
    click c2n19 "#breaking-overload-feedback"
    c2n20["Temporarily limit or stop requests"]:::outcome
    click c2n20 "#breaking-overload-feedback"
    c2n21["Shed load or signal clients to slow down"]:::outcome
    click c2n21 "#breaking-overload-feedback"
    c2n18 -->|Client controls retry timing| c2n19
    c2n18 -->|Client observes recent failures or timeouts| c2n20
    c2n18 -->|Server detects impending overload| c2n21
    c2n13 -->|Topic navigation| c2n18
    c2n22("What part of the response distribution matters?"):::choice
    click c2n22 "#summarizing-response-times"
    c2n23["Arithmetic mean"]:::outcome
    click c2n23 "#summarizing-response-times"
    c2n24["Median"]:::outcome
    click c2n24 "#summarizing-response-times"
    c2n25["High percentiles"]:::outcome
    click c2n25 "#summarizing-response-times"
    c2n22 -->|Throughput-limit estimation| c2n23
    c2n22 -->|Typical request wait| c2n24
    c2n22 -->|Slow requests or requests with many required backend calls| c2n25
    c2n13 -->|Topic navigation| c2n22
    c2n26("Does the comparison separate response delay from content quality?"):::choice
    click c2n26 "#evaluating-user-impact"
    c2n27["Leave the size of the speed effect open"]:::outcome
    click c2n27 "#evaluating-user-impact"
    c2n28["Use the measured effect within the study conditions"]:::outcome
    click c2n28 "#evaluating-user-impact"
    c2n26 -->|Content differs with speed| c2n27
    c2n26 -->|Quality is controlled| c2n28
    c2n13 -->|Topic navigation| c2n26
    c2n29("Which part of the service expectation are you specifying?"):::choice
    click c2n29 "#service-targets"
    c2n30["Define percentile response-time objectives"]:::outcome
    click c2n30 "#service-targets"
    c2n31["Define an availability objective"]:::outcome
    click c2n31 "#service-targets"
    c2n32["Specify them in an SLA"]:::outcome
    click c2n32 "#service-targets"
    c2n29 -->|Typical and slow successful responses| c2n30
    c2n29 -->|Requests that succeed| c2n31
    c2n29 -->|Consequences of missing an objective| c2n32
    c2n13 -->|Topic navigation| c2n29
    c2n33("Are you calculating locally or combining windows or hosts?"):::choice
    click c2n33 "#computing-rolling-percentiles"
    c2n34("Can you afford to keep and sort every observation?"):::choice
    click c2n34 "#computing-rolling-percentiles"
    c2n35["Sort the observations"]:::outcome
    click c2n35 "#computing-rolling-percentiles"
    c2n36["Estimate with a low-overhead algorithm"]:::outcome
    click c2n36 "#computing-rolling-percentiles"
    c2n37["Add the histograms"]:::outcome
    click c2n37 "#computing-rolling-percentiles"
    c2n33 -->|Calculate from one window| c2n34
    c2n34 -->|Yes| c2n35
    c2n34 -->|Too expensive| c2n36
    c2n33 -->|Combine observations across windows or hosts| c2n37
    c2n13 -->|Topic navigation| c2n33
    c2n39("Can the effect of the fault be contained or recovered?"):::choice
    click c2n39 "#fault-tolerance-scope"
    c2n40["Keep required service running through the fault"]:::outcome
    click c2n40 "#fault-tolerance-scope"
    c2n41["Prioritize prevention"]:::outcome
    click c2n41 "#fault-tolerance-scope"
    c2n39 -->|Yes, within a defined fault model| c2n40
    c2n39 -->|No remedy after the event| c2n41
    c2n38 -->|Topic navigation| c2n39
    c2n42("Does the system have a fault-tolerance mechanism to exercise?"):::choice
    click c2n42 "#testing-fault-handling"
    c2n43["Inject faults to test recovery"]:::outcome
    click c2n43 "#testing-fault-handling"
    c2n44["Define the tolerance scope first"]:::outcome
    click c2n44 "#testing-fault-handling"
    c2n42 -->|Yes, for the selected faults| c2n43
    c2n42 -->|No mechanism for the selected faults| c2n44
    c2n38 -->|Topic navigation| c2n42
    c2n45("What loss must the service withstand?"):::choice
    click c2n45 "#hardware-redundancy-and-placement"
    c2n46["Keep replacement practical"]:::outcome
    click c2n46 "#hardware-redundancy-and-placement"
    c2n47["Add hardware redundancy"]:::outcome
    click c2n47 "#hardware-redundancy-and-placement"
    c2n48["Tolerate node loss across failure domains"]:::outcome
    click c2n48 "#hardware-redundancy-and-placement"
    c2n45 -->|Rare replaceable hardware faults on a small system| c2n46
    c2n45 -->|Individual components in one machine| c2n47
    c2n45 -->|Whole machines, racks, or zones| c2n48
    c2n38 -->|Topic navigation| c2n45
    c2n49("Which systematic failure mechanism can you address?"):::choice
    click c2n49 "#systematic-software-faults"
    c2n50["Examine assumptions and test interactions"]:::outcome
    click c2n50 "#systematic-software-faults"
    c2n51["Isolate processes and allow crash and restart"]:::outcome
    click c2n51 "#systematic-software-faults"
    c2n52["Break feedback loops"]:::outcome
    click c2n52 "#systematic-software-faults"
    c2n53["Measure, monitor, and analyze behavior"]:::outcome
    click c2n53 "#systematic-software-faults"
    c2n49 -->|Shared trigger, hidden assumptions, or interactions| c2n50
    c2n49 -->|Runaway process or resource exhaustion| c2n51
    c2n49 -->|Self-reinforcing load or cascading effects| c2n52
    c2n49 -->|Failure unfolds only in production| c2n53
    c2n38 -->|Topic navigation| c2n49
    c2n54("Where can you limit the impact of an operational mistake?"):::choice
    click c2n54 "#operational-changes"
    c2n55["Test and design interfaces for safe actions"]:::outcome
    click c2n55 "#operational-changes"
    c2n56["Roll out gradually"]:::outcome
    click c2n56 "#operational-changes"
    c2n57["Roll back"]:::outcome
    click c2n57 "#operational-changes"
    c2n58["Use monitoring and observability"]:::outcome
    click c2n58 "#operational-changes"
    c2n54 -->|Before deployment| c2n55
    c2n54 -->|During deployment| c2n56
    c2n54 -->|After a problematic configuration change| c2n57
    c2n54 -->|When diagnosis is needed| c2n58
    c2n38 -->|Topic navigation| c2n54
    c2n59("How will the investigation explain what happened?"):::choice
    click c2n59 "#incident-learning"
    c2n60["Run a blameless postmortem"]:::outcome
    click c2n60 "#incident-learning"
    c2n61["Reopen the investigation around system conditions"]:::outcome
    click c2n61 "#incident-learning"
    c2n59 -->|Full account of actions, incentives, and system interactions| c2n60
    c2n59 -->|Focus limited to individual error or a prescribed rewrite| c2n61
    c2n38 -->|Topic navigation| c2n59
    c2n62("What happens if the system fails?"):::choice
    click c2n62 "#reliability-priorities"
    c2n63["Prioritize preserving data and its recovery"]:::outcome
    click c2n63 "#reliability-priorities"
    c2n64["Treat correctness and service continuity as substantive requirements"]:::outcome
    click c2n64 "#reliability-priorities"
    c2n65["Make the compromise explicit"]:::outcome
    click c2n65 "#reliability-priorities"
    c2n62 -->|Interruption is tolerable but permanent loss is catastrophic| c2n63
    c2n62 -->|Wrong results or outages can cause serious harm| c2n64
    c2n62 -->|Reduced reliability is an acceptable temporary trade-off| c2n65
    c2n38 -->|Topic navigation| c2n62
    c2n67("What do you need to learn as load increases?"):::choice
    click c2n67 "#characterizing-growth"
    c2n68["Hold resources fixed and measure performance"]:::outcome
    click c2n68 "#characterizing-growth"
    c2n69["Hold required performance fixed and measure resource needs"]:::outcome
    click c2n69 "#characterizing-growth"
    c2n67 -->|Where existing capacity runs out| c2n68
    c2n67 -->|What capacity is needed to meet the target| c2n69
    c2n66 -->|Topic navigation| c2n67
    c2n70("How will additional machines or resources work together?"):::choice
    click c2n70 "#scaling-architectures"
    c2n71["Keep one machine or scale up"]:::outcome
    click c2n71 "#scaling-architectures"
    c2n72("Which interface does storage expose?"):::choice
    click c2n72 "#scaling-architectures"
    c2n73["Traditional shared-disk architecture"]:::outcome
    click c2n73 "#scaling-architectures"
    c2n74["Separate storage and transaction execution"]:::outcome
    click c2n74 "#scaling-architectures"
    c2n75["Scale out with shared-nothing"]:::outcome
    click c2n75 "#scaling-architectures"
    c2n70 -->|One machine still does the job| c2n71
    c2n70 -->|Multiple compute nodes use shared storage| c2n72
    c2n72 -->|Filesystem or block device| c2n73
    c2n72 -->|Database-specific service API| c2n74
    c2n70 -->|Nodes own their CPU, memory, and storage| c2n75
    c2n66 -->|Topic navigation| c2n70
    c2n76("How much do you know about the workload and its growth?"):::choice
    click c2n76 "#timing-scaling-work"
    c2n77["Keep the design simple and flexible"]:::outcome
    click c2n77 "#timing-scaling-work"
    c2n78["Scale along the observed workload dimensions"]:::outcome
    click c2n78 "#timing-scaling-work"
    c2n79["Reexamine architecture fit"]:::outcome
    click c2n79 "#timing-scaling-work"
    c2n76 -->|Few users and future demand is hypothetical| c2n77
    c2n76 -->|Measurable growth exposes a bottleneck| c2n78
    c2n76 -->|Load grows by an order of magnitude| c2n79
    c2n66 -->|Topic navigation| c2n76
    c2n80("Can the parts operate largely independently?"):::choice
    click c2n80 "#component-boundaries"
    c2n81["Split along those boundaries"]:::outcome
    click c2n81 "#component-boundaries"
    c2n82["Keep the simpler arrangement"]:::outcome
    click c2n82 "#component-boundaries"
    c2n80 -->|Yes, and the workload calls for decomposition| c2n81
    c2n80 -->|The pieces need to stay together or one component suffices| c2n82
    c2n66 -->|Topic navigation| c2n80
    c2n83("How predictable is load?"):::choice
    click c2n83 "#adjusting-capacity"
    c2n84["Consider manual scaling"]:::outcome
    click c2n84 "#adjusting-capacity"
    c2n85["Consider autoscaling"]:::outcome
    click c2n85 "#adjusting-capacity"
    c2n83 -->|Fairly predictable| c2n84
    c2n83 -->|Capacity needs to follow changing demand| c2n85
    c2n66 -->|Topic navigation| c2n83
    c2n87("What kind of operational work is involved?"):::choice
    click c2n87 "#automation-and-intervention"
    c2n88["Automate routine work"]:::outcome
    click c2n88 "#automation-and-intervention"
    c2n89["Keep skilled operators able to intervene"]:::outcome
    click c2n89 "#automation-and-intervention"
    c2n90["Balance automatic and manual steps"]:::outcome
    click c2n90 "#automation-and-intervention"
    c2n87 -->|Routine upkeep across many machines| c2n88
    c2n87 -->|Rare, complex cases outside automation coverage| c2n89
    c2n87 -->|Automation is itself hard to troubleshoot| c2n90
    c2n86 -->|Topic navigation| c2n87
    c2n91("What does the operator need?"):::choice
    click c2n91 "#operational-controls"
    c2n92["Expose metrics and support observability"]:::outcome
    click c2n92 "#operational-controls"
    c2n93["Avoid individual machine dependencies"]:::outcome
    click c2n93 "#operational-controls"
    c2n94["Document a predictable operational model"]:::outcome
    click c2n94 "#operational-controls"
    c2n95["Provide defaults and appropriate self-healing with overrides and manual control"]:::outcome
    click c2n95 "#operational-controls"
    c2n91 -->|See and diagnose runtime behavior| c2n92
    c2n91 -->|Take a machine down without interruption| c2n93
    c2n91 -->|Understand the effect of an action| c2n94
    c2n91 -->|Handle normal behavior and exceptional states| c2n95
    c2n86 -->|Topic navigation| c2n91
    c2n96("Can a clear abstraction hide recurring detail?"):::choice
    click c2n96 "#managing-complexity"
    c2n97["Hide details behind a reusable abstraction"]:::outcome
    click c2n97 "#managing-complexity"
    c2n98["Compare both points of view"]:::outcome
    click c2n98 "#managing-complexity"
    c2n96 -->|Yes, a common interface fits several uses| c2n97
    c2n96 -->|Interface and implementation trade simplicity| c2n98
    c2n86 -->|Topic navigation| c2n96
    c2n99("Which part of the system constrains change?"):::choice
    click c2n99 "#changing-system-behavior"
    c2n100["Use adaptive working practices"]:::outcome
    click c2n100 "#changing-system-behavior"
    c2n101["Use test-driven development and refactoring"]:::outcome
    click c2n101 "#changing-system-behavior"
    c2n102["Favor simple, loosely coupled components and clear abstractions"]:::outcome
    click c2n102 "#changing-system-behavior"
    c2n99 -->|Organization needs to adapt its working process| c2n100
    c2n99 -->|Code changes frequently| c2n101
    c2n99 -->|Services are tightly coupled or hard to understand| c2n102
    c2n86 -->|Topic navigation| c2n99
    c2n103("Can the change be undone if problems appear?"):::choice
    click c2n103 "#reversing-changes"
    c2n104["Keep the option to switch back"]:::outcome
    click c2n104 "#reversing-changes"
    c2n105["Proceed with particular care and minimize irreversibility where possible"]:::outcome
    click c2n105 "#reversing-changes"
    c2n103 -->|A workable route back exists| c2n104
    c2n103 -->|The action is irreversible| c2n105
    c2n86 -->|Topic navigation| c2n103
    c2n14 -. Section reference .-> c2n67
    c2n49 -. Section reference .-> c2n18
    c2n67 -. Section reference .-> c2n29
```

## Timeline serving and materialization

[Building timelines](#building-timelines) · [Delivering new posts](#delivering-new-posts) · [Handling timeline fan-out](#handling-timeline-fan-out)

### Building timelines

**When should a timeline be assembled?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n2("Assemble on read or precompute?"):::choice
    click c2n2 "#building-timelines"
    c2n3["Materialize per recipient"]:::outcome
    click c2n3 "#building-timelines"
    c2n4["Assemble from relational records"]:::outcome
    click c2n4 "#building-timelines"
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

### Delivering new posts

**How should online readers learn about new posts?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n5("How should clients receive updates?"):::choice
    click c2n5 "#delivering-new-posts"
    c2n6["Push updates to subscribers"]:::outcome
    click c2n6 "#delivering-new-posts"
    c2n7["Poll on an interval"]:::outcome
    click c2n7 "#delivering-new-posts"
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

### Handling timeline fan-out

**Which delivery work can move off the immediate write path?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n8("What drives the delivery workload?"):::choice
    click c2n8 "#handling-timeline-fan-out"
    c2n9["Update recipient views"]:::outcome
    click c2n9 "#handling-timeline-fan-out"
    c2n10["Queue updates"]:::outcome
    click c2n10 "#handling-timeline-fan-out"
    c2n11["Drop some recipient updates"]:::outcome
    click c2n11 "#handling-timeline-fan-out"
    c2n12["Store separately and merge on read"]:::outcome
    click c2n12 "#handling-timeline-fan-out"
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

**Related Topics** · [Building timelines](#building-timelines) · [Fault tolerance scope](#fault-tolerance-scope)

## Performance measurement and overload

[Measuring service performance](#measuring-service-performance) · [Breaking overload feedback](#breaking-overload-feedback) · [Summarizing response times](#summarizing-response-times) · [Evaluating user impact](#evaluating-user-impact) · [Service targets](#service-targets) · [Computing rolling percentiles](#computing-rolling-percentiles)

### Measuring service performance

**Which measurement describes the behavior you need to explain?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n14("What are you trying to measure?"):::choice
    click c2n14 "#measuring-service-performance"
    c2n15["Measure response time at the client"]:::outcome
    click c2n15 "#measuring-service-performance"
    c2n16["Measure service time"]:::outcome
    click c2n16 "#measuring-service-performance"
    c2n17["Measure throughput under load"]:::outcome
    click c2n17 "#measuring-service-performance"
    c2n14 -->|User wait| c2n15
    c2n14 -->|Active processing| c2n16
    c2n14 -->|Request or data handling rate and capacity| c2n17
```

Response time spans the request and response, including network transit, waiting before processing, active work, and possible outbound buffering. Latency is time spent waiting or in transit. Similar requests can vary due to retransmissions, scheduling, garbage collection, page faults, and other delays.

Compare metrics for the same service under the same load. As throughput nears fixed hardware capacity, queueing can sharply increase response time. A slow request can hold up subsequent requests whose own service time would be short. This is head-of-line blocking.

| Factor | Client response time | Service time | Throughput |
| --- | --- | --- | --- |
| Performance | 🟢 Captures the complete user wait | 🟢 Isolates active processing. 🔴 Omits queues and transit from user waits | 🟢 Shows processed requests or data per unit time |
| Scalability | — Not specified in the book | — Not specified in the book | 🟢 Exposes processing capacity for a given resource allocation |

**— Not specified in the book** · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 37–39

*Index* · response time, as performance metric (37), latency versus (38) · service time (38) · network latency/delay (39) · queueing, head-of-line blocking (39) · throughput (37)

**Book references** · “Timeouts and Unbounded Delays,” p. 352.

**Related Topics** · [Breaking overload feedback](#breaking-overload-feedback) · [Summarizing response times](#summarizing-response-times) · [Characterizing growth](#characterizing-growth)

### Breaking overload feedback

**Where can an overloaded service interrupt a retry storm?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n18("Which side can act on overload?"):::choice
    click c2n18 "#breaking-overload-feedback"
    c2n19["Increase and randomize retry delays"]:::outcome
    click c2n19 "#breaking-overload-feedback"
    c2n20["Temporarily limit or stop requests"]:::outcome
    click c2n20 "#breaking-overload-feedback"
    c2n21["Shed load or signal clients to slow down"]:::outcome
    click c2n21 "#breaking-overload-feedback"
    c2n18 -->|Client controls retry timing| c2n19
    c2n18 -->|Client observes recent failures or timeouts| c2n20
    c2n18 -->|Server detects impending overload| c2n21
```

Compare with immediate retries and unrestricted admission at the same offered load. Long queues cause timeouts. Resent requests add load and can sustain overload after normal demand falls, sometimes until the service is reset. Client-side options include randomized exponential backoff, circuit breakers, and token buckets. Servers can reject requests proactively or use backpressure to ask clients to slow down. Queueing and load-balancing algorithms can also influence the outcome. These controls can be combined.

| Factor | Randomized backoff | Circuit breaker or token bucket | Load shedding | Backpressure |
| --- | --- | --- | --- | --- |
| Reliability | 🟢 Spreads repeated attempts in time | 🟢 Limits requests to a struggling service | 🟢 Reduces admitted work near overload | 🟡 Reduces incoming load when clients slow down |
| Availability | — Not specified in the book | 🔴 Temporarily limits attempts to reach the service | 🔴 Rejects some requests to protect service | — Not specified in the book |

**— Not specified in the book** · Performance · Scalability · Consistency · Maintainability

*Source* · Printed pp. 38

*Index* · metastable failure (38) · retry storm (38, 47) · exponential backoff (38) · circuit breaker (limiting retries) (38) · token bucket algorithm (38) · load shedding (38) · backpressure (38) · load balancing (38)

**Related Topics** · [Systematic software faults](#systematic-software-faults)

### Summarizing response times

**Which statistic represents the request experience you care about?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n22("What part of the response distribution matters?"):::choice
    click c2n22 "#summarizing-response-times"
    c2n23["Arithmetic mean"]:::outcome
    click c2n23 "#summarizing-response-times"
    c2n24["Median"]:::outcome
    click c2n24 "#summarizing-response-times"
    c2n25["High percentiles"]:::outcome
    click c2n25 "#summarizing-response-times"
    c2n22 -->|Throughput-limit estimation| c2n23
    c2n22 -->|Typical request wait| c2n24
    c2n22 -->|Slow requests or requests with many required backend calls| c2n25
```

On the same client-side request sample, the median is p50, while p95, p99, and p99.9 expose increasingly rare slow requests. A request waiting for several necessary backend calls remains constrained by the slowest call even when those calls run concurrently. More calls increase exposure to slow responses. Very high percentiles can be hard to improve because rare random delays have more influence and benefits can diminish. Tail requests can include users with unusually large amounts of data.

| Factor | Mean | Median | High percentiles |
| --- | --- | --- | --- |
| Performance | 🟢 Useful for throughput-limit estimates. 🔴 Hides which fraction waited that long | 🟢 Reports the typical wait | 🟢 Shows tail delays that can dominate multi-call requests |

**— Not specified in the book** · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 40–41

*Index* · response time, mean and percentiles (40) · arithmetic mean (40) · latency, tail latency (40, 41) · amplification, of tail latency (41)

**Related Topics** · [Service targets](#service-targets) · [Computing rolling percentiles](#computing-rolling-percentiles)

### Evaluating user impact

**What makes latency evidence usable for a product decision?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n26("Does the comparison separate response delay from content quality?"):::choice
    click c2n26 "#evaluating-user-impact"
    c2n27["Leave the size of the speed effect open"]:::outcome
    click c2n27 "#evaluating-user-impact"
    c2n28["Use the measured effect within the study conditions"]:::outcome
    click c2n28 "#evaluating-user-impact"
    c2n26 -->|Content differs with speed| c2n27
    c2n26 -->|Quality is controlled| c2n28
```

**Options** · Uncontrolled comparison · Quality-controlled comparison

Compare user behavior for fast and slow responses under comparable content conditions. A relationship between speed and behavior can be misleading when the fastest responses have little useful content. Reported effects vary between studies, so the chapter supplies no general conversion or revenue threshold.

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 41

*Index* · response time, impact on users (41)

**Related Topics** · [Summarizing response times](#summarizing-response-times)

### Service targets

**How should user-visible service expectations be stated?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n29("Which part of the service expectation are you specifying?"):::choice
    click c2n29 "#service-targets"
    c2n30["Define percentile response-time objectives"]:::outcome
    click c2n30 "#service-targets"
    c2n31["Define an availability objective"]:::outcome
    click c2n31 "#service-targets"
    c2n32["Specify them in an SLA"]:::outcome
    click c2n32 "#service-targets"
    c2n29 -->|Typical and slow successful responses| c2n30
    c2n29 -->|Requests that succeed| c2n31
    c2n29 -->|Consequences of missing an objective| c2n32
```

For the same service, latency targets describe its response-time distribution, and an availability target can specify the fraction of valid requests that return without error. The objectives can coexist. An SLA adds contractual consequences if the objectives are missed. The book cautions that meaningful availability metrics are difficult to define.

| Factor | Response-time SLO | Availability SLO | SLA |
| --- | --- | --- | --- |
| Performance | 🟢 Makes typical and tail expectations measurable | — Not specified in the book | 🟡 Can include response-time objectives |
| Availability | — Not specified in the book | 🟢 Defines a target for successful valid requests | 🟡 Can include availability objectives |

**— Not specified in the book** · Scalability · Reliability · Consistency · Maintainability

*Source* · Printed pp. 41–42

*Index* · percentiles, in service level objectives (SLOs) (42), in service level agreements (SLAs) (42) · availability, in service level agreements (SLAs) (42) · service level agreements (SLAs) (42, 50)

**Related Topics** · [Summarizing response times](#summarizing-response-times) · [Characterizing growth](#characterizing-growth) · [Fault tolerance scope](#fault-tolerance-scope)

### Computing rolling percentiles

**How should monitoring calculate and combine response-time percentiles?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n33("Are you calculating locally or combining windows or hosts?"):::choice
    click c2n33 "#computing-rolling-percentiles"
    c2n34("Can you afford to keep and sort every observation?"):::choice
    click c2n34 "#computing-rolling-percentiles"
    c2n35["Sort the observations"]:::outcome
    click c2n35 "#computing-rolling-percentiles"
    c2n36["Estimate with a low-overhead algorithm"]:::outcome
    click c2n36 "#computing-rolling-percentiles"
    c2n37["Add the histograms"]:::outcome
    click c2n37 "#computing-rolling-percentiles"
    c2n33 -->|Calculate from one window| c2n34
    c2n34 -->|Yes| c2n35
    c2n34 -->|Too expensive| c2n36
    c2n33 -->|Combine observations across windows or hosts| c2n37
```

For the same rolling monitoring workload, sorting requires keeping all observations in the window. Approximation lowers CPU and memory demands when sorting is too expensive. For aggregation, combine distributions before calculating the percentile. Averaging already-calculated percentiles does not yield the percentile of the combined distribution.

The chapter names HdrHistogram, t-digest, OpenHistogram, and DDSketch as percentile-estimation libraries. It leaves the choice among them open.

| Factor | Store and sort | Estimate | Add histograms across sources |
| --- | --- | --- | --- |
| Performance | 🟡 Sorting all samples can become too expensive | 🟢 Low CPU and memory use for an approximation | — Not specified in the book |

**— Not specified in the book** · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 42

*Index* · percentiles, calculating efficiently (42) · histograms (42) · HdrHistogram (percentile estimation) (42) · t-digest (algorithm) (42) · OpenHistogram (percentile estimation) (42) · DDSketch (percentile estimation) (42)

**Related Topics** · [Summarizing response times](#summarizing-response-times)

## Reliability and fault tolerance

[Fault tolerance scope](#fault-tolerance-scope) · [Testing fault handling](#testing-fault-handling) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Systematic software faults](#systematic-software-faults) · [Operational changes](#operational-changes) · [Incident learning](#incident-learning) · [Reliability priorities](#reliability-priorities)

### Fault tolerance scope

**Which faults should a service tolerate, and which should it prevent?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n39("Can the effect of the fault be contained or recovered?"):::choice
    click c2n39 "#fault-tolerance-scope"
    c2n40["Keep required service running through the fault"]:::outcome
    click c2n40 "#fault-tolerance-scope"
    c2n41["Prioritize prevention"]:::outcome
    click c2n41 "#fault-tolerance-scope"
    c2n39 -->|Yes, within a defined fault model| c2n40
    c2n39 -->|No remedy after the event| c2n41
```

Compare the options for a service with a defined SLO and known failure effects. A fault is at the component level. A system failure occurs when the required service is missed. An indispensable component is a single point of failure. Specify the types and number of simultaneous faults the design covers. When a worker takes over a derived-data update, the chapter calls for avoiding both missing and duplicated deliveries.

Reliability includes correct functionality under expected workload, tolerance of unexpected use, adequate performance, and protection against abuse. A disclosure of sensitive data cannot be undone.

| Factor | Tolerate and recover | Prevent |
| --- | --- | --- |
| Reliability | 🟢 Contains supported faults before they violate the SLO | 🟢 Addresses events whose effect cannot be repaired |
| Consistency | 🟡 Exactly-once takeover requires avoiding omissions and duplicates | — Not specified in the book |

**— Not specified in the book** · Performance · Scalability · Availability · Maintainability

*Source* · Printed pp. 43–44

*Index* · fault tolerance (43-49) · faults, failures versus (43) · exactly-once semantics (44)

**Book references** · Chapter 12 discusses exactly-once semantics.

**Related Topics** · [Testing fault handling](#testing-fault-handling) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Service targets](#service-targets) · [Handling timeline fan-out](#handling-timeline-fan-out)

### Testing fault handling

**Should faults be deliberately triggered to exercise recovery?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n42("Does the system have a fault-tolerance mechanism to exercise?"):::choice
    click c2n42 "#testing-fault-handling"
    c2n43["Inject faults to test recovery"]:::outcome
    click c2n43 "#testing-fault-handling"
    c2n44["Define the tolerance scope first"]:::outcome
    click c2n44 "#testing-fault-handling"
    c2n42 -->|Yes, for the selected faults| c2n43
    c2n42 -->|No mechanism for the selected faults| c2n44
```

Compare deliberate exercises with relying on naturally occurring faults to run the same recovery paths. Fault injection increases exposure to those paths and can reveal bugs in error handling. Chaos engineering uses such experiments to build confidence in the mechanisms.

| Factor | Deliberately inject supported faults | Rely on natural occurrence |
| --- | --- | --- |
| Reliability | 🟢 Exercises recovery and error handling repeatedly | 🔴 No deliberate exercise of those paths |

**— Not specified in the book** · Performance · Scalability · Availability · Consistency · Maintainability

*Source* · Printed pp. 44

*Index* · fault injection (44) · chaos engineering (44) · fault tolerance (43-49)

**Related Topics** · [Fault tolerance scope](#fault-tolerance-scope)

### Hardware redundancy and placement

**At what level must the service survive hardware loss?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n45("What loss must the service withstand?"):::choice
    click c2n45 "#hardware-redundancy-and-placement"
    c2n46["Keep replacement practical"]:::outcome
    click c2n46 "#hardware-redundancy-and-placement"
    c2n47["Add hardware redundancy"]:::outcome
    click c2n47 "#hardware-redundancy-and-placement"
    c2n48["Tolerate node loss across failure domains"]:::outcome
    click c2n48 "#hardware-redundancy-and-placement"
    c2n45 -->|Rare replaceable hardware faults on a small system| c2n46
    c2n45 -->|Individual components in one machine| c2n47
    c2n45 -->|Whole machines, racks, or zones| c2n48
```

Small systems can often live with rare faults if replacement is straightforward. In large systems, hardware faults become routine. Drives, power, and memory can fail, CPUs can silently return wrong results, and an entire site can become unavailable or be destroyed. RAID, redundant power, and backup power can help at their respective levels. Redundancy works best with independent faults, and co-located resources can fail together.

Compare the options as the fault expands from a replaceable component to a whole location. Zone-aware software takeover can preserve service during loss of a machine or site if enough independent resources survive. On a fault-tolerant multi-node service, restarting nodes in turn also allows rolling upgrades during maintenance.

| Factor | Replace failed hardware | Hardware redundancy | Software takeover across failure domains |
| --- | --- | --- | --- |
| Reliability | 🟡 Suitable when faults are rare and replacement is easy | 🟡 Effective for covered, largely independent component faults | 🟡 Covers node or zone loss within the design's fault limits |
| Availability | 🔴 Single-server reboots require downtime | 🟢 Improves individual machine uptime | 🟢 Survives covered outages and allows rolling restarts |

**— Not specified in the book** · Performance · Scalability · Consistency · Maintainability

*Source* · Printed pp. 44–46

*Index* · hardware faults (44) · availability zones (45) · RAID (Redundant Array of Independent Disks) (45) · rolling upgrades (46)

**Book references** · “Distributed Versus Single-Node Systems,” p. 19. Chapters 6 and 10 cover fault tolerance techniques. Chapter 5 covers rolling upgrades.

**Related Topics** · [Fault tolerance scope](#fault-tolerance-scope) · [Systematic software faults](#systematic-software-faults) · [Operational controls](#operational-controls)

### Systematic software faults

**How should a system address faults shared by multiple nodes or services?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n49("Which systematic failure mechanism can you address?"):::choice
    click c2n49 "#systematic-software-faults"
    c2n50["Examine assumptions and test interactions"]:::outcome
    click c2n50 "#systematic-software-faults"
    c2n51["Isolate processes and allow crash and restart"]:::outcome
    click c2n51 "#systematic-software-faults"
    c2n52["Break feedback loops"]:::outcome
    click c2n52 "#systematic-software-faults"
    c2n53["Measure, monitor, and analyze behavior"]:::outcome
    click c2n53 "#systematic-software-faults"
    c2n49 -->|Shared trigger, hidden assumptions, or interactions| c2n50
    c2n49 -->|Runaway process or resource exhaustion| c2n51
    c2n49 -->|Self-reinforcing load or cascading effects| c2n52
    c2n49 -->|Failure unfolds only in production| c2n53
```

Replicas running the same software can share the same trigger. A dependency can stall or return corrupted responses, and independently tested systems can still behave unexpectedly in combination. The chapter describes complementary mitigations with no single universal remedy.

Compare each measure with leaving its corresponding failure mechanism unaddressed in the same system.

| Factor | Assumption review and testing | Isolation and restart | Feedback controls | Production monitoring |
| --- | --- | --- | --- | --- |
| Reliability | 🟢 Exercises unusual assumptions and interactions | 🟢 Contains the effects of faulty processes | 🟢 Limits reinforcing overload effects | 🟢 Helps identify faults under real conditions |

**— Not specified in the book** · Performance · Scalability · Availability · Consistency · Maintainability

*Source* · Printed pp. 46–47

*Index* · reliability, software faults (46) · cascading failures (47) · retry storm (38, 47) · monitoring (47)

**Book references** · “When an Overloaded System Won’t Recover,” p. 38.

**Related Topics** · [Breaking overload feedback](#breaking-overload-feedback) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Operational changes](#operational-changes)

### Operational changes

**Which controls reduce the impact of mistakes during changes?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n54("Where can you limit the impact of an operational mistake?"):::choice
    click c2n54 "#operational-changes"
    c2n55["Test and design interfaces for safe actions"]:::outcome
    click c2n55 "#operational-changes"
    c2n56["Roll out gradually"]:::outcome
    click c2n56 "#operational-changes"
    c2n57["Roll back"]:::outcome
    click c2n57 "#operational-changes"
    c2n58["Use monitoring and observability"]:::outcome
    click c2n58 "#operational-changes"
    c2n54 -->|Before deployment| c2n55
    c2n54 -->|During deployment| c2n56
    c2n54 -->|After a problematic configuration change| c2n57
    c2n54 -->|When diagnosis is needed| c2n58
```

Compare the controls with applying the same changes without those safeguards. Handwritten tests and property-based tests exercise expected and varied inputs. Well-designed interfaces encourage the intended action. Gradual rollouts limit how much is changed at once. Rollback provides a quick way to revert configuration, and clear monitoring and observability help diagnose production behavior. Investment can be displaced by feature work, making prioritization an organizational issue.

| Factor | Tests and interfaces | Gradual rollout | Configuration rollback | Monitoring and observability |
| --- | --- | --- | --- | --- |
| Reliability | 🟢 Helps catch faults and avoid mistakes | 🟢 Limits the impact of bad releases | 🟢 Reverts a harmful configuration change quickly | 🟢 Supports diagnosis of production faults |

**— Not specified in the book** · Performance · Scalability · Availability · Consistency · Maintainability

*Source* · Printed pp. 47–48

*Index* · human errors (47) · property-based testing (47) · monitoring (47) · observability (47)

**Book references** · “Problems with Distributed Systems,” p. 20.

**Related Topics** · [Incident learning](#incident-learning) · [Operational controls](#operational-controls) · [Changing system behavior](#changing-system-behavior)

### Incident learning

**How should an organization investigate an incident involving people and software?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n59("How will the investigation explain what happened?"):::choice
    click c2n59 "#incident-learning"
    c2n60["Run a blameless postmortem"]:::outcome
    click c2n60 "#incident-learning"
    c2n61["Reopen the investigation around system conditions"]:::outcome
    click c2n61 "#incident-learning"
    c2n59 -->|Full account of actions, incentives, and system interactions| c2n60
    c2n59 -->|Focus limited to individual error or a prescribed rewrite| c2n61
```

Compare incident reviews for the same service failure. People can explain what made their actions seem reasonable at the time when they can speak without fear of punishment. Use their account to understand operational constraints and interactions, then examine priorities, incentives, and neglected investments. Blame or a simplistic technical prescription can obscure these factors.

| Factor | Blameless investigation | Blame or simplistic prescription |
| --- | --- | --- |
| Reliability | 🟢 Reveals systemic conditions to address before recurrence | 🔴 Misses conditions that allowed the failure |

**— Not specified in the book** · Performance · Scalability · Availability · Consistency · Maintainability

*Source* · Printed pp. 47–48

*Index* · blameless postmortems (48) · sociotechnical systems (47) · reliability, human errors (47)

**Related Topics** · [Operational changes](#operational-changes)

### Reliability priorities

**What consequences should determine how much reliability to provide?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n62("What happens if the system fails?"):::choice
    click c2n62 "#reliability-priorities"
    c2n63["Prioritize preserving data and its recovery"]:::outcome
    click c2n63 "#reliability-priorities"
    c2n64["Treat correctness and service continuity as substantive requirements"]:::outcome
    click c2n64 "#reliability-priorities"
    c2n65["Make the compromise explicit"]:::outcome
    click c2n65 "#reliability-priorities"
    c2n62 -->|Interruption is tolerable but permanent loss is catastrophic| c2n63
    c2n62 -->|Wrong results or outages can cause serious harm| c2n64
    c2n62 -->|Reduced reliability is an acceptable temporary trade-off| c2n65
```

Availability during a short outage and recovery after data corruption are distinct requirements. Think through whether users could regain their data from a backup and what an incorrect output can do to people or organizations. The authors allow knowingly accepting lower reliability to reduce development effort in some situations, with attention to the consequences.

| Factor | Prioritize data recovery | Require reliable operation | Accept a reliability compromise |
| --- | --- | --- | --- |
| Reliability | 🟢 Focuses on preventing irreversible loss | 🟢 Addresses harm from wrong answers and interruptions | 🔴 Accepts weaker behavior when things go wrong |
| Availability | 🟡 Allows downtime where tolerable | 🟡 Depends on consequences of interruption | — Not specified in the book |

**— Not specified in the book** · Performance · Scalability · Consistency · Maintainability

*Source* · Printed pp. 48–49

*Index* · reliability, importance of (48) · evidence, data used as (48)

**Related Topics** · [Fault tolerance scope](#fault-tolerance-scope) · [Service targets](#service-targets)

## Scalability and capacity

[Characterizing growth](#characterizing-growth) · [Scaling architectures](#scaling-architectures) · [Timing scaling work](#timing-scaling-work) · [Component boundaries](#component-boundaries) · [Adjusting capacity](#adjusting-capacity)

### Characterizing growth

**What should stay fixed when you evaluate growth?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n67("What do you need to learn as load increases?"):::choice
    click c2n67 "#characterizing-growth"
    c2n68["Hold resources fixed and measure performance"]:::outcome
    click c2n68 "#characterizing-growth"
    c2n69["Hold required performance fixed and measure resource needs"]:::outcome
    click c2n69 "#characterizing-growth"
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

**Related Topics** · [Measuring service performance](#measuring-service-performance) · [Scaling architectures](#scaling-architectures) · [Timing scaling work](#timing-scaling-work)

### Scaling architectures

**How should additional capacity be organized?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n70("How will additional machines or resources work together?"):::choice
    click c2n70 "#scaling-architectures"
    c2n71["Keep one machine or scale up"]:::outcome
    click c2n71 "#scaling-architectures"
    c2n72("Which interface does storage expose?"):::choice
    click c2n72 "#scaling-architectures"
    c2n73["Traditional shared-disk architecture"]:::outcome
    click c2n73 "#scaling-architectures"
    c2n74["Separate storage and transaction execution"]:::outcome
    click c2n74 "#scaling-architectures"
    c2n75["Scale out with shared-nothing"]:::outcome
    click c2n75 "#scaling-architectures"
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

**Related Topics** · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Component boundaries](#component-boundaries) · [Timing scaling work](#timing-scaling-work)

### Timing scaling work

**When should growth justify revisiting the architecture?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n76("How much do you know about the workload and its growth?"):::choice
    click c2n76 "#timing-scaling-work"
    c2n77["Keep the design simple and flexible"]:::outcome
    click c2n77 "#timing-scaling-work"
    c2n78["Scale along the observed workload dimensions"]:::outcome
    click c2n78 "#timing-scaling-work"
    c2n79["Reexamine architecture fit"]:::outcome
    click c2n79 "#timing-scaling-work"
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

### Component boundaries

**When should a growing system be split into parts?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n80("Can the parts operate largely independently?"):::choice
    click c2n80 "#component-boundaries"
    c2n81["Split along those boundaries"]:::outcome
    click c2n81 "#component-boundaries"
    c2n82["Keep the simpler arrangement"]:::outcome
    click c2n82 "#component-boundaries"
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

**Related Topics** · [Scaling architectures](#scaling-architectures) · [Timing scaling work](#timing-scaling-work) · [Changing system behavior](#changing-system-behavior)

### Adjusting capacity

**Should resource changes happen automatically or manually?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n83("How predictable is load?"):::choice
    click c2n83 "#adjusting-capacity"
    c2n84["Consider manual scaling"]:::outcome
    click c2n84 "#adjusting-capacity"
    c2n85["Consider autoscaling"]:::outcome
    click c2n85 "#adjusting-capacity"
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

**Related Topics** · [Characterizing growth](#characterizing-growth) · [Automation and intervention](#automation-and-intervention)

## Maintainability and change

[Automation and intervention](#automation-and-intervention) · [Operational controls](#operational-controls) · [Managing complexity](#managing-complexity) · [Changing system behavior](#changing-system-behavior) · [Reversing changes](#reversing-changes)

### Automation and intervention

**How far should operations automation go?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n87("What kind of operational work is involved?"):::choice
    click c2n87 "#automation-and-intervention"
    c2n88["Automate routine work"]:::outcome
    click c2n88 "#automation-and-intervention"
    c2n89["Keep skilled operators able to intervene"]:::outcome
    click c2n89 "#automation-and-intervention"
    c2n90["Balance automatic and manual steps"]:::outcome
    click c2n90 "#automation-and-intervention"
    c2n87 -->|Routine upkeep across many machines| c2n88
    c2n87 -->|Rare, complex cases outside automation coverage| c2n89
    c2n87 -->|Automation is itself hard to troubleshoot| c2n90
```

Compare automation with manual handling of the same work. Automation is essential for routine maintenance at very large machine counts, but the cases left for operators tend to be the hardest. A malfunctioning automated system may be harder to diagnose than a comparable system with some manual steps. The right balance depends on the application and the organization.

| Factor | Automate routine work | Retain manual intervention |
| --- | --- | --- |
| Maintainability | 🟢 Simplifies routine upkeep. 🔴 Automated faults can be harder to diagnose | 🟢 Handles edge cases. 🟡 Requires skilled operators for complex failures |

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency

*Source* · Printed pp. 53–54

*Index* · maintainability, operability (53) · operability (53)

**Book references** · “Operations in the Cloud Era,” p. 17.

**Related Topics** · [Operational controls](#operational-controls) · [Adjusting capacity](#adjusting-capacity)

### Operational controls

**Which system features make routine operations and exceptions easier?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n91("What does the operator need?"):::choice
    click c2n91 "#operational-controls"
    c2n92["Expose metrics and support observability"]:::outcome
    click c2n92 "#operational-controls"
    c2n93["Avoid individual machine dependencies"]:::outcome
    click c2n93 "#operational-controls"
    c2n94["Document a predictable operational model"]:::outcome
    click c2n94 "#operational-controls"
    c2n95["Provide defaults and appropriate self-healing with overrides and manual control"]:::outcome
    click c2n95 "#operational-controls"
    c2n91 -->|See and diagnose runtime behavior| c2n92
    c2n91 -->|Take a machine down without interruption| c2n93
    c2n91 -->|Understand the effect of an action| c2n94
    c2n91 -->|Handle normal behavior and exceptional states| c2n95
```

Compare these features with operating the same service without the corresponding support. The measures can coexist. Defaults and self-healing can simplify common actions when appropriate, while overrides and state controls let operators respond to exceptions. Clear documentation and predictable behavior help operators reason about their actions.

| Factor | Metrics and observability | Remove individual machine dependencies | Documentation and predictability | Defaults with manual controls |
| --- | --- | --- | --- | --- |
| Availability | — Not specified in the book | 🟢 Allows machine maintenance without service interruption | — Not specified in the book | — Not specified in the book |
| Maintainability | 🟢 Makes runtime behavior easier to inspect | 🟢 Allows routine work on individual machines | 🟢 Makes actions and effects easier to understand | 🟢 Simplifies routine handling while retaining control |

**— Not specified in the book** · Performance · Scalability · Reliability · Consistency

*Source* · Printed pp. 53–54

*Index* · maintainability, operability (53) · monitoring (54) · observability (54)

**Book references** · “Problems with Distributed Systems,” p. 20.

**Related Topics** · [Automation and intervention](#automation-and-intervention) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Operational changes](#operational-changes)

### Managing complexity

**How should complexity be exposed to maintainers and callers?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n96("Can a clear abstraction hide recurring detail?"):::choice
    click c2n96 "#managing-complexity"
    c2n97["Hide details behind a reusable abstraction"]:::outcome
    click c2n97 "#managing-complexity"
    c2n98["Compare both points of view"]:::outcome
    click c2n98 "#managing-complexity"
    c2n96 -->|Yes, a common interface fits several uses| c2n97
    c2n96 -->|Interface and implementation trade simplicity| c2n98
```

Compare designs for the same requirements. Complexity makes assumptions and interactions easier to overlook, raising the risk of introducing bugs during changes. Prefer a simple solution using familiar and consistent patterns. An implementation may be complex while its interface is straightforward, or implementation may be simple while callers must handle details. The authors leave judgments of simplicity open to context. The boundary between essential and accidental complexity can shift as tooling changes.

A reusable abstraction allows one improvement to benefit many applications. The chapter mentions design patterns and domain-driven design for application abstractions. It discusses transactions, indexes, and event logs as general-purpose building blocks and SQL as a language that hides storage and concurrency mechanisms.

| Factor | Reusable abstraction | Expose implementation detail |
| --- | --- | --- |
| Reliability | 🟢 Shared improvements can benefit all users of the abstraction | 🟡 Complexity can hide assumptions and interactions |
| Maintainability | 🟢 Clear interfaces reduce what callers need to understand | 🟡 Simpler internals can come with a more demanding interface |

**— Not specified in the book** · Performance · Scalability · Availability · Consistency

*Source* · Printed pp. 54–55

*Index* · maintainability, simplicity and managing complexity (54) · complexity, essential and accidental (55) · abstraction (55) · design patterns (55) · domain-driven design (DDD) (55)

**Related Topics** · [Changing system behavior](#changing-system-behavior)

### Changing system behavior

**How can a system accommodate changing requirements?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n99("Which part of the system constrains change?"):::choice
    click c2n99 "#changing-system-behavior"
    c2n100["Use adaptive working practices"]:::outcome
    click c2n100 "#changing-system-behavior"
    c2n101["Use test-driven development and refactoring"]:::outcome
    click c2n101 "#changing-system-behavior"
    c2n102["Favor simple, loosely coupled components and clear abstractions"]:::outcome
    click c2n102 "#changing-system-behavior"
    c2n99 -->|Organization needs to adapt its working process| c2n100
    c2n99 -->|Code changes frequently| c2n101
    c2n99 -->|Services are tightly coupled or hard to understand| c2n102
```

Compare with a system meeting the same current requirements while exposing tight dependencies and complex interactions. Use cases, dependencies, platforms, policy, and load can all change over time. The chapter discusses Agile at the organizational level, test-driven development and refactoring for software development, and evolvability at the scale of a system made up of multiple services.

| Factor | Adaptive working practices | Test-driven development and refactoring | Simple and loosely coupled design |
| --- | --- | --- | --- |
| Maintainability | 🟢 Supports organizational response to change | 🟢 Supports software work in a changing environment | 🟢 Makes system changes easier to reason about and apply |

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency

*Source* · Printed pp. 55–56

*Index* · evolvability (55) · Agile (55) · refactoring (55) · coupling (loose and tight) (56)

**Related Topics** · [Managing complexity](#managing-complexity) · [Reversing changes](#reversing-changes) · [Component boundaries](#component-boundaries)

### Reversing changes

**What should happen before making a high-stakes change?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n103("Can the change be undone if problems appear?"):::choice
    click c2n103 "#reversing-changes"
    c2n104["Keep the option to switch back"]:::outcome
    click c2n104 "#reversing-changes"
    c2n105["Proceed with particular care and minimize irreversibility where possible"]:::outcome
    click c2n105 "#reversing-changes"
    c2n103 -->|A workable route back exists| c2n104
    c2n103 -->|The action is irreversible| c2n105
```

Compare the same change with and without a way back. A return path lowers the stakes if the new system has problems and improves the flexibility to change course. The chapter gives no universal procedure for irreversible changes.

| Factor | Preserve a way back | Irreversible change |
| --- | --- | --- |
| Maintainability | 🟢 Preserves flexibility to change course | 🔴 Higher stakes when the new state causes problems |

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency

*Source* · Printed pp. 56

*Index* · irreversibility, minimizing (56) · evolvability (55)

**Related Topics** · [Changing system behavior](#changing-system-behavior) · [Operational changes](#operational-changes)
