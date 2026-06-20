//规定一个登录请求必须是这样
export interface LoginRequest {
    username: string;
    password: string;
}

//规定后端登录成功后，吐出来的数据结构
export interface LoginResponse {
    token: string;
    username: string;
    role: string;   // 例如: "TENANT"（租客）或 "LANDLORD"（房东）
}

