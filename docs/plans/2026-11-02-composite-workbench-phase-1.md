# 组合式智能工作台第一阶段执行计划

**目标**：在 skill 中加入产品组合模式的设计支持，不新增运行时 API、模板或发布 ZIP。

**架构**：全局规则归 design.md，组合案例与装配边界归 patterns，需求输入与人工验收分别归 requirement-intake 和 quality-gates。保留双模板独立及共享 conversation 中立边界。

**技术范围**：Markdown 文档；版本保持当前稳定基线 v1.0.0，新能力记入 Unreleased。

## 执行项

1. 修改 SKILL.md 和 design.md：增加产品层／页面层两步选型、任务连续性契约与当前支持级别。
2. 新建 references/patterns/composite-workbench.md：记录适用条件、状态归属、三条参考链路和失败恢复；明确参考链路尚待运行时验证。
3. 修改 requirement-intake.md、quality-gates.md：增加页面形态矩阵、入口与上下文承接、返回路径、配置／扩展判定及条件验收。
4. 同步 project-structure.md、extension-map.md、README.md、CONTRIBUTING.md 和 PROJECT_CONTEXT.md，消除“应用只能选一种形态”的冲突；更新 CHANGELOG.md。
5. 检查 Markdown 本地链接、skill frontmatter、共享源码漂移和组件文档，运行根级 gate 与 git diff --check。

## 完成边界

仅更新本仓库文档；不修改已安装 skill、AskHR 工程或模板源码，不提交或推送。保留既有未提交的三区响应式文档和台账记录。

## 执行结果

上述五项已完成。skill quick_validate 通过；117 个相对文件链接目标存在；根 npm run gate 通过（共享源码漂移 0、40 份组件文档及双模板门禁通过）；git diff --check 通过。双模板仍有既有的初始 chunk >500 kB 告警。本次未执行第二阶段的 AskHR 交互验证。
