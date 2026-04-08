import React, { useState } from 'react';

const ApiSetupModal = ({
    inputApiKey, setInputApiKey, apiKeyStatus, saveApiKey, testApiKey,
    isLoading, setShowApiModal, apiKeys, setApiKeyStatus, apiMode, setApiMode,
    setModalMessage, selectedModel, setSelectedModel,
    proxySettings, setProxySettings, testProxy, loadProxyModels
}) => {
    const [showKeys, setShowKeys] = useState(false);
    const [tempProxy, setTempProxy] = useState({
        name: proxySettings.name || '',
        url: proxySettings.url || '',
        password: proxySettings.password || ''
    });

    const handleUseDefaultGemini = () => {
        setApiMode('defaultGemini');
        localStorage.setItem('apiMode', 'defaultGemini');
        setInputApiKey('');
        setSelectedModel('gemini-2.5-flash'); // Khi về mặc định, ép xài Flash
        setApiKeyStatus({ status: 'Đang dùng Gemini AI Mặc Định', message: 'Không cần API Key.', color: 'text-sky-400' });
        setModalMessage({show: true, title: "Chế Độ AI Mặc Định", content: "Đã chuyển sang sử dụng Gemini AI mặc định.", type: "success"});
    };

    const handleProxyChange = (e) => {
        const { name, value } = e.target;
        setTempProxy(prev => ({ ...prev, [name]: value }));
    };

    const handleToggleProxy = (e) => {
        setProxySettings(prev => ({ ...prev, enabled: e.target.checked }));
    };

    return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[110]">
      <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-lg transform transition-all border border-purple-800 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <h2 className="text-3xl font-semibold text-purple-400 mb-6">Thiết Lập Nguồn AI</h2>

        {/* --- PHẦN REVERSE PROXY --- */}
        <div className="bg-gray-900/50 p-4 rounded-lg border border-cyan-500/30 mb-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <span className="text-cyan-400 text-xl">🌐</span>
                    <h3 className="text-lg font-bold text-cyan-300 uppercase tracking-wider">Reverse Proxy</h3>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={proxySettings.enabled} onChange={handleToggleProxy} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                </label>
            </div>

            {proxySettings.enabled && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Tên Proxy (Lưu trữ):</label>
                        <input 
                            type="text" 
                            name="name"
                            value={tempProxy.name}
                            onChange={handleProxyChange}
                            placeholder="Ví dụ: My Custom Proxy"
                            className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:border-cyan-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">URL Proxy:</label>
                        <input 
                            type="text" 
                            name="url"
                            value={tempProxy.url}
                            onChange={handleProxyChange}
                            placeholder="https://api.your-proxy.com"
                            className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:border-cyan-500 outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Password / API Key:</label>
                        <input 
                            type="password" 
                            name="password"
                            value={tempProxy.password}
                            onChange={handleProxyChange}
                            placeholder="Nhập key của proxy..."
                            className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-white text-sm focus:border-cyan-500 outline-none"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => testProxy(tempProxy)}
                            disabled={isLoading || !tempProxy.url}
                            className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 rounded text-sm transition-colors disabled:opacity-50"
                        >
                            🔗 Kết Nối & Lưu
                        </button>
                        <button 
                            onClick={() => loadProxyModels(tempProxy)}
                            disabled={isLoading || !tempProxy.url}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded text-sm transition-colors disabled:opacity-50"
                        >
                            📡 Load Models
                        </button>
                    </div>
                    
                    {proxySettings.availableModels.length > 0 && (
                        <div className="mt-2">
                            <label className="block text-xs font-bold text-cyan-400 uppercase mb-1">Chọn Model từ Proxy:</label>
                            <select 
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="w-full p-2 bg-gray-800 border border-cyan-500/50 rounded text-white text-sm outline-none"
                            >
                                {proxySettings.availableModels.map(model => (
                                    <option key={model} value={model}>{model}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            )}
        </div>

        <fieldset className="border border-gray-600 p-4 rounded-lg mb-6">
            <legend className="text-lg font-semibold text-sky-400 px-2">Nguồn AI (Gemini)</legend>
            <div className="mt-2 space-y-3">
                <button onClick={handleUseDefaultGemini} className={`w-full flex items-center justify-center font-semibold py-3 px-4 rounded-lg shadow-md transition-colors ${apiMode === 'defaultGemini' ? 'bg-sky-600 hover:bg-sky-700 text-white ring-2 ring-sky-400' : 'bg-gray-600 hover:bg-gray-500 text-gray-300'}`}>
                    <span className="mr-2">✨</span> Sử Dụng Gemini AI Mặc Định (Đề xuất)
                </button>
                <div>
                    <label htmlFor="apiKeyInputModal" className={`block text-sm font-medium mb-1 ${apiMode === 'userKey' ? 'text-gray-300' : 'text-gray-500'}`}>
                        Hoặc Sử Dụng API Key Cá Nhân (Nhập nhiều key - mỗi dòng 1 key để xoay vòng):
                    </label>
                    <div className="relative">
                        <textarea id="apiKeyInputModal" name="apiKeyInputModalName" value={inputApiKey}
                            onFocus={() => {
                                if (apiMode !== 'userKey') {
                                    setApiMode('userKey');
                                    localStorage.setItem('apiMode', 'userKey');
                                    setApiKeyStatus({ status: 'Chưa cấu hình', message: 'Đang dùng Key riêng.', color: 'text-yellow-500' });
                                }
                            }}
                            onChange={(e) => setInputApiKey(e.target.value)}
                            placeholder="AIzaSy...\nAIzaSy..."
                            rows={4}
                            spellCheck="false"
                            className={`w-full p-3 bg-gray-700 border border-gray-600 rounded-lg text-white font-mono text-sm leading-relaxed focus:ring-purple-500 focus:border-purple-500 transition-all ${!showKeys ? 'filter blur-[5px] select-none text-gray-400' : ''} ${apiMode !== 'userKey' ? 'opacity-50' : 'shadow-[0_0_10px_rgba(168,85,247,0.4)]'}`}
                        />
                        <button 
                            type="button" 
                            onClick={() => setShowKeys(!showKeys)} 
                            className="absolute top-2 right-2 text-gray-300 hover:text-white bg-gray-800/90 rounded-md px-2.5 py-1.5 text-xs z-10 border border-gray-600 shadow-md font-semibold flex items-center gap-1.5 transition-colors"
                        >
                            {showKeys ? '🙈 Ẩn Key' : '👁️ Hiện Key'}
                        </button>
                    </div>
                </div>
                 {apiMode === 'userKey' && (
                    <>
                        {/* --- BẮT ĐẦU CHỌN MODEL --- */}
                        <div className="mt-4 bg-purple-900/20 p-3 rounded-lg border border-purple-500/30">
                            <label htmlFor="modelSelect" className="block text-sm font-bold text-purple-300 mb-1.5 uppercase tracking-wide">
                                🤖 Chọn Mô Hình AI (Dành cho Key Riêng):
                            </label>
                            <select 
                                id="modelSelect" 
                                value={selectedModel} 
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="w-full p-2.5 bg-[#161B29] border border-purple-500/50 rounded-lg text-white font-semibold focus:ring-purple-500 focus:border-purple-500 text-sm shadow-inner transition-colors"
                            >
                                <option value="gemini-2.5-flash">⚡ Gemini 2.5 Flash (Khuyên dùng - Nhanh, Ổn định)</option>
                                <option value="gemini-2.5-pro">🧠 Gemini 2.5 PRO (IQ Cao, Viết hay - Cẩn thận Rate Limit!)</option>
                                <option value="gemini-3.0-flash">⚡ Gemini 3.0 Flash (Bản Thử nghiệm mới)</option>
                                <option value="gemini-3.0-pro">🧠 Gemini 3.0 PRO (Siêu IQ - Cẩn thận Rate Limit!)</option>
                            </select>
                            {(selectedModel.includes('pro')) && (
                                <p className="mt-2 text-[11px] text-rose-300 italic leading-relaxed bg-rose-900/20 p-2 rounded border border-rose-500/20">
                                    ⚠️ <strong>CẢNH BÁO TỪ GOOGLE:</strong> Nếu dùng tài khoản chưa nạp thẻ Visa (Free Tier) để gọi bản PRO, bạn sẽ bị giới hạn <strong>tối đa 2 lượt/phút</strong>. Dễ bị lỗi "Quá Tải" (429)!
                                </p>
                            )}
                        </div>
                        {/* --- KẾT THÚC CHỌN MODEL --- */}

                        <div className={`my-2 text-sm font-medium flex items-center gap-2 ${apiKeyStatus.color}`}>
                            <div className={`w-2 h-2 rounded-full ${apiKeyStatus.status.includes('Lỗi') || apiKeyStatus.status.includes('Thất bại') ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></div>
                            {apiKeyStatus.status}: {apiKeyStatus.message}
                        </div>
                        <div className="flex space-x-3">
                        <button onClick={saveApiKey} disabled={isLoading || !inputApiKey} className="flex-1 flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-3 rounded-lg disabled:bg-gray-500 shadow-md transition-all transform active:scale-95">
                            💾 Lưu Danh Sách
                        </button>
                        <button onClick={testApiKey} disabled={isLoading || !inputApiKey} className="flex-1 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-3 rounded-lg disabled:bg-gray-500 shadow-md transition-all transform active:scale-95">
                            ✔️ Kiểm Tra Key
                        </button>
                        </div>
                    </>
                )}
            </div>
        </fieldset>

        <button onClick={() => setShowApiModal(false)} className="mt-6 w-full bg-gray-600 hover:bg-gray-500 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md transition-colors">
            Đóng
        </button>
      </div>
    </div>
  );
};

export default ApiSetupModal;
