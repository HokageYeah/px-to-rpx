import * as vscode from 'vscode';

/**
 * 树形视图项目类
 * 用于在侧边栏中显示功能选项
 */
export class TreeItem extends vscode.TreeItem {
    constructor(
        label: string,
        collapsibleState: vscode.TreeItemCollapsibleState,
        command?: vscode.Command,
        contextValue?: string,
        iconPath?: string | vscode.ThemeIcon
    ) {
        super(label, collapsibleState);
        this.tooltip = `${this.label}`;
        this.description = '';
        this.command = command;
        this.contextValue = contextValue;
        this.iconPath = iconPath;
    }
}

/**
 * PX转RPX工具的树形数据提供器
 * 负责管理侧边栏中显示的功能列表
 */
export class PxToRpxProvider implements vscode.TreeDataProvider<TreeItem> {
    
    // 数据变化事件发射器
    private _onDidChangeTreeData: vscode.EventEmitter<TreeItem | undefined | null | void> = new vscode.EventEmitter<TreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<TreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    constructor() {}

    /**
     * 刷新树形视图
     * 用于在数据发生变化时更新界面
     */
    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    /**
     * 获取树形节点元素
     * @param element 树形节点
     * @returns 返回树形节点项目
     */
    getTreeItem(element: TreeItem): vscode.TreeItem {
        return element;
    }

    /**
     * 获取子节点
     * @param element 父节点，如果为undefined则获取根节点
     * @returns 返回子节点数组
     */
    getChildren(element?: TreeItem): Thenable<TreeItem[]> {
        if (!element) {
            // 返回根节点 - 主要功能列表
            return Promise.resolve(this.getRootItems());
        } else {
            // 如果有子节点，在这里处理
            return Promise.resolve([]);
        }
    }

    /**
     * 获取根节点列表
     * 定义侧边栏中显示的主要功能选项
     * @returns 根节点数组
     */
    private getRootItems(): TreeItem[] {
        return [
            new TreeItem(
                '🔄 PX转RPX转换器',
                vscode.TreeItemCollapsibleState.None,
                {
                    command: 'px-to-rpx.openConverter',
                    title: '打开转换器',
                    arguments: []
                },
                'converter',
                new vscode.ThemeIcon('symbol-numeric')
            ),
            new TreeItem(
                '📋 批量转换文件',
                vscode.TreeItemCollapsibleState.None,
                {
                    command: 'px-to-rpx.batchConvert',
                    title: '批量转换',
                    arguments: []
                },
                'batch',
                new vscode.ThemeIcon('files')
            ),
            new TreeItem(
                '⚙️ 转换设置',
                vscode.TreeItemCollapsibleState.None,
                {
                    command: 'px-to-rpx.openSettings',
                    title: '转换设置',
                    arguments: []
                },
                'settings',
                new vscode.ThemeIcon('settings-gear')
            ),
            new TreeItem(
                '❓ 使用帮助',
                vscode.TreeItemCollapsibleState.None,
                {
                    command: 'px-to-rpx.showHelp',
                    title: '使用帮助',
                    arguments: []
                },
                'help',
                new vscode.ThemeIcon('question')
            )
        ];
    }
}
