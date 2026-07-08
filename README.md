# 大单智能桌宠（桌面端）

透明悬浮的桌面 AI 宠物「大单」：真透明形象与动图、鼠标穿透、系统托盘常驻，内置宠物养护/宠物险咨询、理赔试算、毛毡形象工坊。

## 素材与透明性

- 默认形象与全部互动动图均为**真透明**（VP9-alpha WebM，已抠除黑底），且**全部 base64 内嵌**在 `electron/renderer/pet.html`，随包分发，**用户下载后不会丢图/丢动画**。
- 窗口本身透明穿透：大单悬浮在真实桌面之上，只有大单本体/互动坞/面板可点，其余区域点击透传到桌面。

## 本地运行（开发）

```bash
npm install
npm start
```

## 打包 Mac 安装包（.dmg）

> ⚠️ Apple 规定：`.dmg` 的生成与签名只能在 **macOS** 上完成（依赖 hdiutil / codesign）。请在你的 Mac 上执行：

```bash
npm install
npm run dist:mac        # 产出 release/大单智能桌宠-1.0.0-*.dmg 和 .zip（arm64 + x64）
```

或直接**双击** `一键打包-Mac.command`。

- 未配置苹果开发者证书时产出为**未签名**包：首次打开需「右键 → 打开」以绕过 Gatekeeper（或 系统设置 → 隐私与安全性 → 仍要打开）。
- 只想要 Apple Silicon：`npm run dist:mac:arm`；只想要 Intel：`npm run dist:mac:intel`。

## 打包 Windows（后续）

在 Windows 上 `npm run dist:win`（需补充 win 目标；VP9-alpha 在 Windows 同一份 WebM 即可透明播放）。

## 目录结构

```
dadan-pet-app/
├─ electron/
│  ├─ main.js              透明置顶穿透窗口 + 托盘 + 外链
│  ├─ preload.js           安全桥（穿透开关 / 外链 / 托盘指令）
│  ├─ assets/              托盘模板图标
│  └─ renderer/pet.html    自包含渲染页（形象/动图全内嵌，零本地读取）
├─ build/icon.png          应用图标（1024）
├─ electron-builder.yml    打包配置（mac dmg+zip）
├─ 一键打包-Mac.command     双击即可打 dmg
└─ package.json
```

## AI 后端（接入真实大模型）

当前客户端内置离线知识库可直接演示。接入真实大模型（Claude-Opus-4.8-hq 对话 / Doubao 保单 OCR / GPT-image-2 毛毡生图）需配套后端 `dadan-server`，并在其中填入**网关 base_url**。详见仓库同级 `../大单桌宠-生产落地方案.md`。
