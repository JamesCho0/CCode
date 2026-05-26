import os from "os"
import osName from "os-name"

import { getShell } from "../../../utils/shell"

export function getSystemInfoSection(cwd: string, language?: string): string {
	// Try to get detailed OS name, fall back to basic info if it fails
	let osInfo: string
	try {
		osInfo = osName()
	} catch (error) {
		// Fallback when os-name fails (e.g., PowerShell not available on Windows)
		const platform = os.platform()
		const release = os.release()
		osInfo = `${platform} ${release}`
	}

	if (language === "zh-CN") {
		return `------
# 系统信息
- 操作系统（Operating System）：${osInfo}
- 默认 Shell（Default Shell）：${getShell()}
- Home 目录（Home Directory）：${os.homedir().toPosix()}
- 当前工作区（Current Workspace Directory）：${cwd.toPosix()} （注：当前工作区是 VS Code 中当前激活的项目目录，因此也是所有工具操作的默认目录。新建的终端会在此工作区目录中启动。然而，如果你在某个终端中切换了目录，该终端的工作目录就会改变。但请注意，这种切换不会修改工作区目录本身，因为你没有权限更改工作区目录。）`
	} else {
		return `------
# SYSTEM INFORMATION
- Operating System: ${osInfo}
- Default Shell: ${getShell()}
- Home Directory: ${os.homedir().toPosix()}
- Current Workspace Directory: ${cwd.toPosix()}
- The Current Workspace Directory is the active VS Code project directory, and is therefore the default directory for all tool operations. New terminals will be created in the current workspace directory, however if you change directories in a terminal it will then have a different working directory; changing directories in a terminal does not modify the workspace directory, because you do not have access to change the workspace directory. When the user initially gives you a task, a recursive list of all filepaths in the current workspace directory ('/test/path') will be included in environment_details. This provides an overview of the project's file structure, offering key insights into the project from directory/file names (how developers conceptualize and organize their code) and file extensions (the language used). This can also guide decision-making on which files to explore further. If you need to further explore directories such as outside the current workspace directory, you can use the list_files tool. If you pass 'true' for the recursive parameter, it will list files recursively. Otherwise, it will list files at the top level, which is better suited for generic directories where you don't necessarily need the nested structure, like the Desktop.`
	}
}
