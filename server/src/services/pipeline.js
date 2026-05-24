import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { spawn } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../../../uploads');

// ESM 兼容方式获取 ffmpeg-static 路径
let ffmpegPath = 'ffmpeg';
try {
  const _require = createRequire(import.meta.url);
  ffmpegPath = _require('ffmpeg-static');
} catch {}

/**
 * 运行完整 AI 穿搭 Vlog 创作 pipeline
 */
export async function runPipeline(filePath, fileName) {
  const jobId = fileName.replace(/\.[^.]+$/, '');

  // Step 1: 分析图片
  const analysis = await analyzeImage(filePath);

  // Step 2: 生成标题
  const title = generateTitle(analysis);

  // Step 3: 生成背景音乐推荐
  const music = generateMusicSuggestion(analysis);

  // Step 4: 生成 4x4 分镜图（智能区域裁剪）
  const storyboard = await generateStoryboard(filePath, jobId);

  // Step 5: 生成虚拟人描述
  const virtualHost = generateVirtualHost(analysis);

  // Step 6: 合成视频
  const video = await generateVideo(storyboard.frames, title.title, jobId);

  return {
    jobId,
    title,
    music,
    analysis,
    storyboard,
    virtualHost,
    video,
    summary: {
      style: analysis.style,
      colorPalette: analysis.colorPalette,
      clothingItems: analysis.clothingItems
    }
  };
}

/**
 * 图像分析（Sharp 像素分析 + 模拟 AI 识别）
 */
async function analyzeImage(filePath) {
  const img = sharp(filePath);
  const meta = await img.metadata();
  const { data, info } = await img.resize(100, 100, { fit: 'cover' }).raw().toBuffer({ resolveWithObject: true });

  // 提取主要颜色
  const colorMap = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const key = `${Math.floor(r / 64)},${Math.floor(g / 64)},${Math.floor(b / 64)}`;
    colorMap.set(key, (colorMap.get(key) || 0) + 1);
  }

  const sorted = [...colorMap.entries()].sort((a, b) => b[1] - a[1]);
  const palette = sorted.slice(0, 5).map(([key]) => {
    const [r, g, b] = key.split(',').map(Number);
    const vr = r * 64 + 32, vg = g * 64 + 32, vb = b * 64 + 32;
    const hex = '#' + [vr, vg, vb].map(c => c.toString(16).padStart(2, '0')).join('');
    return { hex, name: colorName(vr, vg, vb) };
  });

  // 计算平均亮度判断风格
  let totalBrightness = 0;
  for (let i = 0; i < data.length; i += 4) {
    totalBrightness += (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
  }
  const avgBrightness = totalBrightness / (data.length / 4);

  const style = avgBrightness > 180 ? '清新明亮' :
                avgBrightness > 130 ? '日常休闲' :
                avgBrightness > 80  ? '成熟稳重' : '暗黑酷飒';

  const seasons = ['春', '夏', '秋', '冬'];
  const season = seasons[Math.floor(Math.random() * 4)];

  return {
    style,
    season,
    brightness: Math.round(avgBrightness / 2.55),
    colorPalette: palette,
    clothingItems: [
      { type: '上装', description: `${season}季${style}风格上装` },
      { type: '下装', description: `${season}季搭配${style}风格下装` },
      { type: '配饰', description: '精选搭配配饰' }
    ],
    dimensions: `${meta.width}x${meta.height}`
  };
}

function colorName(r, g, b) {
  if (r > 200 && g > 200 && b > 200) return '白色';
  if (r < 50 && g < 50 && b < 50) return '黑色';
  if (r > 200 && g < 100 && b < 100) return '红色';
  if (r > 150 && g < 80 && b > 150) return '紫色';
  if (r < 100 && g > 150 && b < 100) return '绿色';
  if (r > 200 && g > 150 && b < 80) return '橙色';
  if (r > 200 && g > 200 && b < 100) return '黄色';
  if (r < 100 && g < 100 && b > 180) return '蓝色';
  if (r > 150 && g > 100 && b < 100) return '棕色';
  return '灰色';
}

function generateTitle(analysis) {
  const titles = [
    `${analysis.season}季${analysis.style}穿搭分享 | 日常vlog`,
    `今天穿什么？${analysis.style}风穿搭灵感`,
    `${analysis.season}日穿搭 | ${analysis.style}风格全记录`,
    `穿搭vlog | 我的${analysis.style}风搭配日常`,
  ];
  return {
    title: titles[Math.floor(Math.random() * titles.length)],
    alternatives: titles.filter((_, i) => i > 0)
  };
}

function generateMusicSuggestion(analysis) {
  const suggestions = {
    '清新明亮': { genre: '轻快流行', bpm: '120-130', mood: '愉悦' },
    '日常休闲': { genre: 'R&B / Lo-fi', bpm: '90-110', mood: '轻松' },
    '成熟稳重': { genre: '爵士 / 灵魂乐', bpm: '70-90', mood: '优雅' },
    '暗黑酷飒': { genre: 'Hip-hop / Electronic', bpm: '130-150', mood: '酷炫' }
  };
  return suggestions[analysis.style] || suggestions['日常休闲'];
}

/**
 * 智能 4×4 分镜图生成
 * 根据穿搭照片特点，按区域裁剪出有意义的镜头
 *
 * 分镜设计：
 * Row 0 - 整体：全身站姿、侧面、动态、坐姿
 * Row 1 - 上装：上身、领口、袖口、肩背
 * Row 2 - 下装：腰线、面料、裤型、裤脚
 * Row 3 - 配饰：耳饰、项链、包包、其它配饰
 */
async function generateStoryboard(filePath, jobId) {
  const meta = await sharp(filePath).metadata();
  const w = meta.width, h = meta.height;

  // 分镜定义：{ name, desc, region: { left%, top%, width%, height% } }
  // 区域是相对于原图的百分比，适配任何尺寸
  const scenes = [
    // Row 0 - 整体
    { name: '站姿正面',  desc: '全身站姿正面展示',        region: { l: 0, t: 0,   w: 100, h: 100 } },
    { name: '侧面比例',  desc: '侧身展示整体比例',         region: { l: 10, t: 0,  w: 80,  h: 100 } },
    { name: '走路动态',  desc: '动态行走抓拍效果',         region: { l: 0, t: 5,  w: 100, h: 95  } },
    { name: '坐姿造型',  desc: '休闲坐姿整体展示',         region: { l: 5, t: 0,  w: 90,  h: 100 } },
    // Row 1 - 上装
    { name: '上身正面',  desc: '上装正面版型细节',         region: { l: 5,  t: 0,  w: 90,  h: 50 } },
    { name: '领口版型',  desc: '领口设计特写',             region: { l: 15, t: 0,  w: 70,  h: 30 } },
    { name: '袖口细节',  desc: '袖口版型与细节',           region: { l: 0,  t: 5,  w: 35,  h: 40 } },
    { name: '肩背线条',  desc: '肩背部轮廓线条',           region: { l: 10, t: 0,  w: 80,  h: 40 } },
    // Row 2 - 下装
    { name: '腰线比例',  desc: '腰部线条与比例',           region: { l: 5,  t: 35, w: 90,  h: 30 } },
    { name: '面料质感',  desc: '面料细节与质感特写',       region: { l: 20, t: 30, w: 60,  h: 40 } },
    { name: '裤型展示',  desc: '下装整体版型',             region: { l: 0,  t: 40, w: 100, h: 50 } },
    { name: '裤脚细节',  desc: '裤脚/裙摆设计特写',       region: { l: 10, t: 65, w: 80,  h: 35 } },
    // Row 3 - 配饰
    { name: '耳饰特写',  desc: '耳饰搭配细节',             region: { l: 30, t: 2,  w: 40,  h: 20 } },
    { name: '项链特写',  desc: '项链搭配展示',             region: { l: 20, t: 5,  w: 60,  h: 28 } },
    { name: '包包特写',  desc: '包包搭配特写',             region: { l: 0,  t: 45, w: 45,  h: 40 } },
    { name: '配饰组合',  desc: '精选配饰细节展示',         region: { l: 55, t: 70, w: 45,  h: 30 } },
  ];

  const thumbSize = 300;
  const frames = [];

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const filename = `${jobId}_frame_${i}.jpg`;
    const outputPath = path.join(uploadsDir, filename);

    try {
      // 百分比区域转为实际像素
      const px = {
        left:   Math.round(w * scene.region.l / 100),
        top:    Math.round(h * scene.region.t / 100),
        width:  Math.round(w * scene.region.w / 100),
        height: Math.round(h * scene.region.h / 100)
      };

      // 确保不越界
      px.left   = Math.max(0, Math.min(px.left, w - 1));
      px.top    = Math.max(0, Math.min(px.top, h - 1));
      px.width  = Math.min(px.width, w - px.left);
      px.height = Math.min(px.height, h - px.top);

      await sharp(filePath)
        .extract(px)
        .resize(thumbSize, thumbSize, { fit: 'cover' })
        .jpeg({ quality: 85 })
        .toFile(outputPath);

      frames.push({
        id: `${i}`,
        row: Math.floor(i / 4),
        col: i % 4,
        name: scene.name,
        desc: scene.desc,
        thumbnail: `/uploads/${filename}`
      });
    } catch (e) {
      console.error(`Frame ${i} (${scene.name}) error:`, e.message);
      frames.push({
        id: `${i}`,
        row: Math.floor(i / 4),
        col: i % 4,
        name: scene.name,
        desc: scene.desc,
        thumbnail: null
      });
    }
  }

  return { grid: '4x4', frames };
}

function generateVirtualHost(analysis) {
  return {
    name: 'AI 穿搭主播',
    style: analysis.style,
    voiceType: '温柔自然',
    scenes: [
      { scene: '开场',   duration: '10s', content: '大家好，欢迎观看今日穿搭分享' },
      { scene: '整体展示', duration: '20s', content: `今天为大家带来一套${analysis.style}风格搭配` },
      { scene: '细节讲解', duration: '30s', content: '重点讲解上装面料与版型设计' },
      { scene: '配饰推荐', duration: '15s', content: '搭配精选配饰，提升整体造型感' },
      { scene: '结尾',   duration: '10s', content: '感谢观看，明天见~' }
    ]
  };
}

/**
 * 生成视频 — 将分镜图合成为带转场的 slideshow 视频
 */
async function generateVideo(frames, title, jobId) {
  const videoFilename = `${jobId}_vlog.mp4`;
  const videoPath = path.join(uploadsDir, videoFilename);

  // 过滤出有缩略图的 frame
  const validFrames = frames.filter(f => f.thumbnail);
  if (validFrames.length === 0) {
    return { url: null, error: '没有可用的分镜图' };
  }

  // 创建 ffmpeg concat 用的临时文件列表
  // 每张图显示 1.5 秒，分辨率 720p
  const frameDuration = 1.5;
  const listContent = validFrames.map(f => {
    const absPath = path.resolve(path.join(uploadsDir, path.basename(f.thumbnail)));
    return `file '${absPath.replace(/\\/g, '/')}'\nduration ${frameDuration}`;
  }).join('\n');

  // 最后一张需要 repeat 一下（ffmpeg concat 协议要求）
  const lastPath = path.resolve(path.join(uploadsDir, path.basename(validFrames[validFrames.length - 1].thumbnail)));
  const fullList = listContent + `\nfile '${lastPath.replace(/\\/g, '/')}'`;

  const listFilePath = path.join(uploadsDir, `${jobId}_filelist.txt`);
  fs.writeFileSync(listFilePath, fullList, 'utf-8');

  return new Promise((resolve) => {
    const args = [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', listFilePath,
      '-vf', 'fps=24,format=yuv420p',
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-pix_fmt', 'yuv420p',
      videoPath
    ];

    const proc = spawn(ffmpegPath, args);
    let stderr = '';

    proc.stderr.on('data', d => { stderr += d.toString(); });
    proc.on('close', (code) => {
      // 清理临时文件
      try { fs.unlinkSync(listFilePath); } catch {}

      if (code === 0 && fs.existsSync(videoPath)) {
        const size = fs.statSync(videoPath).size;
        console.log(`Video generated: ${videoFilename} (${(size / 1024 / 1024).toFixed(1)}MB)`);
        resolve({
          url: `/uploads/${videoFilename}`,
          duration: `${(validFrames.length * frameDuration).toFixed(0)}s`,
          frames: validFrames.length,
          size: `${(size / 1024 / 1024).toFixed(1)}MB`
        });
      } else {
        console.error('Video generation failed:', stderr.slice(-200));
        resolve({ url: null, error: '视频生成失败' });
      }
    });
    proc.on('error', (e) => {
      console.error('ffmpeg spawn error:', e.message);
      resolve({ url: null, error: `ffmpeg 不可用: ${e.message}` });
    });
  });
}
