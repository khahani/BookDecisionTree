# Distributed and single-node systems

[Chapter 1](../README.md#topics)  /  [Complete guide](../chapter-01.md#distributed-and-single-node-systems)

[Single node or distributed system](#single-node-or-distributed-system) · [Service boundaries](#service-boundaries) · [Serverless execution](#serverless-execution) · [Cloud computing and supercomputing](#cloud-computing-and-supercomputing)

🟢 Advantage　 🔴 Drawback　 🟡 Depends on the conditions　 **—** Not specified in the book

*Index* numbers refer to the printed pages of the second edition.

## Single node or distributed system

**Which part has to cross a network?** Users on different devices already communicate over a network. A service that processes data held by another service does too. A particular computation inside that system may still fit on one machine.

```mermaid
flowchart TD
    Q("Is distribution unavoidable?")
    Q -->|Yes| D["Plan for network failures"]
    Q -->|No| F("What does one node lack?")
    F -->|Capacity| S["Spread the load"]
    F -->|Failover| R["Add redundancy"]
    F -->|Neither| L("Other placement needs?")
    L -->|Yes| P["Match nodes to the workload"]
    L -->|No| K["Keep one node"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class F,L,Q choice
    class D,K,P,R,S outcome
```

**Start with the requirement.** A larger cluster is no guarantee of a faster result. A call inside one process is much faster than a network round trip. For large datasets, running the computation where the data already sits can outperform moving the data to other machines.

| Reason to distribute | What changes in the design |
| --- | --- |
| Failure tolerance | Redundant machines let another node take over when one fails. |
| Capacity | Spread data or computation when a single machine cannot hold or process it. |
| Geographic latency | Place servers close to users to shorten the network path. |
| Elasticity | Add and release resources as load varies. A fixed machine has to handle the peak. |
| Specialized hardware | Match each part to the hardware it needs, such as disks, memory, CPUs, or GPUs. |
| Data residence | Where applicable rules require local processing and storage in several jurisdictions, place data accordingly. |
| Energy use | If a job can move in time or space, run it where renewable power is plentiful and the grid is less strained. |

| Trade-off | Single machine | Distributed system |
| --- | --- | --- |
| Performance | 🟢 Local calls and local data access avoid network transfers. | 🟡 Nearby servers reduce geographic delay. Remote calls and bulk transfers add delay. |
| Scalability | 🔴 Bounded by one machine’s resources. | 🟢 Work can be spread across nodes when one machine runs out of capacity. |
| Reliability | — | 🟡 Redundancy can tolerate faults. Network calls introduce new failure modes. |
| Availability | — | 🟢 Another machine can take over if the system provides redundancy. |
| Consistency | — | 🟡 With separate service databases, the application must coordinate shared facts. |
| Maintainability | 🟢 A workload on one machine is often simpler. | 🔴 Diagnosing a slow chain of calls is harder. |

**A timeout leaves the outcome unknown.** The caller knows it received no reply. It cannot tell from that fact alone whether the service received the request. Repeating the call can be unsafe. To investigate a slow request, trace which service called which other service, the operation, and the time spent in each call.

**Tools.** DuckDB, SQLite, and KùzuDB can run on a single node. OpenTelemetry, Zipkin, and Jaeger trace calls across services.

**Related** · [Storage and compute](02-cloud.md#storage-and-compute) · [Service boundaries](#service-boundaries) · [Failure recovery](#cloud-computing-and-supercomputing)

*Index* · distributed systems, reasons for using (19) · distributed systems, problems with (20) · elasticity (19) · data residence laws (20) · observability (20) · tracing (20)

[↑ Chapter topics](../README.md#topics)

## Service boundaries

**Would separate teams benefit from releasing changes independently?** This is the central reason the chapter gives for microservices. A service has a defined purpose, an API, and a team responsible for it. The same process can serve requests and call other services.

```mermaid
flowchart TD
    Q("Do teams need independent releases?")
    Q -->|No| K["Keep it simple"]
    Q -->|Yes| S["Define services and owners"]
    S --> D("Who uses the tables?")
    D -->|Several services| C["Schema changes affect callers"]
    D -->|Owner alone| A["Expose an API"]
    A --> F("Do facts span services?")
    F -->|Yes| X["Coordinate across services"]
    F -->|No| I["Keep changes internal"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class D,F,Q choice
    class A,C,I,K,S,X outcome
```

**Database ownership is part of the boundary.** When services query one another’s tables directly, the table structure becomes part of the interface. A schema change can affect other services, and a heavy query in one can slow another. A service-owned database hides that structure behind the API.

**Independence has limits.** Clients still depend on the API fields they consume. A field change can break a client and remain undetected until deployment. Testing a service may also require running its dependencies. Each service needs deployment, monitoring, logs, and alerts.

| Trade-off | Simple application or local call | Independently deployed services |
| --- | --- | --- |
| Performance | 🟢 In-process calls avoid network latency. | 🔴 Remote calls add delay. Sharing one database also permits query interference. |
| Scalability | — | 🟢 Each service can receive resources suited to its own load. |
| Reliability | — | 🔴 Remote calls can fail or time out. API changes can break clients. |
| Availability | — | — |
| Consistency | — | 🔴 With separate databases, consistency across services becomes application work. |
| Maintainability | 🟢 Fewer teams may have little need for separate services. | 🟡 Teams can release independently, but dependency testing and API evolution become harder. |

Distributed transactions can coordinate updates across databases. The chapter notes that many databases lack support and that such coordination conflicts with service independence. This helps explain their limited use in microservices.

**Tools.** OpenAPI and gRPC help define the contract between callers and services. Kubernetes supports deployment and orchestration.

**Related** · [Single node or distributed system](#single-node-or-distributed-system) · [Workload isolation](01-workloads.md#workload-isolation) · [Serverless execution](#serverless-execution)

*Index* · microservices (21) · service-oriented architecture (SOA) (21) · orchestration (service deployment) (12, 22) · OpenAPI (service definition format) (22) · gRPC (service calls) (22)

[↑ Chapter topics](../README.md#topics)

## Serverless execution

**Who decides when compute starts and stops?** This is a deployment choice. It is separate from the choice of how many services to build.

```mermaid
flowchart TD
    Q("Who controls instance lifetime?")
    Q -->|Your team| V["Manage VMs directly"]
    Q -->|Provider| F("Does the function fit the limits?")
    F -->|No| C["Runtime or time limit rules it out"]
    F -->|Yes| S["Function as a service"]
    S --> P["Allow for a slow first invocation"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class F,Q choice
    class C,P,S,V outcome
```

With **function as a service (FaaS)**, incoming requests drive resource allocation. The provider can run successive invocations on different servers. Many providers limit execution time or supported runtimes. Check both limits alongside first-invocation latency when comparing the models.

| Trade-off | Explicit VM management | Serverless functions |
| --- | --- | --- |
| Performance | — | 🔴 The first invocation may start slowly. |
| Scalability | 🟡 You decide when to add or stop instances. | 🟢 The provider allocates and releases capacity in response to requests. |

*— Not specified in the book* · Reliability · Availability · Consistency · Maintainability

**Terminology.** BigQuery and some Kafka offerings also use *serverless* to signal automatic scaling and billing by usage. The term alone leaves open how the provider runs the service.

**Related** · [Hosting and ownership](02-cloud.md#hosting-and-ownership) · [Service boundaries](#service-boundaries)

*Index* · serverless (22) · function as a service (FaaS) (22) · virtual machines (15)

[↑ Chapter topics](../README.md#topics)

## Cloud computing and supercomputing

**Can the whole job pause when a node fails?** A long scientific computation and an always-on service can both use many machines. The point at which they can tolerate interruption changes the recovery strategy.

```mermaid
flowchart TD
    Q("What must survive a failure?")
    Q -->|An online service| C["Keep serving requests"]
    C --> R["Avoid stopping the entire cluster"]
    Q -->|Restartable batch job| H["Save checkpoints periodically"]
    H --> F["Repair the node and resume from a checkpoint"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class Q choice
    class C,F,H,R outcome
```

**High-performance computing (HPC)** commonly runs large batch computations on nearby nodes with predictable communication patterns. Shared memory and remote direct memory access (RDMA) can offer high bandwidth and low latency in a trusted environment.

**Cloud datacenters** can span regions and share infrastructure among organizations that do not trust each other. Isolation, encryption, and authentication matter in that setting. The boundaries overlap, particularly for large analytical workloads.

| Trade-off | Cloud service | HPC batch job |
| --- | --- | --- |
| Performance | 🟡 Datacenter networks aim for high overall bandwidth. | 🟢 Specialized networks can exploit known communication patterns. |
| Reliability | — | 🟢 Checkpoints let the computation resume after repair. |
| Availability | 🟢 Continuous service is a design goal. | 🔴 A node failure may stop the entire job until recovery. |

*— Not specified in the book* · Scalability · Consistency · Maintainability

**Related** · [Redundancy and placement](#single-node-or-distributed-system) · [Shared cloud hardware](02-cloud.md#cloud-service-layers)

*Index* · high-performance computing (HPC) (23) · online systems (23) · supercomputers (23) · RDMA (Remote Direct Memory Access) (15, 23) · resource isolation (23)

[↑ Chapter topics](../README.md#topics)
