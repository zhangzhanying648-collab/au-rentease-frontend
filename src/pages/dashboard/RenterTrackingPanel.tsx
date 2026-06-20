import {useEffect, useState} from "react";
import {renterService} from "../../services/propertyService.ts";
import type {RentalApplication} from "../../types/rentalapplication.ts";
import type {Booking} from "../../types/booking.ts";

export default function RenterTrackingPanel() {
    const [activeTab, setActiveTab] = useState<"inspections" | "applications">("inspections");
    const [inspections, setInspections] = useState<Booking[]>([]);
    const [applications, setApplications] = useState<RentalApplication[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadTrackingData = async () => {
            try {
                setLoading(true);
                const [insData, appData] = await Promise.all([
                    renterService.getMyInspections(),
                    renterService.getMyApplications()
                ]);
                setInspections(insData);
                setApplications(appData);
            } catch (err) {
                console.error("加载跟踪看板数据失败", err);
            } finally {
                setLoading(false);
            }
        };
        loadTrackingData();
    }, []);

    // 状态样式清洗机：根据后端状态输出对应的高级高亮标签
    const getStatusBadge = (status: string) => {
        const config: Record<string, string> = {
            PENDING: "bg-amber-50 text-amber-700 border-amber-200",
            CONFIRMED: "bg-emerald-50 text-emerald-700 border-emerald-200",
            APPROVED: "bg-blue-50 text-blue-700 border-blue-200",
            REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
            CANCELLED: "bg-gray-50 text-gray-600 border-gray-200"
        };
        return `px-2.5 py-1 text-xs font-bold rounded-full border ${config[status] || config.PENDING}`;
    };

    if (loading) {
        return <div className="text-center py-8 text-gray-500 animate-pulse">Loading portfolio tracking...</div>;
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Tab 控制切换栏面板 */}
            <div className="flex border-b border-gray-100 bg-gray-50/50">
                <button
                    onClick={() => setActiveTab("inspections")}
                    className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                        activeTab === "inspections" ? "text-emerald-700 bg-white" : "text-gray-400 hover:text-gray-600"
                    }`}
                >
                    📅 我的看房行程 ({inspections.length})
                    {activeTab === "inspections" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />}
                </button>
                <button
                    onClick={() => setActiveTab("applications")}
                    className={`flex-1 py-4 text-sm font-bold transition-all relative ${
                        activeTab === "applications" ? "text-emerald-700 bg-white" : "text-gray-400 hover:text-gray-600"
                    }`}
                >
                    📄 租房申请进度 ({applications.length})
                    {activeTab === "applications" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600" />}
                </button>
            </div>

            {/* 数据内容渲染区 */}
            <div className="p-6">
                {activeTab === "inspections" ? (
                    inspections.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm">暂无预约看房行程，快去房源详情页预约吧！</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {inspections.map((item) => (
                                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-gray-800 text-base">{item.property?.title}</h4>
                                        <p className="text-xs text-gray-400 mt-1">📍 {item.property?.streetAddress}</p>
                                        <p className="text-sm font-semibold text-emerald-600 mt-1.5">看房时间: {item.bookingDate}</p>
                                    </div>
                                    <div>
                                        <span className={getStatusBadge(item.status)}>{item.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    applications.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm">暂无提交的租房意向申请。</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {applications.map((item) => (
                                <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-gray-800 text-base">{item.property?.title}</h4>
                                        <div className="flex gap-4 text-xs text-gray-500 mt-1">
                                            <span>⏱️ 租期: {item.leaseTermMonths} 个月</span>
                                            <span>🔑 拟搬入: {item.moveInDate}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className={getStatusBadge(item.status)}>{item.status}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>
        </div>
    );
}