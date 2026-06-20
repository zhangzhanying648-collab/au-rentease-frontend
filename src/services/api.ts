
//创建一个AXios的实例
import * as axios from "axios";

const api=axios.create({
    baseURL: '/api', //这里写 '/api'，Vite 就会自动帮我们转发到 http://localhost:8080
    timeout: 10000, //10秒超时
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * 请求拦截器（request interceptor）
 * 在每次一个请求发出前，保安会自动检测本地有没有JWT token，如果有，自动塞进Authorization请求头里，
 * 免去你在每个业务页面手动写请求头的痛苦
 */
api.interceptors.request.use(
    (config)=>{
        const token=localStorage.getItem("rentease_token");
        if(token&&config.headers){
            //澳洲标准的 Bearer Token 格式，注意 Bearer 后面有个空格
            config.headers.Authorization=`Bearer ${token}`;
        }
        return config;
    },
    (error)=>{
        return Promise.reject(error);
    }
);

/**
 * 响应拦截器（response interceptor）
 * 当后端返回数据或报错时，第一时间拦截
 * 如果发现后端丢回来401（未登录或token过期），直接清空缓存，并把用户踢回到登录页
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // 🚀 2. 核心修复：只有当“不是”在登录页面过期的请求，才执行强行踢回登录页
        // 如果是登录接口（/auth/login）本身报的 401，拦截器必须放行，交给 Login.tsx 处理！
        if (error.response && error.response.status === 401) {
            const isLoginRequest = error.config?.url?.includes('/auth/login');

            if (!isLoginRequest) {
                console.warn('登录已过期或凭证无效，正在清理账户...');
                localStorage.removeItem("rentease_token");
                /**
                 * 这一句，为了调试方便，暂时注释掉。正式发布时需要打开。
                 */
                // window.location.href = '/login';
                return Promise.reject(error); // 必须打断
            }
        }

        // 🚀 3. 核心修复：无论发生什么错误，必须把毒液继续抛给上层，绝对不能悄悄吞掉！
        return Promise.reject(error);
    }
);

export default api;
