# Open repository in Codex

Open repository in Codex 是一个 VS Code 兼容扩展，可在资源管理器右键菜单中用 Codex 打开选中的 Git 仓库。

它会在资源管理器右键菜单中增加命令：

```text
Codex: Open repository in Codex
```

## 功能

- 右键文件夹时，自动向上查找最近的 Git 仓库根目录并用 Codex 打开。
- 右键文件时，从该文件所在目录开始向上查找最近的 Git 仓库根目录。
- 找不到 Git 仓库时，可以选择仍然用 Codex 打开当前选中的文件夹。
- 当系统中可访问 `codex` 命令时，支持 Windows 和 macOS。
- 支持 Codex Desktop 和 Codex CLI 终端两种启动方式。

## 启动方式

默认情况下，扩展会执行：

```text
codex app <path>
```

这会在 Codex Desktop 中打开仓库。

如果把 `codexFolderOpener.launchMode` 改成 `terminalCli`，扩展会打开 VS Code 集成终端并执行：

```text
codex -C <path>
```

## 配置项

```json
{
  "codexFolderOpener.executablePath": "codex",
  "codexFolderOpener.launchMode": "desktopApp",
  "codexFolderOpener.openSelectedFolderWhenNoGitRoot": true
}
```

- `codexFolderOpener.executablePath`：Codex 可执行命令或完整路径。
- `codexFolderOpener.launchMode`：使用 `desktopApp` 打开 Codex Desktop，或使用 `terminalCli` 在 VS Code 终端中打开交互式 CLI。
- `codexFolderOpener.openSelectedFolderWhenNoGitRoot`：找不到 Git 仓库根目录时，是否仍然打开当前选中的文件夹。

## 打包

在克隆后的扩展仓库根目录执行：

```powershell
npx --yes @vscode/vsce package
```

打包后会生成 `.vsix` 文件，例如：

```text
open-repository-in-codex-0.0.1.vsix
```

## 本地安装

安装到 Antigravity：

```powershell
antigravity --install-extension .\open-repository-in-codex-0.0.1.vsix --force
```

安装到 VS Code：

```powershell
code --install-extension .\open-repository-in-codex-0.0.1.vsix --force
```

安装到 Cursor：

```powershell
cursor --install-extension .\open-repository-in-codex-0.0.1.vsix --force
```

macOS 也可以使用同样命令，只要当前 shell 能访问对应编辑器命令即可。

## 说明

- 扩展会识别普通 `.git` 目录，也会识别 Git worktree 使用的 `.git` 文件。
- 选中的路径必须真实存在。
- 使用前请先安装并登录 Codex。
- 如果系统无法直接访问 `codex` 命令，请把 `codexFolderOpener.executablePath` 设置为完整可执行文件路径。
