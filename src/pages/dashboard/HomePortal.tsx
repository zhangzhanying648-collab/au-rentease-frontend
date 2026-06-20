import {useCallback, useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import HomeFooter from "./HomeFooter.tsx";
import HomeHeader from "./HomeHeader.tsx";
import {Button, Col, Input, Row, Select} from "antd";
import {SearchOutlined, SyncOutlined} from "@ant-design/icons";

// 🌟 核心引入最新的 VO 接口规范
import type {PropertyResponseVo} from "../../types/PropertyResponseVo.ts";
// 引入内部封装好的弹性 API 请求网关
import api from "../../services/api.ts";

export default function HomePortal() {
    // 🌟 规范数据状态：将类型严密锚定为后端发来的 VO 数组
    const [properties, setProperties] = useState<PropertyResponseVo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // 🌟 新增：专门用来缓存房源图片签名专属真实 URL 的状态字典
    const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

    // 多条件搜索状态机
    const [searchCriteria, setSearchCriteria] = useState({
        suburb: "",
        state: "",
        minPrice: "",
        maxPrice: "",
        minBedrooms: "",
        maxBedrooms: "",
        propertyType: "" as "" | 'house' | 'townhouse' | 'apartment' | 'studio'
    });

    // 🚀 核心重构：拉取房源数据的业务逻辑函数，内部自带参数清洗防御
    const fetchProperties = useCallback(async (criteria = {}) => {
        setLoading(true);
        setError('');
        try {
            // 清洗过滤掉前端传过来的空字符串，防止向后端发送脏数据
            const cleanedCriteria = Object.entries(criteria).reduce((acc, [key, value]) => {
                if (value !== "") {
                    acc[key] = value;
                }
                return acc;
            }, {} as Record<string, any>);

            log("🚀 [API Outbound] 正在发起多条件房源联合检索...", cleanedCriteria);

            // 🌟 配合后端：请求最新的 /search 路由
            const res = await api.get<PropertyResponseVo[]>('/properties/search', {
                params: cleanedCriteria
            });

            if (res.data) {
                setProperties(res.data);
                log(`✅ [API Inbound] 成功加载 ${res.data.length} 条澳洲精选房源资产！`);

                // 🚀 异步流触发：拿到 VO 列表后，顺藤摸瓜去换取首张图片的 S3 专属安全带有防盗链签名的过期 URL
                res.data.forEach(item => {
                    if (item.imageObjectKeys && item.imageObjectKeys.length > 0) {
                        fetchSignedUrl(item.property.id, item.imageObjectKeys[0]);
                    }
                });
            }
        } catch (err: any) {
            console.error("❌ 资产数据链爆发灾难性崩溃:", err);
            setError(err.response?.data?.message || '无法连接到 RentEase 云端数据服务器，请检查网络或登录状态。');
        } finally {
            setLoading(false);
        }
    }, []);

    // 🌟 新增：去 AWS S3 加密文件接口用 ObjectKey 批量置换带有防盗链签名的真实预览 URL
    const fetchSignedUrl = async (propertyId: number, objectKey: string) => {
        try {
            const res = await api.get(`/files/view-url`, {
                params: { objectKey }
            });
            if (res.data) {
                setImageUrls(prev => ({
                    ...prev,
                    [propertyId]: res.data // 以 propertyId 为 Key 缓存换回来的真实 HTTP 图片链接
                }));
            }
        } catch (e) {
            console.error(`换取房源 #${propertyId} 的图片防盗链签名失败:`, e);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, [fetchProperties]);

    const handleSearch = () => {
        fetchProperties(searchCriteria);
    };

    const handleReset = () => {
        const defaultCriteria = {
            suburb: "",
            state: "",
            minPrice: "",
            maxPrice: "",
            minBedrooms: "",
            maxBedrooms: "",
            propertyType: "" as const
        };
        setSearchCriteria(defaultCriteria);
        fetchProperties(defaultCriteria);
    };

    // 辅助调试日志打印
    function log(msg: string, obj?: any) {
        console.log(`%c[RentEase Front-End] ${msg}`, "color: #1677ff; font-weight: bold;", obj || "");
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-[#1677ff] selection:text-white">
            <HomeHeader />

            {/* 顶奢全景搜索横幅 */}
            <div className="relative bg-slate-900 text-white py-24 px-6 md:px-12 text-center overflow-hidden bg-cover bg-center"
                 style={{ backgroundImage: 'linear-gradient(rgba(15,23,42,0.75), rgba(15,23,42,0.85)), url("https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80")' }}>
                <div className="max-w-4xl mx-auto space-y-4 relative z-10">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight drop-shadow-md">
                        在澳洲，优雅地开启您的 <span className="text-[#1677ff] bg-white px-3 py-1 rounded-2xl shadow-sm">下一站生活</span>
                    </h1>
                    <p className="text-slate-300 font-medium text-base tracking-wide max-w-xl mx-auto">
                        直连昆州、新州最优质的学区公寓与奢华别墅。大厂架构背书，告别脏数据，多维筛选一键直达。
                    </p>
                </div>
            </div>

            {/* 动态条件高级筛选舱 */}
            <div className="max-w-7xl mx-auto w-full px-4 -mt-10 relative z-20">
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100 space-y-6">
                    <Row gutter={[16, 16]} align="middle">
                        <Col xs={24} sm={12} md={6}>
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Suburb / 区域</span>
                                <Input placeholder="例如: Sunnybank / Brisbane" size="large" prefix={<span className="text-gray-400">📍</span>}
                                       value={searchCriteria.suburb} onChange={e => setSearchCriteria({ ...searchCriteria, suburb: e.target.value })} />
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">State / 澳洲州份</span>
                                <Select className="w-full" size="large" placeholder="选择州" value={searchCriteria.state || undefined}
                                        onChange={val => setSearchCriteria({ ...searchCriteria, state: val || "" })} allowClear>
                                    <Select.Option value="QLD">QLD (昆士兰州)</Select.Option>
                                    <Select.Option value="NSW">NSW (新南威尔士州)</Select.Option>
                                    <Select.Option value="VIC">VIC (维多利亚州)</Select.Option>
                                    <Select.Option value="WA">WA (西澳州)</Select.Option>
                                </Select>
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={5}>
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Weekly Budget / 每周租金</span>
                                <div className="flex gap-2 items-center">
                                    <Input placeholder="Min" type="number" size="large" value={searchCriteria.minPrice}
                                           onChange={e => setSearchCriteria({ ...searchCriteria, minPrice: e.target.value })} />
                                    <span className="text-gray-300 font-bold">-</span>
                                    <Input placeholder="Max" type="number" size="large" value={searchCriteria.maxPrice}
                                           onChange={e => setSearchCriteria({ ...searchCriteria, maxPrice: e.target.value })} />
                                </div>
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={5}>
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Bedrooms / 卧室数量</span>
                                <div className="flex gap-2 items-center">
                                    <Input placeholder="最少" type="number" size="large" value={searchCriteria.minBedrooms}
                                           onChange={e => setSearchCriteria({ ...searchCriteria, minBedrooms: e.target.value })} />
                                    <span className="text-gray-300 font-bold">-</span>
                                    <Input placeholder="最多" type="number" size="large" value={searchCriteria.maxBedrooms}
                                           onChange={e => setSearchCriteria({ ...searchCriteria, maxBedrooms: e.target.value })} />
                                </div>
                            </div>
                        </Col>
                        <Col xs={24} sm={12} md={4}>
                            <div className="space-y-1">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Type / 房产形态</span>
                                <Select className="w-full" size="large" placeholder="全部类型" value={searchCriteria.propertyType || undefined}
                                        onChange={val => setSearchCriteria({ ...searchCriteria, propertyType: val || "" })} allowClear>
                                    <Select.Option value="house">🏠 House (独立屋)</Select.Option>
                                    <Select.Option value="apartment">🏢 Apartment (公寓)</Select.Option>
                                    <Select.Option value="townhouse">🏡 Townhouse (联排别墅)</Select.Option>
                                    <Select.Option value="studio">🛌 Studio (单身公寓)</Select.Option>
                                </Select>
                            </div>
                        </Col>
                    </Row>

                    <div className="flex justify-end gap-3 border-t border-gray-50 pt-4">
                        <Button size="large" className="rounded-xl flex items-center gap-1 font-semibold" icon={<SyncOutlined />} onClick={handleReset}>
                            重置条件
                        </Button>
                        <Button type="primary" size="large" className="rounded-xl bg-[#1677ff] flex items-center gap-1 font-bold shadow-md shadow-blue-100" icon={<SearchOutlined />} onClick={handleSearch}>
                            立即检索房源
                        </Button>
                    </div>
                </div>
            </div>

            {/* 核心房源卡片瀑布流布局舱 */}
            <div className="max-w-7xl mx-auto w-full px-4 py-12 flex-grow">
                {loading ? (
                    <div className="text-center py-20 space-y-4">
                        <div className="animate-spin text-3xl inline-block text-[#1677ff]">🔄</div>
                        <p className="text-gray-400 font-bold text-sm tracking-widest">正在跨洋拉取最新的异构房源资产数据中...</p>
                    </div>
                ) : error ? (
                    <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center max-w-xl mx-auto my-12">
                        <span className="text-3xl block mb-2">📡</span>
                        <h3 className="text-rose-900 font-extrabold text-base mb-1">接口调用并网断流</h3>
                        <p className="text-rose-600 text-xs font-medium">{error}</p>
                    </div>
                ) : properties.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm max-w-xl mx-auto">
                        <span className="text-4xl block mb-3">🏝️</span>
                        <h3 className="font-extrabold text-gray-700 text-base">没有找到符合条件的房源</h3>
                        <p className="text-gray-400 text-xs mt-1 max-w-xs mx-auto font-medium">可能当前设定的筛选范围过于严苛，请尝试放宽价格或调整区域范围后再试。</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* 🌟 核心数据流循环：此时每一项 item 都是一个完整的 PropertyResponseVo 组合对象 */}
                        {properties.map((item) => {
                            // 🚀 核心改动点：从 item.property 安全拆解出实体字段
                            const p = item.property;
                            if (!p) return null; // 安全防御过滤

                            // 🚀 核心改动点：首选读取从 S3 换领回来的真实 URL，如果没有换领完成，则降级使用优雅的 Unsplash 占位图
                            const finalCoverUrl = imageUrls[p.id] || "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=600&q=80";

                            return (
                                <div
                                    key={p.id}
                                    onClick={() => navigate(`/properties/${p.id}`)}
                                    className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden flex flex-col transform hover:-translate-y-1"
                                >
                                    {/* 封面图容器 */}
                                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                                        <img
                                            src={finalCoverUrl}
                                            alt={p.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            loading="lazy"
                                        />
                                        <div className="absolute top-4 left-4 flex gap-1.5">
                                            <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-extrabold tracking-wider px-2.5 py-1 rounded-lg uppercase">
                                                {p.propertyType}
                                            </span>
                                            <span className={`text-[10px] text-white font-extrabold tracking-wider px-2.5 py-1 rounded-lg uppercase ${
                                                p.status === 'AVAILABLE' ? 'bg-emerald-500/90' : p.status === 'RENTED' ? 'bg-amber-500/90' : 'bg-rose-500/90'
                                            }`}>
                                                ● {p.status === 'AVAILABLE' ? '火热招租' : p.status === 'RENTED' ? '已租出' : '维护中'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* 核心基础字段并网展示 */}
                                    <div className="p-5 space-y-3 flex-grow">
                                        <div className="flex justify-between items-baseline">
                                            <span className="text-2xl font-black text-[#1677ff]">${p.pricePerWeek}</span>
                                            <span className="text-xs text-gray-400 font-bold tracking-wider">AUD / WEEK</span>
                                        </div>
                                        <p className="text-xs font-semibold text-gray-400 flex items-center gap-1">
                                            📍 {p.streetAddress}, {p.suburb}, {p.state}
                                        </p>
                                        <h3 className="font-bold text-gray-700 text-base line-clamp-1 group-hover:text-[#1677ff] transition-colors">
                                            {p.title}
                                        </h3>
                                    </div>

                                    {/* 配置底栏配置 */}
                                    <div className="px-5 py-3.5 bg-gray-50/70 border-t border-gray-100/70 flex justify-between text-xs font-bold text-gray-500">
                                        <span>🛏️ {p.bedrooms} Bed</span>
                                        <span>🛁 {p.bathrooms} Bath</span>
                                        <span>🚗 {p.carSpaces} Car</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 系统全景页脚 */}
            <div className="mt-auto">
                <HomeFooter />
            </div>
        </div>
    );
}