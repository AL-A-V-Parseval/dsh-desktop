# 参与贡献

感谢你愿意为 **DSH Desktop for Linux** 做出贡献。本仓库是 [anywhere-labs/deepseek-harness-desktop](https://github.com/anywhere-labs/deepseek-harness-desktop) 的社区 fork，聚焦让 DSH Desktop 在 Linux 上稳定可用；无论你是普通用户、插件作者还是开发者，都有适合你的贡献方式。

> 与上游桌面版必要功能无关的 PR、以及其他插件收录相关的 PR，可能不会被接受。本仓库主要接受 **Linux 适配与修复** 相关的改动。

## 普通用户：使用、反馈与传播

- 遇到问题或异常，在[本 fork 提 issue](https://github.com/AL-A-V-Parseval/dsh-desktop/issues)：说明发行版、应用版本、安装格式和复现步骤。
- 有功能想法或改进建议，也欢迎提 issue 讨论。
- 写使用教程、体验文章，或帮助完善和翻译文档。

> 本 fork 不设独立社群，讨论请在本仓库 issue 进行；上游 Windows / macOS 相关问题请到[上游仓库](https://github.com/anywhere-labs/deepseek-harness-desktop/issues)。

## 插件作者：扩展生态

DSH 的核心是插件。如果你写插件，请先阅读：

- [插件开发](docs/plugin-development.md)：如何编写普通 DSH 插件和 Desktop 插件。
- [DSH 插件生态倡议书](docs/plugin-ecosystem.md)：开放、可组合、可持续的生态愿景，以及组合优先、声明清晰、兼容优先三条原则。
- [DSH Community Fabric Draft](dsh-community-fabric/README.zh.md)：参与 Manifest、Capability、Host Descriptor 和事件 contract 的公开讨论。
- [Community Market 设计](dsh-community-market/docs/market-shell.zh.md)：未来市场如何发现插件，以及为什么收录不等于安全审核。

遵循倡议书的插件更容易与其他插件共存，也会在未来上线时更容易在插件市场中被发现和信任。

## 开发者：贡献代码

### 开发环境

```sh
git submodule update --init --recursive
corepack yarn install --immutable
corepack yarn check   # 完整 headless gate：构建、类型检查、测试与冒烟
corepack yarn dev     # 有图形环境时启动应用（快速本地迭代可用 corepack yarn fast:dev）
```

构建 Linux 未打包应用与安装包：

```sh
corepack yarn aa:prepare-release  # 准备最新官方 AA main；提交生成的依赖与来源记录
corepack yarn package:dir         # 产物：dsh-desktop-next/dist/linux-unpacked/
```

Linux AppImage 和 deb 由 `corepack yarn dist:linux` 经共享打包脚本调用 electron-builder 生成，打包校验不等于发布。正式发布还需签名 tag、为 deb 添加内部签名、生成便携归档与校验和，并验证 GitHub 不可变 Release；已发布资产不可覆盖。当前发布与验证范围为 Linux x64。

在 Windows 上运行 `yarn check`、`yarn build` 或打包命令需要 Visual Studio C++ Build Tools（MSVC + Windows SDK，用于编译 Beta/Next 的原生 Office 预览共享纹理模块），Windows 打包还需要 .NET 10 SDK；使用 `yarn dev` 或 `yarn fast:dev` 进行本地开发时，如未安装这些工具链会自动回退并继续启动。

### 仓库边界（开始前务必了解）

- `deepseek-harness/` 是固定版本的上游子模块，**桌面开发不修改其中的任何文件**；上游内容更新走独立的 pin 提交。
- Linux Stable 桌面代码位于 `dsh-desktop-next/`，共享改动先在 `dsh-plugin-desktop-beta/` 开发并按镜像检查同步；`dsh-plugin-desktop/` 保留供上游合并和回归，不再发布 Linux 版本。`dsh-community-market/` 是可加载的市场集成，`dsh-community-fabric/` 仍是文档草案。自有 package 共用外层 Yarn workspace，发布边界以 `linux-release-policy.json` 为准。
- 上游第三方运行时通过 `patches/` 与 `.yarn/patches/` 打补丁；修改这些补丁时，同时更新根 `package.json` 的 `resolutions` 与 `yarn.lock`。
- 构建、类型检查、单元测试和冒烟检查必须保持 headless-safe。

### 分频道运行时与 Linux Stable

`upstream.json` 的 `stable` / `next` / `beta` 是上游源码家族名，不等于本 fork 的发布稳定性：Linux Stable 使用 `next` 工作区，旧 `stable` 工作区仅保留回归。当前 Next 与 Beta 均使用 DSH `0.2.2-rc.1` 和 pi-ai `1.4.0`，共享实现应完整镜像；旧运行时仍保留自己的 SDK 和补丁，不使用跨版本全局覆盖。

共享改动通过镜像脚本同步；以后运行时再次分叉时，频道 API 差异仍应放在声明的 `upstream-family` 边界。检查三个 vendored channel，保留各自 OAuth 设置挂载和模型目录补丁。当前合并记录见 [`docs/upstream-sync-2026-11-09.md`](docs/upstream-sync-2026-11-09.md)，目录维护见 [`docs/model-catalog-refresh.md`](docs/model-catalog-refresh.md)。

### 提交与 PR

- 提交信息使用 conventional commits 风格（例如 `fix(linux): ...`、`docs: ...`）。
- 提交前运行 `yarn check` 并保证全绿；改动打包相关代码时，另运行一次 `package:dir` 确认 smoke 通过。
- 变更生产依赖后，运行 `yarn workspace dsh-plugin-desktop verify:notices` 刷新第三方许可清单，并提交更新后的 `dsh-plugin-desktop/THIRD_PARTY_NOTICES.md`。
- 文档改动请中英同步；README 改动后需更新 `README.i18n.yaml` 的双语 hash 记录（`node scripts/verify-bilingual-docs.mjs` 会校验）。
- PR 描述说明改动内容、动机和验证方式；CI 通过后再合并。

## 行为准则

请保持友善与尊重，就事论事。我们希望这是一个欢迎新人的社区。完整的[参与者公约](CODE_OF_CONDUCT.md)适用于所有项目空间。
