# Web APIs and local libraries

*API Design Patterns* by JJ Geewax, Manning’s 2021 edition (ISBN 9781617295850). Chapter 1, “Introduction to APIs,” printed pages 3–13.

[Chapter topics](../chapter-01.md#topics) · [This topic in the complete guide](../chapter-01.md#web-apis-and-local-libraries)

[Deployment and control](#deployment-and-control)

🟢 Advantage · 🔴 Drawback · 🟡 Depends on the book’s stated conditions · ≈ Explicitly no material difference · — Not specified in the book

## Deployment and control

**Where should the implementation run, and who should control when it changes?**

```mermaid
flowchart TD
    c1n2{"What must the deployment support?"}:::question
    click c1n2 "#deployment-and-control"
    c1n3["Expose a web API"]:::outcome
    click c1n3 "#deployment-and-control"
    c1n4["Distribute a local library"]:::outcome
    click c1n4 "#deployment-and-control"
    c1n5["Compare provider and consumer control"]:::outcome
    click c1n5 "#deployment-and-control"
    c1n2 -->|"Implementation must stay private or client compute is insufficient"| c1n3
    c1n2 -->|"Consumers must control when their installed copy changes"| c1n4
    c1n2 -->|"Requirements conflict or neither settles the choice"| c1n5
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

A web API exposes functionality over a network. It lets the provider keep the implementation private and run expensive work on its own infrastructure when a consumer’s computer would take too long. A library runs from a local copy, so publishing a change leaves that copy in place. With a web API, a provider can change observable results for the same request or stop answering altogether. A consumer cannot keep using the old remote implementation as it could an installed library.

Compare the same computation run on consumer hardware with a call to a provider-operated service.

| Factor | Local library | Web API |
| --- | --- | --- |
| Performance | 🔴 Work can take too long on a client with insufficient compute | 🟡 Provider-side compute handles work that would take too long locally |
| Availability | 🟢 An installed copy stays usable if the provider withdraws the offering | 🔴 A provider shutdown can stop dependent applications |
| Maintainability | 🟢 Consumers control when their installed copy changes | 🟡 The provider controls deployment and consumers inherit changes |

*— Not specified in the book* · Scalability · Reliability · Consistency

*Source* · §1.1, pp. 3–5 and figures 1.1–1.2

*Index* · APIs (3) · APIs › web APIs (3–5) · web APIs (3–5)
