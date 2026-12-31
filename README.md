# ssl-game-controller

本项目是 [RoboCup-SSL/ssl-game-controller](https://github.com/RoboCup-SSL/ssl-game-controller) 的中文版本，适用于浙江省大学生机器人竞赛小型足球机器人赛道与中国机器人大赛暨RoboCup世界杯中国赛小型组。

ssl-game-controller（简称 GC，俗称裁判盒）用于控制 RoboCup 小型组（SSL）比赛。自 RoboCup 2019 起，它取代了原来的 [ssl-refbox](https://github.com/RoboCup-SSL/ssl-refbox)。

![裁判盒中文界面](./doc/image.png)

## 快速开始

可从 [Releases](https://github.com/ZJRobocon-SSL/ssl-game-controller/releases) 下载对应平台的 `ssl-game-controller`。Linux 和 macOS 用户请先用 `chmod +x 文件名` 添加执行权限。

如需从源码启动，请先按[开发与构建](#开发与构建)中的说明安装依赖，再在仓库根目录运行：

```bash
make run
```

启动后，使用浏览器打开 [http://localhost:8081](http://localhost:8081) 进入裁判界面。推荐使用 Chrome。

如需在其他机器上运行，可用 `make build` 构建目标平台的可执行文件，再从 `bin/` 目录复制到目标机器。程序已包含前端和后端，运行时无需安装 Go 或 Node.js。

## 配置参赛队伍

首次启动时，裁判盒会在当前工作目录下生成 `config/`。下次启动时，请从同一目录运行程序，以便沿用配置。

- **本地添加队伍**：在 `config/engine.yaml` 的 `teams` 列表中添加队名。
- **加入默认名单**：将队名添加到 [config.go](internal/app/engine/config.go) 的 `defaultTeams` 列表中，并提交拉取请求（PR）。

## 使用 Docker

如需运行汉化版，在本仓库根目录构建并启动镜像：

```bash
make docker-ssl-game-controller
docker run --rm -p 8081:8081 ssl-game-controller:latest -address :8081
```

本仓库的 GitHub Actions 会将 `master` 分支的镜像发布到 GHCR。镜像公开后，可直接运行：

```bash
docker run --rm -p 8081:8081 ghcr.io/zjrobocon-ssl/ssl-game-controller:latest -address :8081
```

如需保留配置和比赛状态，可分别挂载本地的 `config/` 和 `data/` 目录。请确保容器内的用户有权写入这两个目录。以下示例使用汉化版镜像：

```bash
mkdir -p config data
docker run --rm -p 8081:8081 \
  -v "$(pwd)/config:/config" \
  -v "$(pwd)/data:/data" \
  ssl-game-controller:latest -address :8081
```

## 场地与追踪数据

裁判盒从 [ssl-vision](https://github.com/RoboCup-SSL/ssl-vision) 的几何数据包中读取场地尺寸。如果没有接入 ssl-vision，请在 `config/ssl-game-controller.yaml` 中手动设置场地尺寸。

以下功能依赖球和机器人的位置数据：

- 检查放球进度。
- 检查双方在场机器人的数量是否符合规则。
- 判断球和机器人是否已就位，比赛能否继续。
- 判断比赛是否出现停滞（No Progress）。
- 判断是否允许队伍通过通信协议更换守门员。

要启用这些功能，请接入能发送 [TrackerWrapperPacket](https://github.com/RoboCup-SSL/ssl-vision/blob/master/src/shared/proto/messages_robocup_ssl_wrapper_tracked.proto) 的追踪数据源，例如 [TIGERs AutoRef](https://github.com/TIGERs-Mannheim/AutoReferee) 或 [ER-Force AutoRef](https://github.com/robotics-erlangen/autoref)。

## 示例客户端

| 客户端 | 用途 |
| --- | --- |
| [ssl-ref-client](cmd/ssl-ref-client) | 接收裁判消息 |
| [ssl-auto-ref-client](cmd/ssl-auto-ref-client/README.md) | 以自动裁判身份连接裁判盒 |
| [ssl-team-client](cmd/ssl-team-client/README.md) | 以参赛队伍身份连接裁判盒 |
| [ssl-remote-control-client](cmd/ssl-remote-control-client/README.md) | 通过遥控接口连接裁判盒 |
| [ssl-ci-test-client](cmd/ssl-ci-test-client/README.md) | 测试裁判盒的 CI 接口 |

## 集成到 AI 框架或仿真器

可以在自己的框架中启动裁判盒进程，用它控制测试比赛。首次启动后，编辑 `config/ssl-game-controller.yaml` 调整端口等参数。部分参数也可通过命令行传入，运行程序时加上 `-h` 即可查看。测试时建议使用与正式场地不同的端口，以免干扰比赛。

### 选择时间源

在 `config/ssl-game-controller.yaml` 中设置 `time-acquisition-mode`：

| 模式 | 时间来源 | 适用场景 |
| --- | --- | --- |
| `system`（默认） | 系统时钟 | 实时比赛 |
| `vision` | ssl-vision 消息中的时间戳 | grSim 等能输出视觉帧的仿真器 |
| `ci` | 客户端通过 TCP 发送的时间戳 | 自研仿真器和自动化测试 |

使用 `vision` 模式时，即使仿真器以非实时速度运行，裁判盒也会跟随仿真时间。若要使用[依赖位置数据的功能](#场地与追踪数据)，仍需接入自动裁判等追踪数据源。

自研仿真器推荐使用 `ci` 模式。仿真器可以直接提供追踪数据，控制输入顺序、时间和运行速度，无需等待后台异步处理。默认情况下，裁判盒仍会通过组播发送裁判消息，方便自动裁判等程序接收。如果不需要组播，请将 `network.publish-address` 设为空字符串 `""`。自动裁判的接入方式见 [AutoRef CI 文档](doc/AutoRefCi.md)。

### 通过 TCP 使用 CI 接口

启用 `ci` 模式后，裁判盒默认监听 TCP 端口 `10009`。消息定义见 [ssl_gc_ci.proto](proto/ci/ssl_gc_ci.proto)，消息的封装方式与[队伍客户端](cmd/ssl-team-client/README.md)相同。

1. 在 `config/ssl-game-controller.yaml` 中预设场地几何参数，或通过 `CiInput` 发送。
2. 通过 `CiInput` 发送当前时间戳以及球和机器人的追踪数据。只需填写必填字段，可选字段可以留空。
3. 持续读取 `CiOutput` 中的裁判消息。一次输入可能引发多次状态变化，因此会收到一条或多条输出。通过界面或界面 API 手动修改比赛状态时，裁判盒也会主动推送消息。

完整示例见 [ssl-ci-test-client](cmd/ssl-ci-test-client/README.md)。

### 通过 WebSocket 接入

如果无法使用 `ci` 模式，可以通过 Web 界面的 WebSocket API 连接裁判盒。接口与网页共用端口，路径为 `/api/control`，默认地址为 `ws://localhost:8081/api/control`。消息定义见 [ssl_gc_api.proto](proto/api/ssl_gc_api.proto)。

TIGERs AutoRef 提供了两个 Java 示例：[启动裁判盒进程](https://github.com/TIGERs-Mannheim/AutoReferee/blob/master/modules/moduli-referee/src/main/java/edu/tigers/sumatra/referee/SslGameControllerProcess.java)和[调用 WebSocket API](https://github.com/TIGERs-Mannheim/AutoReferee/blob/master/modules/moduli-referee/src/main/java/edu/tigers/sumatra/referee/control)。

## 开发与构建

请先安装 Go、Node.js、npm 和 Make。GitHub Actions 使用 [go.mod](go.mod) 指定的 Go 版本和 Node.js 22，前端开发说明见 [frontend/README.md](frontend/README.md)。

在仓库根目录运行以下命令，构建当前平台的裁判盒。生成的可执行文件位于 `bin/` 目录下。

```bash
make build
```

| 命令 | 用途 |
| --- | --- |
| `make run` | 构建前端并启动裁判盒 |
| `make install` | 构建前端并安装所有 Go 命令行程序 |
| `make test` | 构建前端并运行 Go 测试 |
| `docker compose up` | 启动裁判盒、自动裁判等组件进行联调 |
| `make proto` | 修改 `.proto` 文件后，使用 Buf 重新生成代码 |