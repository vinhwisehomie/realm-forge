import React from 'react';
import MenuBackground from './MenuBackground';
import { ShineBorder } from './ui/ShineBorder';

const InitialScreen = (props) => {
    const fileInputRef = React.useRef(null);
    const handleFileLoadClick = () => {
        fileInputRef.current.click();
    };
    return (
    <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-[#0B0F19] p-4">
      <MenuBackground />

      {/* Khung Giao Diện Chính */}
      <div className="z-10 w-full max-w-md bg-black/40 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col items-center relative transition-transform duration-500 hover:scale-[1.02]">
        <ShineBorder 
          borderWidth={1.5} 
          duration={10} 
          shineColor={["#A855F7", "#EC4899", "#F97316"]} 
        />
        
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-purple-400 via-pink-400 to-orange-400 mb-2 text-center drop-shadow-lg tracking-tight">
          A.I Simulator
        </h1>
        <p className="text-cyan-300/80 text-[11px] font-bold tracking-[0.4em] uppercase mb-10 text-center drop-shadow-sm">Đa Vũ Trụ • Anime</p>

        <div className="space-y-4 w-full">
          <button onClick={props.onStartNewGame} className="group relative w-full flex items-center justify-center bg-gradient-to-r from-pink-600/90 to-purple-600/90 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-[0_0_20px_rgba(219,39,119,0.3)] hover:shadow-[0_0_30px_rgba(219,39,119,0.5)] transition-all border border-pink-400/30 overflow-hidden">
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
            <span className="mr-2 animate-pulse">🌀</span> Khai Mở Đa Vũ Trụ
          </button>

          <button onClick={() => props.setShowLoadGameModal(true)} disabled={props.savedGames.length === 0} className="w-full flex items-center justify-center bg-[#161B29]/80 hover:bg-[#1D2438] text-gray-200 font-semibold py-3 px-6 rounded-xl border border-white/5 hover:border-cyan-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            <span className="mr-2">📁</span> Triệu Hồi Ký Ức ({props.savedGames.length})
          </button>

          <div className="grid grid-cols-2 gap-4">
            <button onClick={handleFileLoadClick} className="w-full flex items-center justify-center bg-[#161B29]/80 hover:bg-[#1D2438] text-gray-300 font-semibold py-3 px-2 rounded-xl border border-white/5 hover:border-blue-400/50 transition-all text-sm">
              <span className="mr-1.5">💾</span> Tải Tệp .json
            </button>
            <input type="file" ref={fileInputRef} onChange={props.handleLoadGameFromFile} accept=".json" className="hidden" />

            <button onClick={() => props.setShowUpdateLogModal(true)} className="w-full flex items-center justify-center bg-[#161B29]/80 hover:bg-[#1D2438] text-gray-300 font-semibold py-3 px-2 rounded-xl border border-white/5 hover:border-green-400/50 transition-all text-sm">
              <span className="mr-1.5">📢</span> Bản Cập Nhật
            </button>
          </div>

          <button onClick={() => { props.setInputApiKey(props.apiMode === 'userKey' ? props.apiKey : ''); props.setShowApiModal(true);}} className="w-full flex items-center justify-center bg-[#0B0F19]/80 hover:bg-[#161B29] text-gray-400 hover:text-gray-200 font-semibold py-2.5 px-6 rounded-xl border border-white/5 transition-all text-sm mt-2">
            <span className="mr-2">⚙️</span> Trận Pháp AI
          </button>
        </div>

        <div className="mt-8 flex items-center gap-2 bg-[#0B0F19]/50 px-4 py-1.5 rounded-full border border-white/5">
            <div className={`w-2 h-2 rounded-full ${props.apiKeyStatus.status.includes('Mặc Định') || props.apiKeyStatus.status.includes('kết nối') ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'}`}></div>
            <p className={`text-xs ${props.apiKeyStatus.color} font-medium tracking-wide`}>{props.apiKeyStatus.status}</p>
        </div>
        {props.userId && <p className="mt-2 text-[10px] text-gray-600/60 uppercase tracking-widest font-bold">UID: {props.userId.substring(0, 8)}...</p>}
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}} />
    </div>
  );
}

export default InitialScreen;
