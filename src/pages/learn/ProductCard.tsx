import {useEffect, useState} from "react";
import type {Property} from "../../types/property.ts";
// 引入内部弹性 API 网关用来置换 S3 图片链接
import api from "../../services/api.ts";

// 🌟 扩展 Props 契约：完美兼容 AppTest 传过来的 imageObjectKeys 数组
interface ProductCardProps {
    item: Property;
    imageObjectKeys?: string[]; // 允许缺省，防止其他页面调用时未传导致报错
}

export const ProductCard = ({ item, imageObjectKeys }: ProductCardProps) => {
    // 内部库存状态机
    const [availableStatus, setAvailableStatus] = useState<boolean>(item.status === 'AVAILABLE');
    // 🌟 新增：存放该卡片获取到的 S3 真实图片预览 URL
    const [imgUrl, setImgUrl] = useState<string>("https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=600&q=80");

    // 🚀 异步流触发：如果组件拿到了图片 Key，主动去网关换领带有防盗链签名的真实预览 URL
    useEffect(() => {
        const fetchCardImage = async () => {
            if (imageObjectKeys && imageObjectKeys.length > 0) {
                try {
                    const firstKey = imageObjectKeys[0];
                    const res = await api.get("/files/view-url", {
                        params: { objectKey: firstKey }
                    });
                    if (res.data) {
                        setImgUrl(res.data);
                    }
                } catch (err) {
                    console.error(`[ProductCard] 换取房源 #${item.id} 的 S3 签名图片失败:`, err);
                }
            }
        };
        fetchCardImage();
    }, [imageObjectKeys, item.id]);

    return (
        <div style={{
            border: '1px solid #e0e0e0',
            borderRadius: '12px',
            padding: '16px',
            margin: '12px',
            width: '280px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'between',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
            // 🌟 修复点：将原本报错的 status 修正为 item.status，且可用状态机联动改变背景色
            backgroundColor: availableStatus ? '#ffffff' : '#f8fafc'
        }}>

            {/* 🌟 新增：并网渲染房源真实图片舱 */}
            <div style={{
                width: '100%',
                aspectRatio: '16/10',
                borderRadius: '8px',
                backgroundColor: '#f1f5f9',
                overflow: 'hidden',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                {imgUrl ? (
                    <img src={imgUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                    <span style={{ fontSize: '11px', color: '#94a3b8' }}>📷 暂无资产图像 / 加载中</span>
                )}
            </div>

            <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'bold' }}>
                ID: #{item.id} | {item.title || "未命名资产"}
            </span>

            <h3 style={{ margin: '4px 0 8px 0', fontSize: '18px', fontWeight: 800, color: '#1e293b' }}>
                {item.propertyType ? item.propertyType.toUpperCase() : 'UNKNOWN'}
            </h3>

            <div style={{ fontSize: '14px', color: '#334155'}}>
                <p style={{ margin: '2px 0', fontWeight: 'black', color: '#2563eb', fontSize: '18px' }}>
                    ${item.pricePerWeek ? item.pricePerWeek.toFixed(2) : '0.00'} <span style={{ fontSize: '10px', color: '#64748b' }}>AUD/W</span>
                </p>
                <p style={{ margin: '2px 0', fontSize: '12px' }}>📍 {item.streetAddress}, {item.suburb}, {item.state} {item.postcode}</p>
                <p style={{ margin: '2px 0', fontSize: '12px' }}>🛏️ 卧室: {item.bedrooms} 间 | 🚗 车位: {item.carSpaces} 个</p>
            </div>

            <p style={{
                fontSize: '11px',
                color: '#64748b',
                margin: '8px 0',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                minHeight: '32px'
            }}>
                {item.description || "暂无该澳洲房源的相关描述信息。"}
            </p>

            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {availableStatus ? (
                    <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 'bold' }}>● 火热招租中</span>
                ) : (
                    <span style={{ color: '#ef4444', fontSize: '13px', fontWeight: 'bold' }}>● 暂不可租</span>
                )}

                <button
                    onClick={() => setAvailableStatus(!availableStatus)}
                    style={{
                        padding: '4px 10px',
                        cursor: 'pointer',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#fff',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        color: '#475569',
                        transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                >
                    切换状态
                </button>
            </div>
        </div>
    );
};