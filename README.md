# 大单智能桌宠

聚焦宠物险销售与服务的 AI 桌面电子宠物应用。第一阶段使用 Electron + React + TypeScript + Vite + Tailwind CSS 搭建，可逐步升级为可安装的桌宠产品。

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## macOS 安装包

```bash
npm run dist:mac
```

生成文件会输出到 `release/`。

## 当前 MVP 范围

- Electron 多窗口架构预留
- 启动后默认只显示大单桌宠窗口
- 桌宠右上角提供面板、隐藏、退出入口
- 右键桌宠可打开原生菜单，支持打开业务中心、隐藏、重置位置和退出
- 保险服务面板作为桌宠触发后的业务中心
- 托盘能力预留
- 毛毡生图服务方法预留
