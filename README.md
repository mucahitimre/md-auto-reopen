<p align="center">
  <img src="https://raw.githubusercontent.com/mucahitimre/md-auto-reopen/main/media/icon.png" width="128" height="128" alt="Markdown Auto Reopen icon">
</p>

<h1 align="center">Markdown Auto Reopen</h1>

<p align="center">
  <b>Open Markdown in your Markdown editor, even when another extension opens it as plain text.</b>
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=mucahitimre.md-auto-reopen"><img src="https://img.shields.io/visual-studio-marketplace/v/mucahitimre.md-auto-reopen?label=Marketplace&color=3B9EFF" alt="Marketplace version"></a>
  <a href="https://marketplace.visualstudio.com/items?itemName=mucahitimre.md-auto-reopen"><img src="https://img.shields.io/visual-studio-marketplace/i/mucahitimre.md-auto-reopen?color=3B9EFF" alt="Installs"></a>
  <a href="LICENSE.txt"><img src="https://img.shields.io/badge/license-MIT-0C0F16" alt="License: MIT"></a>
</p>

---

## The problem

VS Code lets you choose which editor opens a file type:

```jsonc
"workbench.editorAssociations": {
  "*.md": "vscode.markdown.editor"
}
```

That works when **you** open the file: from the Explorer, Quick Open or a search result.

It does **not** work when an extension opens the file for you. Extensions that call
`vscode.window.showTextDocument(uri)` bypass editor associations, and VS Code always shows the plain text editor.
Chat and assistant extensions that link to files (Claude Code, Copilot Chat and others) do exactly this, so every
`README.md` link lands you in raw Markdown source instead of the editor you configured.

No setting fixes this. This extension does.

## What it does

When a Markdown file appears in the plain text editor, it is reopened in the editor you configured. This happens once
per open session; after that the extension gets out of your way.

| What happens | Result |
|---|---|
| An extension opens `notes.md` as text | Reopened in your Markdown editor |
| You switch to the source view (pencil icon or **Open Source**) | Left alone: no fighting, no timeout |
| You close every tab of the file and open it again | Reopened in the Markdown editor again |
| You open it yourself in the Markdown editor, then switch to source | Left alone |

The rule: **one conversion per open session.** Once a file has been shown in the Markdown editor, the extension stops
touching it until every tab of that file is closed.

## Install

- From the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=mucahitimre.md-auto-reopen), or
- in VS Code: open the Extensions view (`Ctrl+Shift+X`) and search for **Markdown Auto Reopen**, or
- from the command line: `code --install-extension mucahitimre.md-auto-reopen`

## Setup

Set the editor association yourself, for example for the built-in editable Markdown editor:

```jsonc
"workbench.editorAssociations": { "*.md": "vscode.markdown.editor" }
```

The extension uses the same view type by default, so files you open yourself and files an extension opens end up in the
same editor.

## Settings

| Setting | Default | Description |
|---|---|---|
| `mdAutoReopen.enabled` | `true` | Turn the extension on or off. |
| `mdAutoReopen.viewType` | `vscode.markdown.editor` | Target editor. VS Code ships two: `vscode.markdown.editor` (the editable **Markdown Editor**) and `vscode.markdown.preview.editor` (the read-only **Markdown Preview**). Any custom editor that handles Markdown works. |
| `mdAutoReopen.excludeGlobs` | `["**/node_modules/**"]` | Files that are never touched. |
| `mdAutoReopen.closeGraceMs` | `500` | How long to wait after a tab closes before the file counts as closed, in milliseconds. Switching to the source view closes the tab and opens a new one, so a short grace period is needed to tell that apart from a real close. |

## Commands

| Command | Description |
|---|---|
| `Markdown Auto Reopen: Toggle Auto Reopen` | Turn it off or on for the current window, without changing settings. |
| `Markdown Auto Reopen: Open Source (without auto reopen)` | Open the source of the current file without it being converted back. |

## What it never touches

- Documents that are not `file:` URIs: in-memory documents, untitled buffers, virtual file systems.
  Assistant extensions run their diff and approval flows there; converting those would break them.
- Diff editors, notebooks and files that are already open in a custom editor.
- Files with unsaved changes.

## Known limitation

If a link points to a line (`notes.md:42`), the line is lost on conversion, because the Markdown editor does not take a
line anchor. If you rely on line links more than on rendered Markdown, turn the extension off for that window.

## Also by the author

- [Shift Reveal](https://marketplace.visualstudio.com/items?itemName=mucahitimre.shift-reveal): Shift + click a file link
  to open its folder in Windows File Explorer, without leaving a tab behind.

## Release notes

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE.txt)
