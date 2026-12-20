# 组合式智能工作台第二阶段执行计划

**目标**：在 tests/composite-workbench 创建隔离生成样例与浏览器测试，验证第一阶段组合契约。AskHR 只读，不改运行时或模板，不并入发布。

**架构**：从 Copilot 模板只读生成运行时副本；产品宿主统一任务和业务状态，局部适配器复用 rich Flow／Composer／Surface。另用原 Section 探针区分原生能力限制。具体需求和配置／扩展判定见 tests/composite-workbench/brief.md。

1. 建立独立 npm 工程、模板物化脚本、来源记录及 Playwright webServer。
2. 按 brief 生成产品宿主、任务模型及对话适配器；不调用内部测试专用状态接口。
3. 编写并运行对话往返、双入口、引用审批、冲突与导航恢复、窄屏测试，保存截图与失败 trace。
4. 审阅截图，检查源码边界、模板零漂移与原根级 gate；产出测试报告及限定结论。
5. 根据证据仅修正相关文档歧义，更新台账；公共运行时提炼留到第三阶段。

不提交或推送，不自动修改已安装 skill。

## 完成结果

五项已完成；隔离工程构建／类型／Oxlint、16 项浏览器测试、根 gate 与 diff 检查通过。结果与适配边界见 tests/composite-workbench/REPORT.md。本轮不是独立盲测；公共接口和新模板留在第三阶段。
