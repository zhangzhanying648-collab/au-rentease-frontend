import {useEffect, useState} from "react";
// 🌟 核心引入：引入最新的后端实体 VO 统一规范
import type {PropertyResponseVo} from "../../types/PropertyResponseVo.ts";
import api from "../../services/api.ts";
import AssetTable from "../antd/AssetTable.tsx";
import {ProductCard} from "./ProductCard.tsx";

export default function AppTest() {
    // 🚀 核心重构：将状态机持有的数据类型从 Property[] 升级为 PropertyResponseVo[]
    const [propertiesVo, setPropertiesVo] = useState<PropertyResponseVo[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchData = async () => {
            console.log("🚀 [AppTest] 开始请求后端最新的 VO 聚合数据架构...");
            try {
                // 🌟 配合后端：泛型调整为最新的 PropertyResponseVo[]
                const response = await api.get<PropertyResponseVo[]>("/properties/search");
                setPropertiesVo(response.data);
                console.log("✅ [AppTest] 成功捞出 VO 级房源流：", response.data);
            } catch (err) {
                console.error("❌ 获取房源列表失败", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div style={{ padding: '24px', color: '#94a3b8', fontWeight: 'bold' }}>
                ⏳ 正在调度联调测试环境房源集群...
            </div>
        );
    }

    // 🌟 核心适配提取：通过 Stream Map 算子，把 VO 数组里的纯基本信息 Property 提取出来给表格用
    // 这样做可以确保老组件 AssetTable 在完全不改动内部逻辑的情况下，依然能完美并网运行！
    const pureProperties = propertiesVo.map(vo => vo.property);

    return (
        <div style={{ padding: '24px', backgroundColor: '#fafafa', minHeight: '100vh' }}>
            <h3 style={{ fontWeight: 900, color: '#1e293b' }}>房源管理系统 (联调集成测试面板)</h3>
            <span style={{ fontSize: '11px', color: '#3b82f6', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
                DATA LAYER: PROPERTY_RESPONSE_VO ARCHITECTURE
            </span>
            <hr style={{ border: '0', borderTop: '1px solid #e2e8f0', marginBottom: '24px' }} />

            {/* 1. 资产数据表格层 */}
            <div style={{ marginBottom: '30px', backgroundColor: '#fff', padding: '16px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}>
                <h4 style={{ margin: '0 0 12px 0', fontWeight: 700, color: '#64748b' }}>📊 核心字段流视图</h4>
                {/* 传入我们清洗提取出来的纯物理 Property 数组 */}
                <AssetTable items={pureProperties} />
            </div>

            {/* 2. 房源资产卡片矩阵层 */}
            <h4 style={{ margin: '0 0 16px 0', fontWeight: 700, color: '#64748b' }}>🖼️ 资产矩阵卡片视图</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                {propertiesVo.map((vo) => {
                    // 🚀 核心改动点：为了不破坏原有 ProductCard 的入参契约，
                    // 我们直接将 vo.property 传给 item，同时可以把图片 keys 数组通过新属性拓展进去
                    return (
                        <ProductCard
                            key={vo.property.id}
                            item={vo.property}
                            imageObjectKeys={vo.imageObjectKeys} // 备用拓展：如果你的 ProductCard 内部要渲染 S3 图片，可以直接读这个属性
                        />
                    );
                })}
            </div>
        </div>
    );
}