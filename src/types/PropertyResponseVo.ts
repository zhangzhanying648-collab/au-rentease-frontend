// 1. 确保你有原有的 Property 类型定义（如果没有，可以根据你的资产字段补充）
// import type { Property } from "../../types/property.ts";

// 2. 🌟 新增：完美对接 Java 端 PropertyResponseVo 的前端接口
import type {Property} from "./property.ts";

export interface PropertyResponseVo {
    property: Property;            // 核心房源基本信息对象
    imageObjectKeys: string[];     // 多张图片的 Amazon S3 keys 数组
}