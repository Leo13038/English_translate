# AI English Listening & Speaking MVP

一个本地可运行的英语听力与口语练习 Web App（Next.js + TypeScript + Tailwind）。

## 功能概览

- 支持输入视频链接：YouTube / Bilibili / 抖音
- 支持上传本地文件：`mp3` `wav` `m4a` `mp4` `mov`
- 服务端调用 `yt-dlp` 下载音频
- 服务端调用 `ffmpeg` 统一提取音轨并转为 `wav`
- 服务端调用 `Whisper` 转写英文字幕
- 生成统一 transcript JSON 结构（含时间戳、词汇、短语、讲解占位）
- 学习页：全文展示、搜索、中英切换、单句播放、收藏
- 跟读页：单句训练、上一句/下一句、单句循环、慢速、自动连播、自动暂停
- 收藏页：基于 `localStorage`
- 导出：`txt` `srt` `json`

## 技术栈

- Next.js 14 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- Node.js Route Handlers

## 1. 环境准备

### 1) Node.js

建议 Node.js `>= 18.18`。

### 2) Python + Whisper

安装 Python 3.9+ 后执行：

```bash
pip install -U openai-whisper
```

安装后确保命令行可用：

```bash
whisper --help
```

如果你希望用自定义命令，可在 `.env.local` 中设置 `WHISPER_COMMAND`。

### 3) ffmpeg

- Windows: `choco install ffmpeg` 或官网下载并加入 `PATH`
- macOS: `brew install ffmpeg`
- Linux: `sudo apt install ffmpeg`

验证：

```bash
ffmpeg -version
```

### 4) yt-dlp

- Python 方式：

```bash
pip install -U yt-dlp
```

验证：

```bash
yt-dlp --version
```

## 2. 安装与启动

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开：`http://localhost:3000`

## 3. 配置项

`.env.local` 示例：

```env
WHISPER_COMMAND=
WHISPER_MODEL=base
MAX_UPLOAD_MB=300
```

- `WHISPER_COMMAND`：默认用 `whisper`，可改为自定义命令
- `WHISPER_MODEL`：如 `base` / `small` / `medium`
- `MAX_UPLOAD_MB`：上传大小限制

## 4. API

### `POST /api/process-url`

请求：

```json
{
  "url": "https://www.youtube.com/watch?v=..."
}
```

返回：

```json
{
  "transcript": { "id": "...", "segments": [] },
  "logs": ["正在识别平台", "正在下载音频"]
}
```

### `POST /api/process-file`

- `multipart/form-data`
- 字段名：`file`

### `GET /api/transcript/:id`

读取处理后的 transcript。

### `GET /api/export?id=<id>&format=txt|srt|json`

导出 transcript 文件。

## 5. transcript 数据结构

核心结构在 `types/transcript.ts`：

- `sourceType`
- `sourceUrl`
- `title`
- `language`
- `mediaUrl`
- `segments[]`
  - `id`
  - `start`
  - `end`
  - `text`
  - `translation`
  - `vocabulary[]`
  - `phrases[]`
  - `notes`

## 6. 错误处理

已覆盖：

- 非法链接
- 不支持平台
- 上传格式不支持
- 文件过大
- `yt-dlp` / `ffmpeg` / `whisper` 缺失或执行失败
- 转写无结果

所有错误会返回可读信息，而不是仅技术栈错误。

## 7. 目录结构

```text
app/
  api/
  favorites/
  learn/[id]/
  shadow/[id]/[index]/
components/
lib/
  processors/
types/
data/
public/media/
```

## 8. 部署说明（MVP）

该项目依赖本机命令行工具（`yt-dlp` / `ffmpeg` / `whisper`），建议优先本地部署。

如果部署到服务器：

1. 安装上述系统依赖并放到 PATH
2. 设置环境变量
3. 持久化 `data/transcripts` 与 `public/media`

## 9. 后续扩展建议

- 将 `enrichTranscriptSegments` 替换为真实翻译与讲解 API
- 增加后台任务队列与流式进度
- 增加用户系统与数据库
- 支持句子级录音评分（ASR 对齐）
