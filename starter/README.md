# 起始工程

使用 Node 22。在本目录执行 `npm ci` 和 `npm run dev`，访问 http://127.0.0.1:35087 。D 右移、A 左移，松开后按 R 回到 x=176。此处仅提供出发台移动实验，避免预先实现答题目标。

- `src/main.ts` 建立 Phaser 场景、CanvasTexture、Sprite 和输入。替换 update 中的边界限制，接入固定步长模拟。
- `src/ink.ts`、`scenery.ts`、`courier.ts` 为画笔、山景与四种角色姿态。绘制函数使用局部坐标，复用同一画布时请保存及恢复变换。
- `src/route.ts` 给出平台、风、横移和种子。先做首跳，再接入翼力、驿站和胜负。完整规格见 [题面](../brief/README.md)。
- 修改后重新执行 `npm run build` 并刷新。两套工程可独立安装，完整对照测试从仓库根 README 进入。
