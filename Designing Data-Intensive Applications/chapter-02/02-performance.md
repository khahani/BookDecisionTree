# Performance measurement and overload

[Measuring service performance](#measuring-service-performance) · [Breaking overload feedback](#breaking-overload-feedback) · [Summarizing response times](#summarizing-response-times) · [Evaluating user impact](#evaluating-user-impact) · [Service targets](#service-targets) · [Computing rolling percentiles](#computing-rolling-percentiles)

*Designing Data-Intensive Applications* · Martin Kleppmann and Chris Riccomini · Second edition (February 2026) · Chapter 2

[Chapter guide and Chapter Graph](../chapter-02.md#chapter-graph)

🟢 Advantage under the stated conditions · 🔴 Drawback under the stated conditions · 🟡 Depends on a condition stated in the book · ≈ The authors explicitly describe no material difference · **— Not specified in the book**

## Measuring service performance

**Which measurement describes the behavior you need to explain?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n14("What are you trying to measure?"):::choice
    click c2n14 "./02-performance.md#measuring-service-performance"
    c2n15["Measure response time at the client"]:::outcome
    click c2n15 "./02-performance.md#measuring-service-performance"
    c2n16["Measure service time"]:::outcome
    click c2n16 "./02-performance.md#measuring-service-performance"
    c2n17["Measure throughput under load"]:::outcome
    click c2n17 "./02-performance.md#measuring-service-performance"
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

**Related Topics** · [Breaking overload feedback](#breaking-overload-feedback) · [Summarizing response times](#summarizing-response-times) · [Characterizing growth](./04-scalability.md#characterizing-growth)

## Breaking overload feedback

**Where can an overloaded service interrupt a retry storm?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n18("Which side can act on overload?"):::choice
    click c2n18 "./02-performance.md#breaking-overload-feedback"
    c2n19["Increase and randomize retry delays"]:::outcome
    click c2n19 "./02-performance.md#breaking-overload-feedback"
    c2n20["Temporarily limit or stop requests"]:::outcome
    click c2n20 "./02-performance.md#breaking-overload-feedback"
    c2n21["Shed load or signal clients to slow down"]:::outcome
    click c2n21 "./02-performance.md#breaking-overload-feedback"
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

**Related Topics** · [Systematic software faults](./03-reliability.md#systematic-software-faults)

## Summarizing response times

**Which statistic represents the request experience you care about?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n22("What part of the response distribution matters?"):::choice
    click c2n22 "./02-performance.md#summarizing-response-times"
    c2n23["Arithmetic mean"]:::outcome
    click c2n23 "./02-performance.md#summarizing-response-times"
    c2n24["Median"]:::outcome
    click c2n24 "./02-performance.md#summarizing-response-times"
    c2n25["High percentiles"]:::outcome
    click c2n25 "./02-performance.md#summarizing-response-times"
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

## Evaluating user impact

**What makes latency evidence usable for a product decision?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n26("Does the comparison separate response delay from content quality?"):::choice
    click c2n26 "./02-performance.md#evaluating-user-impact"
    c2n27["Leave the size of the speed effect open"]:::outcome
    click c2n27 "./02-performance.md#evaluating-user-impact"
    c2n28["Use the measured effect within the study conditions"]:::outcome
    click c2n28 "./02-performance.md#evaluating-user-impact"
    c2n26 -->|Content differs with speed| c2n27
    c2n26 -->|Quality is controlled| c2n28
```

**Options** · Uncontrolled comparison · Quality-controlled comparison

Compare user behavior for fast and slow responses under comparable content conditions. A relationship between speed and behavior can be misleading when the fastest responses have little useful content. Reported effects vary between studies, so the chapter supplies no general conversion or revenue threshold.

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · Printed pp. 41

*Index* · response time, impact on users (41)

**Related Topics** · [Summarizing response times](#summarizing-response-times)

## Service targets

**How should user-visible service expectations be stated?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n29("Which part of the service expectation are you specifying?"):::choice
    click c2n29 "./02-performance.md#service-targets"
    c2n30["Define percentile response-time objectives"]:::outcome
    click c2n30 "./02-performance.md#service-targets"
    c2n31["Define an availability objective"]:::outcome
    click c2n31 "./02-performance.md#service-targets"
    c2n32["Specify them in an SLA"]:::outcome
    click c2n32 "./02-performance.md#service-targets"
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

**Related Topics** · [Summarizing response times](#summarizing-response-times) · [Characterizing growth](./04-scalability.md#characterizing-growth) · [Fault tolerance scope](./03-reliability.md#fault-tolerance-scope)

## Computing rolling percentiles

**How should monitoring calculate and combine response-time percentiles?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n33("Are you calculating locally or combining windows or hosts?"):::choice
    click c2n33 "./02-performance.md#computing-rolling-percentiles"
    c2n34("Can you afford to keep and sort every observation?"):::choice
    click c2n34 "./02-performance.md#computing-rolling-percentiles"
    c2n35["Sort the observations"]:::outcome
    click c2n35 "./02-performance.md#computing-rolling-percentiles"
    c2n36["Estimate with a low-overhead algorithm"]:::outcome
    click c2n36 "./02-performance.md#computing-rolling-percentiles"
    c2n37["Add the histograms"]:::outcome
    click c2n37 "./02-performance.md#computing-rolling-percentiles"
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
