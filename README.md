# 💣 扫雷 - Minesweeper

一个使用 HTML5、CSS3 和原生 JavaScript 实现的现代化扫雷游戏。

![Minesweeper](https://img.shields.io/badge/Game-Minesweeper-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## 🎮 在线试玩

直接访问：https://kazura222.github.io/minesweeper/

或下载后本地打开 `index.html` 即可游玩。

## ✨ 特性

- 🎨 **现代化 UI 设计** - 渐变背景、圆角卡片、流畅动画
- 📱 **响应式布局** - 适配桌面和移动设备
- 🎯 **三档难度**
  - 初级：9×9 格子，10 颗雷
  - 中级：16×16 格子，40 颗雷
  - 高级：16×30 格子，99 颗雷
- 🖱️ **完整操作支持**
  - 左键单击揭开格子
  - 右键单击标记/取消标记
  - 双击快速揭开周围格子
- ⏱️ **实时计时** - 从第一次点击开始计时
- 🚩 **雷数显示** - 实时显示剩余待标记雷数
- 🎉 **游戏结束弹窗** - 胜利/失败动画提示

## 🚀 快速开始

### 本地运行

```bash
# 克隆仓库
git clone https://github.com/kazura222/minesweeper.git

# 进入目录
cd minesweeper

# 用浏览器打开
open index.html
```

或者直接双击 `index.html` 文件。

## 📁 项目结构

```
minesweeper/
├── index.html      # 主页面
├── style.css       # 样式文件
├── script.js       # 游戏逻辑
└── README.md       # 说明文档
```

## 🎯 游戏规则

1. **揭开格子**：左键点击格子，如果是雷则游戏结束
2. **标记雷**：右键点击格子插旗，表示你认为是雷
3. **数字含义**：格子上的数字表示周围 8 格中雷的数量
4. **快速揭开**：双击已揭开的数字格子，如果周围标记数等于该数字，则自动揭开剩余格子
5. **胜利条件**：揭开所有非雷格子即可获胜

## 🔧 技术栈

- **HTML5** - 语义化结构
- **CSS3** - Grid 布局、渐变、动画、响应式设计
- **JavaScript (ES6+)** - 面向对象编程、事件处理

## 📄 开源协议

MIT License

---

Made with ❤️ by kazura222
