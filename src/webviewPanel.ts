import * as vscode from 'vscode';

/**
 * PX转RPX转换器的Webview面板类
 * 提供用户界面用于px到rpx的转换操作
 */
export class PxToRpxWebviewPanel {
    
    /**
     * 当前活动的webview面板实例
     */
    public static currentPanel: PxToRpxWebviewPanel | undefined;

    /**
     * webview面板的类型标识
     */
    public static readonly viewType = 'pxToRpxConverter';

    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionUri: vscode.Uri;
    private _disposables: vscode.Disposable[] = [];

    /**
     * 创建或显示webview面板
     * @param extensionUri 插件的URI路径
     */
    public static createOrShow(extensionUri: vscode.Uri) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;

        // 如果已经有面板存在，则显示它
        if (PxToRpxWebviewPanel.currentPanel) {
            PxToRpxWebviewPanel.currentPanel._panel.reveal(column);
            return;
        }

        // 创建新的webview面板
        const panel = vscode.window.createWebviewPanel(
            PxToRpxWebviewPanel.viewType,
            'PX转RPX转换器',
            column || vscode.ViewColumn.One,
            {
                // 启用JavaScript
                enableScripts: true,
                // 保持状态
                retainContextWhenHidden: true,
                // 限制webview只能加载本地资源
                localResourceRoots: [
                    vscode.Uri.joinPath(extensionUri, 'media')
                ]
            }
        );

        PxToRpxWebviewPanel.currentPanel = new PxToRpxWebviewPanel(panel, extensionUri);
    }

    /**
     * 构造函数
     * @param panel webview面板实例
     * @param extensionUri 插件URI路径
     */
    private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
        this._panel = panel;
        this._extensionUri = extensionUri;

        // 设置webview的HTML内容
        this._update();

        // 监听面板被销毁事件
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        // 处理来自webview的消息
        this._panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'convert':
                        this.handleConvert(message.text, message.baseWidth);
                        return;
                    case 'convertFile':
                        this.handleFileConvert();
                        return;
                    case 'showInfo':
                        vscode.window.showInformationMessage(message.text);
                        return;
                }
            },
            null,
            this._disposables
        );
    }

    /**
     * 处理px到rpx的转换逻辑
     * @param text 要转换的文本
     * @param baseWidth 基准宽度（默认750）
     */
    private handleConvert(text: string, baseWidth: number = 750) {
        try {
            // 正则表达式匹配px值
            const pxRegex = /(\d+(?:\.\d+)?)px/g;
            
            const convertedText = text.replace(pxRegex, (match, value) => {
                const pxValue = parseFloat(value);
                const rpxValue = (pxValue * 750) / baseWidth;
                return `${rpxValue}rpx`;
            });

            // 发送转换结果回webview
            this._panel.webview.postMessage({
                command: 'conversionResult',
                result: convertedText,
                original: text
            });

            vscode.window.showInformationMessage('转换完成！');
        } catch (error) {
            vscode.window.showErrorMessage(`转换失败: ${error}`);
        }
    }

    /**
     * 处理文件转换
     */
    private async handleFileConvert() {
        try {
            // 获取当前活动的编辑器
            const editor = vscode.window.activeTextEditor;
            
            if (!editor) {
                vscode.window.showWarningMessage('请先打开一个文件');
                return;
            }

            const document = editor.document;
            const text = document.getText();
            
            // 使用相同的转换逻辑
            const pxRegex = /(\d+(?:\.\d+)?)px/g;
            const convertedText = text.replace(pxRegex, (match, value) => {
                const pxValue = parseFloat(value);
                const rpxValue = (pxValue * 750) / 750; // 基准宽度750
                return `${rpxValue}rpx`;
            });

            // 替换编辑器中的内容
            const fullRange = new vscode.Range(
                document.positionAt(0),
                document.positionAt(text.length)
            );

            await editor.edit(editBuilder => {
                editBuilder.replace(fullRange, convertedText);
            });

            vscode.window.showInformationMessage('文件转换完成！');
        } catch (error) {
            vscode.window.showErrorMessage(`文件转换失败: ${error}`);
        }
    }

    /**
     * 销毁面板资源
     */
    public dispose() {
        PxToRpxWebviewPanel.currentPanel = undefined;

        // 清理资源
        this._panel.dispose();

        while (this._disposables.length) {
            const x = this._disposables.pop();
            if (x) {
                x.dispose();
            }
        }
    }

    /**
     * 更新webview的HTML内容
     */
    private _update() {
        const webview = this._panel.webview;
        this._panel.title = 'PX转RPX转换器';
        this._panel.webview.html = this._getHtmlForWebview(webview);
    }

    /**
     * 生成webview的HTML内容
     * @param webview webview实例
     * @returns HTML字符串
     */
    private _getHtmlForWebview(webview: vscode.Webview) {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PX转RPX转换器</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
            padding: 20px;
            margin: 0;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        
        h1 {
            color: var(--vscode-foreground);
            border-bottom: 1px solid var(--vscode-panel-border);
            padding-bottom: 10px;
        }
        
        .section {
            margin: 20px 0;
            padding: 15px;
            border: 1px solid var(--vscode-panel-border);
            border-radius: 5px;
        }
        
        .input-group {
            margin: 10px 0;
        }
        
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }
        
        textarea, input {
            width: 100%;
            padding: 8px;
            border: 1px solid var(--vscode-input-border);
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border-radius: 3px;
            font-family: var(--vscode-editor-font-family);
            box-sizing: border-box;
        }
        
        textarea {
            height: 120px;
            resize: vertical;
        }
        
        button {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            padding: 10px 20px;
            border-radius: 3px;
            cursor: pointer;
            margin: 5px;
            font-size: 14px;
        }
        
        button:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        
        .result {
            margin-top: 15px;
            padding: 10px;
            background-color: var(--vscode-textCodeBlock-background);
            border-radius: 3px;
            white-space: pre-wrap;
            font-family: var(--vscode-editor-font-family);
        }
        
        .buttons {
            text-align: center;
            margin: 20px 0;
        }
        
        .info {
            background-color: var(--vscode-editor-inactiveSelectionBackground);
            padding: 10px;
            border-radius: 3px;
            margin: 10px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔄 PX转RPX转换器</h1>
        
        <div class="section">
            <h3>📝 文本转换</h3>
            <div class="input-group">
                <label for="baseWidth">基准宽度 (px)：</label>
                <input type="number" id="baseWidth" value="750" placeholder="请输入设计稿宽度，默认750px">
            </div>
            
            <div class="input-group">
                <label for="inputText">输入要转换的CSS代码：</label>
                <textarea id="inputText" placeholder="例如：width: 100px; height: 200px; margin: 10px 20px;"></textarea>
            </div>
            
            <div class="buttons">
                <button onclick="convertText()">🔄 转换文本</button>
                <button onclick="clearText()">🗑️ 清空</button>
            </div>
            
            <div id="result" class="result" style="display: none;"></div>
        </div>
        
        <div class="section">
            <h3>📄 文件转换</h3>
            <div class="info">
                <p>点击下面的按钮将转换当前打开文件中的所有px值为rpx值</p>
                <p><strong>注意：</strong>此操作会直接修改当前文件，请确保已保存重要内容</p>
            </div>
            
            <div class="buttons">
                <button onclick="convertCurrentFile()">📄 转换当前文件</button>
            </div>
        </div>
        
        <div class="section">
            <h3>ℹ️ 转换说明</h3>
            <div class="info">
                <p><strong>转换公式：</strong> rpx = (px × 750) ÷ 设计稿宽度</p>
                <p><strong>rpx单位：</strong> 响应式像素单位，主要用于小程序开发</p>
                <p><strong>默认基准：</strong> 750px宽度的设计稿</p>
                <ul>
                    <li>支持小数点px值转换</li>
                    <li>自动识别CSS中的px单位</li>
                    <li>保持其他单位不变</li>
                </ul>
            </div>
        </div>
    </div>

    <script>
        // 获取vscode API
        const vscode = acquireVsCodeApi();
        
        /**
         * 转换文本中的px为rpx
         */
        function convertText() {
            const text = document.getElementById('inputText').value;
            const baseWidth = document.getElementById('baseWidth').value || 750;
            
            if (!text.trim()) {
                vscode.postMessage({
                    command: 'showInfo',
                    text: '请输入要转换的文本'
                });
                return;
            }
            
            vscode.postMessage({
                command: 'convert',
                text: text,
                baseWidth: parseInt(baseWidth)
            });
        }
        
        /**
         * 清空输入内容
         */
        function clearText() {
            document.getElementById('inputText').value = '';
            document.getElementById('result').style.display = 'none';
        }
        
        /**
         * 转换当前文件
         */
        function convertCurrentFile() {
            vscode.postMessage({
                command: 'convertFile'
            });
        }
        
        // 监听来自扩展的消息
        window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.command) {
                case 'conversionResult':
                    const resultDiv = document.getElementById('result');
                    resultDiv.innerHTML = '<strong>转换结果：</strong><br>' + message.result;
                    resultDiv.style.display = 'block';
                    break;
            }
        });
        
        // 回车键快捷转换
        document.getElementById('inputText').addEventListener('keydown', function(event) {
            if (event.ctrlKey && event.key === 'Enter') {
                convertText();
            }
        });
    </script>
</body>
</html>`;
    }
}
