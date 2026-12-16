# Operational and analytical systems

[Chapter 1](../README.md#topics)  /  [Complete guide](../chapter-01.md#operational-and-analytical-systems)

[Query patterns](#query-patterns) · [Workload isolation](#workload-isolation) · [Analytical storage](#analytical-storage) · [Data authority](#data-authority)

🟢 Advantage　 🔴 Drawback　 🟡 Depends on the conditions　 **—** Not specified in the book

*Index* numbers refer to the printed pages of the second edition.

## Query patterns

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

[↑ Chapter topics](../README.md#topics)

## Workload isolation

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

**Related** · [Analytical storage](#analytical-storage) · [Service-owned databases](03-distribution.md#service-boundaries)

*Index* · data silo (7) · data warehousing (7) · extract-transform-load (ETL) (7) · extract-load-transform (ELT) (7) · data connectors (8) · hybrid transactional/analytical processing (HTAP) (8)

[↑ Chapter topics](../README.md#topics)

## Analytical storage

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

**Related** · [Object storage](02-cloud.md#storage-and-compute) · [Data authority](#data-authority) · [Retention and erasure](04-data-rights.md#retention-and-erasure)

*Index* · data lake (9) · relational data model (9) · feature engineering (machine learning) (9) · sushi principle (10) · data pipelines (10, 11) · reverse ETL (10)

[↑ Chapter topics](../README.md#topics)

## Data authority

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

**Related** · [Analytical storage](#analytical-storage) · [Service boundaries](03-distribution.md#service-boundaries) · [Erasure across copies](04-data-rights.md#retention-and-erasure)

*Index* · systems of record (11) · canonical version (of data) (11) · derived data (11) · data pipelines (10, 11)

[↑ Chapter topics](../README.md#topics)
