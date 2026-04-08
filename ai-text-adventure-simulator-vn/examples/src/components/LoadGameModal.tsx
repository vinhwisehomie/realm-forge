import React from 'react';

const LoadGameModal = ({ savedGames, loadGame, setShowLoadGameModal, setConfirmationModal, userId, setModalMessage }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#0B0F19] p-6 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col border border-blue-500/30">
        <h2 className="text-2xl font-bold text-blue-400 mb-4">💾 Tải Game Đã Lưu</h2>
        {savedGames.length === 0 ? (
          <p className="text-gray-500 font-medium text-center py-6">Ngươi chưa có cuộc phiêu lưu nào được lưu lại.</p>
        ) : (
          <div className="overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-blue-500/50 scrollbar-track-transparent">
            {savedGames.map(game => {
              const gamePersonality = game.settings?.characterPersonality;
              const gameCustomPersonality = game.settings?.customCharacterPersonality;
              const displayedPersonality = gamePersonality === 'Tùy chỉnh...' ? gameCustomPersonality?.trim() || "Chưa rõ" : gamePersonality || "Chưa rõ";
              return (
              <div key={game.id} className="bg-[#161B29] p-4 rounded-xl border border-[#2E3C56] hover:border-blue-500/50 transition-all shadow-sm">
                <h3 className="text-lg font-bold text-green-400 truncate" title={game.settings?.theme}>{game.settings?.theme || "Game Chưa Có Tên"}</h3>
                <p className="text-sm text-gray-300 mt-1">Nhân vật: <span className="font-semibold text-white">{game.settings?.characterName || "N/A"}</span></p>
                <p className="text-xs text-gray-400 mt-0.5">Tính cách: {displayedPersonality}</p>
                {game.settings?.useCharacterGoal && game.settings?.characterGoal && (
                    <p className="text-xs text-rose-300/80 truncate mt-0.5" title={`Mục tiêu: ${game.settings.characterGoal}`}>
                        Mục tiêu: {game.settings.characterGoal}
                    </p>
                )}
                <div className="flex justify-between items-end mt-2">
                    <p className="text-[11px] text-gray-500">
                    Lần cập nhật cuối: {game.updatedAt && typeof game.updatedAt.toDate === 'function' ? new Date(game.updatedAt.toDate()).toLocaleString('vi-VN') : "Đang xử lý..."}
                    </p>
                    <p className="text-[11px] text-gray-500">Độ khó: {game.settings?.difficulty || "Không rõ"}</p>
                </div>
                <div className="mt-4 flex space-x-2">
                    <button onClick={() => loadGame(game)} className="flex-1 bg-blue-600/80 hover:bg-blue-500 text-white font-bold py-2.5 px-3 rounded-lg text-sm shadow-md transition-all">
                    ▶ Tiếp Tục
                    </button>
                    <button onClick={() => {
                        setConfirmationModal({
                            show: true, title: 'Xác Nhận Xóa Game', content: `Bạn có chắc chắn muốn xóa game "${game.settings?.theme || game.id}" không? Hành động này không thể hoàn tác.`,
                            onConfirm: async () => {
                                // Firebase removed, deletion is no-op or handled locally
                                setModalMessage({ show: true, title: 'Thông báo', content: `Chức năng xóa game hiện không khả dụng (Firebase đã bị gỡ bỏ).`, type: 'info' });
                            },
                            confirmText: "Xóa Game", cancelText: "Hủy Bỏ"
                        });
                    }}
                    className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-2 px-3 rounded-lg text-sm shadow-md transition-all">
                    🗑️ Xóa
                    </button>
                </div>
              </div>
            )})}
          </div>
        )}
        <button onClick={() => setShowLoadGameModal(false)} className="mt-6 w-full bg-[#1A233A] hover:bg-[#232F4C] border border-white/5 text-gray-200 font-bold uppercase tracking-widest py-3 px-4 rounded-xl transition-all shadow-md">
          Đóng
        </button>
      </div>
    </div>
);

export default LoadGameModal;
