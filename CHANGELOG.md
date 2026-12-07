# Change Log

## 0.0.4

* README rewritten: icon, badges, install and setup sections.

## 0.0.3

* Source code is public: GitHub repository linked from the Marketplace page.
* Setting descriptions in English.

## 0.0.2

* Default target is now `vscode.markdown.editor` (the editable **Markdown Editor**) instead
  of `vscode.markdown.preview.editor` (the read-only **Markdown Preview**) — the two are
  easy to confuse, and the editable one is what most people configure.

## 0.0.1

* First release.
* Reopens Markdown files that other extensions opened as plain text in the editor configured
  via `workbench.editorAssociations`.
* One conversion per open session: switching to the source view is respected until the file
  is closed.
* Skips non-`file:` URIs, diffs, notebooks and dirty documents.
