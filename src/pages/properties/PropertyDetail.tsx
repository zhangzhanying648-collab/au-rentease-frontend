import { useNavigate, useParams } from "react-router-dom";
import React, { useEffect, useState } from "react";
// 引入最新的 VO 契约规范
import type { PropertyResponseVo } from "../../types/PropertyResponseVo.ts";
import api from "../../services/api.ts";

const PropertyDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // 🚀 精准锚定：状态机持有的类型直接为唯一的 PropertyResponseVo 对象
    const [propertyVo, setPropertyVo] = useState<PropertyResponseVo | null>(null);
    const [loading, setLoading] = useState(true);
    const [bookingDate, setBookingDate] = useState('');

    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
    const [leaseTerm, setLeaseTerm] = useState(12);
    const [moveInDate, setMoveInDate] = useState('');

    // 存放换领回来的多张 S3 真实超链接数组
    const [allImageUrls, setAllImageUrls] = useState<string[]>([]);
    const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

    // 控制“全屏查看大图灯箱”的开关
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);

    // 🌟 新增：封装通用的向前/向后切图核心算法逻辑（防越界防御）
    const handlePrevImage = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation(); // 阻止触发大图或遮罩层事件
        setActiveImageIdx((prev) => (prev > 0 ? prev - 1 : prev));
    };

    const handleNextImage = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation(); // 阻止触发大图或遮罩层事件
        setActiveImageIdx((prev) => (prev < allImageUrls.length - 1 ? prev + 1 : prev));
    };

    // 🌟 新增：全屏状态下键盘事件流监听监听（左右方向键切图、Esc退出）
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isLightboxOpen) return;
            if (e.key === "ArrowLeft") {
                handlePrevImage();
            } else if (e.key === "ArrowRight") {
                handleNextImage();
            } else if (e.key === "Escape") {
                setIsLightboxOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isLightboxOpen, allImageUrls.length]);

    useEffect(() => {
        console.log(`🚀 [PropertyDetail] 启动全量单体 VO 数据流调配，ID: #${id}`);
        api.get<PropertyResponseVo>(`/properties/${id}`)
            .then(async (res) => {
                console.log("✅ [数据对齐] 详情页成功接收单体 VO 报文：", res.data);
                setPropertyVo(res.data);
                setLoading(false);

                // 🚀 核心并网：直接从 res.data 中提取多张图片的 imageObjectKeys
                if (res.data && res.data.imageObjectKeys && res.data.imageObjectKeys.length > 0) {
                    try {
                        const urlPromises = res.data.imageObjectKeys.map((key) =>
                            api.get(`/files/view-url`, { params: { objectKey: key } }).then((r) => r.data)
                        );
                        const resolvedUrls = await Promise.all(urlPromises);
                        setAllImageUrls(resolvedUrls.filter(Boolean));
                    } catch (e) {
                        console.error("❌ 批量异步换取 S3 图片签名超链接失败:", e);
                    }
                }
            })
            .catch((err) => {
                console.error("❌ 加载房源单体详情宣告断流:", err);
                setLoading(false);
            });
    }, [id]);

    const handleApplySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!moveInDate) return alert("请选择搬入日期!");

        try {
            await api.post(`/applications`, {
                propertyId: Number(id),
                leaseTermMonths: leaseTerm,
                moveInDate: moveInDate
            });
            alert(`申请成功！您的租房意向已成功提交给房东。`);
            setIsApplyModalOpen(false);
        } catch (err) {
            console.error("递交申请失败", err);
            alert("申请失败，请确认登录状态!");
        }
    };

    const handleBookInspection = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingDate) return alert('请选择看房日期！');
        try {
            await api.post(`/bookings`, {
                propertyId: Number(id),
                bookingDate: bookingDate,
            });
            alert(`预约成功！看房时间已锁定：${bookingDate}`);
            setBookingDate('');
        } catch (err) {
            alert("预约失败，请确认您已正常登录");
        }
    };

    if (loading) {
        return <div className="text-center p-20 font-bold text-slate-400 tracking-wider animate-pulse">⏳ 正在调度分布式多源房源信息流...</div>;
    }

    // 安全防御：如果后端通过 404 返回或者找不到基础实体，提示未找到
    if (!propertyVo || !propertyVo.property) {
        return (
            <div className="text-center p-12 bg-white rounded-2xl shadow max-w-md mx-auto mt-20 border border-slate-100">
                <div className="text-4xl mb-4">📡</div>
                <h3 className="text-lg font-black text-slate-800 mb-2">抱歉，未找到该房源资产数据</h3>
                <p className="text-xs text-slate-400 mb-6">可能由于系统该房源 ID 不存在，或已被管理员下架销户。</p>
                <button onClick={() => navigate(-1)} className="bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl">
                    返回上一页
                </button>
            </div>
        );
    }

    // 解构出核心基础模型
    const p = propertyVo.property;
    // 确定主图展示 (若没绑定任何 S3 图片，则采用大厂 Unsplash 虚拟图兜底)
    const currentMainCover = allImageUrls[activeImageIdx] || "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80";

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 bg-gray-50 min-h-screen font-sans">
            {/* 返回栏 */}
            <button onClick={() => navigate(-1)} className="mb-6 flex items-center text-blue-600 hover:text-blue-800 font-bold transition gap-1">
                ← 返回房源列表
            </button>

            {/* 画廊大图展舱 */}
            <div className="w-full space-y-3 mb-8">
                <div
                    onClick={() => setIsLightboxOpen(true)}
                    className="w-full h-[480px] rounded-3xl overflow-hidden shadow-md relative bg-slate-900 border border-slate-200 cursor-zoom-in group select-none"
                >
                    <img src={currentMainCover} alt={p.title} className="w-full h-full object-cover transition-all group-hover:scale-[1.005]" />

                    {/* 悬停提示蒙层 */}
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                        <span className="bg-black/60 text-white text-xs px-4 py-2 rounded-full font-bold backdrop-blur-sm shadow-md">
                            🔍 点击查看高清大图
                        </span>
                    </div>

                    {/* 常规展舱内部的左/右切换双舵轮方向按钮 */}
                    {allImageUrls.length > 1 && (
                        <>
                            {activeImageIdx > 0 && (
                                <button
                                    onClick={handlePrevImage}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/40 hover:bg-black/60 text-white rounded-full transition shadow flex items-center justify-center backdrop-blur-sm z-10"
                                >
                                    {/* 左箭头 SVG */}
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                    </svg>
                                </button>
                            )}
                            {activeImageIdx < allImageUrls.length - 1 && (
                                <button
                                    onClick={handleNextImage}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/40 hover:bg-black/60 text-white rounded-full transition shadow flex items-center justify-center backdrop-blur-sm z-10"
                                >
                                    {/* 右箭头 SVG */}
                                    <svg xmlns="http://www.w3.org/2000/xl" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                    </svg>
                                </button>
                            )}
                        </>
                    )}

                    <div className="absolute top-4 left-4 flex gap-2 z-10">
                        <span className="bg-blue-600 text-white font-black px-4 py-1.5 rounded-xl text-xs shadow uppercase tracking-wider">
                            {p.propertyType}
                        </span>
                        <span className={`font-black px-4 py-1.5 rounded-xl text-xs shadow tracking-wider text-white ${p.status === 'AVAILABLE' ? 'bg-emerald-500' : 'bg-amber-500'}`}>
                            ● {p.status === 'AVAILABLE' ? '火热招租' : p.status}
                        </span>
                    </div>
                    {/* 图片张数指示器 */}
                    {allImageUrls.length > 0 && (
                        <div className="absolute bottom-4 right-4 bg-slate-900/70 backdrop-blur-md text-white font-bold text-xs px-3 py-1.5 rounded-lg z-10">
                            📸 图像 {activeImageIdx + 1} / {allImageUrls.length}
                        </div>
                    )}
                </div>

                {/* 缩略图传送带 */}
                {allImageUrls.length > 1 && (
                    <div className="flex gap-3 overflow-x-auto pb-2 pt-1">
                        {allImageUrls.map((url, idx) => (
                            <div
                                key={idx}
                                onClick={() => setActiveImageIdx(idx)}
                                className={`w-24 h-16 rounded-xl overflow-hidden cursor-pointer flex-shrink-0 transition-all border-2 ${idx === activeImageIdx ? 'border-blue-600 scale-105 shadow-md' : 'border-transparent'}`}
                            >
                                <img src={url} alt="缩略图" className="w-full h-full object-cover" />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* 信息网格布局 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* 基础地理面板 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <span className="text-[10px] font-black text-blue-600 tracking-widest uppercase block mb-1">RentEase Premium Asset</span>
                        <h1 className="text-2xl font-black text-gray-900 mb-2">{p.title}</h1>
                        <p className="text-gray-500 font-medium text-sm">📍 {p.streetAddress}, {p.suburb} {p.state} {p.postcode}</p>
                    </div>

                    {/* 三维结构配额舱 */}
                    <div className="grid grid-cols-3 gap-4 text-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                        <div className="bg-slate-50 p-3 rounded-xl">
                            <span className="text-slate-400 text-xs block font-bold">卧室数量</span>
                            <strong className="text-slate-800 text-base font-black">{p.bedrooms} Bed</strong>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl">
                            <span className="text-slate-400 text-xs block font-bold">卫浴数量</span>
                            <strong className="text-slate-800 text-base font-black">{p.bathrooms} Bath</strong>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl">
                            <span className="text-slate-400 text-xs block font-bold">车位配额</span>
                            <strong className="text-slate-800 text-base font-black">{p.carSpaces} Car</strong>
                        </div>
                    </div>

                    {/* 资产全量数字化指标表 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-base font-black text-gray-900 mb-4 pb-2 border-b border-slate-100">📊 资产全量数字化指标表</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-xs font-medium">
                            <div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-gray-400">房产内部系统编号 ID</span><span className="text-gray-800 font-bold">#{p.id}</span></div>
                            <div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-gray-400">每周标价租金 (AUD)</span><span className="text-blue-600 font-extrabold">${p.pricePerWeek?.toFixed(2)} / PW</span></div>
                            <div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-gray-400">当前上架状态</span><span className="text-slate-800 font-bold">{p.status}</span></div>
                            <div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-gray-400">所属城市区域 (Suburb)</span><span className="text-slate-800 font-bold">{p.suburb}</span></div>
                            <div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-gray-400">所属国家/州份 (State)</span><span className="text-slate-800 font-bold uppercase">{p.state}</span></div>
                            <div className="flex justify-between py-1.5 border-b border-slate-50"><span className="text-gray-400">邮政编码 (Postcode)</span><span className="text-slate-800 font-bold tracking-wider">{p.postcode}</span></div>
                        </div>
                    </div>

                    {/* 文本描述区 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-base font-black text-gray-900 mb-3">📋 房源深度简介 (Description)</h2>
                        <p className="text-gray-600 leading-relaxed text-xs font-medium whitespace-pre-line bg-slate-50 p-4 rounded-xl">
                            {p.description || "暂无该资产相关描述细则。"}
                        </p>
                    </div>
                </div>

                {/* 右侧：侧边栏动作面板 */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 sticky top-6">
                        <div className="mb-6">
                            <span className="text-gray-400 text-xs font-bold block">WEEKLY RENT</span>
                            <div className="flex items-baseline gap-1 mt-1">
                                <span className="text-3xl font-black text-blue-600">${p.pricePerWeek}</span>
                                <span className="text-gray-400 font-bold text-xs">/ PW</span>
                            </div>
                        </div>

                        <button onClick={() => setIsApplyModalOpen(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow transition mb-4">
                            立即申请租房 (Apply Now)
                        </button>

                        <form onSubmit={handleBookInspection} className="mt-4 space-y-4 pt-4 border-t border-slate-100">
                            <div>
                                <label className="block text-xs font-black text-gray-500 mb-1">预约现场看房时间</label>
                                <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium" />
                            </div>
                            <button type="submit" className="w-full bg-gray-900 hover:bg-gray-800 text-white font-bold py-2.5 px-4 rounded-xl transition">
                                预约线下看房 (Book)
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* 全屏高清大图看图灯箱舱 (Lightbox Modal) */}
            {isLightboxOpen && (
                <div
                    onClick={() => setIsLightboxOpen(false)} // 点击背景任意地方自动关闭
                    className="fixed inset-0 bg-black/95 flex items-center justify-center z-[100] cursor-zoom-out select-none"
                >
                    {/* 右上角高亮关闭小按钮 */}
                    <button
                        onClick={() => setIsLightboxOpen(false)}
                        className="absolute top-6 right-6 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 text-xl font-light w-12 h-12 rounded-full transition flex items-center justify-center shadow-lg z-50"
                    >
                        ✕
                    </button>

                    {/* 常规展舱内部的左/右切换双舵轮方向按钮 */}
                    {allImageUrls.length > 1 && (
                        <>
                            {activeImageIdx > 0 && (
                                <button
                                    onClick={handlePrevImage}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/40 hover:bg-black/60 text-white rounded-full transition shadow flex items-center justify-center backdrop-blur-sm z-10"
                                >
                                    {/* 左箭头 SVG */}
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                    </svg>
                                </button>
                            )}
                            {activeImageIdx < allImageUrls.length - 1 && (
                                <button
                                    onClick={handleNextImage}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-black/40 hover:bg-black/60 text-white rounded-full transition shadow flex items-center justify-center backdrop-blur-sm z-10"
                                >
                                    {/* 右箭头 SVG */}
                                    <svg xmlns="http://www.w3.org/2000/xl" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                    </svg>
                                </button>
                            )}
                        </>
                    )}

                    {/* 完整原图主体 */}
                    <div className="max-w-[85vw] max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl bg-slate-900 p-1 flex items-center justify-center">
                        <img
                            src={currentMainCover}
                            alt="完整原图"
                            className="max-w-full max-h-[85vh] object-contain rounded-xl select-none cursor-default"
                            onClick={(e) => e.stopPropagation()} // 阻止冒泡
                        />
                    </div>

                    {/* 下方图片张数友情提示 */}
                    {allImageUrls.length > 0 && (
                        <div className="absolute bottom-6 text-white/60 font-medium text-xs tracking-widest bg-black/40 px-5 py-2.5 rounded-full backdrop-blur-sm">
                            PREVIEWING IMAGE {activeImageIdx + 1} OF {allImageUrls.length}
                        </div>
                    )}
                </div>
            )}

            {/* 申请意向弹窗 */}
            {isApplyModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
                        <h3 className="text-lg font-black text-gray-900">📝 递交租房意向申请</h3>
                        <form onSubmit={handleApplySubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1">期望租期</label>
                                <select value={leaseTerm} onChange={(e) => setLeaseTerm(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium">
                                    <option value={6}>6 个月</option>
                                    <option value={12}>12 个月</option>
                                    <option value={24}>24 个月</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 mb-1">拟搬入日期</label>
                                <input type="date" value={moveInDate} onChange={(e) => setMoveInDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium" />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button type="button" onClick={() => setIsApplyModalOpen(false)} className="flex-1 bg-gray-100 text-gray-600 font-bold py-2 rounded-xl text-xs">取消</button>
                                <button type="submit" className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-xl text-xs">确认递交</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PropertyDetail;