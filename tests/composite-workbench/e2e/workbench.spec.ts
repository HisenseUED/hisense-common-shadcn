import { test, expect, type Page } from '@playwright/test'

const editor = (page: Page) => page.getByRole('textbox', { name: '消息内容', exact: true })
const task = (page: Page) => page.getByRole('region', { name: /^任务 task-/ })
async function openSide(page: Page) { await page.goto('/'); await page.getByRole('button', { name: '分析当前对象', exact: true }).click() }
async function send(page: Page, text = '分析当前团队薪酬') { await editor(page).fill(text); await page.getByRole('button', { name: '发送', exact: true }).click() }
async function completed(page: Page) { await expect(task(page).getByRole('status', { name: '任务状态', exact: true })).toContainText('状态：completed') }
async function makeReport(page: Page) { await openSide(page); await send(page); await completed(page) }
async function propose(page: Page) { await page.getByRole('button', { name: '引用结论继续修改' }).click(); await page.getByRole('button', { name: '发送', exact: true }).click(); await expect(task(page).getByRole('status', { name: '任务状态', exact: true })).toContainText('状态：pending') }

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  // Fail the test on runtime errors, not only on missing UI assertions.
  ;(page as Page & { runtimeErrors?: string[] }).runtimeErrors = errors
})
test.afterEach(async ({ page }, info) => {
  expect((page as Page & { runtimeErrors?: string[] }).runtimeErrors).toEqual([])
  if (info.status === 'passed') await page.screenshot({ path: info.outputPath('verified.png'), fullPage: true })
})

test('raw Section probe: initialDraft is initial-only; host replacement does not update it', async ({ page }) => {
  await page.goto('/probe')
  await expect(editor(page)).toHaveText('初始草稿')
  await page.getByRole('button', { name: '更新 initialDraft' }).click()
  await expect(editor(page)).toHaveText('初始草稿')
  await send(page, '追加一条消息')
  await expect(page.getByText('追加一条消息', { exact: true })).toBeVisible()
})

test('raw Section probe: remount drops local draft and upload queue', async ({ page }) => {
  await page.goto('/probe')
  await editor(page).fill('未同步的草稿')
  await page.locator('input[type=file]').setInputFiles({ name: '局部附件.txt', mimeType: 'text/plain', buffer: Buffer.from('示例') })
  await expect(page.getByRole('button', { name: '移除局部附件.txt' })).toBeVisible()
  await page.getByRole('button', { name: '卸载并重建对话区' }).click()
  await expect(editor(page)).toHaveText('初始草稿')
  await expect(page.getByRole('button', { name: '移除局部附件.txt' })).toHaveCount(0)
})

test('draft, upload and expert survive full/side/floating/closed round trips with one composer', async ({ page }) => {
  await openSide(page)
  await editor(page).fill('尚未发送的草稿')
  await page.locator('input[type=file]').setInputFiles({ name: '样本.txt', mimeType: 'text/plain', buffer: Buffer.from('虚构样本') })
  await page.getByRole('button', { name: '展开完整对话' }).click()
  await expect(editor(page)).toHaveCount(1)
  await expect(editor(page)).toHaveText('尚未发送的草稿')
  await expect(page.getByRole('button', { name: '移除样本.txt' })).toBeVisible()
  await expect(page.getByRole('button', { name: '移除数据分析专家' })).toBeVisible()
  await page.getByRole('button', { name: '返回来源页面' }).click()
  await expect(page.getByRole('button', { name: '继续当前对话' })).toBeFocused()
  await page.getByRole('button', { name: '浮动显示' }).click()
  await expect(editor(page)).toHaveText('尚未发送的草稿')
  await page.getByRole('button', { name: '关闭助手' }).click()
  await expect(editor(page)).toHaveCount(0)
  await page.getByRole('button', { name: '继续当前对话' }).click()
  await expect(editor(page)).toHaveText('尚未发送的草稿')
  await expect(task(page)).toContainText('会话：conversation-task-1')
  await expect(task(page)).toContainText('执行次数：0')
  await page.getByRole('button', { name: '发送', exact: true }).click()
  await completed(page)
  await expect(task(page)).toContainText('尚未发送的草稿')
  await expect(task(page).getByText('样本.txt', { exact: true })).toBeVisible()
})

test('running task survives closing and expansion without replay', async ({ page }) => {
  await openSide(page); await send(page)
  await expect(task(page).getByRole('status', { name: '任务状态', exact: true })).toContainText('running')
  await page.getByRole('button', { name: '关闭助手' }).click()
  await page.getByRole('button', { name: '继续当前对话' }).click()
  await page.getByRole('button', { name: '展开完整对话' }).click()
  await completed(page)
  await expect(task(page)).toContainText('执行次数：1')
  await page.getByRole('button', { name: '返回来源页面' }).click()
  await expect(task(page)).toContainText('执行次数：1')
})

test('return restores filters, object, scroll and focus', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('分析条件', { exact: true }).selectOption('上季度')
  await page.getByRole('button', { name: '分析当前对象', exact: true }).click()
  const scroll = page.getByLabel('业务内容', { exact: true })
  await scroll.evaluate(element => { element.scrollTop = 150 })
  await page.getByRole('button', { name: '展开完整对话' }).click()
  await page.getByRole('button', { name: '返回来源页面' }).click()
  await expect(page.getByLabel('分析条件', { exact: true })).toHaveValue('上季度')
  expect(await scroll.evaluate(element => element.scrollTop)).toBe(150)
  await expect(page.getByRole('button', { name: '继续当前对话' })).toBeFocused()
})

test('switching page object leaves existing task context intact', async ({ page }) => {
  await openSide(page)
  await page.getByLabel('业务对象', { exact: true }).selectOption('团队 B')
  await page.getByRole('button', { name: '专业分析', exact: true }).click()
  await expect(task(page)).toContainText('对象：团队 A')
  await page.getByRole('button', { name: '新建独立分析' }).click()
  await expect(task(page)).toContainText('对象：团队 B')
  await editor(page).fill('任务 B 草稿')
  await page.getByRole('button', { name: 'task-1 · 团队 A' }).click()
  await expect(task(page)).toContainText('对象：团队 A')
  await expect(editor(page)).toHaveText('')
  await expect(editor(page)).toHaveCount(1)
  await page.getByRole('button', { name: '返回来源页面' }).click()
  await page.getByRole('button', { name: 'task-2 · 团队 B' }).click()
  await expect(editor(page)).toHaveText('任务 B 草稿')
})

for (const entry of ['统一入口', '专业分析']) {
  test(`${entry}: shared analysis steps, artifacts, history resume and source return`, async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: entry, exact: true }).click()
    await page.getByRole('button', { name: entry === '统一入口' ? '从统一入口新建分析' : '从专业入口新建分析' }).click()
    await send(page); await completed(page)
    const disclosure = task(page).getByRole('button', { name: /^任务耗时/ }); if (await disclosure.getAttribute('aria-expanded') === 'false') await disclosure.click()
    for (const step of ['读取分析条件', '对比样本', '生成报告']) await expect(task(page).getByText(step, { exact: true })).toBeAttached()
    if (entry === '统一入口') await page.getByRole('button', { name: '返回来源页面' }).click()
    await page.getByRole('button', { name: '预览报告', exact: true }).click()
    await expect(page.getByRole('dialog')).toContainText('团队 A；条件：本季度')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.getByRole('button', { name: 'task-1 · 团队 A' }).click()
    await expect(task(page)).toContainText('执行次数：1')
    await page.getByRole('button', { name: '返回来源页面' }).click()
    await expect(page.getByRole('heading', { name: entry === '统一入口' ? '统一入口' : '专业分析', exact: true })).toBeVisible()
  })
}

test('quote snapshot, pending approval round trip, confirm and GUI sync', async ({ page }) => {
  await makeReport(page); await propose(page)
  await expect(editor(page)).toHaveAttribute('aria-disabled', 'true')
  await page.getByRole('button', { name: '展开完整对话' }).click()
  await expect(task(page)).toContainText('状态：pending')
  await expect(editor(page)).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByRole('button', { name: '确认应用', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '确认应用', exact: true }).click()
  await expect(task(page)).toContainText('应用次数：1')
  await expect(task(page)).toContainText('报告版本：2')
  await expect(page.getByLabel('引用快照')).toContainText('v1')
  await expect(page.getByLabel('引用快照')).toContainText('团队结构保持稳定')
  await expect(editor(page)).not.toHaveAttribute('aria-disabled', 'true')
  await page.getByRole('button', { name: '返回来源页面' }).click()
  await expect(page.getByTestId('business-report')).toContainText('建议优先复核关键岗位')
  await expect(page.getByRole('button', { name: '确认应用', exact: true })).toHaveCount(0)
})

test('cancel leaves report and version unchanged and unlocks composer', async ({ page }) => {
  await makeReport(page); await propose(page)
  await page.getByRole('button', { name: '取消修改', exact: true }).click()
  await expect(task(page)).toContainText('状态：rejected')
  await expect(task(page)).toContainText('报告版本：1')
  await expect(task(page)).toContainText('应用次数：0')
  await expect(page.getByTestId('business-report')).toContainText('团队结构保持稳定')
  await expect(editor(page)).not.toHaveAttribute('aria-disabled', 'true')
})

test('concurrent GUI edit blocks stale suggestion; re-quote permits explicit new approval', async ({ page }) => {
  await makeReport(page); await propose(page)
  await page.getByRole('button', { name: '人工编辑并保存报告' }).click()
  await page.getByRole('button', { name: '确认应用', exact: true }).click()
  await expect(task(page).getByRole('alert')).toContainText('版本冲突')
  await expect(page.getByTestId('business-report')).toContainText('人工修改')
  await expect(task(page)).toContainText('应用次数：0')
  await expect(page.getByLabel('引用快照')).toContainText('v1')
  await page.getByRole('button', { name: '重新引用最新版本' }).click()
  await page.getByRole('button', { name: '发送', exact: true }).click()
  await page.getByRole('button', { name: '确认应用', exact: true }).click()
  await expect(page.getByLabel('历史引用快照')).toContainText('v1')
  await expect(page.getByLabel('历史引用快照')).toContainText('团队结构保持稳定')
  await expect(task(page)).toContainText('报告版本：3')
  await expect(task(page)).toContainText('应用次数：1')
})

for (const failure of ['模拟返回失败', '模拟来源对象失效']) {
  test(`${failure}: preserve draft and recover explicitly`, async ({ page }) => {
    await openSide(page); await editor(page).fill('故障前未发送的草稿')
    await page.getByText('验证故障注入', { exact: true }).click()
    await page.getByLabel(failure, { exact: true }).check()
    await page.getByRole('button', { name: '展开完整对话' }).click()
    await page.getByRole('button', { name: '返回来源页面' }).click()
    await expect(page.getByRole('alert')).toContainText(failure === '模拟返回失败' ? '返回失败' : '来源对象已失效')
    await expect(editor(page)).toHaveText('故障前未发送的草稿')
    if (failure === '模拟返回失败') {
      await page.getByRole('button', { name: '恢复导航', exact: true }).click()
      await page.getByRole('button', { name: '返回来源页面' }).click()
    } else {
      await page.getByRole('button', { name: '返回工作区重新选择' }).click()
      await page.getByLabel('业务对象', { exact: true }).selectOption('团队 B')
      await page.getByRole('button', { name: '继续当前对话' }).click()
      await expect(task(page)).toContainText('对象：团队 A')
    }
    await expect(editor(page)).toHaveText('故障前未发送的草稿')
  })
}

for (const width of [900, 700, 390]) test(`${width}px: one main region, inert background, reachable return and no horizontal overflow`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 })
  await openSide(page); await editor(page).fill('移动端草稿')
  await expect(page.locator('main')).toHaveAttribute('inert', '')
  await expect(editor(page)).toHaveCount(1)
  await page.getByRole('button', { name: '展开完整对话' }).click()
  await expect(editor(page)).toHaveText('移动端草稿')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '返回来源页面' }).click()
  await expect(page.getByRole('button', { name: '继续当前对话' })).toBeFocused()
  await expect(editor(page)).toHaveCount(0)
  await page.getByRole('button', { name: '继续当前对话' }).click()
  await expect(editor(page)).toHaveText('移动端草稿')
})
