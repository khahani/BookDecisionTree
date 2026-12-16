# Maintainability and change

[Automation and intervention](#automation-and-intervention) · [Operational controls](#operational-controls) · [Managing complexity](#managing-complexity) · [Changing system behavior](#changing-system-behavior) · [Reversing changes](#reversing-changes)

*Designing Data-Intensive Applications* · Martin Kleppmann and Chris Riccomini · Second edition (February 2026) · Chapter 2

[Chapter guide and Chapter Graph](../chapter-02.md#chapter-graph)

🟢 Advantage under the stated conditions · 🔴 Drawback under the stated conditions · 🟡 Depends on a condition stated in the book · ≈ The authors explicitly describe no material difference · **— Not specified in the book**

## Automation and intervention

**How far should operations automation go?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n87("What kind of operational work is involved?"):::choice
    click c2n87 "./05-maintainability.md#automation-and-intervention"
    c2n88["Automate routine work"]:::outcome
    click c2n88 "./05-maintainability.md#automation-and-intervention"
    c2n89["Keep skilled operators able to intervene"]:::outcome
    click c2n89 "./05-maintainability.md#automation-and-intervention"
    c2n90["Balance automatic and manual steps"]:::outcome
    click c2n90 "./05-maintainability.md#automation-and-intervention"
    c2n87 -->|Routine upkeep across many machines| c2n88
    c2n87 -->|Rare, complex cases outside automation coverage| c2n89
    c2n87 -->|Automation is itself hard to troubleshoot| c2n90
```

Compare automation with manual handling of the same work. Automation is essential for routine maintenance at very large machine counts, but the cases left for operators tend to be the hardest. A malfunctioning automated system may be harder to diagnose than a comparable system with some manual steps. The right balance depends on the application and the organization.

| Factor | Automate routine work | Retain manual intervention |
| --- | --- | --- |
| Maintainability | 🟢 Simplifies routine upkeep. 🔴 Automated faults can be harder to diagnose | 🟢 Handles edge cases. 🟡 Requires skilled operators for complex failures |

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency

*Source* · Printed pp. 53–54

*Index* · maintainability, operability (53) · operability (53)

**Book references** · “Operations in the Cloud Era,” p. 17.

**Related Topics** · [Operational controls](#operational-controls) · [Adjusting capacity](./04-scalability.md#adjusting-capacity)

## Operational controls

**Which system features make routine operations and exceptions easier?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n91("What does the operator need?"):::choice
    click c2n91 "./05-maintainability.md#operational-controls"
    c2n92["Expose metrics and support observability"]:::outcome
    click c2n92 "./05-maintainability.md#operational-controls"
    c2n93["Avoid individual machine dependencies"]:::outcome
    click c2n93 "./05-maintainability.md#operational-controls"
    c2n94["Document a predictable operational model"]:::outcome
    click c2n94 "./05-maintainability.md#operational-controls"
    c2n95["Provide defaults and appropriate self-healing with overrides and manual control"]:::outcome
    click c2n95 "./05-maintainability.md#operational-controls"
    c2n91 -->|See and diagnose runtime behavior| c2n92
    c2n91 -->|Take a machine down without interruption| c2n93
    c2n91 -->|Understand the effect of an action| c2n94
    c2n91 -->|Handle normal behavior and exceptional states| c2n95
```

Compare these features with operating the same service without the corresponding support. The measures can coexist. Defaults and self-healing can simplify common actions when appropriate, while overrides and state controls let operators respond to exceptions. Clear documentation and predictable behavior help operators reason about their actions.

| Factor | Metrics and observability | Remove individual machine dependencies | Documentation and predictability | Defaults with manual controls |
| --- | --- | --- | --- | --- |
| Availability | — Not specified in the book | 🟢 Allows machine maintenance without service interruption | — Not specified in the book | — Not specified in the book |
| Maintainability | 🟢 Makes runtime behavior easier to inspect | 🟢 Allows routine work on individual machines | 🟢 Makes actions and effects easier to understand | 🟢 Simplifies routine handling while retaining control |

**— Not specified in the book** · Performance · Scalability · Reliability · Consistency

*Source* · Printed pp. 53–54

*Index* · maintainability, operability (53) · monitoring (54) · observability (54)

**Book references** · “Problems with Distributed Systems,” p. 20.

**Related Topics** · [Automation and intervention](#automation-and-intervention) · [Hardware redundancy and placement](./03-reliability.md#hardware-redundancy-and-placement) · [Operational changes](./03-reliability.md#operational-changes)

## Managing complexity

**How should complexity be exposed to maintainers and callers?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n96("Can a clear abstraction hide recurring detail?"):::choice
    click c2n96 "./05-maintainability.md#managing-complexity"
    c2n97["Hide details behind a reusable abstraction"]:::outcome
    click c2n97 "./05-maintainability.md#managing-complexity"
    c2n98["Compare both points of view"]:::outcome
    click c2n98 "./05-maintainability.md#managing-complexity"
    c2n96 -->|Yes, a common interface fits several uses| c2n97
    c2n96 -->|Interface and implementation trade simplicity| c2n98
```

Compare designs for the same requirements. Complexity makes assumptions and interactions easier to overlook, raising the risk of introducing bugs during changes. Prefer a simple solution using familiar and consistent patterns. An implementation may be complex while its interface is straightforward, or implementation may be simple while callers must handle details. The authors leave judgments of simplicity open to context. The boundary between essential and accidental complexity can shift as tooling changes.

A reusable abstraction allows one improvement to benefit many applications. The chapter mentions design patterns and domain-driven design for application abstractions. It discusses transactions, indexes, and event logs as general-purpose building blocks and SQL as a language that hides storage and concurrency mechanisms.

| Factor | Reusable abstraction | Expose implementation detail |
| --- | --- | --- |
| Reliability | 🟢 Shared improvements can benefit all users of the abstraction | 🟡 Complexity can hide assumptions and interactions |
| Maintainability | 🟢 Clear interfaces reduce what callers need to understand | 🟡 Simpler internals can come with a more demanding interface |

**— Not specified in the book** · Performance · Scalability · Availability · Consistency

*Source* · Printed pp. 54–55

*Index* · maintainability, simplicity and managing complexity (54) · complexity, essential and accidental (55) · abstraction (55) · design patterns (55) · domain-driven design (DDD) (55)

**Related Topics** · [Changing system behavior](#changing-system-behavior)

## Changing system behavior

**How can a system accommodate changing requirements?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n99("Which part of the system constrains change?"):::choice
    click c2n99 "./05-maintainability.md#changing-system-behavior"
    c2n100["Use adaptive working practices"]:::outcome
    click c2n100 "./05-maintainability.md#changing-system-behavior"
    c2n101["Use test-driven development and refactoring"]:::outcome
    click c2n101 "./05-maintainability.md#changing-system-behavior"
    c2n102["Favor simple, loosely coupled components and clear abstractions"]:::outcome
    click c2n102 "./05-maintainability.md#changing-system-behavior"
    c2n99 -->|Organization needs to adapt its working process| c2n100
    c2n99 -->|Code changes frequently| c2n101
    c2n99 -->|Services are tightly coupled or hard to understand| c2n102
```

Compare with a system meeting the same current requirements while exposing tight dependencies and complex interactions. Use cases, dependencies, platforms, policy, and load can all change over time. The chapter discusses Agile at the organizational level, test-driven development and refactoring for software development, and evolvability at the scale of a system made up of multiple services.

| Factor | Adaptive working practices | Test-driven development and refactoring | Simple and loosely coupled design |
| --- | --- | --- | --- |
| Maintainability | 🟢 Supports organizational response to change | 🟢 Supports software work in a changing environment | 🟢 Makes system changes easier to reason about and apply |

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency

*Source* · Printed pp. 55–56

*Index* · evolvability (55) · Agile (55) · refactoring (55) · coupling (loose and tight) (56)

**Related Topics** · [Managing complexity](#managing-complexity) · [Reversing changes](#reversing-changes) · [Component boundaries](./04-scalability.md#component-boundaries)

## Reversing changes

**What should happen before making a high-stakes change?**

```mermaid
flowchart TD
    classDef topic fill:#fff2ae,stroke:#84610a,color:#352400
    classDef choice fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
    c2n103("Can the change be undone if problems appear?"):::choice
    click c2n103 "./05-maintainability.md#reversing-changes"
    c2n104["Keep the option to switch back"]:::outcome
    click c2n104 "./05-maintainability.md#reversing-changes"
    c2n105["Proceed with particular care and minimize irreversibility where possible"]:::outcome
    click c2n105 "./05-maintainability.md#reversing-changes"
    c2n103 -->|A workable route back exists| c2n104
    c2n103 -->|The action is irreversible| c2n105
```

Compare the same change with and without a way back. A return path lowers the stakes if the new system has problems and improves the flexibility to change course. The chapter gives no universal procedure for irreversible changes.

| Factor | Preserve a way back | Irreversible change |
| --- | --- | --- |
| Maintainability | 🟢 Preserves flexibility to change course | 🔴 Higher stakes when the new state causes problems |

**— Not specified in the book** · Performance · Scalability · Reliability · Availability · Consistency

*Source* · Printed pp. 56

*Index* · irreversibility, minimizing (56) · evolvability (55)

**Related Topics** · [Changing system behavior](#changing-system-behavior) · [Operational changes](./03-reliability.md#operational-changes)
