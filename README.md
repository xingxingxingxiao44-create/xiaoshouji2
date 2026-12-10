# 卡匣导入（TT 酒馆 / SillyTavern 扩展）

把酒馆里的角色卡一键送进「卡匣」。开场白、世界书、正则跟着卡一起过去（用酒馆标准的 PNG 导出，PNG 失败时自动改用 JSON）。

## 安装（TT 酒馆 TauriTavern）

1. 打开 TT 酒馆，点顶栏的 **扩展**（方块图标）。
2. 点 **安装扩展**。
3. 链接填：
   ```
   https://github.com/xingxingxingxiao44-create/xiaoshouji2.git
   ```
   分支（branch）填：
   ```
   tt-extension
   ```
   一定要填分支，不填会装到别的东西。
4. 装好后刷新/重开一次酒馆，扩展列表里能看到「卡匣导入」。

SillyTavern 网页版装法一样：扩展 → 安装扩展 → 填上面的链接，分支填 `tt-extension`。

## 用法

- **送当前这张**：打开角色卡面板，点「送到卡匣」按钮（导出按钮旁边）。长按/右键这个按钮会打开选卡列表。
- **一次送很多张**：点输入框左边的魔棒菜单 →「送到卡匣」，勾选角色（可搜索、可全选）→「发送」。
- 酒馆里会全屏打开卡匣并自动导入，卡匣里会提示「已从酒馆导入 N 张」。右上角 × 关掉回到酒馆。
- **下载卡片文件**：选好卡后点「下载卡片文件」，得到 PNG / JSON 文件，可以拿去浏览器里的卡匣「从文件导入」。

## 设置

扩展页 →「卡匣导入」：

- **卡匣地址**：默认 `https://xingxingxingxiao44-create.github.io/xiaoshouji2/kaxia/`。用自己部署的卡匣（比如 workers.dev 链接）就改成那个。卡匣要 **v7.2 以上**才能接收。
- **打开卡匣**：在酒馆里全屏打开卡匣。

## 注意

- 在酒馆里打开的卡匣，和手机浏览器里打开的卡匣，是**两份分开的存储**（不同 App 的浏览器数据不互通）。想放进浏览器那份，用「下载卡片文件」再导入，或者用卡匣的「备份与恢复」搬过去。
- 第一次在酒馆里打开卡匣，需要输入卡匣密码（输对一次以后就不用了）。没解锁时卡也能送进去，解锁后就能看到。
- 纯前端扩展，不需要服务器插件。

## 给卡匣开发者：消息格式

卡匣页面（v7.2）监听 `message`：

```js
iframe.contentWindow.postMessage({
  type: 'kaxia-import', id: 'any',
  cards: [{ name, filename, mime, data }] // data: base64 / ArrayBuffer / Uint8Array / Blob
}, '*');
// 回复：{ type: 'kaxia-import-done', id, count, errors }
// 卡匣就绪时会发：{ type: 'kaxia-ready', version: '7.2' }；也可以先发 { type: 'kaxia-ping' }
```

打开地址加 `#from=tt` 时，卡匣会反复发送 `kaxia-ready`，直到收到消息。
