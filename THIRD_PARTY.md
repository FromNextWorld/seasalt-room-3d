# 第三方来源与上游条款

本仓源码适用根目录 [MIT License](LICENSE)，项目原创美术许可见 [ASSETS.md](ASSETS.md)。下列依赖沿用各自许可。此清单以本仓实际文件、旧 cottage 锁定依赖与当前线上 bundle 核对，未声称对所有可能嵌入片段完成了 SPDX 级扫描。

| 组件 | 包内位置/版本 | 许可与来源 |
| --- | --- | --- |
| Three.js | `vendor/three-bundle.js`，r187 / `three@0.187.0` | MIT；源码仓库 [mrdoob/three.js](https://github.com/mrdoob/three.js)，本地 bundle 顶部版权标识为 Three.js Authors。许可副本见 [`licenses/threejs.txt`](licenses/threejs.txt)。本仓不通过 npm 下载运行时。 |
| Meshoptimizer decoder | `vendor/three/addons/libs/meshopt_decoder.module.js`，meshoptimizer 1.1 | MIT；[zeux/meshoptimizer](https://github.com/zeux/meshoptimizer)，完整许可副本放在 [`licenses/meshoptimizer.txt`](licenses/meshoptimizer.txt)。解码器由 GLB 加载路径使用。 |
| Node.js | 本机运行时，不随仓库分发 | Node.js 自带许可与组件信息由用户安装版本提供；[Node.js](https://github.com/nodejs/node)。 |
| Blender | 制作工具，本仓不分发 Blender 可执行程序 | Blender 4.5 LTS（历史室内工程注明 4.5.18 LTS）；使用者自行安装并遵守 [Blender License](https://www.blender.org/about/license/)。 |
| Meshy | 角色 GLB 基础网格制作服务 | 角色基础网格由 Meshy 生成，由 FromNextWorld 按角色设计加工、组装、绑骨并制作动作与表情。依旧主仓与 [Meshy 官方条款](https://www.meshy.ai/terms) 保留 Meshy 署名，详见 [ASSETS.md](ASSETS.md)。 |

## Three.js 与 Meshoptimizer MIT 提示

MIT 组件的版权与许可声明必须随分发保留。`vendor/three-bundle.js` 本身保留了上游开头的 Three.js 版权头；Meshoptimizer 与 Three.js 的许可副本放在 `licenses/`。项目代码无其它运行时 npm 包依赖。

本仓不包含私人服务端模块及部署配置：没有登录服务、账号 SDK、个人站点脚本、邮件 / 邮筒同步或在线 AI/API 调用。程序合成的环境音与 UI 音效由项目代码产生；可能受商业版权保护的舞蹈音轨因未核实再分发许可而排除。
