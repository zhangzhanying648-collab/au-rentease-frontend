import type { PriceDropNotice } from '../types/PriceDropNotice.ts';

interface NotificationPortalProps {
    isTrayOpen: boolean;
    setIsTrayOpen: (open: boolean) => void;
    showNotice: boolean;
    setShowNotice: (show: boolean) => void;
    liveNotice: PriceDropNotice | null;
    notifications: PriceDropNotice[];
    unreadCount: number;
    markAllAsRead: () => void;
    markSingleAsRead: (index: number) => void;
    onItemClick: (notice: PriceDropNotice) => void;
}

export default function NotificationPortal({
                                               isTrayOpen, setIsTrayOpen, showNotice, setShowNotice, liveNotice,
                                               notifications, unreadCount, markAllAsRead, markSingleAsRead, onItemClick
                                           }: NotificationPortalProps) {
    return (
        <>
            {/* 🔔 轨道一：右下角瞬时弹窗气泡 */}
            {showNotice && liveNotice && (
                <div className="fixed bottom-6 right-6 z-[9999] max-w-sm bg-slate-950 text-white rounded-2xl shadow-2xl border border-slate-800 p-5 flex gap-3 animate-bounce">
                    <div className="text-2xl mt-0.5">🚨</div>
                    <div className="space-y-1 flex-grow">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black tracking-widest text-emerald-400 uppercase">重磅价格变动通知</span>
                            <button onClick={() => setShowNotice(false)} className="text-gray-400 hover:text-white text-xs font-bold cursor-pointer">✕</button>
                        </div>
                        <h4 className="text-sm font-bold line-clamp-1 text-slate-100 mt-1">{liveNotice.title}</h4>
                        <div className="flex items-center gap-2 pt-1 text-xs">
                            <span className="text-gray-500 line-through">${liveNotice.oldPrice}</span>
                            <span className="text-emerald-400 font-black text-sm">${liveNotice.newPrice} AUD/PW</span>
                        </div>
                    </div>
                </div>
            )}

            {/* 🔔 轨道二：右侧滑出式大抽屉 */}
            <div className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl border-l border-gray-100 z-[9999] p-6 transform transition-transform duration-300 ease-in-out ${isTrayOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <h3 className="font-black text-gray-900 text-lg">消息通知中心</h3>
                        {unreadCount > 0 && <span className="bg-red-100 text-red-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full">{unreadCount}条未读</span>}
                    </div>
                    <button onClick={() => setIsTrayOpen(false)} className="text-gray-400 hover:text-gray-900 text-sm font-bold cursor-pointer">✕ 关闭</button>
                </div>

                {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="w-full my-3 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] font-bold rounded-lg border border-slate-200 transition text-center cursor-pointer block">
                        ✓ 全部标记为已读
                    </button>
                )}

                <div className="mt-4 space-y-3 overflow-y-auto h-[calc(100%-120px)] pr-1">
                    {notifications.length === 0 ? (
                        <div className="text-center py-20 text-gray-400 text-xs">📭 暂无任何历史降价广播</div>
                    ) : (
                        notifications.map((n, i) => (
                            <div
                                key={i}
                                onClick={() => {
                                    markSingleAsRead(i);
                                    setIsTrayOpen(false);
                                    onItemClick(n);
                                }}
                                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${n.isRead ? 'bg-white border-gray-100 hover:border-gray-300' : 'bg-amber-50/50 border-amber-200 hover:bg-amber-50'}`}
                            >
                                <div className="flex justify-between items-start">
                                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${n.isRead ? 'bg-gray-100 text-gray-400' : 'bg-amber-100 text-amber-700'}`}>
                                        {n.isRead ? '已读' : '降价'}
                                    </span>
                                    <span className="text-[10px] text-gray-400">{n.receivedAt}</span>
                                </div>
                                <h4 className="text-xs font-bold text-gray-800 line-clamp-1 mt-1.5">{n.title}</h4>
                                <p className="text-[11px] text-gray-500 mt-0.5">区域: {n.suburb}</p>
                                <div className="flex items-center gap-2 mt-1 text-[11px]">
                                    <span className="text-gray-400 line-through">${n.oldPrice}</span>
                                    <span className="text-emerald-600 font-extrabold">${n.newPrice} PW</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
}