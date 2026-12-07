# DSH Desktop 2.0.24-next-linux.4 — Linux Stable

- 同步上游 Desktop 至 `4394909563`，将 DeepSeek Harness 升至 `0.2.3-alpha.4`。新增顶栏重启、手动输入数据目录，以及无桌面环境下的浏览器服务设置。
- 订阅入口继续位于 **设置 → 订阅**。已安装的 Profile、凭据、会话与附件沿用原数据目录。
- Office 在 Linux x64 改用原生 LibreOffice 引擎（需要 glibc 2.28 或更新版本），并保留针对 Electron ASAR 的兼容修复。
- 插件页新增可选的 Agent Bridge 和「插件整理」，以及可按需安装的 Sidechat。Tokens Anywhere 已迁至独立仓库，不再随桌面端内置。

提供 Linux x64 AppImage、内部签名的 Debian 包和便携归档，以及 `SHA256SUMS` 与签名公钥。升级前请退出应用并备份数据。

## 验证

构建自 `c44cb125003e97d941fc89f11cbd388a6eb95dc6`。完整源码检查通过；Linux x64 成品通过了 ASAR 文件清单与内置运行时验证、隔离 Profile 的 Host 启动、诊断导出，以及 DOCX 转 PDF。带转场的 PPTX 样例也成功导出 PDF 和 PNG，原文件字节不变。未发起真实账号登录或模型请求。
