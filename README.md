# FORM · 肩部跟练

[打开训练页](https://neomatay.github.io/shoulder-studio/)

3 个热身动作、5 个超级组，共 13 段循环演示。拖动模型切换视角，用进度条查看任意姿势。设备不支持 WebGL 2 时会改播预渲染的 MP4。进度仅保存在当前浏览器。

## 维护

GitHub Pages 从 main 分支根目录发布。修改动作名、肌群、关节与提示请编辑 plan.js。动作顺序对应 src/coach.js 中从 0 开始的动作编号和 assets 中从 1 开始的文件编号。动画为动作示意，不指定重量、次数或休息时间。

本地预览可在仓库根目录运行 `python3 -m http.server 8000`，打开 http://localhost:8000/ 。网页使用已打包的 coach.js，无需安装依赖。修改模型运动逻辑后重新打包并更新对应的备用视频和缩略图。

```sh
npm install --no-save --package-lock=false three@0.180.0 esbuild@0.28.2
npx esbuild src/coach.js --bundle --format=esm --minify --outfile=coach.js
```

## 资源与动作参考

- 人体几何和权重由 [MakeHuman 核心素材](https://github.com/makehumancommunity/makehuman) 改制，[CC0](https://www.makehumancommunity.org/about/license.html)。器械、关节运动与高亮为本项目制作。Three.js 的 MIT 许可见 THREE-LICENSE.txt。
- [绕头环绕](https://www.fitmetrics.ch/en/exercise/6733d70eabfb4-plate-halo)、[肩部训练](https://www.acefitness.org/resources/everyone/exercise-library/body-part/shoulders/)、[阿诺德推肩](https://www.strengthlog.com/arnold-press/)、[前平举](https://www.strengthlog.com/dumbbell-front-raise/)、[立式划船](https://www.strengthlog.com/barbell-upright-row/)、[反向飞鸟](https://www.strengthlog.com/reverse-dumbbell-flyes/)、[过顶伸展](https://www.strengthlog.com/dumbbell-standing-triceps-extension/)、[仰卧臂屈伸](https://www.strengthlog.com/barbell-lying-triceps-extension/)、[窄距俯卧撑](https://www.strengthlog.com/close-grip-push-up/)。
