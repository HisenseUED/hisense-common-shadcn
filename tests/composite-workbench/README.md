# 组合式智能工作台验证

本目录是仓库内的独立验证工程，不是第三套 starter，不随 skill 分发，也不进入根 workspace 或 gate。AskHR 原工程不修改；第三阶段公共接口在 canonical 源码实现后同步到两套模板，本工程只读复制这些模板源码。

先读 [生成输入与装配判定](brief.md)，结果见 [验证报告](REPORT.md)。

## 安装与运行

在仓库根运行：

```sh
npm ci --prefix tests/composite-workbench
cd tests/composite-workbench
npx playwright install chromium
npm run verify
```

`npm ci` 的 prepare 生命周期会从当前 Copilot 模板生成隔离源码副本；`verify` 会重新生成副本、检查类型、构建并运行浏览器测试。依赖只安装在本目录，根锁文件不变。

本机已有 Google Chrome 时可跳过浏览器下载，改用：

```sh
PW_CHANNEL=chrome npm run verify
```

手动体验：

```sh
npm run prepare
npm run dev
```

打开 http://127.0.0.1:5187/；`/probe` 为 legacy 非受控行为兼容探针；`/controlled-probe` 验证公共受控接口；`/procurement` 为第二个采购业务场景。Playwright 自动管理专用服务；5187 被占用时明确失败，不复用可能陈旧的服务。浏览器测试服务在运行结束后关闭。

## 文件与结果

- `fixture/src/`：最小产品宿主、分析任务模型、采购业务和公共接口探针；直接消费公共 Section，没有局部 TaskSection。
- `scripts/prepare.mjs`：只读复制模板源码到 `fixture/generated/`，记录来源摘要到 `results/provenance.json`。
- `e2e/workbench.spec.ts`：通过页面交互验证，不注入应用内部状态；滚动恢复的测试只设置 DOM scrollTop。
- `results/report/index.html`：Playwright HTML 报告。
- `results/results.json`：机器可读结果；`results/artifacts/`：每例通过截图、失败时截图和 trace。

`fixture/generated/`、`results/`、`node_modules/` 均忽略提交。测试截图是结果留证，不是像素基准比较。静态 REPORT.md 保留可追踪的结论，运行输出可随时重新生成。

## 验证边界

默认组件行为探针与产品适配后的链路分开统计。生成与测试由同一主控完成，属于可复现的首个样例验证，不是独立盲测或多案例效果评估。测试不代表真实模型、业务权限、后台审批、文件上传或持久化能力；页面刷新重置状态。

受控输入保存在宿主，关闭助手或切换位置会真正卸载对话区，历史任务没有隐藏的 Section 实例。验证覆盖同一进程内的卸载恢复，不包括刷新持久化、无限历史缓存或跨窗口同步。录音测试只 mock 浏览器媒体 API，不使用真实麦克风。

测试配置遵循 [Playwright webServer 文档](https://playwright.dev/docs/test-webserver)，使用角色／标签定位和结果断言；可选 Chrome 通道与默认 Chromium 需分别安装对应浏览器。
