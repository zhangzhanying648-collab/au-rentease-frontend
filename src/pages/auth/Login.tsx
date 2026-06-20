import React, { useState } from 'react';
import { authService } from '../../services/authService';
import type { LoginRequest } from "../../types/auth.ts";
// 🚀 核心修复：这样导入，axios 才是那个能直接调用的核心对象，AxiosError 是类型守卫
import axios from "axios";
import {useNavigate} from "react-router-dom";

export default function Login() {
    const navigate = useNavigate();//声明路由导航扳机

    // 🌟 React 第二板斧：利用 State 绑定表单输入框
    const [formData, setFormData] = useState<LoginRequest>({
        username: '',
        password: ''
    });

    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // 监听输入框变化的通用函数
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // 🚀 核心：提交表单联调后端
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');

        try {
            console.log('正在向后端弹药库发起登录请求...', formData);
            // 💡 异步调用我们在上一节封装的 authService
            const result = await authService.login(formData);
            console.log('🎉 登录大满贯！拿到后端回传数据:', result);

            // alert(`Welcome back, ${result.username}! 身份为: ${result.role}`);
            // 成功后，未来这里将使用路由跳转到 /dashboard 或主页
            const role = result.role;
            if (role === 'ADMIN' || role === 'LANDLORD') {
                navigate('/management', { replace: true });
            }else {
                // 如果是普通租客不小心点进来了，登录完还是送回房源首页
                navigate('/');
            }
        } catch (error: unknown) {
            console.error('💥 登录遭遇战落败:', error);

            // 🚀 此时 axios.isAxiosError 将完美生效！
            if (axios.isAxiosError(error)) {
                const statusCode = error.response?.status;
                // 💡 将后端的返回数据结构直接断言为期望的结构，优雅告别 unknown
                const serverData = error.response?.data as { message?: string; error?: string } | undefined;

                console.log('后端丢出来的原始毒液数据:', serverData);

                // 智能清洗后端 401 报错
                if (statusCode === 401) {
                    setErrorMessage(serverData?.message || 'Incorrect username or password. Please try again.');
                } else {
                    setErrorMessage(serverData?.message || serverData?.error || `Server error (${statusCode})`);
                }

            } else if (error instanceof Error) {
                // 处理非 Axios 引发的原生常规 JS 错误
                setErrorMessage(error.message);
            } else {
                // 极端的未知兜底
                setErrorMessage('An unexpected error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        // 🎨 Tailwind 艺术：打造一个全屏居中的、具有澳洲现代地产高级感的登录背景
        <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-brand-primary to-emerald-900">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-2xl transition-all">

                {/* LOGO 与标语看板 */}
                <div className="text-center">
                    <h1 className="text-4xl font-extrabold tracking-tight text-brand-primary">
                        AU <span className="text-emerald-500 font-light">RentEase</span>
                    </h1>
                    <p className="mt-2 text-sm text-gray-500 font-medium">
                        Your Premier Rental Ecosystem in Australia
                    </p>
                </div>

                {/* 错误警报横幅 */}
                {errorMessage && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded text-sm text-red-700 animate-pulse">
                        ⚠️ {errorMessage}
                    </div>
                )}

                {/* 真正的 HTML 表单开始 */}
                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-4 rounded-md shadow-sm">

                        {/* 账号输入框 */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                                Username / Email
                            </label>
                            <input
                                type="text"
                                name="username"
                                required
                                value={formData.username}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent sm:text-sm"
                                placeholder="Enter your username"
                            />
                        </div>

                        {/* 密码输入框 */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent sm:text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {/* 备选项（记住我与找回密码，先占位，凸显商业系统质感） */}
                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center text-gray-600 cursor-pointer">
                            <input type="checkbox" className="h-4 w-4 text-brand-primary focus:ring-brand-primary border-gray-300 rounded" />
                            <span className="ml-2">Remember me</span>
                        </label>
                        <a href="#" className="font-medium text-emerald-600 hover:text-emerald-700 transition-colors">
                            Forgot password?
                        </a>
                    </div>

                    {/* 冲锋按钮 */}
                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-brand-primary hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:opacity-50 transition-all shadow-lg"
                        >
                            {loading ? (
                                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Authenticating...
                </span>
                            ) : 'Sign In'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}