import type { StoryboardFrame } from '../App';

interface Props {
  frames: StoryboardFrame[];
}

const rowLabels = ['整体', '上装', '下装', '配饰'];

export default function StoryboardGrid({ frames }: Props) {
  const grid = Array.from({ length: 4 }, (_, row) =>
    frames.filter(f => f.row === row).sort((a, b) => a.col - b.col)
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="grid grid-cols-5 gap-px bg-gray-200">
        {/* Header */}
        <div className="bg-gray-50 p-3" />
        {['镜头 1', '镜头 2', '镜头 3', '镜头 4'].map((h, i) => (
          <div key={i} className="bg-gray-50 p-3 text-center text-xs font-medium text-gray-500">
            {h}
          </div>
        ))}

        {/* Rows */}
        {grid.map((row, ri) => (
          <>
            <div className="bg-gray-50 p-3 flex items-center justify-center">
              <span className="text-xs font-medium text-gray-500">{rowLabels[ri]}</span>
            </div>
            {row.map((frame) => (
              <div key={frame.id} className="bg-white p-2">
                <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-1.5">
                  {frame.thumbnail ? (
                    <img
                      src={frame.thumbnail}
                      alt={frame.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl">
                      🖼️
                    </div>
                  )}
                </div>
                <p className="text-xs font-medium text-gray-700 text-center truncate">{frame.name}</p>
                <p className="text-[10px] text-gray-400 text-center truncate">{frame.desc}</p>
              </div>
            ))}
          </>
        ))}
      </div>
    </div>
  );
}
