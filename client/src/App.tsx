import { useState } from 'react';
import UploadZone from './components/UploadZone';
import PipelineProgress from './components/PipelineProgress';
import StoryboardGrid from './components/StoryboardGrid';
import ResultPanel from './components/ResultPanel';

export interface PipelineResult {
  jobId: string;
  title: { title: string; alternatives: string[] };
  music: { genre: string; bpm: string; mood: string };
  analysis: {
    style: string;
    season: string;
    brightness: number;
    colorPalette: { hex: string; name: string }[];
    clothingItems: { type: string; description: string }[];
    dimensions: string;
  };
  storyboard: { grid: string; frames: StoryboardFrame[] };
  virtualHost: {
    name: string;
    style: string;
    voiceType: string;
    scenes: { scene: string; duration: string; content: string }[];
  };
  video: {
    url: string | null;
    duration?: string;
    frames?: number;
    size?: string;
    error?: string;
  };
  summary: {
    style: string;
    colorPalette: { hex: string; name: string }[];
    clothingItems: { type: string; description: string }[];
  };
}

export interface StoryboardFrame {
  id: string;
  row: number;
  col: number;
  name: string;
  desc: string;
  thumbnail: string | null;
}

type PipelineStep = 'upload' | 'analyzing' | 'generating' | 'done' | 'error';

export default function App() {
  const [step, setStep] = useState<PipelineStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (uploadedFile: File) => {
    setFile(uploadedFile);
    setError(null);

    // Step 1: Upload & start pipeline
    setStep('analyzing');
    const formData = new FormData();
    formData.append('image', uploadedFile);

    try {
      const res = await fetch('/api/pipeline/run', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || '处理失败');
      }

      setStep('generating');
      // Simulate processing delay for visual effect
      await new Promise(r => setTimeout(r, 1500));

      const data = await res.json();
      setResult(data.data);
      setStep('done');
    } catch (e: any) {
      setError(e.message || '处理出错');
      setStep('error');
    }
  };

  const handleReset = () => {
    setStep('upload');
    setFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">👗</span>
            <div>
              <h1 className="text-xl font-bold text-gray-800">穿搭 Vlog AI 创作平台</h1>
              <p className="text-xs text-gray-500">今日穿搭分享 · SOP 工作流</p>
            </div>
          </div>
          {step !== 'upload' && (
            <button
              onClick={handleReset}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              重新开始
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Upload Section */}
        {(step === 'upload' || step === 'error') && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">开始创作你的穿搭 Vlog</h2>
              <p className="text-gray-500">上传穿搭照片或视频，AI 自动生成完整 Vlog 内容</p>
            </div>
            <UploadZone onUpload={handleUpload} isLoading={false} />
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Processing Pipeline */}
        {(step === 'analyzing' || step === 'generating') && (
          <div className="max-w-3xl mx-auto">
            <PipelineProgress step={step} />
          </div>
        )}

        {/* Result */}
        {step === 'done' && result && (
          <div className="space-y-8">
            {/* Title & Style Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{result.title.title}</h2>
                  <p className="text-gray-500 mt-1">识别风格：{result.analysis.style} · {result.analysis.season}季</p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  处理完成
                </span>
              </div>

              {/* Color Palette */}
              <div className="flex gap-3 items-center">
                <span className="text-sm text-gray-500">配色方案：</span>
                {result.analysis.colorPalette.map((c, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div
                      className="w-6 h-6 rounded-full border border-gray-200"
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                    <span className="text-xs text-gray-400">{c.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 4x4 Storyboard */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">📸 4×4 分镜图</h3>
              <StoryboardGrid frames={result.storyboard.frames} />
            </div>

            {/* Video Player */}
            {result.video?.url && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">🎬 生成的 Vlog 视频</h3>
                <video
                  controls
                  className="w-full max-w-2xl mx-auto rounded-xl"
                  src={result.video.url}
                >
                  您的浏览器不支持视频播放
                </video>
                <div className="flex gap-6 mt-4 text-sm text-gray-500 justify-center">
                  <span>时长：{result.video.duration}</span>
                  <span>分镜数：{result.video.frames}</span>
                  <span>大小：{result.video.size}</span>
                </div>
              </div>
            )}
            {result.video?.error && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-yellow-700 text-sm">
                视频生成提示：{result.video.error}
              </div>
            )}

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ResultPanel title="🎵 背景音乐" items={[
                { label: '风格', value: result.music.genre },
                { label: 'BPM', value: result.music.bpm },
                { label: '情绪基调', value: result.music.mood }
              ]} />
              <ResultPanel title="🤖 AI 虚拟人" items={[
                { label: '角色', value: result.virtualHost.name },
                { label: '风格', value: result.virtualHost.style },
                { label: '音色', value: result.virtualHost.voiceType }
              ]} />
            </div>

            {/* Virtual Host Script */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">📋 虚拟人脚本</h3>
              <div className="space-y-3">
                {result.virtualHost.scenes.map((scene, i) => (
                  <div key={i} className="flex items-start gap-4 p-3 bg-gray-50 rounded-xl">
                    <span className="px-2.5 py-1 bg-primary-100 text-primary-700 rounded-lg text-xs font-medium whitespace-nowrap">
                      {scene.scene}
                    </span>
                    <span className="text-xs text-gray-400 whitespace-nowrap">{scene.duration}</span>
                    <p className="text-sm text-gray-700">{scene.content}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Alternative Titles */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3">📌 备选标题</h3>
              <div className="space-y-2">
                {result.title.alternatives.map((t, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-xl text-sm text-gray-600">
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
