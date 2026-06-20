// import React, { useState } from 'react';
import {Avatar, Badge, Breadcrumb, Button, Dropdown, Layout, Menu, Space, theme} from 'antd';
import {
    AppstoreOutlined,
    BellOutlined,
    GlobalOutlined,
    HomeOutlined,
    KeyOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    QuestionCircleOutlined,
    SettingOutlined,
    TableOutlined,
    UserOutlined
} from '@ant-design/icons';
import {useEffect, useMemo, useState} from "react";
import {Route, Routes, useLocation, useNavigate} from "react-router-dom";
import RenterTrackingPanel from "../dashboard/RenterTrackingPanel.tsx";
import LandlordDashboard from "../dashboard/LandlordDashboard.tsx";
import PropertyList from "./PropertyManagement";
import AppTest from "../learn/AppTest.tsx";
import {useNotifications} from "../../hooks/useNotifications.ts";
import NotificationPortal from "../../components/NotificationPortal.tsx";

const { Header, Sider, Content } = Layout;

const SystemSettings=()=>(
    <div style={{padding:'24px'}}>
        <h2>系统设置</h2>
        <hr/>
        <p>这是系统设置页面的内容</p>
    </div>
);

function SkeletonLayout() {
    const [collapsed, setCollapsed] = useState(false);
    const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken(); // 动态获取Antd全局 token

    const navigate = useNavigate();
    const location=useLocation();

    const userRole = localStorage.getItem("role")||'TENANT';

    // 🌟 一行代码引入全部通知核心逻辑
    const noticeProps = useNotifications();

    const allMenuItems=useMemo(()=>[
        {
            key: '/management',
            icon: <AppstoreOutlined />,
            label: '大盘控制台',
            roles:['ADMIN']
        },
        {
            key: '/management/landlord-view',
            icon: <HomeOutlined />,
            label: '房源管理',
            roles:['ADMIN','LANDLORD']
        },
        {
            key: '/management/property-list',
            icon: <TableOutlined />,
            label: '房源管理Antd',
            roles:['ADMIN','LANDLORD']
        },
        {
            key: '/management/tenant-view',
            icon: <KeyOutlined />,
            label: '我的租赁',
            roles:['TENANT','ADMIN',]
        },
        {
            key: '/management/settings',
            icon: <SettingOutlined />,
            label: '系统设置',
            roles:['ADMIN']
        },
        // 🌟 新增：所有角色都可以看到的“返回前台首页”
        {
            key: 'RETURN_TO_HOME', // 给一个特殊的特殊 Key
            icon: <GlobalOutlined />, // 记得在顶部 import { HomeOutlined } from '@ant-design/icons';
            label: '返回门户首页',
            roles: ['ADMIN', 'LANDLORD', 'TENANT']
        }
    ],[]);

    const filteredMenuItems = useMemo(() => {
        return allMenuItems.filter(item => {
            return item.roles.includes(userRole);
        });
    }, [allMenuItems, userRole]);

// 🌟 核心修改【一】：去掉对 '/' 的拦截，防止后退时死循环卡死在前台
    useEffect(() => {
        // 判定条件精简：只有当前路径确确实实停留在管理端中转根路由时，才执行分流
        if (location.pathname === '/management' || location.pathname === '/management/') {
            if (filteredMenuItems.length > 0) {
                const defaultPath = filteredMenuItems[0].key;
                navigate(defaultPath, { replace: true });
            }
        }
    }, [location.pathname, filteredMenuItems, navigate]);



    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider trigger={null} collapsible collapsed={collapsed}>
                <div style={{
                    height: 32,
                    margin: 16,
                    background: 'rgba(255,255,255,0.2)',
                    borderRadius: 6,
                    display: 'flex',          // 开启弹性布局
                    alignItems: 'center',      // 垂直居中
                    justifyContent: 'center',  // 水平居中
                    color: '#fff',            // 文字颜色为白色
                    fontWeight: 'bold',       // 文字加粗
                    whiteSpace: 'nowrap',     // 防止文字折行
                    overflow: 'hidden',       // 超出部分隐藏
                    padding: '0 8px'          // 左右内边距
                }}>
                    {collapsed ? "AU" : "AU-rentease"}
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    // 🌟 核心修改【二】：在这里拦截返回首页的特殊 Key，放行出城
                    onClick={(e) => {
                        if (e.key === 'RETURN_TO_HOME') {
                            navigate("/"); // 顺滑切回前台门户主路由
                        } else {
                            navigate(e.key); // 正常后台内切
                        }
                    }}
                    items={filteredMenuItems}
                />
            </Sider>
            <Layout>
                <Header style={{
                    padding: '0 24px 0 0', // 右边留出 24px 边距
                    background: colorBgContainer,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between', // 让左侧按钮/面包屑和右侧个人信息两端对齐
                    boxShadow: '0 1px 4px rgba(0,21,41,.08)', // 加一条淡淡的投影，增强层次感
                    position: 'relative',
                    zIndex: 1
                }}>
                    {/* 左侧：折叠按钮 + 面包屑导航 */}
                    <Space align="center" size={16}>
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{ fontSize: '16px', width: 64, height: 64 }}
                        />
                        {/* 动态面包屑，大幅提升内页高级感 */}
                        <Breadcrumb
                            items={[
                                { title: '管理后台' },
                                { title: userRole === 'LANDLORD' ? '房东控制台' : '系统管理' },
                                { title: location.pathname.split('/').pop() || '概览' }
                            ]}
                        />
                    </Space>

                    {/* 右侧：全局动态、帮助、以及用户头像下拉菜单 */}
                    <Space align="center" size={24}>
                        {/* 帮助文档图标 */}
                        <Button type="text" icon={<QuestionCircleOutlined />} style={{ fontSize: '18px' }} title="帮助文档" />

                        {/* 消息通知红点：未来可以对接你的 /ws/notifications 动态 */}
                        {/* 🌟 替换掉原来的微章，完美关联通知中心 */}
                        <Badge count={noticeProps.unreadCount} size="small" offset={[2, -2]}>
                            <Button
                                type="text"
                                icon={<BellOutlined />}
                                style={{ fontSize: '18px' }}
                                onClick={() => noticeProps.setIsTrayOpen(!noticeProps.isTrayOpen)}
                            />
                        </Badge>

                        {/* 用户头像下拉菜单 */}
                        <Dropdown
                            menu={{
                                items: [
                                    {
                                        key: 'profile',
                                        icon: <UserOutlined />,
                                        label: '个人中心',
                                    },
                                    {
                                        type: 'divider', // 分割线
                                    },
                                    {
                                        key: 'logout',
                                        icon: <LogoutOutlined />,
                                        label: '退出登录',
                                        danger: true,
                                        onClick: () => {
                                            localStorage.clear(); // 清理身份卡
                                            navigate('/login');   // 退回登录页
                                        }
                                    },
                                ],
                            }}
                            placement="bottomRight"
                            arrow
                        >
                            <Space style={{ cursor: 'pointer', padding: '0 8px', height: 64 }} className="header-avatar-dropdown">
                                {/* 这里的头像可以根据业务换成真实的 url */}
                                <Avatar style={{ backgroundColor: '#1890ff' }} icon={<UserOutlined />} />
                                <span style={{ fontWeight: 500, color: 'rgba(0, 0, 0, 0.85)' }}>
                    {userRole === 'LANDLORD' ? '房东账户' : '系统管理员'}
                </span>
                            </Space>
                        </Dropdown>
                    </Space>
                </Header>
                <Content style={{ minHeight: 280, background: colorBgContainer, borderRadius: borderRadiusLG }}>
                    <Routes>
                        <Route path={"/"} element={<AppTest/>}></Route>
                        <Route path={"/landlord-view"} element={<LandlordDashboard/>}></Route>
                        <Route path={"/property-list"} element={<PropertyList/>}></Route>
                        <Route path={"/tenant-view"} element={<RenterTrackingPanel/>}></Route>
                        <Route path={"/settings"} element={<SystemSettings/>}></Route>
                    </Routes>
                </Content>

            </Layout>

            {/* 🌟 挂载全局通知 UI 传送门 */}
            <NotificationPortal
                {...noticeProps}
                onItemClick={() => navigate(`/management/property-list`)} // 后台跳往管理列表
            />



        </Layout>
    );
}

export default function AppSkeleton() {
    return (
            <SkeletonLayout />

    );
}