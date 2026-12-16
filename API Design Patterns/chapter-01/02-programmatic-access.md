# Programmatic access

*API Design Patterns* by JJ Geewax, Manning’s 2021 edition (ISBN 9781617295850). Chapter 1, “Introduction to APIs,” printed pages 3–13.

[Chapter topics](../chapter-01.md#topics) · [This topic in the complete guide](../chapter-01.md#programmatic-access)

[Human interface or API](#human-interface-or-api)

🟢 Advantage · 🔴 Drawback · 🟡 Depends on the book’s stated conditions · ≈ Explicitly no material difference · — Not specified in the book

## Human interface or API

**Do people need the capability directly, or do they need to call it from software?**

```mermaid
flowchart TD
    c1n7{"Do users want the capability?"}:::question
    click c1n7 "#human-interface-or-api"
    c1n8["No demonstrated demand for an API"]:::outcome
    click c1n8 "#human-interface-or-api"
    c1n9{"Do users need programmatic access?"}:::question
    click c1n9 "#human-interface-or-api"
    c1n10["A human interface can suffice"]:::outcome
    click c1n10 "#human-interface-or-api"
    c1n11["Provide an API for automation or composition"]:::outcome
    click c1n11 "#human-interface-or-api"
    c1n7 -->|"No"| c1n8
    c1n7 -->|"Yes"| c1n9
    c1n9 -->|"Human use only"| c1n10
    c1n9 -->|"Programs must call the capability"| c1n11
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

A graphical interface can serve people directly. When software must automate the same work, a GUI couples access to data and operations with their presentation. A visual change can require the automation to be taught how to use the interface again. An API gives callers a contract for data and operations. Compatible evolution lets existing callers continue to use what they already know. APIs can also compose several capabilities into a new one that can itself be exposed for reuse.

**Book reference.** Chapter 24, *Versioning and compatibility*, covers compatible changes.

For the same capability and an automated caller, compare driving the graphical interface with calling an API.

| Factor | Automate the graphical interface | Call an API |
| --- | --- | --- |
| Maintainability | 🔴 Presentation changes can require automation changes | 🟢 Compatible changes preserve existing caller interactions |

*— Not specified in the book* · Performance · Scalability · Reliability · Availability · Consistency

*Source* · §1.2, pp. 5–6 and §1.4, pp. 8–9

*Index* · APIs (3) · APIs › importance of (5–6) · APIs › attributes of (8–13)
