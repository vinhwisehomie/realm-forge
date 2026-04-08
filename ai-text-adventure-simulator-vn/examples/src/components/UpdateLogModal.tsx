import React from 'react';

const UpdateLogModal = ({ show, onClose, changelog }) => {
    if (!show) return null;

    const getChangeTag = (type) => {
        let config = { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20', icon: '📌' };
        switch (type) {
            case 'NEW': config = { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: '✨' }; break;
            case 'FIX': config = { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', icon: '🔧' }; break;
            case 'IMPROVE': config = { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/20', icon: '⚡' }; break;
            case 'UI': config = { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', icon: '🎨' }; break;
            case 'AI': config = { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', icon: '🧠' }; break;
        }
        return (
            <span className={`text-[10px] font-bold px-2 py-1 rounded flex-shrink-0 flex items-center gap-1.5 uppercase tracking-wider border ${config.bg} ${config.text} ${config.border} shadow-sm w-20 justify-center`}>
                {config.icon} {type}
            </span>
        );
    };

    return (
        <div className="fixed inset-0 bg-[#000000cc] backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-fade-in font-sans">
            <div className="bg-[#0f1219] w-full max-w-3xl max-h-[90vh] rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.7)] border border-gray-800 flex flex-col relative overflow-hidden ring-1 ring-white/5">
                
                {/* Header Area */}
                <div className="px-6 sm:px-8 py-6 border-b border-gray-800 bg-[#161a24] flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500/20 to-emerald-500/10 flex items-center justify-center border border-teal-500/30 shadow-[0_0_20px_rgba(20,184,166,0.15)] relative overflow-hidden">
                            <div className="absolute inset-0 bg-teal-400 blur-xl opacity-20 animate-pulse"></div>
                            <svg className="w-6 h-6 text-teal-400 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"></path></svg>
                        </div>
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-tight">Nhật Ký Cập Nhật</h2>
                            <p className="text-xs sm:text-sm text-teal-500/80 font-medium mt-0.5 tracking-wide">AI Text Adventure Simulator</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-white p-2 rounded-full hover:bg-gray-800 transition-colors focus:outline-none">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                {/* Timeline Content */}
                <div className="flex-grow overflow-y-auto p-4 sm:p-8 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                    <div className="relative pl-6 sm:pl-10 space-y-8 pb-4">
                        {/* The continuous connecting line */}
                        <div className="absolute left-[11px] sm:left-[19px] top-4 bottom-0 w-0.5 bg-gradient-to-b from-teal-500/50 via-gray-700/50 to-transparent rounded-full"></div>

                        {changelog.map((log, index) => (
                            <div key={index} className="relative group">
                                {/* Timeline Dot */}
                                <div className="absolute -left-6 sm:-left-10 top-5 w-6 h-6 rounded-full bg-[#0f1219] flex items-center justify-center ring-2 ring-gray-800 group-hover:ring-teal-500/50 transition-all duration-300 z-10">
                                    <div className={`w-2.5 h-2.5 rounded-full ${index === 0 ? 'bg-teal-400 shadow-[0_0_10px_#2dd4bf]' : 'bg-gray-600 group-hover:bg-teal-500'} transition-all duration-300`}></div>
                                </div>

                                {/* Update Card */}
                                <div className="bg-[#161a24] p-5 sm:p-6 rounded-2xl border border-gray-800 shadow-lg hover:shadow-2xl hover:-translate-y-1 hover:border-teal-500/30 transition-all duration-300">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-4 border-b border-gray-800/80">
                                        <h3 className={`text-lg sm:text-xl font-bold transition-colors ${index === 0 ? 'text-teal-300' : 'text-gray-200 group-hover:text-white'}`}>
                                            {log.version}
                                        </h3>
                                        <span className="text-xs font-mono px-2.5 py-1 bg-[#0f1219] rounded-md text-gray-400 border border-gray-800/50 flex-shrink-0 w-fit">
                                            {log.date}
                                        </span>
                                    </div>
                                    <ul className="space-y-4">
                                        {log.changes.map((change, cIndex) => (
                                            <li key={cIndex} className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                                                <div className="mt-0.5 flex-shrink-0">{getChangeTag(change.type)}</div>
                                                <span className="text-sm text-gray-300 leading-relaxed font-medium">{change.text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-4 sm:p-6 border-t border-gray-800 bg-[#161a24] z-20">
                    <button onClick={onClose} className="w-full relative group overflow-hidden bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-bold py-3.5 sm:py-4 rounded-xl shadow-lg transition-all duration-300 transform active:scale-[0.98] focus:outline-none">
                        <div className="absolute inset-0 bg-gradient-to-r from-teal-600/20 to-emerald-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <span className="relative z-10 flex items-center justify-center gap-2">
                            Đã Hiểu 
                            <svg className="w-5 h-5 text-gray-400 group-hover:text-teal-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UpdateLogModal;
