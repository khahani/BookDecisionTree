# Designing Data-Intensive Applications

Martin Kleppmann and Chris Riccomini · Second edition

## Chapter 1 · Trade-Offs in Data Systems Architecture

[Read the complete chapter guide](chapter-01.md)

A team can self-host a database in the cloud. An operational system can hold both original records and derived data. Even in a distributed application, a computation may fit on a single machine. Each choice below starts with a different property of the workload.

## Topics

| Topic | Decision paths |
| --- | --- |
| **[Operational and analytical systems](chapter-01/01-workloads.md#operational-and-analytical-systems)** | [OLTP, OLAP, or real-time analytics](chapter-01/01-workloads.md#query-patterns) · [Direct queries, warehouse, or HTAP](chapter-01/01-workloads.md#workload-isolation) · [Warehouse, lake, or both](chapter-01/01-workloads.md#analytical-storage) · [System of record or derived data](chapter-01/01-workloads.md#data-authority) |
| **[Cloud and self-hosting](chapter-01/02-cloud.md#cloud-and-self-hosting)** | [Who builds and runs the software](chapter-01/02-cloud.md#hosting-and-ownership) · [Service layers and VMs](chapter-01/02-cloud.md#cloud-service-layers) · [Local, virtual, or object storage](chapter-01/02-cloud.md#storage-and-compute) |
| **[Distributed and single-node systems](chapter-01/03-distribution.md#distributed-and-single-node-systems)** | [Node count and placement](chapter-01/03-distribution.md#single-node-or-distributed-system) · [Microservices and database ownership](chapter-01/03-distribution.md#service-boundaries) · [VMs or functions](chapter-01/03-distribution.md#serverless-execution) · [Cloud or HPC](chapter-01/03-distribution.md#cloud-computing-and-supercomputing) |
| **[Data systems, law, and society](chapter-01/04-data-rights.md#data-systems-law-and-society)** | [Personal data, retention, and erasure](chapter-01/04-data-rights.md#retention-and-erasure) |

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
