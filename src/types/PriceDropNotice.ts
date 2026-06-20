export interface PriceDropNotice {
    propertyId: number;
    title: string;
    oldPrice: number;
    newPrice: number;
    suburb: string;
    isRead: boolean; // 🌟 核心：标记单条通知是否已读
    receivedAt: string; // 🌟 可选：时间戳
}