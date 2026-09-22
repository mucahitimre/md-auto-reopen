# Change Log

## 0.0.1

* First release.
* Reopens Markdown files that other extensions opened as plain text in the editor configured
  via `workbench.editorAssociations`.
* One conversion per open session: switching to the source view is respected until the file
  is closed.
* Skips non-`file:` URIs, diffs, notebooks and dirty documents.
