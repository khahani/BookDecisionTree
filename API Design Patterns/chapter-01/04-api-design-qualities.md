# API design qualities

*API Design Patterns* by JJ Geewax, Manning’s 2021 edition (ISBN 9781617295850). Chapter 1, “Introduction to APIs,” printed pages 3–13.

[Chapter topics](../chapter-01.md#topics) · [This topic in the complete guide](../chapter-01.md#api-design-qualities)

[Operational requirements](#operational-requirements) · [Direct expression of intent](#direct-expression-of-intent) · [Focused methods](#focused-methods) · [Common and advanced inputs](#common-and-advanced-inputs) · [Repeatable interface patterns](#repeatable-interface-patterns)

🟢 Advantage · 🔴 Drawback · 🟡 Depends on the book’s stated conditions · ≈ Explicitly no material difference · — Not specified in the book

## Operational requirements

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

## Direct expression of intent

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

## Focused methods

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

## Common and advanced inputs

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

## Repeatable interface patterns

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

**Related Topics** · [Actions or resources](03-resource-orientation.md#actions-or-resources)
