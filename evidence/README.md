# 实测证据

本目录为干净副本的运行结果。环境和复跑命令见 [根 README](../README.md)。默认测试截图另存 solution/reports/，保留此处原件便于比较。

| 文件 | 内容 |
|---|---|
| [build.log](build.log)、[starter-dev.log](starter-dev.log)、[solution-dev.log](solution-dev.log) | Node/npm 版本、缓存安装、两次构建、npm ls 树及实际监听地址。npm ls 首行去掉本机路径。离线安装输出不代表在线安全审计 |
| [audit.log](audit.log) | 两份锁、许可副本与共同素材比对 |
| [smoke.log](smoke.log)、[starter.png](starter.png) | 两个 dev 进程同时运行时的浏览器验证 |
| [test.log](test.log) | 首条 NODE 行含全部输入表。Enter 后第 1 至 1421 帧按 D。每行五元组为按下空格帧、松开帧、预期落地帧、x、y。松开帧不含该键。T、B 记录期望与实际，B4 暂停期间不递增活动帧 |
| [title](title.png)、[start](start.png)、[lost](lost.png) | B0 标题、B1 初态、B2 连续五次坠落失败 |
| [wing](wing.png)、[pause](pause.png)、[headwind](headwind.png) | 第 150 帧滑翔、同帧暂停、第 235 帧逆风 |
| [float](float.png)、[gale](gale.png)、[won](won.png) | 第 744 帧浮台、第 1100 帧强顺风、第 1421 帧送达 |
| [live.log](live.log)、[live.png](live.png) | 正常时钟。ms 为相对墙钟毫秒，tick 为局内活动帧。输入行记录发出事件附近的只读采样，浏览器可能在下一帧才应用输入。terminal 为最终状态 |

要在新目录留存同类输出，在 solution 中运行 `OUT=reports npm test > test.log` 及 `OUT=reports npm run live > live.log`。失败时同时检查标准错误。正常时钟的毫秒、帧号和实际落点允许不同。
