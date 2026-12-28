# Rameau · 法语联想树

## 发布到 GitHub Pages

网站已构建完成。部署只需要根目录的 `index.html`，所有脚本、样式和插画都在这个文件中。

1. 新建 GitHub 仓库，将 `index.html` 上传到主分支的根目录并提交。不要直接上传压缩包。
2. 在仓库的 **Settings → Pages** 中，找到 **Build and deployment**。
3. 将 **Source** 设为 **Deploy from a branch**。选择刚才提交的分支（通常是 `main`）和 **/(root)**，点击 **Save**。
4. 部署完成后，点击 **Visit site** 打开网站。项目网站地址通常为 `https://用户名.github.io/仓库名/`。

参阅 [GitHub Pages 发布源设置](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 使用与迁移

- 点击法语词汇查看词义、例句和用法。点击加号选择属性、常识、新闻或自由联想。拖动词汇可以移动分支，滚轮和双指可以缩放。
- 右上角可切换中英文注释并创建词树。点击左上角树名切换已有词树。点击底部的眼睛图标可隐藏释义。
- 进度只保存在当前浏览器的当前网站路径下。浏览器清除记录、无痕窗口关闭或更换地址都可能导致原记录无法读取。各设备之间不会自动同步。
- 迁移时，在原网站的词树菜单中下载 JSON 备份。在新网站点击词树名称旁的三个点，打开「备份与恢复」，选择「导入备份」。确认替换前请先备份现有记录。备份包含个人笔记，请勿上传到公开仓库。
- 84 张内置词卡、手动扩展和复习可在页面加载后离线使用。发音需要设备支持法语语音。建议用浏览器访问正式发布的网址，以便稳定使用本地存储。

## 联网功能

浏览器会按需将查询词发送给相关服务。第三方服务可能因访问限制、跨域策略、配额或网络问题暂时无法返回内容。遇到这种情况，可使用来源链接或手动编辑词卡。无需在代码中填写 API 密钥。

- [Free Dictionary API](https://freedictionaryapi.com/) 和 [Wiktionary](https://en.wiktionary.org/) 提供词典参考，另有 [MyMemory](https://mymemory.translated.net/) 辅助翻译。
- [Tatoeba](https://tatoeba.org/) 提供在线例句，按句显示署名与链接，使用 [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/)。
- [ConceptNet](https://conceptnet.io/) 和 [法语维基百科](https://fr.wikipedia.org/) 用于知识联想。相关开放词典与知识数据按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 使用。
- [GDELT](https://www.gdeltproject.org/) 用于查找法语新闻，另有 Google 新闻搜索入口。

## 修改源码（可选）

压缩包中的 src 目录包含词库、插画、界面和联网查询源码。用 Node.js 22 或更新版本，在项目根目录运行以下命令即可重新生成单文件网站。

```sh
npm install
npm run build
```

部署时只需更新生成的 HTML。源码中不含个人学习记录、账户凭据或后台数据库。第三方前端组件的许可证已附在 HTML 内。
