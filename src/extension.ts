// 导入VSCode扩展API模块
import * as vscode from 'vscode';

// 导入我们创建的自定义类
import { PxToRpxProvider } from './pxToRpxProvider';
import { PxToRpxWebviewPanel } from './webviewPanel';

/**
 * 插件激活函数
 * 当插件首次被激活时调用此函数
 * @param context 扩展上下文，包含插件的生命周期和资源管理
 */
export function activate(context: vscode.ExtensionContext) {
	
	// 输出插件激活信息到控制台（用于调试）
	console.log('🚀 PX到RPX转换插件已激活！');

	// 创建树形数据提供器实例
	// 这个提供器负责管理侧边栏中显示的功能列表
	const pxToRpxProvider = new PxToRpxProvider();

	// 注册树形视图到VSCode
	// 'px-to-rpx-view' 必须与package.json中定义的视图ID匹配
	const treeView = vscode.window.createTreeView('px-to-rpx-view', {
		treeDataProvider: pxToRpxProvider,
		showCollapseAll: true
	});

	// 将树形视图添加到订阅列表，确保插件卸载时正确清理资源
	context.subscriptions.push(treeView);

	// 注册命令：Hello World（保留原有功能）
	const helloWorldDisposable = vscode.commands.registerCommand('px-to-rpx.helloWorld123', () => {
		vscode.window.showInformationMessage('Hello World from px-to-rpx! 🎉');
	});

	// 注册命令：刷新侧边栏
	// 当用户点击刷新按钮时，重新加载侧边栏内容
	const refreshDisposable = vscode.commands.registerCommand('px-to-rpx.refreshEntry', () => {
		pxToRpxProvider.refresh();
		vscode.window.showInformationMessage('侧边栏已刷新！');
	});

	// 注册命令：打开转换器
	// 打开Webview面板，提供px到rpx转换的用户界面
	const openConverterDisposable = vscode.commands.registerCommand('px-to-rpx.openConverter', () => {
		PxToRpxWebviewPanel.createOrShow(context.extensionUri);
	});

	// 注册命令：批量转换文件
	// 扫描工作区中的文件并批量转换px为rpx
	const batchConvertDisposable = vscode.commands.registerCommand('px-to-rpx.batchConvert', async () => {
		try {
			// 让用户选择文件类型
			const fileTypes = await vscode.window.showQuickPick(
				[
					{ label: '🎨 CSS文件 (*.css)', pattern: '**/*.css' },
					{ label: '🔧 Less文件 (*.less)', pattern: '**/*.less' },
					{ label: '🎯 Sass文件 (*.scss)', pattern: '**/*.scss' },
					{ label: '⚛️ Vue文件 (*.vue)', pattern: '**/*.vue' },
					{ label: '📱 微信小程序文件 (*.wxss)', pattern: '**/*.wxss' },
					{ label: '📂 所有样式文件', pattern: '**/*.{css,less,scss,vue,wxss}' }
				],
				{
					placeHolder: '选择要批量转换的文件类型'
				}
			);

			if (!fileTypes) {
				return;
			}

			// 搜索匹配的文件
			const files = await vscode.workspace.findFiles(fileTypes.pattern);
			
			if (files.length === 0) {
				vscode.window.showWarningMessage('未找到匹配的文件');
				return;
			}

			// 确认转换
			const confirm = await vscode.window.showWarningMessage(
				`找到 ${files.length} 个文件，确定要批量转换吗？`,
				{ modal: true },
				'确定转换'
			);

			if (confirm !== '确定转换') {
				return;
			}

			let convertedCount = 0;

			// 显示进度条
			await vscode.window.withProgress({
				location: vscode.ProgressLocation.Notification,
				title: "批量转换进行中...",
				cancellable: false
			}, async (progress) => {
				
				for (let i = 0; i < files.length; i++) {
					const file = files[i];
					progress.report({ 
						increment: (100 / files.length),
						message: `正在转换: ${file.fsPath.split('/').pop()}`
					});

					try {
						// 读取文件内容
						const document = await vscode.workspace.openTextDocument(file);
						const text = document.getText();
						
						// 检查是否包含px单位
						const pxRegex = /(\d+(?:\.\d+)?)px/g;
						if (!pxRegex.test(text)) {
							continue; // 跳过不包含px的文件
						}

						// 执行转换
						const convertedText = text.replace(/(\d+(?:\.\d+)?)px/g, (match, value) => {
							const pxValue = parseFloat(value);
							const rpxValue = (pxValue * 750) / 750; // 基准宽度750
							return `${rpxValue}rpx`;
						});

						// 写入转换后的内容
						const workspaceEdit = new vscode.WorkspaceEdit();
						const fullRange = new vscode.Range(
							document.positionAt(0),
							document.positionAt(text.length)
						);
						workspaceEdit.replace(file, fullRange, convertedText);
						await vscode.workspace.applyEdit(workspaceEdit);
						
						convertedCount++;
					} catch (error) {
						console.error(`转换文件失败: ${file.fsPath}`, error);
					}
				}
			});

			vscode.window.showInformationMessage(`批量转换完成！成功转换 ${convertedCount} 个文件`);
		} catch (error) {
			vscode.window.showErrorMessage(`批量转换失败: ${error}`);
		}
	});

	// 注册命令：转换设置
	// 打开转换参数设置界面
	const settingsDisposable = vscode.commands.registerCommand('px-to-rpx.openSettings', async () => {
		const settings = await vscode.window.showInputBox({
			prompt: '请输入设计稿基准宽度（px）',
			value: '750',
			validateInput: (value) => {
				const num = parseInt(value);
				if (isNaN(num) || num <= 0) {
					return '请输入有效的正整数';
				}
				return null;
			}
		});

		if (settings) {
			// 这里可以保存设置到工作区配置
			await vscode.workspace.getConfiguration().update('px-to-rpx.baseWidth', parseInt(settings), true);
			vscode.window.showInformationMessage(`基准宽度已设置为: ${settings}px`);
		}
	});

	// 注册命令：显示帮助
	// 显示插件使用帮助信息
	const helpDisposable = vscode.commands.registerCommand('px-to-rpx.showHelp', () => {
		const helpMessage = `
🔄 PX转RPX插件使用帮助

📋 主要功能：
• 单个文本转换：在转换器中输入CSS代码进行转换
• 批量文件转换：选择文件类型进行批量转换
• 自定义基准宽度：设置设计稿的基准宽度

🎯 转换公式：
rpx = (px × 750) ÷ 设计稿宽度

⚡ 快捷操作：
• 点击Activity Bar中的图标打开侧边栏
• 使用Ctrl+Enter在转换器中快速转换
• 支持小数点px值的精确转换

💡 支持的文件类型：
• CSS (.css)
• Less (.less) 
• Sass (.scss)
• Vue (.vue)
• 微信小程序 (.wxss)
		`;
		
		vscode.window.showInformationMessage(helpMessage, { modal: true });
	});

	// 将所有命令添加到订阅列表
	// 确保插件卸载时正确清理所有资源
	context.subscriptions.push(
		helloWorldDisposable,
		refreshDisposable,
		openConverterDisposable,
		batchConvertDisposable,
		settingsDisposable,
		helpDisposable
	);

	// 显示插件激活成功的消息
	vscode.window.showInformationMessage('🎉 PX转RPX插件已成功激活！点击Activity Bar中的图标开始使用。');
}

/**
 * 插件停用函数
 * 当插件被停用时调用此函数进行清理工作
 */
export function deactivate() {
	console.log('PX转RPX插件已停用');
}
