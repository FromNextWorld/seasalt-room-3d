# 海盐小屋 3D

以 Three.js 和 GLB 资产实现的海盐小屋实时漫游：在同一间海边客厅里走动、切换双角色视角、做动作、换表情并玩电视小游戏。

**在线直接进屋看海（免下载）**：[https://abaogame.fun/room/](https://abaogame.fun/room/)

![海盐小屋实机预览](docs/preview-room.png)

角色细节与电视小游戏也经过本机浏览器验收：

| 角色模式 | 五子棋面板 |
| --- | --- |
| ![成年角色与小肥鱼](docs/preview-char.png) | ![五子棋游戏面板](docs/preview-arcade.png) |

> 本仓库把线上 `/room/` 的 3D 海盐小屋整理成可独立运行的开源版本：登录 / 鱼邮筒、私人回复和每日闪卡入口已断开；房间留言与建议只在本机演示服务器保存。舞蹈动作保留，但原曲因再分发权未确认未打包。

## 它有哪些功能

- **3D 场景与角色**：完整海岸小屋、灯塔、木地板、家具与布艺细节；成年版玩家与 Q 版居民双角色；瓷肌脸部替换贴图、骨骼动画、弹簧发丝/衣摆、毛绒与光晕效果。
- **漫游与镜头**：WASD 移动、Shift 小跑、Space 跳跃；鼠标拖拽/滚轮控制相机；C 切第一/第三人称，O 俯视模式，V 预设机位，P 切换角色控制视角。
- **交互与角色动作**：1 挥手、2 行礼/托腮、3 开心/跳舞、4 表情或伸懒腰、5 打饭或打盹、6 电视游戏或手势舞、7 跳舞、8 沙发休息；F 互动；靠近热点后按 F 拿放物品，按 E 坐下；成年访客 R 换脸，小肥鱼 R 使用手持物。
- **渲染设置**：G 切换光影时段，按钮可切毛绒、光晕、画质与全屏；移动端有触控摇杆与操作按钮。
- **小游戏与社区演示**：电视内五子棋与桌上冰球（单人对电脑）；表情包图鉴；留言板和建议箱在本地服务中可写入 `.local/`。
- **本地音效**：程序合成的环境音、海浪与交互音效。原舞蹈歌曲没有随包分发，舞蹈表演不依赖该音轨。

键位会随当前角色视角略有区别，完整入口、文件位置和开源未包含功能见[功能清单](docs/功能清单.md)。

## 快速开始

准备支持 WebGL 2 的现代浏览器和 Node.js 20 或更高版本。无需 npm 安装或构建步骤：

```powershell
node server.mjs
```

打开终端输出的本机地址（默认 `http://127.0.0.1:4173/`）。停止服务按 `Ctrl+C`。留言、建议和演示统计写入仓库下 `.local/`，不会上传；切勿将本机演示服务暴露到公网。也可以用环境变量改端口：`$env:PORT=4174; node server.mjs`。

## 目录结构

```text
index.html              页面与 HUD
css/                    图鉴/留言等界面样式
js/                     Three.js 场景、角色、行走、交互、小游戏和音效模块
js/lounge-365-20261216/ 最新客厅细节及场景收尾逻辑
vendor/                 Three.js r187 合并运行时、Meshopt decoder
assets/                 GLB、模型贴图、烘焙贴图、LUT、表情图集与表情包素材
docs/                   截图、制作教程、版本演进与踩坑、功能清单、开源说明
licenses/               随包第三方许可副本
server.mjs              只监听本机的静态服务与本地演示 API
```

## 怎么一步步做出来的

从角色设定图到高模分件、Blender 绑骨与 8 表情零形变换脸，再到客厅烘焙、glTF 导出、Three.js 实时光照与移动端优化，以及互动系统和部署验收，按可复现资料组织在[制作教程](docs/制作教程.md)。如果想先看 27 部件 Live2D、早期六个 3D 阶段、Meshy 五轮、v8→v9、v16→v17 和小屋支线有哪些真实坑，读[版本演进与踩坑](docs/版本演进与踩坑.md)。历史记录不足的地方会明确标出，不把猜测写成事实。

## 技术栈

- Blender 4.5 LTS / glTF 2.0：场景建模、烘焙与 GLB 导出。当前线上引擎为 Three.js r187（已随仓库 vendored）。
- Three.js WebGL 2：GLB 加载、着色器、灯光、相机、动画与后处理；Meshoptimizer decoder 1.1 用于 Meshopt 压缩资产。
- 原生 HTML/CSS/JavaScript；Node.js 仅提供本地静态服务和可选 JSON 演示 API，无第三方 npm 依赖、账号或 AI API。

## 项目关系

这是独立聚焦 3D 小屋的仓库，源头是 [FromNextWorld/dafeiyu](https://github.com/FromNextWorld/dafeiyu) 的 `cottage/` 旧版。主仓还包括 Windows 桌宠、Android 希希和其他示例；该主仓的 cottage 文档与 MIT / CC BY / Meshy 署名写法作为本仓许可整理参考。本仓最新代码取自线上只读导出的 `/room/`，并不是旧 cottage 的简单复制。

## 许可与署名

- 源码、文档与教程：MIT，见 [LICENSE](LICENSE)。
- 原创 3D 模型、贴图、角色与表情包素材：CC BY 4.0，署名 FromNextWorld，角色模型另保留 Meshy 署名，具体范围见 [ASSETS.md](ASSETS.md)。
- Three.js、Meshoptimizer 及其他依赖分别沿用上游条款，见 [THIRD_PARTY.md](THIRD_PARTY.md)。
- 推荐署名：`海盐小屋 3D © FromNextWorld · https://github.com/FromNextWorld/seasalt-room-3d · CC BY 4.0；角色基础网格由 Meshy 生成并由 FromNextWorld 加工、绑骨与制作动作。` 若改动素材，请说明改动。

## 开源说明

[开源说明与来源](docs/开源说明与发布方案.md)记录了导出范围、尺寸、隐私与外链扫描、许可边界以及与旧主仓的关系。
