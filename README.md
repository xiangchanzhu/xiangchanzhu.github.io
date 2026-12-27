# Xiangchan Zhu · 朱湘禅

[English](https://xiangchanzhu.github.io/) · [中文](https://xiangchanzhu.github.io/zh.html)

中国科学院数学与系统科学研究院应用数学研究所朱湘禅研究员的个人学术主页。GitHub Pages 从 `main` 分支根目录发布，两个语言版本均可直接用浏览器打开。

## 更新主页

1. 在 `publications.json` 中维护论文。所有论文按年份倒序显示，同一年份内沿用文件中的顺序。请按论文署名顺序填写包括 Xiangchan Zhu 在内的完整作者名单，姓名间用英文逗号分隔。生成页面时自动仅列合作者。年份使用数字，`arxiv` 和 `doi` 仅填写编号，没有时留空字符串。
2. 论文的 `status` 可填 `preprint` 或 `published`，用于显示预印本说明或期刊信息。研究项目、研讨会、个人履历、编委任职和中英文文案在 `scripts/build.mjs` 中。
3. 在根目录运行 `node scripts/build.mjs` 重新生成 `index.html` 和 `zh.html`。只需 Node.js，无需安装依赖。
4. 打开两个页面核对结果，提交修改和生成的文件，推送至 `main`。

布局和交互分别在 `assets/site.css` 与 `assets/site.js`。站内检索在浏览器本地完成。关闭 JavaScript 后仍能阅读完整论文列表。

## 墨青山岚 · 水镜

中英文页首共用 [山水背景](assets/ink-lake.webp)。山脊由一段段布朗桥连接而成。湖面的波纹取自一维随机热方程的数值模拟，模拟结果用来调节山影的位置和水面反光的亮度。

日常更新可直接使用仓库中的图片。仅在需要重新绘制背景时，安装 `sharp` 后运行 `node scripts/ink-lake.cjs`，即可生成新的 `assets/ink-lake.webp`。

## 资料来源

- [数学院个人主页](http://homepage.amss.ac.cn/research/homePage/97bae54f3b944ea2a59439c2698a070a/myHomePage.html)提供照片、教育与工作经历、研究方向和论文目录。
- [数学院英文教师名录](https://english.amss.cas.cn/people/faculty/)和[国科大导师主页](https://people.ucas.ac.cn/~0066827)提供职称和联系方式。
- 论文链接对应 arXiv 和出版方的 DOI，出版年优先采用卷期年份。
- [Humanize Anderson](https://github.com/Humanize-Math/Humanize-Anderson) 提供四维椭圆型 Anderson 模型的论文初稿与 Lean 4 形式化证明。
- [随机分析线上研讨会](https://math.bit.edu.cn/en/Research/Seminars/5c36b861c2724cb49e55e3f7db3f7902.htm)由北京理工大学数学与统计学院发布。
- 页面布局参考 [Rongchan Zhu 的学术主页](https://rongchanzhu.github.io/)。
