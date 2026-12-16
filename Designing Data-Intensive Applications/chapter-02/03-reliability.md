# Reliability and fault tolerance

[Fault tolerance scope](#fault-tolerance-scope) · [Testing fault handling](#testing-fault-handling) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Systematic software faults](#systematic-software-faults) · [Operational changes](#operational-changes) · [Incident learning](#incident-learning) · [Reliability priorities](#reliability-priorities)

*Designing Data-Intensive Applications* · Martin Kleppmann and Chris Riccomini · Second edition (February 2026) · Chapter 2

[Chapter guide and Chapter Graph](../chapter-02.md#chapter-graph)

🟢 Advantage under the stated conditions · 🔴 Drawback under the stated conditions · 🟡 Depends on a condition stated in the book · ≈ The authors explicitly describe no material difference · **— Not specified in the book**

## Fault tolerance scope

**Which faults should a service tolerate, and which should it prevent?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n39("Can the effect of the fault be contained or recovered?"):::choice
    click c2n39 "./03-reliability.md#fault-tolerance-scope"
    c2n40["Keep required service running through the fault"]:::outcome
    click c2n40 "./03-reliability.md#fault-tolerance-scope"
    c2n41["Prioritize prevention"]:::outcome
    click c2n41 "./03-reliability.md#fault-tolerance-scope"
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

**Related Topics** · [Testing fault handling](#testing-fault-handling) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Service targets](./02-performance.md#service-targets) · [Handling timeline fan-out](./01-timeline-serving.md#handling-timeline-fan-out)

## Testing fault handling

**Should faults be deliberately triggered to exercise recovery?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n42("Does the system have a fault-tolerance mechanism to exercise?"):::choice
    click c2n42 "./03-reliability.md#testing-fault-handling"
    c2n43["Inject faults to test recovery"]:::outcome
    click c2n43 "./03-reliability.md#testing-fault-handling"
    c2n44["Define the tolerance scope first"]:::outcome
    click c2n44 "./03-reliability.md#testing-fault-handling"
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

## Hardware redundancy and placement

**At what level must the service survive hardware loss?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n45("What loss must the service withstand?"):::choice
    click c2n45 "./03-reliability.md#hardware-redundancy-and-placement"
    c2n46["Keep replacement practical"]:::outcome
    click c2n46 "./03-reliability.md#hardware-redundancy-and-placement"
    c2n47["Add hardware redundancy"]:::outcome
    click c2n47 "./03-reliability.md#hardware-redundancy-and-placement"
    c2n48["Tolerate node loss across failure domains"]:::outcome
    click c2n48 "./03-reliability.md#hardware-redundancy-and-placement"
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

**Related Topics** · [Fault tolerance scope](#fault-tolerance-scope) · [Systematic software faults](#systematic-software-faults) · [Operational controls](./05-maintainability.md#operational-controls)

## Systematic software faults

**How should a system address faults shared by multiple nodes or services?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n49("Which systematic failure mechanism can you address?"):::choice
    click c2n49 "./03-reliability.md#systematic-software-faults"
    c2n50["Examine assumptions and test interactions"]:::outcome
    click c2n50 "./03-reliability.md#systematic-software-faults"
    c2n51["Isolate processes and allow crash and restart"]:::outcome
    click c2n51 "./03-reliability.md#systematic-software-faults"
    c2n52["Break feedback loops"]:::outcome
    click c2n52 "./03-reliability.md#systematic-software-faults"
    c2n53["Measure, monitor, and analyze behavior"]:::outcome
    click c2n53 "./03-reliability.md#systematic-software-faults"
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

**Related Topics** · [Breaking overload feedback](./02-performance.md#breaking-overload-feedback) · [Hardware redundancy and placement](#hardware-redundancy-and-placement) · [Operational changes](#operational-changes)

## Operational changes

**Which controls reduce the impact of mistakes during changes?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n54("Where can you limit the impact of an operational mistake?"):::choice
    click c2n54 "./03-reliability.md#operational-changes"
    c2n55["Test and design interfaces for safe actions"]:::outcome
    click c2n55 "./03-reliability.md#operational-changes"
    c2n56["Roll out gradually"]:::outcome
    click c2n56 "./03-reliability.md#operational-changes"
    c2n57["Roll back"]:::outcome
    click c2n57 "./03-reliability.md#operational-changes"
    c2n58["Use monitoring and observability"]:::outcome
    click c2n58 "./03-reliability.md#operational-changes"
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

**Related Topics** · [Incident learning](#incident-learning) · [Operational controls](./05-maintainability.md#operational-controls) · [Changing system behavior](./05-maintainability.md#changing-system-behavior)

## Incident learning

**How should an organization investigate an incident involving people and software?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n59("How will the investigation explain what happened?"):::choice
    click c2n59 "./03-reliability.md#incident-learning"
    c2n60["Run a blameless postmortem"]:::outcome
    click c2n60 "./03-reliability.md#incident-learning"
    c2n61["Reopen the investigation around system conditions"]:::outcome
    click c2n61 "./03-reliability.md#incident-learning"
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

## Reliability priorities

**What consequences should determine how much reliability to provide?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n62("What happens if the system fails?"):::choice
    click c2n62 "./03-reliability.md#reliability-priorities"
    c2n63["Prioritize preserving data and its recovery"]:::outcome
    click c2n63 "./03-reliability.md#reliability-priorities"
    c2n64["Treat correctness and service continuity as substantive requirements"]:::outcome
    click c2n64 "./03-reliability.md#reliability-priorities"
    c2n65["Make the compromise explicit"]:::outcome
    click c2n65 "./03-reliability.md#reliability-priorities"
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

**Related Topics** · [Fault tolerance scope](#fault-tolerance-scope) · [Service targets](./02-performance.md#service-targets)
