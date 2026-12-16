# Cloud and self-hosting

[Chapter 1](../README.md#topics)  /  [Complete guide](../chapter-01.md#cloud-and-self-hosting)

[Hosting and ownership](#hosting-and-ownership) · [Cloud service layers](#cloud-service-layers) · [Storage and compute](#storage-and-compute)

🟢 Advantage　 🔴 Drawback　 🟡 Depends on the conditions　 **—** Not specified in the book

*Index* numbers refer to the printed pages of the second edition.

## Hosting and ownership

**Who builds the software, and who runs it?** The chapter’s rule of thumb is to keep work that gives the organization a competitive advantage in-house. A vendor can supply routine capabilities. Buying software still leaves a choice about who operates it.

```mermaid
flowchart TD
    Q("Can a provider meet the requirements?")
    Q -->|No| S["Self-host"]
    Q -->|Yes| C("What matters most?")
    C -->|Custom tuning| S
    C -->|Variable load| M["Managed service"]
    C -->|Mixed needs| H["Hybrid approach"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class C,Q choice
    class H,M,S outcome
```

**Self-hosting** is a practical option when demand is predictable and you already run the software. It includes running software on your own hardware and administering it on rented cloud virtual machines (VMs). With infrastructure as a service (IaaS), the provider supplies computing resources. You still administer the software on the VM.

**A managed service** puts the provider in charge of operating that software. It can be especially useful for large, intermittent analytical queries. A scheduled report can wait in a queue to smooth demand. An interactive query may need many machines immediately and release them as soon as it finishes.

| Trade-off | Self-hosted software | Managed service |
| --- | --- | --- |
| Performance | 🟢 Tune the software and hardware for the workload. | 🟡 Provider-specific tuning may be unavailable. |
| Scalability | 🟡 Fixed machines must accommodate the peak. | 🟢 Capacity can grow and shrink as demand changes. |
| Availability | — | 🟡 Many services tolerate individual machine failures. A service outage leaves recovery with the provider. |
| Maintainability | 🟢 Direct access to server logs and operating system metrics helps diagnosis. | 🟡 The provider handles basic administration. Limited access to internals can hinder diagnosis. |

*— Not specified in the book* · Reliability · Consistency

**What remains with your team.** Even with managed services, you still connect services, track quotas and resource use, monitor load, diagnose failures, and keep the application and its libraries secure. DevOps and site reliability engineering (SRE) emphasize repeatable automation, learning from incidents, and preserving knowledge as people move between teams.

**Related** · [Cloud service layers](#cloud-service-layers) · [Serverless execution](03-distribution.md#serverless-execution)

*Index* · build or buy (12) · self-hosting (12) · infrastructure as a service (IaaS) (12, 15) · cloud services, pros and cons (13–14) · operations teams (17) · quotas (18)

[↑ Chapter topics](../README.md#topics)

## Cloud service layers

**Does an existing service already do what you need?** A higher-level service is usually specialized. If its assumptions fit, it can save you from assembling the same capability. If none fits, move down a layer and build from components you can combine.

```mermaid
flowchart TD
    Q("Does an existing service fit?")
    Q -->|Yes| H["Use that service"]
    Q -->|No| L("What does the software expect?")
    L -->|OS and filesystem| V["Run on a VM"]
    L -->|Specialized storage APIs| C["Combine services"]
    C -->|Large durable files| O["Object storage"]
    C -->|Small database values| D["Dedicated storage service"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class L,Q choice
    class C,D,H,O,V outcome
```

**Hosting and architecture answer different questions.** A provider can operate a conventional database on VMs. A cloud native database builds on services below it, so it can exploit their behavior when adding compute capacity or recovering from a failure.

| Trade-off | Conventional system on VMs | System designed for cloud services |
| --- | --- | --- |
| Performance | — | 🟢 Some designs perform more work on the same hardware. 🔴 Shared hardware needs protection against interference. |
| Scalability | 🟢 VMs can be provisioned quickly in different sizes. | 🟢 Compute can adapt quickly to load. Some designs support larger datasets. |
| Reliability | — | 🟢 Some designs recover from failures faster. |

*— Not specified in the book* · Availability · Consistency · Maintainability

**Shared hardware.** In a multitenant service, several customers share machines. This can improve utilization and make scaling easier. The provider has to isolate customers so that one customer’s activity does not compromise another’s performance or security.

**Database architectures from Table 1-2**

| Workload | Self-hosted systems | Cloud native systems |
| --- | --- | --- |
| Operational | MySQL, PostgreSQL, MongoDB | AWS Aurora, Azure SQL DB Hyperscale, Google Cloud Spanner |
| Analytical | Teradata, ClickHouse, Spark | Snowflake, Google BigQuery, Azure Synapse Analytics |

**Related** · [Query patterns](01-workloads.md#query-patterns) · [Storage and compute](#storage-and-compute) · [Single node or distributed system](03-distribution.md#single-node-or-distributed-system)

*Index* · cloud native (14–18) · layering (of cloud services) (15) · abstraction (16) · multitenancy (17)

[↑ Chapter topics](../README.md#topics)

## Storage and compute

**What happens to the data when a compute instance disappears?** Replacing a VM can make its local disk inaccessible. Whether that matters depends on whether the data can be recreated and which storage interface the software needs.

```mermaid
flowchart TD
    Q("Must the data survive VM replacement?")
    Q -->|No| L["Local disk as a cache"]
    Q -->|Yes| B("Required interface?")
    B -->|Disk blocks| V["Detachable virtual disk"]
    B -->|Large files| O["Object storage"]
    B -->|Small values| S["Dedicated storage service"]
    S -->|Group values into large blocks| O
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class B,Q choice
    class L,O,S,V outcome
```

A **virtual disk** can move between instances and presents the block interface that conventional disk-based software expects. Each read or write travels over the network. A network disruption can therefore affect ordinary disk access.

An **object store** distributes files across machines behind a simpler API. It suits fairly large objects, from hundreds of kilobytes to several gigabytes. Cloud databases often manage smaller values separately and put larger blocks of values into the object store.

| Trade-off | Instance-local disk | Virtual disk | Object storage |
| --- | --- | --- | --- |
| Performance | — | 🔴 Disk emulation adds overhead. | 🟡 Processing elsewhere requires moving data over the network. |
| Scalability | — | — | 🟢 Files spread across machines beyond one disk’s capacity. |
| Reliability | — | 🔴 Network faults can interrupt I/O. | 🟢 Data survives individual disk or machine failures. |
| Availability | 🔴 Losing the instance can cut off access. | 🟢 A disk can be attached to another instance. | — |

*— Not specified in the book* · Consistency · Maintainability

**The physical boundary matters.** A redundant array of independent disks (RAID) protects against an individual disk failing on a machine. Separating storage from compute addresses a different event, the loss or replacement of the compute instance itself. Once compute runs elsewhere, data must cross a network.

**Tools.** Amazon EBS, Azure managed disks, and Google Cloud persistent disks provide virtual disks. Amazon S3, Azure Blob Storage, and Cloudflare R2 provide object storage.

**Related** · [Systems of record and caches](01-workloads.md#data-authority) · [Distribution and network calls](03-distribution.md#single-node-or-distributed-system)

*Index* · object storage (15) · ephemeral storage (16) · virtual block device (16) · disaggregation, of storage and compute (17)

[↑ Chapter topics](../README.md#topics)
