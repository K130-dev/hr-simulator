# 人事之间 · 线上版本归档

两个目录分别保留发布时的完整文件。根目录的离线试玩包和早期微信静态版仍可单独使用。

| 站点 | 归档目录 | Sites 源码提交 |
| --- | --- | --- |
| [公开游戏](https://hr-simulator-play.xhpakashi.chatgpt.site/) 第 15 版 | [hr-simulator-play](hr-simulator-play/) | `19cdcfa2fbd0b3a4cc7f0ed88777cba53f465ef7` |
| [私密评审页](https://hr-endings-review.xhpakashi.chatgpt.site/) 第 1 版 | [hr-endings-review](hr-endings-review/) | `418df3fcecb26c19df9f6c28e418f2a15daaef43` |

## 恢复游戏与完局统计

使用 Node.js 22.13 或更新版本，在仓库根目录执行以下命令。站点没有第三方运行依赖。

```sh
cd sites/hr-simulator-play
npm test
npm run build
```

- `public/index.html` 包含线上界面、微信长按保存和发送图片的逻辑，以及断网重试逻辑。`public/cards/` 包含 24 张无署名备用图片。
- `dist/client/` 和 `dist/server/index.js` 是同一站点的前端和服务端。部署时按[打包说明](hr-simulator-play/README.md#发布包)保留 `drizzle/`，绑定 D1 数据库 `DB`。只部署静态文件无法接收完局记录。
- 每一局只计一次，匿名玩家编号按浏览器保存。同一人换设备或清空存储后可能获得新编号。详见[查询实际结局占比和每个编号的完局数](hr-simulator-play/README.md#站点所有者查询)。

## 打开评审页

下载 [dist/index.html](hr-endings-review/dist/index.html) 并用浏览器打开。默认展示 5,311 个开局下 3,871,719 条路线的理论分布，地址末尾加 `#week` 可从本周推演开始。该页离线可用，与玩家实测数据分开。

## 恢复范围

归档包含代码、素材、数据库结构和原站点的构建配置。玩家数据、访问凭据和站点访问权限保留在托管平台。若迁移到新环境，需单独配置站点、数据库和评审页的仅所有者访问权限。新建空数据库后，统计从零开始。
