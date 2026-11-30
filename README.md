# dsh-video-studio

DSH 侧边栏视频工作台（v0.2.9）。参考 `dsh-image-studio` 的工作台交互，支持兼容节点（火山方舟 Ark 异步任务协议）的 Seedance 2.0 / 2.5 / MiniMax H3，以及 Seedance 官方、MiniMax 官方 H3、Grok 官方和 MAGI-2 视频生成 API。

## 功能

- **四种创作模式**：首尾帧（2 图）、图生视频（1 图）、全能参考（多图 / 视频 / 音频）、文生视频（纯文本）
- **提示词工具**：提示词库（镜头运动 / 光影 / 人物动作 / 场景，支持自定义新增并持久化）、`@` 仅引用参考栏中的素材，下拉框贴近光标显示
- **视觉设计**：风格、配色、构图、节奏、光效五组案例化预设（风格 14 式、配色 18 式、构图 12 式、节奏 9 式、光效 8 式），点击 tab 弹出案例图选择窗口；每张案例内置提示词，生成时由 `composePrompt` 自动拼接到用户提示词后；选中后的每个预设标签可单独点击重选或 `×` 移除；相机控制使用四列卡片布局（机身 / 镜头 / 焦段 / 光圈），选择结果同样只在生成时合并，不写入提示词框
- **参考素材库**：角色 / 图片 / 视频 / 声音四个分栏；图片支持场景、物品、分镜、角色、其他标签筛选；可上传、复用已有素材、填写公网 HTTPS 直链；缩略图点击可放大预览图片、播放视频、试听音频，选中素材可改名；创作卡顶部「参考素材库」按钮统一入口；**参考横幅的 `+` 直接上传并加入参考栏（不进入素材库），素材库内的「上传素材」只进入素材库，需手动「加入参考」才会进入参考栏**；支持在库内 Ctrl+V 粘贴上传，右键参考加号可直接粘贴剪贴板素材
- **素材与角色**：参考素材横向 banner；角色库上传人设图（设定图 / 三视图 / 全身参考）；角色与素材只有添加到参考栏后才可被 `@` 引用
- **底部工具栏**：模型 / 类型下拉、比例 / 清晰度 / 时长参数浮窗，随模型自动约束（清晰度最高支持 1080p / 2K / 4K）；参数栏与下拉统一高度
- **供应商切换**：页面右上角提供供应商切换 banner，与右侧工作区左缘对齐，已配置 Key 的服务商可直接切换，当前服务商高亮显示
- **模型嗅探**：在配置页「默认模型」右侧点击「嗅探模型」读取兼容节点的 `/v1/models`，补充 Seedance 2.5 等新模型；嗅探模型保留官方原始 ID，可在配置里设置「模型显示名映射」，只改显示名、不改变实际提交参数
- **预览**：右侧固定信息行（模型 / 模式 / 参数 / 最近生成），浅色点阵光效随所选配色变化
- **异步任务**：提交后立即进入历史并后台轮询，前端可继续提交新任务；支持进度查看、取消（Seedance）、历史记录（带首帧缩略图）、本地视频转存与预览；成片下载支持 HTTP Range 分段并发（最多 6 段，失败自动回退单流）
- **历史管理**：历史缩略图与预览区右上角提供删除按钮，删除记录时同步清理本地视频文件；运行中任务需先取消；历史列表支持横向滑动，缩略图尺寸与生图工作台接近
- **右键菜单**：提示词框右键可复制提示词；视频预览与历史缩略图右键可复制视频文件（写入系统剪贴板，Windows）或复制提示词

## 安装

```powershell
# 直接装 GitHub 版本（推荐，不用 clone）
dsh plugin --profile desktop add github:david-zdw/dsh-video-studio

# 或 clone 后用本地 link 安装
git clone https://github.com/david-zdw/dsh-video-studio.git
dsh plugin --profile desktop add link:D:/path/to/dsh-video-studio
```

如果 Git 拉取报 `ERR_PNPM_GIT_RESOLVE_FAILED`，改用 Release 的 tarball（不经过 Git，也不需要 clone）：

```powershell
dsh plugin --profile desktop add https://github.com/david-zdw/dsh-video-studio/releases/latest/download/dsh-video-studio-workbench.tgz
```

安装后侧边栏出现「视频工作台」。若窗口在安装前已启动，重新加载窗口或重启 DSH 一次。

## 更新

标题栏「检查更新」读取 GitHub 最新 Release 与 `main/package.json`，取较高版本；有新版时执行 `git pull --ff-only`，本地有未提交改动会停止并提示。非 Git 安装只显示 Release 链接。更新后重启 DSH 生效。发布流程同样是 GitHub-only：修改 `package.json` 的 `version` → 提交并 push `main` → 可选打 tag 并创建 Release；不使用 npm。

## 配置

打开右上角「配置」：

- 服务商：兼容节点（Seedance 2.0 / 2.5 / MiniMax H3）；Seedance 官方（Seedance 2.0 / 2.0 Fast / 2.0 Mini）；MiniMax 官方（MiniMax-H3 / Highspeed / Lite / Max）；Grok 官方（Grok Imagine Video 1.5 / 1.5 Lite / Video）；MAGI-2（magi-2）
- Base URL：兼容节点地址；Seedance 官方默认 `https://ark.cn-beijing.volces.com`；Grok 官方默认 `https://api.x.ai`；MAGI-2 默认 `https://api.sand.ai/compatible/ark/api/v3`，可在配置中修改
- API Key：保存在 `$DSH_HOME/video-studio/credentials.json`
- 默认模型、模型显示名映射（仅改界面显示，payload 仍用原模型 ID）、素材目录、提交前费用确认、界面主题

> 本地素材通过 `/media/:id` 提供；Seedance 2.0（兼容节点 / Seedance 官方）与 MiniMax 官方 H3 可直接内联参考素材库中的本地文件（`assetId`，单素材 ≤ 20MB），兼容节点中的 MiniMax H3 仅接受公网 HTTPS 直链、不支持 `data:` 内联（可在素材详情中填写 `POST /assets/link`）。
>
> LibTV 的配色色条来自其 palette API 的 5 个 hex 色值（接口不提供文字提示词）；本工作台会把色值写入配色提示词，不需要额外附色条图。若后续需要更精确的色彩锁定，可将色条图作为额外图片参考。

## 测试

```bash
node --check lib/index.js
node --check lib/client.js
node scripts/smoke-host.mjs
node scripts/smoke-job.mjs
node scripts/smoke-download.mjs
node scripts/smoke-client.mjs
```

`scripts/smoke-host.mjs` 使用临时 `DSH_HOME`，不会改动真实配置；`scripts/smoke-job.mjs` 用本地 mock 上游验证提交、轮询、下载与 Range 播放；`scripts/smoke-download.mjs` 用 2MB mock 视频验证 6 段并发 Range 下载及文件大小。

## 目录

```
lib/index.js            Host 端：路由、设置、素材、角色、任务提交/轮询/取消
lib/client.js           客户端：侧边栏、主工作台、弹窗与组件
public/presets/         61 张视觉设计案例图（风格 14 / 配色 18 / 构图 12 / 节奏 9 / 光效 8）
scripts/build-presets.py 重新生成预设案例图
scripts/preset-sources/  预设底图源文件（本地演示用）
cordis.patch.yml        DSH bundle 声明
scripts/                冒烟测试
```

## 素材与许可

- 风格、配色、构图、节奏案例的展示方式参考 LibTV 官方预设面板；当前缩略图使用本地演示素材，版权归原权利人所有，不随本项目再授权，发布或商用前请替换为自有/已授权素材。详见 `THIRD_PARTY_NOTICES.md`。
- 光效案例的 8 张底图来自 [open-storyboard-canvas](https://github.com/ganbo-gab/open-storyboard-canvas) 的 `public/lighting-presets/`（MIT License），仅作为本地光效示例；该仓库的图集是灯光/光效参考，不是风格或构图图集。

## 提示词调研来源

- [Zhao-LibTV-Prompt](https://github.com/zhaojinze86-code/Zhao-LibTV-Prompt)：面向 LibTV 的专业分镜 / 镜头 / 光线 / 表演提示词 Skill。
- [lanshu-awesome-ai-video-kit](https://github.com/cclank/lanshu-awesome-ai-video-kit)：包含大量按模型整理的 AI 视频 prompt 与工作流。
- [libtv-video-agent](https://github.com/PomeloR611/libtv-video-agent)：LibTV / StarVideo / Seedance 的 prompt 铁律模板库。
