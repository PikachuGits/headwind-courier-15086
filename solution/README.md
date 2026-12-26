# 参考成品

Node 22 下 `npm ci`，`npm run dev` 启动 http://127.0.0.1:35086 。Enter 开始，A/D 助跑，空格起跳，持续按住在下落时展翼，松开收翼。P 暂停，R 重开。

`npm run build` 编译到 dist/。首次自动验证先执行 `npx playwright install chromium`，再执行 `npm test` 和 `npm run live`。前者编译、跑逻辑断言与定帧浏览器回放，后者使用已有构建和正常时钟。测试说明、验收路径与环境均见[根目录 README](../README.md)。
