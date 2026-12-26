# 逆风信使 · Phaser 3 专家平台跳跃

穿过三道风峡，把一封信送到云顶邮局。15 次跨越中有 3 块横移浮台，最窄落点仅 95 px。顺风要提前收翼，逆风要跑足起跳距离。

## 五项验收索引

编号沿用[原始需求](brief/README.md)。命令从仓库根目录执行，先按下节安装两份工程和 Chromium。详细阈值及实测见 [ACCEPTANCE.md](ACCEPTANCE.md)。

| 条款 | 文件与复跑 | 观察条件、边界及本次实测 |
|---|---|---|
| 1 完整题目 | [题面](brief/README.md)、[起始工程](starter/README.md)、[航线素材](starter/src/route.ts)、[参考入口](solution/src/main.ts)、两份 package-lock.json、.nvmrc。两个终端执行 `npm --prefix starter run dev` 和 `npm --prefix solution run dev`，第三个执行 `node solution/tests/smoke.mjs` | 起始工程限出发台，D 右移至 x≥270，R 回到 176。成品从标题点击启程。两个实际服务均报告 Phaser 3.90.0，[DEV PASS](evidence/smoke.log) |
| 2 可玩可运行 | [固定步长模型](solution/src/model.ts)、[场景反馈](solution/src/view.ts)。`npm --prefix solution run build` 后 `npm --prefix solution run live` | 正常时钟，键盘暂停能冻结，落谷扣一命后回出发台，R 恢复五命，飞越 15 个缺口送达。实测终局第 1449 活动帧，余 5 命，[LIVE PASS](evidence/live.log)。第五次坠落失败另见 B2 |
| 3 双轨验收 | [输入表](solution/tests/route.mjs)、[逻辑](solution/tests/check.mjs)、[浏览器](solution/tests/browser.mjs)、[Agent 手册和评分](AGENT_PLAY.md)。执行 `npm --prefix solution test` | 断言失败退出非零。程序实测 LOGIC PASS、[CHROMIUM PASS 1421/1421](evidence/test.log)，胜负均能再开。另可按手册目视评分，未虚报人工分数 |
| 4 逐项映射 | [条件与阈值](ACCEPTANCE.md)，同上跑 `npm --prefix solution test`，对照 T01–T10、B0–B5 | 逆风算例 4−1×3=1，离台第 52 帧能跳而 53 不能，暂停 100 步无变化，15 次落点匹配，42 步重生，种子 6074 两次终局一致。详见[实际输出](evidence/test.log) |
| 5 权利与来源 | [来源表](SOURCES.md)、[原创授权](LICENSE)、[上游许可](licenses/)。两份工程均构建后执行 `node audit.mjs` | 两份锁文件共 5 个不同 npm 包，含 2 个传递依赖。实测版本与许可匹配、声明文件逐字节相同、共用素材一致，[AUDIT PASS](evidence/audit.log)。第三方及环境工具范围见来源表 |

## 环境和启动

实测 macOS arm64，Node.js 22.22.3、npm 10.9.8、Playwright 1.66.0 配套 Chromium 160.0.8195.19，浏览器视口 1280×720。需要桌面键盘和可显示简体中文的系统字体。首次安装需要 npm registry 及浏览器下载源，已有对应缓存可复用。游戏运行时只访问本机。安装开发依赖时不要设置生产模式。

```sh
(cd starter && npm ci && npm run build)
(cd solution && npm ci && npx playwright install chromium && npm run build)
node audit.mjs
npm --prefix solution run dev
```

打开 http://127.0.0.1:35086 。只体验成品可在 `solution/` 下直接 `npm ci`、`npm run dev` 并用已有 Chromium 访问。起始工程另开终端，在 `starter/` 下运行 `npm ci`、`npm run dev`，打开 http://127.0.0.1:35087 。dev 启动时编译一次，修改后重新构建、刷新。构建产物在各自的 dist/，须经 HTTP 访问。若端口占用，分别用 PORT 调整，smoke.mjs 读取 STARTER_PORT 和 PORT。

| 操作 | 作用 |
|---|---|
| Enter 或点击红色按钮 | 启程，结算后再出发 |
| A / D 或 ← / → | 助跑、空中修正。松键减速，反向可急刹 |
| 空格或 ↑ | 按下跳跃，持续按住在下降时展翼，松开收翼。每次起跳须重新按键 |
| P / Esc、R、M | 活动中暂停或继续、从头重开、音效开关 |

先在红旗处轻跳上 01，落地松方向键。第二道宽谷需展翼，接近对岸前收翼。红色旗帜标示风向，箭头越亮、亮起数量越多表示风越强。4、9 号驿站记录本局进度，R 或刷新不保留。计时不包含暂停和坠落等待。

## 独立复验

```sh
cd solution
npm test
npm run live
```

自动测试自开回环随机端口，无需 dev 进程。截图默认写入 solution/reports/，不会改动原始 [evidence/](evidence/README.md)。正常时钟会受负载和调度影响，比较结果和状态即可。固定帧比较请用 npm test。Linux 环境须另备 Chromium 系统库及中文字体。未测触屏、手机和其他引擎。

[设计和试玩改版记录](DESIGN.md) · [失败结算](evidence/lost.png) · [送达结算](evidence/won.png)

![逆风信使标题画面](evidence/title.png)
