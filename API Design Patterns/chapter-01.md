# Chapter 1 · Introduction to APIs

*API Design Patterns* by JJ Geewax, Manning’s 2021 edition (ISBN 9781617295850). Chapter 1, “Introduction to APIs,” printed pages 3–13.

## Topics

- [Web APIs and local libraries](#web-apis-and-local-libraries) · [Topic file](chapter-01/01-web-apis.md)
- [Programmatic access](#programmatic-access) · [Topic file](chapter-01/02-programmatic-access.md)
- [Resource orientation](#resource-orientation) · [Topic file](chapter-01/03-resource-orientation.md)
- [API design qualities](#api-design-qualities) · [Topic file](chapter-01/04-api-design-qualities.md)

## Chapter Graph

Yellow nodes group decisions by topic. Blue nodes pose questions. Green nodes show options or outcomes. The dashed arrow points to a section the author refers back to.

```mermaid
flowchart TD
    c1n1["Web APIs and local libraries"]:::topic
    click c1n1 "#web-apis-and-local-libraries"
    c1n2{"What must the deployment support?"}:::question
    click c1n2 "#deployment-and-control"
    c1n3["Expose a web API"]:::outcome
    click c1n3 "#deployment-and-control"
    c1n4["Distribute a local library"]:::outcome
    click c1n4 "#deployment-and-control"
    c1n5["Compare provider and consumer control"]:::outcome
    click c1n5 "#deployment-and-control"
    c1n6["Programmatic access"]:::topic
    click c1n6 "#programmatic-access"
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
    c1n12["Resource orientation"]:::topic
    click c1n12 "#resource-orientation"
    c1n13{"Does this request depend on prior state?"}:::question
    click c1n13 "#actions-or-resources"
    c1n14["Consider an action-oriented RPC"]:::outcome
    click c1n14 "#actions-or-resources"
    c1n15["Favor resources and standard methods"]:::outcome
    click c1n15 "#actions-or-resources"
    c1n16["API design qualities"]:::topic
    click c1n16 "#api-design-qualities"
    c1n17{"Does the capability do what users need?"}:::question
    click c1n17 "#operational-requirements"
    c1n18["Address missing functionality"]:::outcome
    click c1n18 "#operational-requirements"
    c1n19{"Does it satisfy required latency and accuracy?"}:::question
    click c1n19 "#operational-requirements"
    c1n20["Address the unmet requirement"]:::outcome
    click c1n20 "#operational-requirements"
    c1n21["Operational prerequisite satisfied"]:::outcome
    click c1n21 "#operational-requirements"
    c1n22{"Can callers state their intent directly?"}:::question
    click c1n22 "#direct-expression-of-intent"
    c1n23["Keep the direct operation"]:::outcome
    click c1n23 "#direct-expression-of-intent"
    c1n24{"Is desired functionality hidden behind a workaround?"}:::question
    click c1n24 "#direct-expression-of-intent"
    c1n25["Expose it directly"]:::outcome
    click c1n25 "#direct-expression-of-intent"
    c1n26["Recheck underlying capability"]:::outcome
    click c1n26 "#direct-expression-of-intent"
    c1n27{"Does the method match the caller’s purpose?"}:::question
    click c1n27 "#focused-methods"
    c1n28["Use the focused method"]:::outcome
    click c1n28 "#focused-methods"
    c1n29{"How is the capability exposed?"}:::question
    click c1n29 "#focused-methods"
    c1n30["Provide a dedicated method"]:::outcome
    click c1n30 "#focused-methods"
    c1n31{"Does the same result also serve another operation?"}:::question
    click c1n31 "#focused-methods"
    c1n32["Retain it there as incidental data"]:::outcome
    click c1n32 "#focused-methods"
    c1n33["Use the dedicated method for this result"]:::outcome
    click c1n33 "#focused-methods"
    c1n34{"Does this caller need to choose the implementation input?"}:::question
    click c1n34 "#common-and-advanced-inputs"
    c1n35["Accept the simple input and leave selection to the API"]:::outcome
    click c1n35 "#common-and-advanced-inputs"
    c1n36["Accept an explicit selection for advanced control"]:::outcome
    click c1n36 "#common-and-advanced-inputs"
    c1n37{"Is this input or behavior already familiar elsewhere in the API?"}:::question
    click c1n37 "#repeatable-interface-patterns"
    c1n38["Reuse the same name or behavior"]:::outcome
    click c1n38 "#repeatable-interface-patterns"
    c1n39["Use a clear pattern that can be repeated"]:::outcome
    click c1n39 "#repeatable-interface-patterns"
    c1n1 -->|"Topic navigation"| c1n2
    c1n2 -->|"Implementation must stay private or client compute is insufficient"| c1n3
    c1n2 -->|"Consumers must control when their installed copy changes"| c1n4
    c1n2 -->|"Requirements conflict or neither settles the choice"| c1n5
    c1n6 -->|"Topic navigation"| c1n7
    c1n7 -->|"No"| c1n8
    c1n7 -->|"Yes"| c1n9
    c1n9 -->|"Human use only"| c1n10
    c1n9 -->|"Programs must call the capability"| c1n11
    c1n12 -->|"Topic navigation"| c1n13
    c1n13 -->|"No, the request is independent"| c1n14
    c1n13 -->|"Yes, it relies on prior requests or stored data"| c1n15
    c1n16 -->|"Topic navigation"| c1n17
    c1n17 -->|"No"| c1n18
    c1n17 -->|"Yes"| c1n19
    c1n19 -->|"No"| c1n20
    c1n19 -->|"Yes"| c1n21
    c1n16 -->|"Topic navigation"| c1n22
    c1n22 -->|"Yes"| c1n23
    c1n22 -->|"No"| c1n24
    c1n24 -->|"Yes, callers repurpose another operation"| c1n25
    c1n24 -->|"Capability is missing"| c1n26
    c1n16 -->|"Topic navigation"| c1n27
    c1n27 -->|"Yes"| c1n28
    c1n27 -->|"No"| c1n29
    c1n29 -->|"Use a catch-all method"| c1n30
    c1n29 -->|"Extract it from an unrelated response"| c1n30
    c1n30 -->|"Check the other operation"| c1n31
    c1n31 -->|"Yes"| c1n32
    c1n31 -->|"No"| c1n33
    c1n16 -->|"Topic navigation"| c1n34
    c1n34 -->|"No, the ordinary input expresses the goal"| c1n35
    c1n34 -->|"Yes, the caller needs control over the choice"| c1n36
    c1n16 -->|"Topic navigation"| c1n37
    c1n37 -->|"Yes, the same concept or behavior recurs"| c1n38
    c1n37 -->|"No existing pattern applies"| c1n39
    c1n37 -. "Section reference" .-> c1n13
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

🟢 Advantage · 🔴 Drawback · 🟡 Depends on the book’s stated conditions · ≈ Explicitly no material difference · — Not specified in the book

## Web APIs and local libraries

[Deployment and control](#deployment-and-control)

### Deployment and control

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

## Programmatic access

[Human interface or API](#human-interface-or-api)

### Human interface or API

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

## Resource orientation

[Actions or resources](#actions-or-resources)

### Actions or resources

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

**Related Topics** · [Repeatable interface patterns](#repeatable-interface-patterns)

## API design qualities

[Operational requirements](#operational-requirements) · [Direct expression of intent](#direct-expression-of-intent) · [Focused methods](#focused-methods) · [Common and advanced inputs](#common-and-advanced-inputs) · [Repeatable interface patterns](#repeatable-interface-patterns)

### Operational requirements

**Does the system deliver the result users need under the quality requirements they have?**

```mermaid
flowchart TD
    c1n17{"Does the capability do what users need?"}:::question
    click c1n17 "#operational-requirements"
    c1n18["Address missing functionality"]:::outcome
    click c1n18 "#operational-requirements"
    c1n19{"Does it satisfy required latency and accuracy?"}:::question
    click c1n19 "#operational-requirements"
    c1n20["Address the unmet requirement"]:::outcome
    click c1n20 "#operational-requirements"
    c1n21["Operational prerequisite satisfied"]:::outcome
    click c1n21 "#operational-requirements"
    c1n17 -->|"No"| c1n18
    c1n17 -->|"Yes"| c1n19
    c1n19 -->|"No"| c1n20
    c1n19 -->|"Yes"| c1n21
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

An interface depends on a working underlying capability. Evaluate whether the system does what users want and whether the result meets the applicable quality requirements, such as response time and accuracy. These are separate checks. A usable interface cannot compensate for missing functionality or a result that arrives too late or is misleading. The chapter does not prescribe how to improve latency or accuracy.

For the same requested operation, compare implementations against the applicable latency requirement.

| Factor | Implementation meets the latency requirement | Implementation misses the latency requirement |
| --- | --- | --- |
| Performance | 🟢 Completes within the required response time | 🔴 Completes too slowly for the stated requirement |

*— Not specified in the book* · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · §1.4.1, p. 9

*Index* · APIs › attributes of › operational (9) · operational requirements (9)

**Related Topics** · [Direct expression of intent](#direct-expression-of-intent)

### Direct expression of intent

**Can callers directly express the outcome and any relevant constraints they need?**

```mermaid
flowchart TD
    c1n22{"Can callers state their intent directly?"}:::question
    click c1n22 "#direct-expression-of-intent"
    c1n23["Keep the direct operation"]:::outcome
    click c1n23 "#direct-expression-of-intent"
    c1n24{"Is desired functionality hidden behind a workaround?"}:::question
    click c1n24 "#direct-expression-of-intent"
    c1n25["Expose it directly"]:::outcome
    click c1n25 "#direct-expression-of-intent"
    c1n26["Recheck underlying capability"]:::outcome
    click c1n26 "#direct-expression-of-intent"
    c1n22 -->|"Yes"| c1n23
    c1n22 -->|"No"| c1n24
    c1n24 -->|"Yes, callers repurpose another operation"| c1n25
    c1n24 -->|"Capability is missing"| c1n26
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

A system can already support something users want while its API makes the operation hard to express. Unusual sequences of calls to another feature can reveal that gap. Give callers a clear operation for the desired result and a way to express relevant constraints, such as latency or accuracy, when the interface supports asking for them. Distinguish what the caller can request from whether the system can deliver it.

For an already supported task, compare a direct operation with a workaround that repeatedly calls a different operation to infer the answer.

| Factor | Repeated-call workaround | Direct operation |
| --- | --- | --- |
| Performance | 🔴 Requires repeated calls to infer the result | 🟢 Avoids the repeated calls used by the workaround |

*— Not specified in the book* · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · §1.4.2, pp. 9–10

*Index* · APIs › attributes of › expressive (9–10) · expressive attributes › of APIs (9–10) · DetectLanguage() method (9) · TranslateText() method (9, 12)

**Related Topics** · [Operational requirements](#operational-requirements) · [Focused methods](#focused-methods)

### Focused methods

**Does the API expose a capability through a method whose purpose matches what the caller wants to do?**

```mermaid
flowchart TD
    c1n27{"Does the method match the caller’s purpose?"}:::question
    click c1n27 "#focused-methods"
    c1n28["Use the focused method"]:::outcome
    click c1n28 "#focused-methods"
    c1n29{"How is the capability exposed?"}:::question
    click c1n29 "#focused-methods"
    c1n30["Provide a dedicated method"]:::outcome
    click c1n30 "#focused-methods"
    c1n31{"Does the same result also serve another operation?"}:::question
    click c1n31 "#focused-methods"
    c1n32["Retain it there as incidental data"]:::outcome
    click c1n32 "#focused-methods"
    c1n33["Use the dedicated method for this result"]:::outcome
    click c1n33 "#focused-methods"
    c1n27 -->|"Yes"| c1n28
    c1n27 -->|"No"| c1n29
    c1n29 -->|"Use a catch-all method"| c1n30
    c1n29 -->|"Extract it from an unrelated response"| c1n30
    c1n30 -->|"Check the other operation"| c1n31
    c1n31 -->|"Yes"| c1n32
    c1n31 -->|"No"| c1n33
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

A catch-all method can shift complexity into configuration. Reducing the method count can therefore leave callers with more to figure out. When users want a capability on its own, give it a straightforward method. A result field can still serve the purpose of a different operation that returns it incidentally.

*— Not specified in the book* · Performance · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · §1.4.3, p. 10

*Index* · APIs › attributes of › simple (10–12) · simplicity (10–12) · ExecuteAction() method (10) · DetectLanguage() method (9)

**Related Topics** · [Direct expression of intent](#direct-expression-of-intent) · [Common and advanced inputs](#common-and-advanced-inputs)

### Common and advanced inputs

**Does the common request need the extra control that advanced callers want?**

```mermaid
flowchart TD
    c1n34{"Does this caller need to choose the implementation input?"}:::question
    click c1n34 "#common-and-advanced-inputs"
    c1n35["Accept the simple input and leave selection to the API"]:::outcome
    click c1n35 "#common-and-advanced-inputs"
    c1n36["Accept an explicit selection for advanced control"]:::outcome
    click c1n36 "#common-and-advanced-inputs"
    c1n34 -->|"No, the ordinary input expresses the goal"| c1n35
    c1n34 -->|"Yes, the caller needs control over the choice"| c1n36
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

Keep the common operation straightforward and make the additional control available to callers who need it. If all callers have to supply a specific model, they may first have to determine the input characteristics, find matching models, and pick one. When callers only care about the intended result, accept the ordinary input without requiring the model identifier. Preserve the explicit input for callers who need to make that choice themselves.

For a common request that needs no particular model, compare mandatory caller selection with accepting either an ordinary input or an explicit selection.

| Factor | Require explicit selection for everyone | Allow a simple input alongside explicit selection |
| --- | --- | --- |
| Performance | 🔴 Caller-side discovery can add preliminary API calls | 🟢 The common call avoids preliminary selection calls |

*— Not specified in the book* · Scalability · Reliability · Availability · Consistency · Maintainability

*Source* · §1.4.3, pp. 10–12 and figure 1.3

*Index* · APIs › attributes of › simple (10–12) · simplicity (10–12) · modelId parameter (11) · targetLanguage parameter (11)

**Related Topics** · [Focused methods](#focused-methods)

### Repeatable interface patterns

**Is there already a pattern for this input or behavior elsewhere in the API?**

```mermaid
flowchart TD
    c1n37{"Is this input or behavior already familiar elsewhere in the API?"}:::question
    click c1n37 "#repeatable-interface-patterns"
    c1n38["Reuse the same name or behavior"]:::outcome
    click c1n38 "#repeatable-interface-patterns"
    c1n39["Use a clear pattern that can be repeated"]:::outcome
    click c1n39 "#repeatable-interface-patterns"
    c1n37 -->|"Yes, the same concept or behavior recurs"| c1n38
    c1n37 -->|"No existing pattern applies"| c1n39
    classDef topic fill:#fff2ba,stroke:#886400,color:#292000
    classDef question fill:#e7efff,stroke:#4764aa,color:#172c53
    classDef outcome fill:#e3f5ee,stroke:#25806b,color:#103d33
```

Apply repeated patterns to the interface and its behavior. Separate teams can make different arbitrary choices for the same input, even when each choice is intelligible by itself. Users learn enough to complete the task at hand and carry those expectations into other calls. A different name for the same input sends them back to the documentation. Standard resource methods apply the same principle across a larger part of the interface.

For callers who already know one operation, compare reusing its conventions for a shared input or behavior with choosing conventions independently.

| Factor | Repeat the convention | Choose independently |
| --- | --- | --- |
| Consistency | 🟢 Previously learned names and behaviors carry over | 🔴 Equivalent inputs can acquire different names |

*— Not specified in the book* · Performance · Scalability · Reliability · Availability · Maintainability

*Source* · §1.4.4, pp. 12–13

*Index* · APIs › attributes of › predictable (12–13) · predictability (12–13, 36) · inputText field (12) · text field (12, 230)

**Related Topics** · [Actions or resources](#actions-or-resources)
