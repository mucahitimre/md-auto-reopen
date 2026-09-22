const vscode = require("vscode");

/**
 * handled: "bu dosya su anki acilis oturumunda markdown editorunde zaten gosterildi".
 * Icindeyken text editore gecilirse karismayiz. Dosyanin TUM sekmeleri kapaninca
 * kayit silinir, bir daha acilinca yeniden cevrilir.
 */
const handled = new Set();
const forgetTimers = new Map();
let sessionEnabled = true;
let busy = false;

function cfg() {
  return vscode.workspace.getConfiguration("mdAutoReopen");
}

function targetViewType() {
  return cfg().get("viewType") || "vscode.markdown.preview.editor";
}

function tabUris(tab) {
  const input = tab && tab.input;
  if (!input) return [];
  if (input instanceof vscode.TabInputText) return [input.uri];
  if (input instanceof vscode.TabInputCustom) return [input.uri];
  if (input instanceof vscode.TabInputNotebook) return [input.uri];
  if (input instanceof vscode.TabInputTextDiff) return [input.original, input.modified];
  return [];
}

function hasOpenTab(key) {
  for (const group of vscode.window.tabGroups.all) {
    for (const tab of group.tabs) {
      for (const uri of tabUris(tab)) {
        if (uri.toString() === key) return true;
      }
    }
  }
  return false;
}

function findTextTab(key) {
  for (const group of vscode.window.tabGroups.all) {
    for (const tab of group.tabs) {
      if (tab.input instanceof vscode.TabInputText && tab.input.uri.toString() === key) return tab;
    }
  }
  return undefined;
}

function remember(key) {
  handled.add(key);
  const timer = forgetTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    forgetTimers.delete(key);
  }
}

/**
 * Sekme kapandi. Kalem ikonuyla kaynaga gecerken de sekme kapanip yenisi aciliyor,
 * bu yuzden hemen unutmuyoruz: kisa bir sure sonra gercekten kapali mi diye bakiyoruz.
 */
function scheduleForget(key) {
  const existing = forgetTimers.get(key);
  if (existing) clearTimeout(existing);
  const grace = cfg().get("closeGraceMs");
  forgetTimers.set(
    key,
    setTimeout(() => {
      forgetTimers.delete(key);
      if (!hasOpenTab(key)) handled.delete(key);
    }, typeof grace === "number" ? grace : 500)
  );
}

function isExcluded(uri) {
  const globs = cfg().get("excludeGlobs") || [];
  return globs.some(
    (g) => vscode.languages.match({ pattern: g, scheme: "file" }, { uri, languageId: "markdown" }) > 0
  );
}

async function maybeReopen(editor) {
  if (!editor || busy || !sessionEnabled) return;
  if (cfg().get("enabled") === false) return;

  const doc = editor.document;
  if (doc.languageId !== "markdown") return;
  // memfs / untitled / git semalari: Claude Code'un diff-onay akisi orada donuyor, dokunma
  if (doc.uri.scheme !== "file") return;
  if (doc.isDirty) return;
  const viewColumn = editor.viewColumn;
  if (!viewColumn) return;
  if (isExcluded(doc.uri)) return;

  const key = doc.uri.toString();
  // Bu acilis oturumunda zaten cevirdik -> kullanici bilerek kaynakta, karisma
  if (handled.has(key)) return;

  const activeTab = vscode.window.tabGroups.activeTabGroup && vscode.window.tabGroups.activeTabGroup.activeTab;
  if (!activeTab || !(activeTab.input instanceof vscode.TabInputText)) return;
  if (activeTab.input.uri.toString() !== key) return;

  busy = true;
  try {
    remember(key);
    await vscode.commands.executeCommand("vscode.openWith", doc.uri, targetViewType(), {
      viewColumn,
      preview: activeTab.isPreview,
    });
    const stale = findTextTab(key);
    if (stale) {
      try {
        await vscode.window.tabGroups.close(stale, true);
      } catch (e) {
        /* sekme zaten kapanmis */
      }
    }
  } catch (e) {
    handled.delete(key);
    console.error("[md-auto-reopen]", e);
  } finally {
    busy = false;
  }
}

function scanExistingTabs() {
  for (const group of vscode.window.tabGroups.all) {
    for (const tab of group.tabs) {
      if (tab.input instanceof vscode.TabInputCustom && tab.input.viewType === targetViewType()) {
        handled.add(tab.input.uri.toString());
      }
    }
  }
}

function activate(context) {
  scanExistingTabs();

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(maybeReopen),

    vscode.window.tabGroups.onDidChangeTabs((e) => {
      // Explorer/Ctrl+P ile dogrudan markdown editorunde acilanlari da "islendi" say:
      // sonradan kaynaga gecerse geri firlatmayalim
      for (const tab of e.opened) {
        if (tab.input instanceof vscode.TabInputCustom && tab.input.viewType === targetViewType()) {
          remember(tab.input.uri.toString());
        }
      }
      for (const tab of e.closed) {
        for (const uri of tabUris(tab)) scheduleForget(uri.toString());
      }
    }),

    vscode.commands.registerCommand("mdAutoReopen.toggle", () => {
      sessionEnabled = !sessionEnabled;
      vscode.window.showInformationMessage(
        "Markdown Auto Reopen: " + (sessionEnabled ? "acik" : "kapali (bu pencere icin)")
      );
    }),

    vscode.commands.registerCommand("mdAutoReopen.openSource", async () => {
      const tab = vscode.window.tabGroups.activeTabGroup && vscode.window.tabGroups.activeTabGroup.activeTab;
      const uri = tab && tab.input && tab.input.uri;
      if (!uri) return;
      remember(uri.toString()); // geri firlatma
      await vscode.commands.executeCommand("vscode.openWith", uri, "default", { viewColumn: tab.group.viewColumn });
    })
  );

  maybeReopen(vscode.window.activeTextEditor);
}

function deactivate() {
  for (const timer of forgetTimers.values()) clearTimeout(timer);
  forgetTimers.clear();
}

module.exports = { activate, deactivate };
