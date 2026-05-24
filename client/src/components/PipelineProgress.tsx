interface Props {
  step: 'analyzing' | 'generating';
}

const steps = [
  { key: 'analyzing', label: 'AI 风格分析', desc: '分析穿搭风格、提取配色方案', icon: '🎨' },
  { key: 'generating', label: '内容生成中', desc: '生成标题、分镜图、配乐推荐', icon: '⚡' },
] as const;

export default function PipelineProgress({ step }: Props) {
  const currentIndex = steps.findIndex(s => s.key === step);

  return (
    <div className="text-center py-12">
      <div className="mb-8">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center animate-pulse">
          <span className="text-4xl">{step === 'analyzing' ? '🎨' : '⚡'}</span>
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          {step === 'analyzing' ? 'AI 正在分析你的穿搭...' : '正在生成 Vlog 内容...'}
        </h3>
        <p className="text-gray-500 text-sm">请稍候，这需要几秒钟</p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        {steps.map((s, i) => (
          <div
            key={s.key}
            className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
              i === currentIndex
                ? 'bg-primary-50 border border-primary-200 shadow-sm'
                : i < currentIndex
                ? 'bg-green-50 border border-green-200'
                : 'bg-gray-50 border border-gray-200 opacity-50'
            }`}
          >
            <span className="text-2xl">{s.icon}</span>
            <div className="text-left flex-1">
              <p className={`font-medium ${
                i === currentIndex ? 'text-primary-700' :
                i < currentIndex ? 'text-green-700' : 'text-gray-400'
              }`}>
                {s.label}
                {i === currentIndex && (
                  <span className="ml-2 inline-block w-2 h-2 bg-primary-500 rounded-full animate-ping" />
                )}
                {i < currentIndex && <span className="ml-2 text-green-500">✓</span>}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
