const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const vscode = require("vscode");

const DEFAULT_CODEX_COMMAND = "codex";

function activate(context) {
  const disposable = vscode.commands.registerCommand(
    "codexFolderOpener.openInCodex",
    async (uri) => {
      try {
        await openInCodex(uri);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        vscode.window.showErrorMessage(`Failed to open Codex: ${message}`);
      }
    }
  );

  context.subscriptions.push(disposable);
}

async function openInCodex(uri) {
  const selectedPath = await resolveSelectedPath(uri);
  const config = vscode.workspace.getConfiguration("codexFolderOpener");

  const gitRoot = findGitRoot(selectedPath);
  const openSelectedFolder = config.get("openSelectedFolderWhenNoGitRoot", true);
  const targetPath = gitRoot || (openSelectedFolder ? selectedPath : undefined);

  if (!targetPath) {
    throw new Error(`No Git repository was found from: ${selectedPath}`);
  }

  const executablePath = config.get("executablePath", DEFAULT_CODEX_COMMAND).trim() || DEFAULT_CODEX_COMMAND;
  const launchMode = config.get("launchMode", "desktopApp");

  if (looksLikeFilePath(executablePath)) {
    ensureExecutableExists(executablePath);
  }

  if (launchMode === "terminalCli") {
    openCodexInTerminal(executablePath, targetPath);
    return;
  }

  launchCodexDesktop(executablePath, targetPath);
}

function launchCodexDesktop(executablePath, targetPath) {
  const child = spawn(executablePath, ["app", targetPath], {
    cwd: targetPath,
    detached: true,
    shell: process.platform === "win32",
    stdio: "ignore"
  });

  child.on("error", (error) => {
    vscode.window.showErrorMessage(`Failed to launch Codex: ${error.message}`);
  });

  child.unref();
}

function openCodexInTerminal(executablePath, targetPath) {
  const terminal = vscode.window.createTerminal({
    name: "Codex",
    cwd: targetPath
  });

  terminal.show();
  terminal.sendText(`${quoteForTerminal(executablePath)} -C ${quoteForTerminal(targetPath)}`);
}

function looksLikeFilePath(value) {
  return path.isAbsolute(value) || value.includes("\\") || value.includes("/");
}

function ensureExecutableExists(executablePath) {
  if (!fs.existsSync(executablePath)) {
    throw new Error(`Codex executable was not found: ${executablePath}`);
  }
}

function quoteForTerminal(value) {
  return `"${value.replace(/"/g, '\\"')}"`;
}

async function resolveSelectedPath(uri) {
  if (uri && uri.fsPath) {
    return resolveDirectoryForGitSearch(uri.fsPath);
  }

  const folder = vscode.workspace.workspaceFolders?.[0];
  if (folder) {
    return resolveDirectoryForGitSearch(folder.uri.fsPath);
  }

  throw new Error("No folder was selected and no workspace is open.");
}

function resolveDirectoryForGitSearch(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Path does not exist: ${filePath}`);
  }

  const stat = fs.statSync(filePath);
  if (stat.isDirectory()) {
    return path.resolve(filePath);
  }

  return path.dirname(path.resolve(filePath));
}

function findGitRoot(startPath) {
  let current = path.resolve(startPath);

  while (true) {
    if (isGitRoot(current)) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return undefined;
    }

    current = parent;
  }
}

function isGitRoot(directory) {
  const dotGit = path.join(directory, ".git");
  if (!fs.existsSync(dotGit)) {
    return false;
  }

  const stat = fs.statSync(dotGit);
  return stat.isDirectory() || stat.isFile();
}

function deactivate() {}

module.exports = {
  activate,
  deactivate
};
