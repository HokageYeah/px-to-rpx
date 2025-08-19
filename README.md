# px-to-rpx VSCode 插件

这个 VSCode 插件旨在将 CSS/样式文件中的 px 单位转换为 rpx 单位（响应式像素单位），主要用于小程序或响应式 Web 开发。

## 项目结构

```
px-to-rpx/
  - CHANGELOG.md            // 版本更新日志
  - esbuild.js              // 构建脚本，用于打包插件
  - eslint.config.mjs       // ESLint配置文件
  - package.json            // 项目配置文件，包含依赖和命令定义
  - pnpm-lock.yaml          // PNPM依赖锁定文件
  - README.md               // 项目说明文档（当前文件）
  - src/                    // 源代码目录
    - extension.ts          // 插件主入口文件，注册所有命令和视图
    - pxToRpxProvider.ts    // 树形数据提供器，管理侧边栏视图
    - webviewPanel.ts       // Webview面板，提供转换器用户界面
    - test/                 // 测试目录
      - extension.test.ts   // 单元测试文件
  - tsconfig.json           // TypeScript配置文件
  - vsc-extension-quickstart.md  // VSCode插件快速开始指南
```

## 配置文件解析

### package.json

这是项目的核心配置文件，定义了插件的基本信息和功能：

- `name`: 插件的唯一标识符
- `displayName`: 在市场中显示的名称
- `description`: 插件的简短描述
- `version`: 插件版本号
- `engines`: 定义支持的VSCode最低版本
- `categories`: 插件类别
- `activationEvents`: 定义插件的激活事件
- `main`: 插件入口文件路径
- `contributes`: 定义插件贡献的功能（如命令、设置等）
- `scripts`: 定义开发和构建命令
- `devDependencies`: 开发依赖包列表

### 核心源文件说明

#### extension.ts (插件主入口)
这是插件的核心文件，负责：
- 插件的激活和停用管理
- 注册所有命令（刷新、转换器、批量转换、设置、帮助）
- 创建和管理树形视图
- 处理批量文件转换逻辑
- 显示进度条和用户交互

#### pxToRpxProvider.ts (侧边栏数据提供器)
树形数据提供器类，负责：
- 管理侧边栏中显示的功能列表
- 提供树形节点数据结构
- 处理视图刷新事件
- 定义每个功能项的图标和命令

#### webviewPanel.ts (转换器界面)
Webview面板类，负责：
- 创建和管理转换器的用户界面
- 处理px到rpx的转换逻辑  
- 提供HTML界面和JavaScript交互
- 处理文件转换和文本转换功能
- 管理Webview的生命周期

### tsconfig.json

TypeScript编译器配置文件：

- `compilerOptions.module`: 使用Node16模块系统
- `compilerOptions.target`: 编译目标为ES2022
- `compilerOptions.lib`: 使用的库版本
- `compilerOptions.sourceMap`: 启用源码映射
- `compilerOptions.rootDir`: 指定源码根目录
- `compilerOptions.strict`: 启用严格类型检查

### esbuild.js

使用esbuild打包工具的配置脚本：

- 支持生产模式和开发监听模式
- 将TypeScript源码编译成单一的JavaScript文件
- 配置了问题匹配器插件以提供更好的错误输出

### eslint.config.mjs

ESLint代码检查配置文件：

- 配置了TypeScript的ESLint规则
- 定义了命名规范、代码风格等规则

## 开发指南

### 环境准备

1. 安装Node.js和PNPM
2. 安装推荐的VSCode扩展（如问题匹配器、测试运行器、ESLint）

### 安装依赖

```bash
pnpm install
```

### 开发模式

1. 在VSCode中按`F5`启动调试会话，这会打开一个新的VSCode窗口并加载您的插件
2. 通过命令面板（按`Ctrl+Shift+P`或Mac上的`Cmd+Shift+P`）输入并运行"Hello World"命令测试插件
3. 在`src/extension.ts`中设置断点来调试您的代码
4. 修改代码后，可以使用调试工具栏重新加载插件，或者按`Ctrl+R`（Mac上为`Cmd+R`）重新加载窗口

### 构建命令

- `pnpm run compile`: 编译项目（类型检查+代码检查+打包）
- `pnpm run watch`: 启动监视模式，自动重新编译修改的文件
- `pnpm run package`: 为生产环境打包插件
- `pnpm run lint`: 运行ESLint检查代码
- `pnpm run test`: 运行测试用例

### 测试

1. 安装[Extension Test Runner](https://marketplace.visualstudio.com/items?itemName=ms-vscode.extension-test-runner)扩展
2. 运行"watch"任务（通过**任务：运行任务**命令）
3. 从活动栏打开测试视图，点击"运行测试"按钮，或使用快捷键`Ctrl/Cmd + ; A`
4. 在测试结果视图中查看测试输出

## 插件功能介绍

插件已实现完整的px到rpx转换功能，包含以下核心功能：

### 🎯 主要功能

1. **Activity Bar集成** - 在VSCode左侧Activity Bar中新增专用图标
2. **Primary Sidebar面板** - 点击图标打开功能侧边栏
3. **交互式转换器** - Webview界面提供实时转换功能
4. **批量文件转换** - 支持多种文件类型的批量处理
5. **自定义设置** - 可配置设计稿基准宽度

### 📋 详细功能列表

#### 1. 单文本转换
- 支持在Webview界面中输入CSS代码进行转换
- 可自定义设计稿基准宽度（默认750px）
- 实时显示转换结果
- 支持小数点px值的精确转换

#### 2. 当前文件转换
- 一键转换当前打开文件中的所有px值
- 直接修改编辑器内容
- 支持撤销操作

#### 3. 批量文件转换
- 支持以下文件类型：
  - CSS文件 (*.css)
  - Less文件 (*.less)
  - Sass文件 (*.scss)
  - Vue文件 (*.vue)
  - 微信小程序文件 (*.wxss)
- 显示转换进度
- 智能跳过不包含px的文件

#### 4. 转换设置
- 可设置自定义基准宽度
- 设置保存到工作区配置
- 支持输入验证

#### 5. 使用帮助
- 内置详细的使用说明
- 转换公式说明
- 快捷操作指南

## 使用方法

### 基本使用流程

1. **启动插件**
   - 安装并启动插件
   - 在Activity Bar中找到 📏 图标

2. **打开侧边栏**
   - 点击Activity Bar中的图标
   - 侧边栏显示功能列表

3. **选择转换方式**
   - 🔄 PX转RPX转换器 - 单文本转换
   - 📋 批量转换文件 - 批量处理
   - ⚙️ 转换设置 - 参数配置
   - ❓ 使用帮助 - 查看说明

### 具体操作步骤

#### 文本转换
1. 点击 "🔄 PX转RPX转换器"
2. 在输入框中粘贴CSS代码
3. 设置基准宽度（可选）
4. 点击 "🔄 转换文本" 按钮
5. 查看转换结果并复制使用

#### 文件转换
1. 打开要转换的文件
2. 点击 "🔄 PX转RPX转换器"
3. 点击 "📄 转换当前文件" 按钮
4. 文件内容自动转换完成

#### 批量转换
1. 点击 "📋 批量转换文件"
2. 选择文件类型
3. 确认转换操作
4. 等待进度完成

### 快捷操作

- **Ctrl+Enter** - 在转换器界面快速转换
- **刷新按钮** - 重新加载侧边栏
- **设置基准宽度** - 自定义转换比例

### 转换公式

```
rpx = (px × 750) ÷ 设计稿宽度
```

**示例：**
- 设计稿宽度：750px
- 原值：100px
- 转换结果：100rpx

**自定义基准宽度示例：**
- 设计稿宽度：375px
- 原值：100px  
- 转换结果：200rpx

## 发布插件

1. 使用`pnpm run package`构建插件
2. 按照[发布插件指南](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)将插件发布到VSCode插件市场

## 扩展阅读

- [VS Code 扩展API文档](https://code.visualstudio.com/api)
- [VS Code 扩展示例](https://github.com/microsoft/vscode-extension-samples)
