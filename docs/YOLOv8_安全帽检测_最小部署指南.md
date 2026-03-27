# 🛠️ YOLOv8 安全帽检测 —— 最小部署指南（仅需 2 个文件）

> ✅ 目标：在 **UniApp / 小程序 / Web 前端** 中调用安全帽检测功能  
> ✅ 核心原则：**模型推理在后端，前端只负责上传与展示**  
> ✅ 最小依赖：**仅需 2 个文件即可部署服务**

> 💬 重要说明：若仅用于 UniApp 调用，只需 `app.py` + `best.pt` 两个文件。

---

## ✅ 你真正需要的文件（仅 2 个）

| 文件 | 说明 |
|------|------|
| `best.pt` | 预训练的 YOLOv8 安全帽检测模型（类别通常为 `head` / `helmet`）|
| `app.py` | Python Web 服务（Flask），接收图片、调用模型、返回检测结果 |

> 🚫 **不需要以下文件**（它们仅用于本地测试，非服务必需）：
> - `test.jpg`
> - `detect_helmet.py`
> - 任何 Markdown 或文档（除非你想留着复习）

---

## 📁 最小项目结构

```
helmet_api/
├── best.pt
└── app.py
```

> 💡 两个文件必须在同一目录，因为 `app.py` 会直接加载 `best.pt`。

---

## 🧪 后端服务代码：`app.py`

```python
# app.py
from flask import Flask, request, jsonify, send_file
from ultralytics import YOLO
import cv2
import numpy as np

app = Flask(__name__)
model = YOLO('best.pt')  # 自动从当前目录加载

@app.route('/detect', methods=['POST'])
def detect():
    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files['image']
    img_bytes = file.read()
    nparr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # YOLO 推理
    results = model(img)
    result = results[0]
    annotated_img = result.plot()
    cv2.imwrite("output.jpg", annotated_img)

    # 构建检测结果 JSON
    detections = []
    for box in result.boxes:
        cls = int(box.cls.item())
        conf = float(box.conf.item())
        xyxy = [round(x, 1) for x in box.xyxy[0].tolist()]
        detections.append({
            "class": model.names[cls],      # 'head' 或 'helmet'
            "confidence": round(conf, 2),
            "bbox": xyxy                    # [x1, y1, x2, y2]
        })

    return jsonify({
        "detections": detections,
        "image_url": "/result"  # 前端可请求此路径获取带框图片
    })

@app.route('/result')
def get_result():
    return send_file("output.jpg", mimetype='image/jpeg')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

---

## ▶️ 部署步骤

### 1. 准备环境（推荐 Conda 虚拟环境）
```bash
conda create -n helmet_api python=3.9 -y
conda activate helmet_api
```

### 2. 安装依赖
```bash
pip install flask ultralytics opencv-python numpy
```

### 3. 启动服务
```bash
python app.py
```
> 服务地址：`http://localhost:5000`  
> 部署到服务器后，替换为公网 IP 或域名

---

## 📱 前端调用（UniApp 思路）

前端只需：
1. 调用 `uni.chooseImage()` 获取图片
2. 用 `uni.uploadFile()` 上传到 `http://your-server:5000/detect`
3. 解析返回的 `detections` 列表
4. （可选）加载 `http://your-server:5000/result` 显示标注图

> 🔒 注意：微信小程序需配置 **request 合法域名**，且必须为 **HTTPS**

---

# 📦（附录）来自《完整实战指南》的补充内容

> 下面内容来自你上传的《Yolo安全帽检测_极简实战指南.md》，补充了**本地快速验证**、**前端页面示例**、**部署与调试建议**与**关键注意事项**，方便在最小部署之外进行扩展。

## 📁 本地快速检测（3 文件）

所需文件：`best.pt`、`test.jpg|test.mp4`、`detect_helmet.py`

```python
# detect_helmet.py
from ultralytics import YOLO
import cv2

# 加载预训练的安全帽检测模型
model = YOLO('hemletYoloV8_100epochs.pt')  # 确保 best.pt 在当前目录

# ========== 修改这里：选择你的测试文件 ==========
input_path = 'test.png'  # 可改为 'test.mp4' 或其他路径

# 类别说明（该模型训练时定义的）：
# 0 -> 'head'（未戴安全帽）
# 1 -> 'helmet'（已戴安全帽）

# 判断输入是图片还是视频
if input_path.lower().endswith(('.jpg', '.jpeg', '.png')):
    # 处理单张图片
    results = model(input_path)
    for result in results:
        annotated_img = result.plot()  # 在图上画检测框
        cv2.imshow("Safety Helmet Detection", annotated_img)
        cv2.waitKey(0)
    cv2.destroyAllWindows()

elif input_path.lower().endswith(('.mp4', '.avi', '.mov', '.mkv')):
    # 处理视频
    cap = cv2.VideoCapture(input_path)
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        results = model(frame)
        annotated_frame = results[0].plot()
        cv2.imshow("Safety Helmet Detection", annotated_frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):  # 按 q 退出
            break
    cap.release()
    cv2.destroyAllWindows()

else:
    print("❌ 请提供有效的图片（.jpg/.png）或视频（.mp4/.avi）文件")
```

---

## 🖼️ UniApp 前端页面示例（Vue）

```vue
<template>
  <view class="container">
    <button @click="chooseImage">选择图片检测安全帽</button>
    <image :src="resultImage" mode="widthFix" v-if="resultImage" />
    <view v-for="(item, index) in detections" :key="index" class="result-item">
      {{ item.class === 'helmet' ? '✅ 已佩戴' : '⚠️ 未佩戴' }}（置信度: {{ item.confidence }}）
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      resultImage: '',
      detections: []
    }
  },
  methods: {
    async chooseImage() {
      const res = await uni.chooseImage({ count: 1 });
      const tempFilePath = res.tempFilePaths[0];

      uni.uploadFile({
        url: 'http://你的服务器IP:5000/detect',
        filePath: tempFilePath,
        name: 'image',
        success: (uploadRes) => {
          const data = JSON.parse(uploadRes.data);
          this.detections = data.detections;
          this.resultImage = 'http://你的服务器IP:5000/result';
        },
        fail: (err) => {
          uni.showToast({ title: '请求失败', icon: 'none' });
          console.error(err);
        }
      });
    }
  }
}
</script>

<style>
.container { padding: 20rpx; }
.result-item { margin-top: 10rpx; font-size: 28rpx; }
</style>
```

---

## 🚀 部署与调试建议

| 场景 | 方案 |
|------|------|
| **本地联调** | 使用 ngrok 暴露本地：`ngrok http 5000` → 得到临时 HTTPS |
| **微信小程序** | 在平台后台配置 request 合法域名（HTTPS） |
| **正式上线** | 部署到云服务器（ECS/EC2 等）+ 反向代理（Nginx） + SSL |

---

## 🔍 关键注意事项

1. **模型一致性**：本地和后端使用同一份 `best.pt`  
2. **跨域**：开发时可用 `flask-cors` 处理 CORS  
3. **性能**：可选 `YOLOv8n`（Nano）以提升吞吐；视频检测建议传关键帧  
4. **判定逻辑**：若检测到 `head` 且无重叠 `helmet` → 视为未佩戴；更严谨可结合关键点定位头部

---

## 🧾 总结

| 能力 | 实现方式 |
|------|--------|
| **最小可用服务** | `best.pt` + `app.py` |
| **本地快速验证** | `detect_helmet.py` + 本地三件套 |
| **前端集成** | 前端上传 → 后端推理 → JSON + 标注图回显 |
| **扩展性** | 可迁移到 Web/小程序/App，多端统一

---

> 📌 建议将本文件命名为 **`YOLOv8_安全帽检测_最小部署指南.md`** 并放入项目根目录或文档库，作为部署标准参考。
