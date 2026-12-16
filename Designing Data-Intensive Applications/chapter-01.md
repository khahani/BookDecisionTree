# Trade-Offs in Data Systems Architecture

*Designing Data-Intensive Applications* · Chapter 1 · Martin Kleppmann and Chris Riccomini · Second edition

A team can self-host a database in the cloud. An operational system can hold both original records and derived data. Even in a distributed application, a computation may fit on a single machine. Each choice below starts with a different property of the workload.

## Topics

| Topic | Decision paths |
| --- | --- |
| **[Operational and analytical systems](#operational-and-analytical-systems)** | [OLTP, OLAP, or real-time analytics](#query-patterns) · [Direct queries, warehouse, or HTAP](#workload-isolation) · [Warehouse, lake, or both](#analytical-storage) · [System of record or derived data](#data-authority) |
| **[Cloud and self-hosting](#cloud-and-self-hosting)** | [Who builds and runs the software](#hosting-and-ownership) · [Service layers and VMs](#cloud-service-layers) · [Local, virtual, or object storage](#storage-and-compute) |
| **[Distributed and single-node systems](#distributed-and-single-node-systems)** | [Node count and placement](#single-node-or-distributed-system) · [Microservices and database ownership](#service-boundaries) · [VMs or functions](#serverless-execution) · [Cloud or HPC](#cloud-computing-and-supercomputing) |
| **[Data systems, law, and society](#data-systems-law-and-society)** | [Personal data, retention, and erasure](#retention-and-erasure) |

**Reading the tables.** Each comparison applies to the workload described above it. A dash leaves the comparison open. It does not mean that two options are equal.

🟢 Advantage　 🔴 Drawback　 🟡 Depends on the conditions　 **—** Not specified in the book

*Index* entries use the terms and printed page numbers from the second edition.

## Data system building blocks

| Component | Role |
| --- | --- |
| Database | Keep data available for later retrieval. |
| Cache | Reuse an expensive result to speed up reads. |
| Search index | Find records by keyword or filter. |
| Stream processor | Handle changes as events arrive. |
| Batch processor | Reprocess accumulated data periodically. |

A stateless backend forgets request-specific information when it finishes a request. Any state needed later must persist on the client or in server-side data infrastructure.

*Index* · data-intensive applications (1) · data systems, goals for using (2) · backend (3) · stateless systems (3)

---

## Operational and analytical systems

[Query patterns](#query-patterns) · [Workload isolation](#workload-isolation) · [Analytical storage](#analytical-storage) · [Data authority](#data-authority)

### Query patterns

**How much data must a typical query read?** A point query finds a few records by key. An aggregate can return a single number after scanning a large share of the database.

```mermaid
flowchart TD
    Q("Read pattern?")
    Q -->|Point reads| O["OLTP"]
    Q -->|Aggregates| T("Serving goal?")
    T -->|High throughput| A["Traditional OLAP"]
    T -->|Low latency| R["Real-time analytics"]
    Q -->|Both in one app| H["Consider HTAP"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class Q,T choice
    class A,H,O,R outcome
```

**Online transaction processing (OLTP)** handles many short requests. The application usually defines the queries, reads current state by key, and inserts, updates, or deletes individual records. In this chapter, *transaction* has the broad sense of a low-latency read or write.

**Online analytical processing (OLAP)** answers questions about a collection of records. Analysts often write their own queries over historical data. A traditional analytical database typically imports data in batches and optimizes query throughput. **Product analytics** brings aggregate queries into a user-facing product. Here, both the delay before new data arrives and the time to answer a query matter.

| Trade-off | OLTP | Traditional OLAP | Real-time analytics |
| --- | --- | --- | --- |
| Performance | 🟢 Fast point reads and writes. 🔴 Expensive scans can delay other users. | 🟢 Throughput for large queries. 🟡 New data often arrives in batches. | 🟢 Continuous ingestion and low query latency. |

*— Not specified in the book* · Scalability · Reliability · Availability · Consistency · Maintainability

**Tools.** Tableau, Looker, and Microsoft Power BI let analysts generate queries. Pinot, Druid, and ClickHouse support real-time analytics.

**Where the paths meet.** A fast aggregate is still an analytical query. If one application also updates individual records, see [hybrid transactional/analytical processing (HTAP)](#workload-isolation). For a result that must change as events arrive, see [data pipelines](#analytical-storage).

*Index* · point queries (5) · online transaction processing (OLTP) (5) · online analytical processing (OLAP) (5) · product analytics (6)

[↑ Chapter topics](#topics)

### Workload isolation

**Does one application need both access patterns, or do analysts need data from several applications?** The first case favors a hybrid engine. The second favors a shared analytical copy.

```mermaid
flowchart TD
    Q("Scope of the query?")
    Q -->|Several operational systems| W["Use a warehouse"]
    Q -->|One application| B("Scans and fast row updates?")
    B -->|Yes| H["Consider HTAP"]
    B -->|No| I("Can scans run safely on OLTP?")
    I -->|No| W
    I -->|Yes, at small scale| G["One system may suffice"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class B,I,Q choice
    class G,H,W outcome
```

For small datasets, a general-purpose system can often serve both workloads. A **data warehouse** holds separate analytical copies. It lets analysts join data from otherwise isolated systems, use layouts suited to scans, and run expensive queries away from the databases that serve users. A restricted production network can also rule out direct access.

**Hybrid transactional/analytical processing (HTAP)** exposes both patterns through one system. A common interface can hide separate transactional and analytical engines. Even with HTAP in each application, a query spanning many applications still needs their data brought together.

| Trade-off | Direct queries on OLTP | Separate warehouse | HTAP |
| --- | --- | --- | --- |
| Performance | 🔴 Scans can compete with interactive requests. | 🟢 Analytical work runs separately on a layout suited to scans. | 🟢 Designed for scans alongside low-latency record access. |
| Maintainability | — | 🟡 A process must feed the analytical copy. | 🟢 A separate ETL process between the two engines can be avoided. |

*— Not specified in the book* · Scalability · Reliability · Availability · Consistency

**Getting data into a warehouse.** Extraction can use a periodic dump or a continuous stream of changes. With **ETL**, transform and clean the data before loading it. With **ELT**, load first and transform inside the warehouse. When a software vendor exposes only an API, Fivetran, Singer, and Airbyte can extract data through that API.

**Related** · [Analytical storage](#analytical-storage) · [Service-owned databases](#service-boundaries)

*Index* · data silo (7) · data warehousing (7) · extract-transform-load (ETL) (7) · extract-load-transform (ELT) (7) · data connectors (8) · hybrid transactional/analytical processing (HTAP) (8)

[↑ Chapter topics](#topics)

### Analytical storage

**Do consumers need the same representation?** A warehouse gives analysts relational tables ready for SQL. A data lake keeps files in formats that different consumers can process in their own ways. A pipeline can use both.

```mermaid
flowchart TD
    Q("What do consumers need?")
    Q -->|SQL tables| W["Data warehouse"]
    Q -->|Custom processing| L["Data lake"]
    Q -->|Both| P["Raw files in a lake"]
    P -->|Transform for SQL| W
    P -->|Process directly| C["Custom datasets"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class Q choice
    class C,L,P,W outcome
```

**When should the data take its final shape?** SQL works well for many business questions. Preparing features for a machine learning model can require custom code that is difficult to express in SQL. A lake can hold the original files, leaving each consumer free to choose a transformation. This is the chapter’s *sushi principle*.

**How soon must the result change?** Periodic analysis over files picks up changes on the next run. When analysis must react within seconds, stream processing can handle events as they arrive. The results can also flow back into an operational system through **reverse ETL**.

| Trade-off | Warehouse | Lake with periodic analysis | Event stream |
| --- | --- | --- | --- |
| Performance | 🟢 Storage can be tuned for analytical queries. | 🟡 Changes appear in the analysis on the next run. | 🟢 Analysis can react within seconds. |

*— Not specified in the book* · Scalability · Reliability · Availability · Consistency · Maintainability

**Tools by role.** Avro and Parquet encode records in files. Pandas, scikit-learn, R, and Spark support analysis outside a relational database. TFX, Kubeflow, and MLflow can deploy trained models to operational systems.

**Related** · [Object storage](#storage-and-compute) · [Data authority](#data-authority) · [Retention and erasure](#retention-and-erasure)

*Index* · data lake (9) · relational data model (9) · feature engineering (machine learning) (9) · sushi principle (10) · data pipelines (10, 11) · reverse ETL (10)

[↑ Chapter topics](#topics)

### Data authority

**If two copies disagree, which value wins?** Follow a single fact from its first write. The system of record holds its authoritative value. A derived dataset contains information that can be reconstructed from a source.

```mermaid
flowchart TD
    Q("Origin of the fact?")
    Q -->|Original write| S["System of record"]
    Q -->|Computed or copied| D["Derived data"]
    S -->|Values disagree| A["Use the record’s current value"]
    D -->|Source changes| U["Update the copy"]
    D -->|Result is lost| B["Rebuild from source"]
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class Q choice
    class A,B,D,S,U outcome
```

The same database technology can play either role. An operational service can own authoritative records and also keep indexes or caches for fast reads. Analytical systems typically consume data created elsewhere.

**When to derive a second representation.** If the original store answers common reads inefficiently, a cache, index, materialized view, or denormalized value can make those reads faster. The extra representation creates an obligation to carry source changes through to the result. A cache miss can fall back to the underlying database.

| Trade-off | Read from the system of record | Maintain a derived representation |
| --- | --- | --- |
| Performance | 🟡 Some access patterns are inefficient. | 🟢 Optimize a representation for frequent reads. |
| Reliability | — | 🟢 Lost results can be rebuilt while the source is available. |
| Consistency | 🟡 Its value takes precedence if copies differ. | 🟡 Changes must reach the derived copy. |
| Maintainability | — | 🔴 Integrating updates across different systems can be difficult. |

*— Not specified in the book* · Scalability · Availability

**Related** · [Analytical storage](#analytical-storage) · [Service boundaries](#service-boundaries) · [Erasure across copies](#retention-and-erasure)

*Index* · systems of record (11) · canonical version (of data) (11) · derived data (11) · data pipelines (10, 11)

[↑ Chapter topics](#topics)

---

## Cloud and self-hosting

[Hosting and ownership](#hosting-and-ownership) · [Cloud service layers](#cloud-service-layers) · [Storage and compute](#storage-and-compute)

### Hosting and ownership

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

**Related** · [Cloud service layers](#cloud-service-layers) · [Serverless execution](#serverless-execution)

*Index* · build or buy (12) · self-hosting (12) · infrastructure as a service (IaaS) (12, 15) · cloud services, pros and cons (13–14) · operations teams (17) · quotas (18)

[↑ Chapter topics](#topics)

### Cloud service layers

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

**Related** · [Query patterns](#query-patterns) · [Storage and compute](#storage-and-compute) · [Single node or distributed system](#single-node-or-distributed-system)

*Index* · cloud native (14–18) · layering (of cloud services) (15) · abstraction (16) · multitenancy (17)

[↑ Chapter topics](#topics)

### Storage and compute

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

**Related** · [Systems of record and caches](#data-authority) · [Distribution and network calls](#single-node-or-distributed-system)

*Index* · object storage (15) · ephemeral storage (16) · virtual block device (16) · disaggregation, of storage and compute (17)

[↑ Chapter topics](#topics)

---

## Distributed and single-node systems

[Single node or distributed system](#single-node-or-distributed-system) · [Service boundaries](#service-boundaries) · [Serverless execution](#serverless-execution) · [Cloud computing and supercomputing](#cloud-computing-and-supercomputing)

### Single node or distributed system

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

**Related** · [Storage and compute](#storage-and-compute) · [Service boundaries](#service-boundaries) · [Failure recovery](#cloud-computing-and-supercomputing)

*Index* · distributed systems, reasons for using (19) · distributed systems, problems with (20) · elasticity (19) · data residence laws (20) · observability (20) · tracing (20)

[↑ Chapter topics](#topics)

### Service boundaries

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

**Related** · [Single node or distributed system](#single-node-or-distributed-system) · [Workload isolation](#workload-isolation) · [Serverless execution](#serverless-execution)

*Index* · microservices (21) · service-oriented architecture (SOA) (21) · orchestration (service deployment) (12, 22) · OpenAPI (service definition format) (22) · gRPC (service calls) (22)

[↑ Chapter topics](#topics)

### Serverless execution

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

**Related** · [Hosting and ownership](#hosting-and-ownership) · [Service boundaries](#service-boundaries)

*Index* · serverless (22) · function as a service (FaaS) (22) · virtual machines (15)

[↑ Chapter topics](#topics)

### Cloud computing and supercomputing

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

**Related** · [Redundancy and placement](#single-node-or-distributed-system) · [Shared cloud hardware](#cloud-service-layers)

*Index* · high-performance computing (HPC) (23) · online systems (23) · supercomputers (23) · RDMA (Remote Direct Memory Access) (15, 23) · resource isolation (23)

[↑ Chapter topics](#topics)

---

## Data systems, law, and society

### Retention and erasure

**Is the value of keeping the data worth the risk to the people it describes?** A record can remain useful to an organization and still expose someone to harm. The chapter asks engineers to account for both interests when deciding what to collect and how long to keep it.

```mermaid
flowchart TD
    Q("Is there a defined purpose?")
    Q -->|No, just possible future use| M["Minimize collection"]
    Q -->|Yes| N("Still needed for that purpose?")
    N -->|No| E["Consider erasure"]
    N -->|Yes| R("Do the risks outweigh the value?")
    R -->|Yes| M
    R -->|No| L["Limit retention to the purpose"]
    M -->|Data already held| E
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    class N,Q,R choice
    class E,L,M outcome
```

**Data minimization** weighs the value of the data against the consequences of keeping it. A leak can harm individuals and expose an organization to liability and reputational damage. Compelled disclosure can put people at risk even if the system has never suffered a breach. The prospect of a future use is different from a defined purpose for collecting personal data.

**What changes when deletion is required?** Follow the data beyond the record where it first entered the system. The chapter leaves two engineering questions open.

| Where the information remains | Question raised by erasure |
| --- | --- |
| An immutable, append-only log | How can one record in the middle of a file be removed while preserving the log’s immutability? |
| A derived dataset or training data | How should deletion reach information already incorporated into downstream data? |

The chapter links data minimization to the General Data Protection Regulation (GDPR) and its limits on purpose and retention. It also discusses the California Consumer Privacy Act (CCPA) and the EU AI Act. The authors leave the translation from legal principles to a specific architecture open.

**Who is affected?** Engineers share responsibility for the effects of automated decisions on people, even where no specific regulation applies. Separately, customers and industry bodies can require independent assessments under Payment Card Industry (PCI) and Service Organization Control (SOC) Type 2 standards.

**Trade-off.** Keeping more data preserves the possibility of later use. Minimization reduces the amount of personal information exposed to the risks above. The chapter does not compare these policies on the six technical criteria.

*— Not specified in the book* · Performance · Scalability · Reliability · Availability · Consistency · Maintainability

**Related** · [Data authority](#data-authority) · [Analytical copies](#analytical-storage) · [Data residence and placement](#single-node-or-distributed-system)

*Index* · society, responsibility toward (24) · General Data Protection Regulation (GDPR), right to erasure (24) · immutability, and right to erasure (24) · legal matters, data deletion (24) · data minimization (25) · Datensparsamkeit (25)

[↑ Chapter topics](#topics)
