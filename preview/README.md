# BookDecisionTree preview

Run `npm run preview` from the project root with Node.js 18 or later and npm. No installation, build step, server, or internet access is required. Leave the command running while reading. Press Ctrl+C to stop watching and remove the temporary preview. If the browser does not open automatically, open the local address printed in the terminal.

## Read and explore

- Choose a book in the sidebar, then its complete chapter or a topic. The reader starts at the first available topic. Select the chapter title to see every diagram in that chapter.
- Use **Read** for the text and **Diagrams** for a gallery of the current document. Select a thumbnail or use the expand button for a full-window view. The optional browser fullscreen button requires browser permission.
- Drag the graph, pinch, or zoom with the buttons. Use the wheel after focusing the diagram. The percentage button restores the fitted view. Choose **Read section** to return to the relevant heading.
- Click a linked Mermaid node to navigate. Local `click c1n2 href "chapter-02.md#settings"` directives take priority. A stable chapter node can also lead to its topic. Without a specific destination, the reader opens the matching heading or the diagram's own section. JavaScript callbacks in Markdown are not executed.
- Search across books by title, heading, text, or Mermaid label. Select a result or use the arrow keys and Enter. Search combines matching sections repeated in a split and combined chapter.
- Change the theme with the sun or moon. The reader remembers the choice when the browser permits local storage.

| Shortcut | Action |
| --- | --- |
| Cmd/Ctrl + K | Search |
| Cmd/Ctrl + B | Show or hide the sidebar |
| D | Switch theme |
| + / −, 0 | Zoom or fit the focused graph |
| Arrow keys | Pan a focused graph |
| F | Expand the focused graph |
| Esc | Close the current overlay |

## Documents and updates

The reader scans Markdown files in book directories next to `package.json`. It understands `README.md`, `Topics.md`, `Book-Graph.md`, `chapter-01.md` and files inside `chapter-01/`. Folder names identify books. It skips hidden entries, symbolic links, the preview, build and dependency directories, and agent instruction files. The reader never writes to the source books.

Saving, adding, moving or removing a Markdown file updates the live window automatically. Large documents render diagrams as they approach the viewport. Markdown links are resolved from the containing file. Raw HTML and external image loading are disabled. Use ordinary Markdown, embedded data images and fenced Mermaid blocks.

Each preview session uses a private temporary folder and local script files. The watcher checks file metadata and updates a small version marker. Book content is reloaded only after a change. The preview does not listen on a network port. Use a current desktop browser with JavaScript enabled.

## Additional commands

```sh
npm run preview -- --no-open
npm run preview -- --root "/path/to/a/different/BookDecisionTree"
npm run preview -- --snapshot "/path/to/new-reader.html"
npm test
```

The snapshot packages all detected Markdown, scripts, and styles in one HTML file. It has the same reader features except live updates. Use a new filename each time. A snapshot contains the book text, so keep it private when appropriate.

## Local dependencies

The unmodified browser builds of markdown-it 14.1.1 and Mermaid 11.17.2 are in `preview/vendor/` alongside their licenses. The rest of the app uses Node.js and browser APIs. Run the tests using the built-in Node test runner.
