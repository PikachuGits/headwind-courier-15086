# 来源、权利与复用范围

## 本题内容

| 内容 | 来源与制作方式 | 许可 |
|---|---|---|
| 原始要求和五项验收 | 随题提供的任务文本，摘录于 brief/README.md。公开材料去掉交易及账户字段 | 按提供方的题目用途保留原文，原权利归提供方。下列独立创作内容单独授权 |
| 题解与实现 v1.0.0 | 本题贡献者使用 AI 辅助创作。starter/、solution/ 内 TypeScript、HTML、服务脚本、运行配置及根 audit.mjs | [MIT](LICENSE) |
| 信使、纸鸢、信封、山雾、松树、驿站、岩台、界面、风流与动画 | 两份 src/ 中的 ink.ts、courier.ts、scenery.ts 及成品 view.ts 按几何路径和确定性采样绘制。无外部图片、图标、模型或素材包 | MIT |
| 关卡、参数与音效 | route.ts 自编坐标和种子，model.ts 定义动力学，main.ts 用振荡器合成短反馈音。无录音或背景音乐 | MIT |
| 测试、截图、改版与玩法文档 | solution/tests/ 自编输入，evidence/ 由本地运行形成。截图来自本题场景。无玩家数据、遥测、生产数据、账号或凭据 | 原创部分 MIT。版本名称、上游通知等保留原有权利 |

原创部分明确允许 AI 模型训练、评测、改写、加工、发布与再分发，复制或分发时请保留 [LICENSE](LICENSE)。不对外部工具、第三方声明或原题文字另行授予权利。构造只含原创内容的语料时，可使用 src/、tests/、自编题目细则与本地回放，排除原文摘录、第三方声明和第三方程序。

## 固定依赖与许可核对

锁文件 [starter](starter/package-lock.json) 与 [solution](solution/package-lock.json) 均含官方 npm tarball 地址、精确版本及完整性值。下表覆盖锁文件全部 npm 节点。作者按上游元数据或版权声明记录。未把 node_modules、dist 或浏览器二进制纳入仓库。

| 名称与源码 | 作者 | 路径和用途 | 版本 | 许可证原文 |
|---|---|---|---|---|
| [Phaser](https://github.com/phaserjs/phaser) | Richard Davey、Phaser Studio Inc. | 两工程直接运行依赖 | 3.90.0 | [MIT](licenses/phaser/LICENSE.md) |
| [eventemitter3](https://github.com/primus/eventemitter3) | Arnout Kazemier | Phaser 的传递依赖 | 5.0.4 | [MIT](licenses/eventemitter3/LICENSE) |
| [TypeScript](https://github.com/microsoft/TypeScript) | Microsoft Corporation | 两工程直接开发依赖，编译 | 5.8.3 | [Apache-2.0](licenses/typescript/LICENSE.txt)、[上游组件声明](licenses/typescript/ThirdPartyNoticeText.txt) |
| [Playwright](https://github.com/microsoft/playwright) | Microsoft Corporation | 成品直接开发依赖，测试 | 1.66.0 | [Apache-2.0](licenses/playwright/LICENSE)、[NOTICE](licenses/playwright/NOTICE)、[组件声明](licenses/playwright/ThirdPartyNotices.txt) |
| [playwright-core](https://github.com/microsoft/playwright) | Microsoft Corporation | Playwright 的传递依赖 | 1.66.0 | [Apache-2.0](licenses/playwright-core/LICENSE)、[NOTICE](licenses/playwright-core/NOTICE)、[组件声明](licenses/playwright-core/ThirdPartyNotices.txt) |

### 包内嵌入项

- Phaser 构建只取 dist/phaser.min.js，不引入可选 Spine 插件、示例或演示资源。由版本固定的 dist/phaser.js 提取 [内嵌声明](licenses/phaser/embedded.txt)，包含 Mapbox 的 Earcut 2.2.4（ISC）、Vladimir Agafonkin 的 Simplify.js（BSD 两条款）及源码中其他署名。两份 serve.mjs 在构建时写入 dist/licenses/ 并附 Phaser 和 eventemitter3 主许可证。分发构建结果时应一并保留这些文件及根 LICENSE。
- 测试工具内联组件与 npm 锁节点分开记录。Playwright 上游随包的 [expect](licenses/playwright/lib/matchers/expect.js.LICENSE)、[Babel](licenses/playwright/lib/transform/babelBundle.js.LICENSE)、[ESM loader](licenses/playwright/lib/transform/esmLoader.js.LICENSE)、[server registry](licenses/playwright-core/lib/serverRegistry.js.LICENSE)、[utils](licenses/playwright-core/lib/utilsBundle.js.LICENSE)、[WebP](licenses/playwright-core/lib/webp_codec.LICENSE) 声明按原路径保留，具体包名、版本、来源、署名和条款以上游列示为准。它们不进入游戏运行包。
- 本机环境使用 Node.js 22.22.3、npm 10.9.8、Playwright 配套 Chromium 160.0.8195.19 和系统中文字体。源码排版使用过 Prettier 3.6.2。它们均未随项目分发，无需安装 Prettier 即可构建。文字绘制只请求本机字体族，不附字体文件。
- 两边安装并构建后，根目录执行 `node audit.mjs` 对照安装版本、许可字段、上游副本及素材，见 [audit.log](evidence/audit.log)。本表按已用组件和随包声明编制，未对第三方重新许可。
