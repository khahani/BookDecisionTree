# Data systems, law, and society

[Chapter 1](../README.md#topics)  /  [Complete guide](../chapter-01.md#data-systems-law-and-society)

🟢 Advantage　 🔴 Drawback　 🟡 Depends on the conditions　 **—** Not specified in the book

*Index* numbers refer to the printed pages of the second edition.

## Retention and erasure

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

**Related** · [Data authority](01-workloads.md#data-authority) · [Analytical copies](01-workloads.md#analytical-storage) · [Data residence and placement](03-distribution.md#single-node-or-distributed-system)

*Index* · society, responsibility toward (24) · General Data Protection Regulation (GDPR), right to erasure (24) · immutability, and right to erasure (24) · legal matters, data deletion (24) · data minimization (25) · Datensparsamkeit (25)

[↑ Chapter topics](../README.md#topics)
