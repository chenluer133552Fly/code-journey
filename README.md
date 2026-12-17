# 鲸跃星河

[手机流畅播放](https://chenluer133552fly.github.io/code-journey/m/) · [电脑高清播放](https://chenluer133552fly.github.io/code-journey/)

30 秒的 3:4 竖屏短片。每秒 30 帧，导出为 1080 × 1440 的 H.264 MP4，带 48 kHz 双声道配乐。

鲸从珊瑚礁上方出发，穿过鱼群，迎着阳光跃出海面，带着星尘游向银河中心。所有画面均由程序生成。随包附有合成音轨和生成音轨的源码。

成片在深海上潜和出水后加入了贴近鲸眼、胸鳍与尾鳍的近景，穿越银河时镜头会跟进旋臂内部。`make_excerpt.py` 会从成片剪出 16.5–30 秒的「穿越银河」独立片段。

## 重新渲染

推荐 Python 3.12 和支持离屏 OpenGL 3.3 的显卡。在下载的源码目录运行以下命令。

    python -m pip install --target .renderlib -r requirements.txt
    python film.py --preview
    python film.py
    python make_excerpt.py

第二条命令生成 frames/board.jpg 关键帧预览，第三条命令生成或更新同目录下的 鲸跃星河.mp4。FFmpeg 由 imageio-ffmpeg 提供。默认以 1440 × 1920 计算，每帧采样两次，出水时采样四次。可用 python film.py --width 1080 降低显存需求。

项目需要 Python 3.12。若使用其他解释器，可先把兼容依赖安装到独立目录，再设置 `RENDERLIB` 环境变量指向该目录。

## 修改画面和配乐

- film.py 中的 KEYS 控制鲸的位置、大小、俯仰、翻滚和偏航。wakes 函数计算尾鳍和胸鳍尖端的轨迹。
- whale.vert 和 whale.frag 定义鲸的形体、摆动、皮肤、喉腹褶纹和反光。
- common.glsl、quad.vert、world.frag 负责波浪、深海光束、星云与星系。
- particles.vert、particles.frag 生成鱼群、浮游微粒、气泡、飞沫和星尘尾迹。
- finish.frag 处理泛光、水面折射和颜色。
- score.js 用 Node.js 合成配乐。在本目录运行 node score.js 可重新生成 score.wav。
- reef.py 生成远近两层珊瑚礁和海草。运行 python check.py 可解码检查成片，并提取封面和关键帧。


## 分享短片

完成渲染后依次运行以下命令。

    python make_web.py
    python mobile_web.py
    python frames/package_site.py

将 whale-site 目录中的文件及 m 子目录发布到 GitHub Pages 根目录。手机入口 /m/ 默认加载流畅版，高清版可在播放前选择。网页源文件位于 templates 目录。仓库的 main 分支保存制作源码和网页，gh-pages 分支用于发布。
