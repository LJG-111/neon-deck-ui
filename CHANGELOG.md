# 更新日志

本文件记录 neon-deck-ui 每个版本的改动，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.1.3] - 2026-12-29

### 其他

- 没有组件改动，组件内容与 0.1.2 相同。
- `CHANGELOG.md` 随 npm 包一起发布，包含 0.1.0 至 0.1.3 的版本记录。

## [0.1.2] - 2026-12-29

### 新增

- 新增 `Icon` 图标组件（`<nd-icon>`），内置 49 个线性图标，支持 `name` / `size` / `color` / `spin` 属性。
- `DatePicker` 日期选择器新增快捷选项：
  - 不传 `shortcuts` 时，按 `type` 显示内置默认项：`date` 为今天 / 昨天 / 7 天前，`datetime` 为此刻 / 1 小时前 / 今天 0 点 / 昨天 0 点，`month` 为本月 / 上月，`year` 为今年 / 去年。
  - 新增 `shortcuts` 属性，可自定义快捷选项，传 `[]` 可隐藏。
  - 每项支持 `disabled`；`value` 可为 `Date`、时间戳、符合 `format` 的字符串，或返回这些值的函数。
  - 快捷项解析出的日期命中 `disabledDate` 时忽略点击。

### 变更

- 组件内部的图标由字符和各自内联的 SVG 统一替换为 `Icon` 组件，涉及 `Alert`、`Message`、`Tag`、`Checkbox`、`Collapse`、`Steps`、`Pagination`、`Carousel`、`Input`、`InputNumber`、`Select`、`Cascader`、`ColorPicker`、`DatePicker`、`Upload`、`Image`、`Tree`、`Menu`、`Modal`、`Drawer`，组件的属性和事件没有变化。

### 文档

- 文档与演示站同步更新：新增 Icon 章节，DatePicker 章节补充 `shortcuts` 说明。

## [0.1.1] - 2026-12-25

### 新增

- 新增 9 个组件，组件总数增至 46 个：
  - 基础录入：`Upload` 上传、`DatePicker` 日期选择器、`Tree` 树形控件、`Cascader` 级联选择、`ColorPicker` 颜色选择器、`Rate` 评分。
  - 展示：`Carousel` 轮播图、`CarouselItem` 轮播图项、`Image` 图片。

## [0.1.0] - 2026-12-25

### 新增

- 首个版本，包含 37 个组件和 `message` 全局提示服务：
  - 基础录入：`Button`、`Input`、`InputNumber`、`Select`、`Checkbox`、`CheckboxGroup`、`Radio`、`RadioGroup`、`Switch`、`Slider`、`Form`、`FormItem`
  - 展示：`Tag`、`Badge`、`Avatar`、`Card`、`Table`、`Progress`、`Timeline`、`Collapse`、`CollapseItem`、`Tabs`、`TabPane`、`Empty`、`Skeleton`、`Divider`
  - 反馈与浮层：`Alert`、`Modal`、`Drawer`、`Loading`、`Tooltip`、`Popover`、`Dropdown`
  - 导航：`Menu`、`Pagination`、`Steps`、`Breadcrumb`
- 支持通过 `app.use(NeonDeckUI)` 全局注册，或从 `neon-deck-ui` 具名导入。

### 其他

- 添加 MIT `LICENSE`、README 徽章，以及 GitHub Pages 演示站部署和按标签创建 Release 的工作流。

[0.1.3]: https://github.com/LJG-111/neon-deck-ui/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/LJG-111/neon-deck-ui/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/LJG-111/neon-deck-ui/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/LJG-111/neon-deck-ui/releases/tag/v0.1.0
