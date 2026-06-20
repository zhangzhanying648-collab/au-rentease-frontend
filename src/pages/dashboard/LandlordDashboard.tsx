import {useCallback, useEffect, useState} from "react"; // 1. 引入 useCallback
import type {RentalApplication} from "../../types/rentalapplication.ts";
import {landlordService, propertyService} from "../../services/propertyService.ts";
import S3ImageUploader from "../properties/S3ImageUploader.tsx";
import api from "../../services/api.ts";
import type {PropertyResponseVo} from "../../types/PropertyResponseVo.ts";

export default function LandlordDashboard() {
    // 🔒 安全第一道防线：读取浏览器角色，防范越权攻击
    const userRole = localStorage.getItem("role") || "";
    const isAuthorized = userRole === "ROLE_LANDLORD" || userRole === "LANDLORD" || userRole === "ROLE_ADMIN" || userRole === "ADMIN";

    const [loading, setLoading] = useState(true);
    const [rentalApplications, setRentalApplications] = useState<RentalApplication[]>([]);
    const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

    const [activeTab, setActiveTab] = useState<"applications" | "inventory">("applications");
    const [myProperties, setMyProperties] = useState<PropertyResponseVo[]>([]); // 房东自己的房源清单

    // 2. 🌟 弹窗（Modal）及表单全套控制状态
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false); // 标记当前是“编辑房源”还是“新增房源”
    const [editingPropertyId, setEditingPropertyId] = useState<number | null>(null);

    // 🌟 修正 2：为了能在编辑时稳定回显，将整个 Vo 对象存下来作为 ImageUploader 的输入源
    const [selectedVo, setSelectedVo] = useState<PropertyResponseVo | null>(null);

    const initialFormState = {
        title: "",
        propertyType: 'house',      // 🚀 对齐 property_type -> propertyType
        pricePerWeek: 0,      // 🚀 对齐 price_per_week -> pricePerWeek
        streetAddress: "",     // 🚀 对齐 street_address -> streetAddress
        suburb: "",
        state: "",             // NSW, QLD, VIC 等
        postcode: "",
        bedrooms: 0,
        bathrooms: 0,
        carSpaces: 0,         // 💡 Spring 自动将 car_spaces 转为 carSpaces
        status: 'AVAILABLE',
        description: "", //
        // imageUrl:""
        imageObjectKeys: [] as string[] // 🌟 修正 3：表单状态机中挂载多图数组
    };

    // 初始化/清理房源大表单的状态机
    const [formData, setFormData] = useState(initialFormState);

    const [reportData, setReportData] = useState({
        totalRentedProperties: 0,
        grossWeeklyRevenue: 0,
        averageLeaseTerm: 0
    });

    const loadDashboardData = useCallback(async () => {
        if (!isAuthorized) return;
        try {
            // 请求三路数据流：申请列表、房源列表、财务报表
            const data = await landlordService.getAllApplications();
            setTimeout(() => {
                setRentalApplications(data);
            }, 0);

            //获取所有房屋
            const voData=await propertyService.getMyProperties();
            setTimeout(() => {
                // const pureProperties = voData.map((vo: any) => vo.property);
                // setMyProperties(pureProperties);
                setMyProperties(voData);

            }, 0);

            const reportData=await api.get("/admin/applications/report");
            setTimeout(() => {
                setReportData(reportData.data);
            }, 0);
        } catch (err) {
            console.error("捞取大盘数据战败:", err);
        } finally {
            setTimeout(() => {
                setLoading(false);
            }, 0);

        }
    }, [isAuthorized]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    // 4. 这里的第 34 行现在可以完美调用 loadRentalApplications 了
    const handleDecision = async (id: number, decision: "APPROVED" | "REJECTED") => {
        if (!window.confirm(`确定要将该申请状态变更为[${decision}]吗？`))
            return;

        try {
            setActionLoadingId(id);
            await landlordService.reviewApplication(id, decision);
            alert(`操作成功！系统已经将状态更新为${decision}`);
            await loadDashboardData(); // 👈 这里不会再报错了
        } catch (err) {
            console.log("审批操作失败", err);
            alert("操作失败，请检查操作权限");
        } finally {
            setActionLoadingId(null);
        }
    };



    // 6. 🚀 激活“添加新房源”弹窗
    const openAddModal = () => {
        setIsEditing(false);
        setEditingPropertyId(null);
        setFormData(initialFormState);
        setIsModalOpen(true);
    };

    // 7. 🚀 激活“编辑房源”弹窗（核心入口）
    const openEditModal = (vo: PropertyResponseVo) => {
        setIsEditing(true);
        setEditingPropertyId(vo.property.id);

        // 🌟 修正 5：将整条 Vo 暂存起来，供给上传组件监听使用
        setSelectedVo(vo);

        // 🌟 修正 6：平铺拉出表单回填所需的所有基础信息与图片 keys
        setFormData({
            ...vo.property,
            description: vo.property.description??"",
            imageObjectKeys: vo.imageObjectKeys || []
        });

        setIsModalOpen(true);
    };

// 🌟 修正 7：多图上传组件返回的是最新最全的 keys 数组
    const handleS3UploadComplete = (objectKeys: string[]) => {
        setFormData(prev => ({
            ...prev,
            imageObjectKeys: objectKeys // 更新最新的多图密码锁
        }));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        // const name=e.target.name;
        // const value=e.target.value;
        if(name==='pricePerWeek'||name==='bedrooms'||name==='bathrooms'||name==='carSpaces'){
            setFormData({...formData, [name]:Number(value)});
        }else{
            setFormData({...formData, [name]: value});
        }
    }

    // 9. 房源大表单最终递交（新增与修改合二为一）
    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // 🌟 修正 8：根据后端的 DTO 结构，提交时我们需要把 formData 重构成后端需要的格式
            const payload = {
                property: {
                    title: formData.title,
                    propertyType: formData.propertyType,
                    pricePerWeek: formData.pricePerWeek,
                    streetAddress: formData.streetAddress,
                    suburb: formData.suburb,
                    state: formData.state,
                    postcode: formData.postcode,
                    bedrooms: formData.bedrooms,
                    bathrooms: formData.bathrooms,
                    carSpaces: formData.carSpaces,
                    status: formData.status,
                    description: formData.description,
                },
                imageObjectKeys: formData.imageObjectKeys // 顶层附带多图数组
            };

            if (isEditing && editingPropertyId) {
                // 呼叫后端更新接口，例如：
                await api.put(`/properties/${editingPropertyId}`, payload);
                alert(`房源 [#${editingPropertyId}] 资产包更新成功！`);
            } else {
                // 呼叫后端创建接口，例如：await api.post('/properties', formData);
                await api.post('/properties/create', payload);
                alert("全新高价值房源资产成功录入并上架全澳大盘！");
            }
            setIsModalOpen(false);
            setSelectedVo(null); // 关闭时清空状态
            await loadDashboardData(); // 刷新工作台
        } catch (err) {
            console.log("房源持久化保存失败", err);
            alert("房源持久化保存战败，请检查后端 API 状态");
        }
    };

    // 4. 🔒 安全第二道防线：如果用户通过非常规手段渗透进来，强行实施熔断
    if (!isAuthorized) {
        return (
            <div className="p-8 text-center bg-rose-50 rounded-2xl border border-rose-100 text-rose-700 font-bold m-6">
                ⚠️ SECURITY NOTICE: Unauthorized Access. Tenants are forbidden from entering Asset Control Gateways.
            </div>
        );
    }

    if (loading) {
        return <div className="p-8 text-center text-gray-500 animate-pulse">正在加载中介管理大盘...</div>;
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* 顶部看板 Header */}
                <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg flex justify-between items-center">
                    <div>
                        <span className="bg-emerald-500 text-slate-900 text-xs font-black px-2.5 py-1 rounded-md uppercase tracking-wider">
                            Agent Nexus
                        </span>
                        <h1 className="text-2xl font-black mt-2 tracking-tight">房东/中介综合管理后台</h1>
                        <p className="text-sm text-slate-400 mt-1">实时处理全澳租客申请，集约化维护名下在租资产</p>
                    </div>

                    {/* ➕ 新增房源触发按钮 */}
                    <button
                        onClick={openAddModal}
                        className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold rounded-xl shadow-md transition cursor-pointer"
                    >
                        + List New Property
                    </button>
                </div>
                {/* ======================================================== */}
                {/* 📊 房源财务与租期报表中心 (Reporting Center)              */}
                {/* ======================================================== */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* 卡片 1：总租出套数 */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all">
                        <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Rented Assets</span>
                            <div className="text-3xl font-black text-slate-900 tracking-tight">
                                {reportData.totalRentedProperties} <span className="text-sm font-medium text-slate-400">套</span>
                            </div>
                            <p className="text-[11px] text-emerald-600 font-medium">↑ 在租资产总盘实时跟踪</p>
                        </div>
                        <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center text-xl font-bold group-hover:bg-slate-950 group-hover:text-white transition-all">
                            🏡
                        </div>
                    </div>

                    {/* 卡片 2：每周总租金流水 */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all">
                        <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Weekly Revenue</span>
                            <div className="text-3xl font-black text-emerald-600 tracking-tight">
                                ${Number(reportData.grossWeeklyRevenue).toLocaleString()} <span className="text-xs font-bold text-slate-400">/PW</span>
                            </div>
                            <p className="text-[11px] text-slate-400 font-medium">预计年回笼金 ${(Number(reportData.grossWeeklyRevenue) * 52).toLocaleString()}</p>
                        </div>
                        <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center text-xl font-bold group-hover:bg-emerald-600 group-hover:text-white transition-all">
                            💰
                        </div>
                    </div>

                    {/* 卡片 3：平均租期长度 */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-slate-300 transition-all">
                        <div className="space-y-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Lease Term</span>
                            <div className="text-3xl font-black text-blue-600 tracking-tight">
                                {Number(reportData.averageLeaseTerm).toFixed(1)} <span className="text-sm font-medium text-slate-400">Months</span>
                            </div>
                            <p className="text-[11px] text-blue-500 font-medium">跨表 Application 动态算力指数</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center text-xl font-bold group-hover:bg-blue-600 group-hover:text-white transition-all">
                            ⏱️
                        </div>
                    </div>
                </div>
                {/* 🌟 澳洲大厂流双选项卡切换（管理入口枢纽） */}
                <div className="flex border-b border-slate-200 bg-white rounded-xl p-1 shadow-sm max-w-md">
                    <button
                        onClick={() => setActiveTab("applications")}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                            activeTab === "applications" ? "bg-slate-950 text-white" : "text-slate-400 hover:text-slate-600"
                        }`}
                    >
                        📄 待处理租房申请 ({rentalApplications.filter(a => a.status === 'SUBMITTED').length})
                    </button>
                    <button
                        onClick={() => setActiveTab("inventory")}
                        className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${
                            activeTab === "inventory" ? "bg-slate-950 text-white" : "text-slate-400 hover:text-slate-600"
                        }`}
                    >
                        🏡 房源资产维护工作台 ({myProperties.length})
                    </button>
                </div>

                {/* ---------------- 视图一：待处理租房申请 ---------------- */}
                {activeTab === "applications" && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                            <h2 className="font-bold text-slate-800">待处理租房申请
                                ({rentalApplications.filter(a => a.status === 'SUBMITTED').length})</h2>
                        </div>

                        {rentalApplications.length === 0 ? (
                            <div className="p-12 text-center text-slate-400 text-sm">当前暂无任何租客递交租房申请。</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                    <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase bg-slate-50/30">
                                        <th className="py-3 px-6">房源信息</th>
                                        <th className="py-3 px-6">申请租客</th>
                                        <th className="py-3 px-6">租期 / 搬入日</th>
                                        <th className="py-3 px-6">当前状态</th>
                                        <th className="py-3 px-6 text-right">操作看板</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-sm">
                                    {rentalApplications.map((app) => (
                                        <tr key={app.id} className="hover:bg-slate-50/50 transition">
                                            <td className="py-4 px-6">
                                                <div className="font-bold text-slate-800">{app.property?.title}</div>
                                                <div
                                                    className="text-xs text-slate-400 mt-0.5">{app.property?.streetAddress}</div>
                                            </td>
                                            <td className="py-4 px-6 font-medium text-slate-600">{app.userEmail}</td>
                                            <td className="py-4 px-6">
                                                <div className="text-slate-700">{app.leaseTermMonths} 个月</div>
                                                <div className="text-xs text-slate-400 mt-0.5">📅 {app.moveInDate}</div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                                                    app.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' :
                                                        app.status === 'REJECTED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                                                }`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                                {app.status === "SUBMITTED" ? (
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            disabled={actionLoadingId !== null}
                                                            onClick={() => handleDecision(app.id, "REJECTED")}
                                                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-lg transition"
                                                        >
                                                            拒绝
                                                        </button>
                                                        <button
                                                            disabled={actionLoadingId !== null}
                                                            onClick={() => handleDecision(app.id, "APPROVED")}
                                                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                                                        >
                                                            批准并发房契
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400 italic">已归档</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ---------------- 视图二：房源资产维护工作台（工业正统编辑入口） ---------------- */}
                {activeTab === "inventory" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                        {myProperties.map((vo) => (
                            <div key={vo.property.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between group">
                                <div className="p-5 space-y-3">
                                    <div className="flex justify-between items-start">
                                        <h3 className="font-bold text-slate-900 text-base line-clamp-1">{vo.property.title}</h3>
                                        <span className="text-emerald-600 font-extrabold text-sm">${vo.property.pricePerWeek}/PW</span>
                                    </div>

                                    <p className="text-xs text-slate-400">📍 {vo.property.streetAddress}, {vo.property.suburb}</p>
                                    <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg line-clamp-2">
                                        {vo.property.description || "暂无描述。"}
                                    </div>
                                </div>

                                {/* 🛠️ 常驻维护功能条 */}
                                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                                    <span className="text-[11px] text-slate-400 font-mono">ID: #{vo.property.id}</span>

                                    {/* ⚙️ 唤醒修改的核心弹窗按钮 */}
                                    <button
                                        onClick={() => openEditModal(vo)}
                                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
                                    >
                                        ⚙️ Edit Asset
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}


                {/* ======================================================== */}
                {/* 🌟 核心弹出遮罩层（Modal）：融合了安全 S3 直传的智能控制中心 */}
                {/* ======================================================== */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto border border-slate-100 flex flex-col">

                            {/* 弹窗头部 */}
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-900 text-white rounded-t-2xl">
                                <div>
                                    <h3 className="text-base font-black">
                                        {isEditing ? `⚙️ 修改资产档案 [#${editingPropertyId}]` : "🏡 上架全新澳洲房源资产"}
                                    </h3>
                                    <p className="text-[11px] text-slate-400 mt-0.5">所有多媒体影像资料将通过两阶段加密直传直接推送至 S3 集群</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white font-bold text-xl cursor-pointer">&times;</button>
                            </div>

                            {/* 核心表单 */}
                            <form onSubmit={handleFormSubmit} className="p-6 space-y-5">

                                {/* 🔒 只有在拥有管理员/房东权限时，才允许注入并弹出 S3 上传卡片 */}
                                {isAuthorized ? (
                                    <div className="space-y-1">
                                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">📸 房源实景资产上传 (S3 直连)</label>
                                        {/* 🌟 修正 10：把匹配后的整个包含图片信息的 selectedVo 喂给上传组件 */}
                                        <S3ImageUploader
                                            currentKey={selectedVo}
                                            onUploadComplete={handleS3UploadComplete}
                                        />
                                    </div>
                                ) : null}

                                {/* 基础表单输入区 */}
                                {/* 文本输入项组件化的思路，让结构清晰 */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-600">房产标题</label>
                                    <input name="title" value={formData.title} onChange={handleChange} placeholder="请输入房产标题"
                                           className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400"/>
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-600">房屋类型</label>
                                    <select name="propertyType" value={formData.propertyType} onChange={handleChange}
                                             className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                                        <option value="house">house</option>
                                        <option value="townhouse">townhouse</option>
                                        <option value="apartment">apartment</option>
                                        <option value="Studio">Studio</option>
                                    </select>
                                </div>

                                {/* 数值与地区信息可以并排，节省空间且美观 */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-1">
                                        <label className="text-sm font-semibold text-slate-600">每周租金 ($)</label>
                                        <input type="number" name="pricePerWeek" value={formData.pricePerWeek || ""} onChange={handleChange} placeholder="价格"
                                               className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-sm font-semibold text-slate-600">当前状态</label>
                                        <select name="status" value={formData.status} onChange={handleChange}
                                                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                                            <option value="AVAILABLE">AVAILABLE (可选)</option>
                                            <option value="RENTED">RENTED (已租)</option>
                                            <option value="MAINTENANCE">MAINTENANCE (维修中)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-600">街道地址</label>
                                    <input name="streetAddress" value={formData.streetAddress} onChange={handleChange} placeholder="请输入详细街道地址"
                                           className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400"/>
                                </div>

                                {/* 地区三件套 并排 */}
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="flex flex-col gap-1">
                                        <label className="text-sm font-semibold text-slate-600">地区 (Suburb)</label>
                                        <input name="suburb" value={formData.suburb} onChange={handleChange}
                                               className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-sm font-semibold text-slate-600">州 (State)</label>
                                        <input name="state" value={formData.state} onChange={handleChange} placeholder="如: NSW"
                                               className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-sm font-semibold text-slate-600">邮编</label>
                                        <input name="postcode" value={formData.postcode} onChange={handleChange}
                                               className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"/>
                                    </div>
                                </div>

                                {/* 房屋格局 三件套 并排 */}
                                <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-slate-500">卧室数量</label>
                                        <input type="number" name="bedrooms" value={formData.bedrooms || ""} onChange={handleChange}
                                               className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm outline-none bg-white focus:border-blue-500"/>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-slate-500">浴室数量</label>
                                        <input type="number" name="bathrooms" value={formData.bathrooms || ""} onChange={handleChange}
                                               className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm outline-none bg-white focus:border-blue-500"/>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-bold text-slate-500">车位数量</label>
                                        <input type="number" name="carSpaces" value={formData.carSpaces || ""} onChange={handleChange}
                                               className="w-full border border-slate-300 rounded-md px-2 py-1 text-sm outline-none bg-white focus:border-blue-500"/>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-semibold text-slate-600">房产描述</label>
                                    {/* 这里顺便帮你换成了多行文本框 textarea，比原先的 input 更适合写长句 */}
                                    <textarea name="description" value={formData.description} onChange={handleChange as any} placeholder="请输入房产的详细描述..." rows={3}
                                              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder-slate-400 resize-none"/>
                                </div>

                                {/* 底部操作栏 */}
                                <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-200 text-slate-500 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer">
                                        Cancel
                                    </button>
                                    <button type="submit" className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer">
                                        {isEditing ? "Save Changes" : "Publish Asset"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}