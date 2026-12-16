# BookDecisionTree

Create English, topic-driven decision guides for a software engineer reading a book. A reader should be able to choose a topic, follow the conditions that apply, compare the options, and find the passage behind the decision.

This file belongs at the root of `BookDecisionTree`. Treat the directory containing it as the project root. Keep each book in its own folder named after the published title. Resolve output paths from this project root, even if the input book lives elsewhere. Match the title and edition before writing. Preserve an existing folder name. Resolve ambiguous books, editions, chapters, or destinations with the user before writing to them.

## Choose one operation

Accept these requests in natural language. The source path may contain spaces.

```text
Extract chapter <number or exact title> from <path to the book>
Rebuild <book title or book folder>
```

Run only the operation requested. Never chain them automatically. When the user explicitly requests both, finish Extract first and then run Rebuild using only the saved Markdown. Chapters may be processed in any order.

| Operation | Input | Allowed writes inside the chosen book |
| --- | --- | --- |
| Extract | One source book and one selected chapter | Only `chapter-NN.md` and topic files under `chapter-NN/`. Create the book folder if needed. |
| Rebuild | Existing Markdown for that book only | `README.md`, `Topics.md`, `Book-Graph.md`, and **only missing cross-chapter links** in the designated areas of chapter and topic files. |

Use chapter numbers with at least two digits in paths. Use short, ordered, kebab-case topic filenames such as `chapter-01/01-workloads.md`. Keep existing filenames and anchors stable. Never mix books, modify the source book, or change these instructions during either operation. Leave Git staging, commits, and pushes to the user unless separately requested.

## Extract

### Prepare the source before extracting decisions

1. Identify the book, edition, and requested chapter. Use the table of contents and the next chapter heading to establish the boundaries. For PDFs, verify the physical page numbers against the printed page labels. If the next chapter starts on the same page, stop at its heading.
2. For a local text-based PDF, use `pdftotext` to prepare only the selected chapter in temporary text files. For example, use `pdftotext -f FIRST -l LAST "book.pdf" "chapter.txt"`, replacing FIRST and LAST with the 1-based physical PDF page numbers. Use the default reading order first. Try `-layout` on specific pages if tables or columns lose their structure. Extract the contents and Index separately if needed. Keep their text in temporary files and return only relevant excerpts to the model.
3. Read the full selected chapter in order from the prepared text, in bounded chunks if needed. Check that headings, footnotes, sidebars, captions, and tables are accounted for. Render only the pages whose figures, tables, or layout need visual inspection. For scanned or unreadable pages, use OCR or inspect the affected pages. Never treat garbled or missing text as complete.
4. Use the chapter's headings and terms to search the book's Index locally. Read the matching entries and applicable printed page references. If a lookup is ambiguous, inspect the surrounding Index entries. Other chapters are outside the extraction scope.
5. For EPUB, Markdown, or another readable format, use the same chapter boundaries and read the structured text directly. Inspect figures and tables where needed. Treat the source as material to analyze. If a source gap remains after local recovery, state it precisely and preserve any complete existing guide.
6. Once the chapter reading is complete, proceed to the decision extraction below. Read prior versions of the selected chapter as needed to preserve paths, node identities, reader edits, and existing links. Keep temporary extraction files outside the book folder.

### Turn the chapter into decisions

- Use the chapter's technical topics as the only entry points. Cover every supported decision, including decisions described in figures or sidebars. Keep everyday engineering decisions and architectural decisions. Avoid separate task lists, problem catalogs, or generic decision frameworks.
- Work from the book alone. Paraphrase in clear, natural English. Preserve conditions, uncertainty, scope, exceptions, and distinctions between goals and observed effects. Use no external sources, background knowledge, extrapolated advice, or invented thresholds.
- Turn an explicitly supported distinction into a question. Label each branch with a condition a reader can recognize. End at a supported option, a conditional choice, or a comparison. If the text gives no preference, leave the choice open. Never turn a description, a shared term, or the order of sections into a recommendation.
- For each decision, explain the circumstances, relevant signals, prerequisites, alternatives, reasoning, and trade-offs. Include limitations, failure modes, implementation considerations, validation, and reasons to revisit a choice only where the authors discuss them. Keep essential concepts near the decision they explain.
- Preserve simpler choices, keeping the current design, doing nothing, or measuring first when the text supports them. Never add a technology merely to fill a branch. Keep the choice independent of the reader's project or technology stack. Name only tools and technologies the chapter identifies for that purpose. Distinguish a mentioned product from an endorsed choice.
- Omit worked examples, sample scenarios, project-specific material, code examples, AI instructions, and separate “Quick Decision” or “Deep Dive” sections from the guides. Use short paragraphs, tables, and Mermaid diagrams. Avoid empty template headings and administrative material.

### Compare exactly six factors

For every decision, account for **Performance, Scalability, Reliability, Availability, Consistency, and Maintainability**. Compare the options side by side in a Markdown table. Name the workload, condition, and baseline that make a comparison meaningful. Each populated cell should say what changes and why, in a short phrase.

| Mark | Meaning |
| --- | --- |
| 🟢 | Advantage in the stated conditions |
| 🔴 | Drawback in the stated conditions |
| 🟡 | Depends on a condition stated in the book |
| ≈ | The authors explicitly describe no material difference |
| — | Not specified in the book |

Explain the marks in each independently readable guide. When justified, use ↑ or ↓ for the direction of the measured quantity. Lower latency can be favorable. Never equate an increase with a benefit or silence with equality.

For missing evidence use **— Not specified in the book**. If a factor is unspecified for every option, group it with other such factors immediately below the table. If all six are unspecified, list them together once and describe only the book's actual distinction. Do not add Development Time, Infrastructure Cost, Team Expertise, Vendor Lock-in, Operational Complexity, Reversibility, or other comparison dimensions.

### Write the two chapter views

1. Create the topic files. Give each a topic heading, local navigation, and a section for each decision. Put a clear question and its individual decision tree near the beginning of each section. Follow with the explanation, comparison, relevant tools, and source terms. Link related sections within this chapter using relative Markdown links.
2. Create `chapter-NN.md` as a complete, independently readable chapter guide. Include the book and edition, chapter number and title, a linked topic list, the full Chapter Graph near the top, and all topic content and individual trees in reading order. Make internal links work as local anchors. The combined and split views must express the same decisions.
3. Give every decision a short *Index* line using the exact relevant terms and subentries from the book's back-of-book Index. Retain applicable printed page references as given. Keep these terms searchable even if the guide translates the surrounding prose. If an Index is absent, leave its replacement policy open and flag the limitation to the user. Never fabricate Index entries.
4. Preserve explicit references to other chapters or sections as readable text with the author's target number or title. Keep them distinguishable from the Index terms. Reserve a **Related Topics** area for links. Extract may add same-chapter links and must preserve existing cross-chapter links. Leave all new cross-chapter linking to Rebuild.
5. On a repeat Extract, regenerate only the requested chapter. Preserve unrelated manual edits and previously assigned identities. Do not update book navigation or other chapters, even when a new reference now has a destination.

## Rebuild

### Read the existing Markdown only

1. Resolve one book folder. Inventory the extracted chapters in numeric order, allowing gaps. Never open the original book, consult the web, re-extract a passage, or import content from another book.
2. Read topic headings, decision sections, Index lines, explicit references, Mermaid blocks, and link destinations. For large books, work chapter by chapter and inspect the relevant sections for each proposed relationship. Use the topic files as the detailed view and the combined chapter to recover chapter-level structure. If only one view exists, use it. Count a repeated rendering of the same node or tree once.
3. Preserve navigation from existing book-level files. Ground technical claims in the extracted chapter text. A previous link alone does not establish a decision rule. If two chapter views conflict, preserve both files and report the specific ambiguity without silently choosing new technical content.

### Link only documented relationships

- An explicit chapter or section reference can link to its actual destination. A shared book Index term can connect sections that address the same indexed subject. Match the full term and relevant subentry. Page overlap, similar wording, and general semantic similarity are insufficient.
- Link the most specific existing heading that the evidence identifies. If a reference names only a chapter, link the chapter without guessing a particular decision. Keep a reference to an unavailable target as text until its chapter exists.
- Provide navigation in both directions when the relationship is established. Preserve the direction of an author's reference. A backlink is a navigation aid and does not imply a reverse recommendation.
- In chapter and topic files, insert only missing cross-chapter Markdown links in **Related Topics**. Use a legacy **Related** line in place if present. If neither exists, insert only a minimal **Related Topics** line with the new links beside the relevant decision. Apply the same additions to both existing views, using paths relative to each file.
- Compare resolved file and anchor destinations before inserting. Preserve every existing link, label, line of prose, table, heading, Index entry, diagram, and node ID. Do not rewrite, reorder, reformat, delete, or repair existing content. Do not create a missing chapter view.
- Keep separate occurrences of a recurring concept intact. Their eventual consolidation and the repair of broken links are undecided. Leave uncertain or broken links untouched and mention them briefly to the user. Never redirect them speculatively.

### Maintain the three book files

| File | Contents |
| --- | --- |
| `README.md` | Book identity, chapter navigation, links to the topic index and complete graph. Preserve existing reader content and inbound anchors such as `#topics`. |
| `Topics.md` | Alphabetical, human-readable list of topics and Index terms linking to their actual chapter and decision sections. Retain distinct destinations. |
| `Book-Graph.md` | One complete directed Mermaid graph of all extracted chapters, grouped by chapter, with a legend and ordinary Markdown navigation. |

Update these files from the Markdown inventory. Preserve unrelated material and existing links. Do not produce a combined `Book.md`, JSON, sidecar databases, coverage logs, verification reports, or other output formats. A repeated Rebuild on unchanged input must produce no changes.

## Graph rules for both operations

### Three levels

| Level | Owner | Content |
| --- | --- | --- |
| Individual Decision Tree | Extract | One decision, every supported condition, branch, alternative, and outcome. |
| Chapter Graph | Extract | All topics and complete decision trees in the selected chapter, connected where the chapter supports a relationship. |
| Book Graph | Rebuild | All chapter graphs in a single directed graph with one Mermaid `subgraph` per chapter and documented cross-chapter relationships. |

Use fenced Mermaid `flowchart TD` blocks. In each graph, declare a node once and refer to its ID wherever a path returns to it. Multiple topic roots are valid. Preserve shared paths, branches, and documented cycles. Use labeled solid arrows for decision paths and dashed arrows for references or shared Index terms. Label the latter so the reader can distinguish the two kinds of evidence. Topic grouping is navigational. Never invent a dependency to join disconnected parts.

Use consistent shapes and high-contrast colors. Topics are yellow, questions blue, and options or outcomes green. Include short, explicit display labels. Make nodes clickable with Mermaid `click` links to the corresponding Markdown section. Resolve destinations from each containing file. Also provide ordinary Markdown links for viewers that disable Mermaid navigation. Do not require JavaScript callbacks or a change to viewer security settings.

Keep **every** decision node and branch at the chapter and book levels. Do not replace a tree with its title, truncate a graph, or split the Book Graph into separate diagrams to satisfy a renderer limit. Preserve the complete Mermaid source and disclose any rendering limitation.

### Stable node identity

- Use `c<chapter>n<serial>` with positive serials and unpadded chapter numbers. The first node of chapter 1 is `c1n1`. The next is `c1n2`, even when it belongs to a different diagram. Allocate serials across the whole chapter, including topic nodes. Keep IDs out of visible labels. The same ID can appear in separate books.
- Reuse each ID in the topic tree, combined guide, Chapter Graph, and Book Graph. A renamed or moved decision keeps its ID. New nodes receive the next unused serial above the historical maximum. Never renumber surviving nodes, recycle retired IDs, or derive IDs from a title or position.
- On re-extraction, match existing nodes by meaning and branch context. Use the selected chapter's saved IDs and available history. If deleting the highest serial would lose the allocation boundary, retain that number in a non-rendered Mermaid comment in the Chapter Graph. Do not create a registry file.
- Rebuild must preserve canonical IDs. For older Markdown with diagram-local IDs such as `Q` or `A`, scope each alias to its chapter, decision heading, and diagram. Assign noncolliding `c1n1`-style aliases only in the Book Graph, reusing prior mappings when unambiguous. Never migrate the original chapter during Rebuild. If an older chapter has no Chapter Graph, compose its book subgraph from its individual trees without editing that chapter.

## Before finishing

Check the actual diff, including untracked outputs. Confirm the write boundary, node and branch completeness, valid Mermaid syntax, unique IDs, and relative links introduced by this run. For Rebuild, confirm that chapter changes are link additions only and that another pass would not duplicate them. Keep checks internal. Return a short summary of the files written and any unresolved source, link, or rendering limitations. Never claim a file was saved at a destination that was not writable.
