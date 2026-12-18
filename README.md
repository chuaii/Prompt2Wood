# Prompt2Wood · 宠物家具设计台

在浏览器中调整家具尺寸、查看板件和播放拼装动画。三维预览、单板图、用料估算与 CSV 使用同一套毫米制几何数据。木纹和光照由 Canvas 2D 在本地绘制，日常操作无需 API Key。

## 快速体验

使用 Node.js 24，安装依赖后运行开发服务。

```sh
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000)。运行 `npm run preview:offline` 可生成独立文件 `out/Prompt2Wood.html`，用浏览器直接打开即可操作。离线版不提供 AI 生图。构建产物不纳入 Git。

## 操作

1. 选择猫咪或狗狗，再选择半封闭屋、开放床、爬架、隧道或阶梯。切换宠物和款式会载入对应的预设尺寸。
2. 输入宽、深、高，选择板厚和木材。尺寸单位为 mm。输入框支持方向键微调，按住 Shift 每次调整 10 mm。
3. 拖动模型旋转，滚轮或按钮缩放。点模型或右侧清单选择板件。使用「单板图」查看正投影、板厚与开孔，左右切换板件。
4. 「分解图」退回起点。「播放拼装」从分解状态开始或从暂停位置继续。拖动进度条、逐步前进或后退，点击倍速按钮切换 0.5、1、1.5 和 2 倍速。
5. 「导出清单」生成带 UTF-8 BOM 的 CSV，每行一块板。板面横向、纵向对应单板图。开孔左距和上距从图中左上角量到开孔包围框的左边和上边，R 表示圆弧半径。

毛坯面积未扣除开孔，也未计锯缝、损耗及排版。拼装只演示板件位置和顺序，尚未校核承重、抗倾覆、连接件、公差和宠物适配性。制作前需独立复核。

## AI 效果图

在项目根目录的 `.env.local` 中设置 `GEMINI_API_KEY`，重启服务。可选环境变量 `GEMINI_IMAGE_MODEL` 默认取 `gemini-nano-banana-3`。请勿提交密钥。

只有点击「生成效果图」才会向服务端提交无尺寸线的本地成品预览、设计参数和补充要求。服务端调用 [Gemini Interactions API](https://ai.google.dev/gemini-api/docs/image-generation)，可能产生费用。附加结构仅用于效果图，不改变板件或清单。对外部署前应配置访问控制和用量限制。

## 代码与验证

- `src/lib/furniture.ts` 定义款式、板件、开孔、拼装位置和 CSV。
- `src/lib/renderer.ts` 进行正交投影、遮挡排序、选取和标注，`src/lib/grain.ts` 缓存程序化木纹。
- `src/components/Stage.tsx` 管理相机和视图，`src/app/page.tsx` 管理设计和播放状态。
- `src/app/api/generate-pet-furniture/route.ts` 校验参数，`src/lib/gemini.ts` 负责生图请求。
- `npm test` 检查预设和极限尺寸下的板件包围盒、开孔、拼装路径采样和导出数据。
- `npm run build` 构建生产版，`npm start` 启动服务。

## 开源协议

MIT
