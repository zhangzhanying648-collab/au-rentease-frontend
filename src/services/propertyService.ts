import api from "./api.ts";
import axios from "axios";
import type {PropertySearchCriteria} from "../types/propertysearchcriteria.ts";
import type {PropertyResponseVo} from "../types/PropertyResponseVo.ts";

export const propertyService = {
    searchProperties: async (criteria: PropertySearchCriteria) => { // 👈 彻底消灭 any，去掉了多余的冒号
        // 将对象过滤掉空值后转换为 URL 键值对查询参数
        const cleanCriteria = Object.fromEntries(
            Object.entries(criteria).filter(([_, v]) => v !== "" && v !== null && v !== undefined)
        );

        // 这里的 params 此时会受到强类型保护，非常安全
        const response = await api.get("/properties/search", { params: cleanCriteria });
        return response.data;
    },

    getMyProperties:async (): Promise<PropertyResponseVo[]> => {
        try{
            const response=await api.get<PropertyResponseVo[]>("/properties/list");
            return response.data;
        }catch(error){
            console.error("获取房源列别失败:"+error);
            throw error;
        }
    },

    uploadFileToS3: async (file:File): Promise<string> => {
        const presignRes = await api.get('/files/presigned-upload', {
            params: { filename: file.name }
        });

        const  {objectKey,uploadUrl} = presignRes.data;

        await axios.put(uploadUrl,file,{
            headers:{
                "Content-Type": file.type||"image/jpeg"
            }
        });

        return objectKey;
    }
};

export const renterService = {
    /**
     * 租客：获取当前登录用户的全部看房预约行程
     */
    getMyInspections: async () => {
        const response = await api.get("/bookings/my");
        return response.data; // 后端返回 List<Booking>
    },

    /**
     * 租客：获取当前登录用户的全部租房申请单及审批进度
     */
    getMyApplications: async () => {
        const response = await api.get("/applications/my");
        return response.data; // 后端返回 List<Application>
    }
};

export const landlordService = {
    /**
     * 获取全系统所有租客提交的申请单（供中介审核）
     */
    getAllApplications: async () => {
        const response = await api.get("/admin/applications");
        return response.data;
    },


    /**
     * 审批或拒绝某份申请
     * @param id: 申请单ID
     * @param status: "APPROVED" 或 "REJECTED"
     */
    reviewApplication: async (id:number, status:"APPROVED"|"REJECTED"): Promise<void> => {
        const response = await api.patch(`/admin/applications/${id}/status`,{
            status: status,
        });
        return response.data;
    }


};