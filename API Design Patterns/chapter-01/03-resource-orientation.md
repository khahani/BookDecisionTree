# Resource orientation

*API Design Patterns* by JJ Geewax, Manning’s 2021 edition (ISBN 9781617295850). Chapter 1, “Introduction to APIs,” printed pages 3–13.

[Chapter topics](../chapter-01.md#topics) · [This topic in the complete guide](../chapter-01.md#resource-orientation)

[Actions or resources](#actions-or-resources)

🟢 Advantage · 🔴 Drawback · 🟡 Depends on the book’s stated conditions · ≈ Explicitly no material difference · — Not specified in the book

## Actions or resources

**Can each request stand alone, or does it depend on prior requests or stored state?**

```mermaid
flowchart TD
    c1n13{"Does this request depend on prior state?"}:::question
    click c1n13 "#actions-or-resources"
    c1n14["Consider an action-oriented RPC"]:::outcome
    click c1n14 "#actions-or-resources"
    c1n15["Favor resources and standard methods"]:::outcome
    click c1n15 "#actions-or-resources"
    c1n13 -->|"No, the request is independent"| c1n14
    c1n13 -->|"Yes, it relies on prior requests or stored data"| c1n15
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

An action-oriented remote procedure call (RPC) names the operation the remote system should perform. It fits independent requests. Resource orientation is a standardized form of RPC. It names the entities the API manages and combines those names with a small, repeatable set of methods. Table 1.2 distinguishes **Create** for a new resource, **Get** for one resource, **List** for existing resources, **Delete** for an existing resource, and **Update** for modifying one in place.

With independently named actions, users may need to remember which noun or synonymous verb each method uses. A known method vocabulary lets users transfer knowledge to a newly encountered resource. The number of names to learn gives only a rough indication of complexity. The chapter’s note treats resource orientation as a broader idea that overlaps with REST.

For the same set of operations on stored entities, compare independently named actions with methods composed from a standard verb and a resource name.

| Factor | Action-oriented RPC | Resource-oriented RPC |
| --- | --- | --- |
| Consistency | 🔴 Independently chosen verbs and nouns can vary between methods | 🟢 Resource names and standard actions repeat across methods |

*— Not specified in the book* · Performance · Scalability · Reliability · Availability · Maintainability

*Source* · §1.3, pp. 6–8 and tables 1.1–1.3

*Index* · APIs › resource-oriented APIs (6–8) · resource-oriented APIs (6–8) · remote procedure call (RPC) (6) · RPC (remote procedure call) (6)

**Related Topics** · [Repeatable interface patterns](04-api-design-qualities.md#repeatable-interface-patterns)
