import { useState, useRef } from 'react';

interface Props {
  onUpload: (file: File) => void;
  isLoading: boolean;
}

export default function UploadZone({ onUpload, isLoading }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      alert('请上传图片或视频文件');
      return;
    }
    onUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer
        ${dragOver ? 'border-primary-400 bg-primary-50' : 'border-gray-300 hover:border-primary-300 bg-white'}`}
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
      <div className="text-5xl mb-4">{dragOver ? '📸' : '🖼️'}</div>
      <p className="text-lg font-medium text-gray-700 mb-2">
        {dragOver ? '放开上传' : '拖拽图片或视频到这里'}
      </p>
      <p className="text-sm text-gray-400">或点击选择文件 · 支持 JPG / PNG / MP4</p>
      <div className="mt-6 flex justify-center gap-8 text-xs text-gray-400">
        <span>📸 风格识别</span>
        <span>🤖 AI 虚拟人</span>
        <span>🎬 4×4 分镜</span>
      </div>
    </div>
  );
}
