<p align="center">
  <a href="docs/readme/renshi-trailer.mp4?raw=true">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/cover.png">
      <img src="docs/readme/renshi-preview.webp" width="100%" alt="人事之间 · HR 人格图鉴｜观看 28 秒游戏宣传片">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Demo 7</strong> · 3 天 · 6 次回复 · 12 种画像
</p>

<p align="center">
  <a href="https://github.com/K130-dev/hr-simulator/blob/main/downloads/HR-Chat-Demo.html?raw=true"><img src="docs/readme/offline.svg" width="28%" alt="下载离线试玩版 HTML"></a>
  <a href="https://github.com/K130-dev/hr-simulator/blob/main/downloads/HR-Chat-Mac.zip?raw=true"><img src="docs/readme/mac.svg" width="30%" alt="下载 Mac 手机扫码包"></a>
  <a href="https://github.com/K130-dev/hr-simulator/blob/main/downloads/HR-Chat-Windows.zip?raw=true"><img src="docs/readme/windows.svg" width="38%" alt="下载 Windows 手机扫码包"></a>
</p>

**[在线试玩](https://hr-simulator-play.xhpakashi.chatgpt.site/)** · [下载宣传片](docs/readme/renshi-trailer.mp4?raw=true) · [版本归档与统计](sites/)

**电脑上玩**，下载离线版，用浏览器打开就能打卡。**手机上玩**，按电脑系统下载扫码包。 [查看全部下载](downloads/)

<details>
<summary>下载与手机扫码说明</summary>

若 GitHub 打开了文件预览，点 **Download raw file** 保存文件。[下载目录](downloads/)里也有各文件的校验值。

用手机试玩时，先在电脑上下载对应的扫码包，再按下面的步骤操作。

1. 让手机和电脑接入同一个允许设备互访的可信 Wi-Fi。
2. 完整解压扫码包。Mac（Apple 芯片或 Intel）运行 `HR-WiFi.command`，Windows x64 运行 `HR-WiFi.exe`。
3. 保持启动器窗口开启，用手机扫描电脑上显示的二维码。结束后在窗口按 Ctrl+C。

启动器未做商业签名或公证。若系统限制运行，可以直接用浏览器打开包内的 `HR-Simulator.html`。

</details>

## 周一的决定，周三的追问

你是上海办公室的 HR。研发组已经连续加班 17 天，你决定只在紧急情况下安排夜间轮值。周三，工程师 Derek 发来一条消息。

> 只有我们三个能处理紧急故障。下周女儿开家长会，正好又轮到我。下周有办法换人吗？

![周三的聊天界面。下方可以选择招聘、协调换班或安排带教。](docs/readme/chat.png)

每次回复都会影响**员工信任**、**高层认可**和**个人精力**。周五收工时，点「查看我的 HR 终局」揭晓画像。

<details>
<summary>玩法、存档和分享卡</summary>

- **打卡**　选一位主角，填写最多 12 个字的昵称。两位主角都能解锁全部画像。
- **回复**　周一、周三、周五各处理两条消息。可以先看附件，再点选回复。电脑上也能按 <kbd>A</kbd>、<kbd>B</kbd>、<kbd>C</kbd>。
- **手机操作**　点聊天标题左侧的返回键查看消息列表，点头像查看同事档案，点右上角的省略号查看周进度、决策和画像图鉴。
- **回顾**　周三和周五的第一条消息会接着上次的事聊。收工小结会预告后续进展。打开聊天菜单里的「决策记录」，可以回看你的原话和同事的反馈。
- **续玩**　中途退出后，在同一个浏览器打开游戏，点「继续本局」。进度、常用联系人和两位主角的画像保存在本机，游戏不会上传选择。禁用浏览器存储时，关闭页面后记录可能丢失。
- **分享**　两位主角共有 24 张画像。手机微信打开在线版后，在结局或图鉴里直接长按图片，选择「发送给朋友」或「保存图片」。其他浏览器可用卡片下方的下载或转发按钮。
- **完局统计**　在线版完成第六次回复时提交随机玩家编号、随机局号和结局编号。昵称和选择留在本机。离线版和局域网试玩包不提交统计。

人物、公司情节和附件均为虚构，结果仅供游戏交流。

</details>

## 内部评审与开发

**以下资料含剧透。** 在交互式评审页里，可推演不同选择、查看画像分布和下载示例卡。批注只保存在当前浏览器，可导出为 Markdown。

[查看全部开局的结局分布（站点所有者）](https://hr-endings-review.xhpakashi.chatgpt.site/) · [下载评审页](https://github.com/K130-dev/hr-simulator/blob/main/src/review.html?raw=true) · [剧情手册](docs/HR-Story-Review.pdf) · [24 张画像总览](docs/HR-Endings.png)

[项目交接](docs/HANDOFF.md) · [本地运行与打包](docs/DEVELOPMENT.md) · [版本记录](https://github.com/K130-dev/hr-simulator/releases)
