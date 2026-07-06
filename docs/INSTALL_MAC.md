# macOS 安装说明

## 安装包

当前可安装包：

```txt
release/大单智能桌宠-0.1.0-arm64.dmg
```

适用范围：

- Apple Silicon Mac
- macOS 11+

## 安装方式

1. 双击 `大单智能桌宠-0.1.0-arm64.dmg`
2. 将 `大单智能桌宠.app` 拖入 `Applications`
3. 从 Applications 启动应用

## 当前签名状态

当前版本使用本地 ad-hoc 签名，`codesign --verify` 已通过，可用于本机和内部演示。

如果要给外部老板/投资人无提示分发，需要后续接入 Apple Developer ID 签名和 notarization。

## 重新打包

```bash
npm run dist:mac
```

产物会输出到：

```txt
release/大单智能桌宠-0.1.0-arm64.dmg
```
