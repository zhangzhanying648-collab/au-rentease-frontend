import type {LoginRequest, LoginResponse} from "../types/auth.ts";
import api from "./api.ts";

export const authService = {
    /**
     * 用户登录接口
     * @param data
     * 返回一个Promise，里面包裹着LoginResponse（包含tocken）
     */
    /**
     * 用户登录接口
     */
    login: async (data: LoginRequest): Promise<LoginResponse> => {
        // eslint-disable-next-line no-useless-catch
        try {
            // 1. 发起请求。如果是 401，Axios 会直接跳进下面的 catch 块
            const response = await api.post<LoginResponse>('/auth/login', data);

            // 2. 只有 200 OK 成功响应才会走到这里
            if (response?.data?.token) {
                localStorage.setItem('rentease_token', response.data.token);
                localStorage.setItem('role', response.data.role);
                return response.data;
            }

            throw new Error('Invalid response structure from server');

        } catch (error) {
            // 🚀 核心战术：把 Axios 的 401 原始毒液原封不动地往上抛！
            // 这样上层的 Login.tsx 才能用 axios.isAxiosError(error) 100% 精准拦截它！
            throw error;
        }
    },

    /**
     * 用户登出
     */
    logout: async () => {
        try {
            // 🚀 顺着你配好拦截器的 api 实例直接盲发 POST
            // 它会自动把本地的 rentease_token 塞进 Authorization Header
            await api.post("/auth/logout");
            console.info("✅ 后端注销闭环成功");
        } catch (error) {
            console.error("⚠️ 后端撤销凭证失败:", error);
        } finally {
            // 彻底斩断前后端所有网络与物理联系
            localStorage.removeItem("rentease_token");
            window.location.href = "/login";
        }
    }
};