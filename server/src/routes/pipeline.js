import { Router } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { runPipeline } from '../services/pipeline.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function pipelineRouter(upload) {
  const router = Router();

  // POST /api/pipeline/run — 运行完整 pipeline
  router.post('/run', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: '请上传图片或视频' });
      }

      const filePath = req.file.path;
      const fileName = req.file.filename;

      // 异步启动 pipeline，返回 jobId
      const result = await runPipeline(filePath, fileName);

      res.json({
        success: true,
        data: result
      });
    } catch (err) {
      console.error('Pipeline error:', err);
      res.status(500).json({ error: err.message || '处理失败' });
    }
  });

  // GET /api/pipeline/status/:jobId — 查询进度（预留）
  router.get('/status/:jobId', (req, res) => {
    res.json({ jobId: req.params.jobId, status: 'completed' });
  });

  return router;
}
