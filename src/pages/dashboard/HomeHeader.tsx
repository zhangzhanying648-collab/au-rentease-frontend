import {useNavigate} from "react-router-dom";
import {Avatar, Button, Dropdown, type MenuProps} from 'antd';
import {DashboardOutlined, HomeOutlined, LogoutOutlined, UserOutlined} from '@ant-design/icons';
import {authService} from "../../services/authService.ts";
import NotificationPortal from "../../components/NotificationPortal.tsx";
import {useNotifications} from "../../hooks/useNotifications.ts";

export default function HomeHeader() {
    const navigate = useNavigate();
// 🌟 一行代码：接管原先所有的 WebSocket 链接、未读数计算和侧边栏打开状态
    const noticeProps = useNotifications();




    // 🌟 1. 从本地获取 Token 和角色身份
    const token = localStorage.getItem('rentease_token');
    const role = localStorage.getItem('role'); // 'ADMIN' / 'LANDLORD' / 'TENANT'


    // 🌟 2. 退出登录逻辑
    const handleLogout = () => {
        authService.logout();
    };



    // 🌟 3. 动态构建悬浮下拉菜单项
    const menuItems: MenuProps['items'] = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: '个人中心',
            onClick: () => navigate('/profile')
        },
    ];

    // 💡 核心权限判断：如果是管理员（ADMIN）或房东（LANDLORD），才在菜单里塞入“进入管理后台”的选项
    if (role === 'ADMIN' || role === 'LANDLORD') {
        menuItems.push({
            key: 'backend',
            icon: <DashboardOutlined />,
            label: '进入管理后台',
            onClick: () => navigate('/management') // 对应你配置的 /management/* 或 /homepage/* 路由
        });
    }

    // 分割线与退出登录
    menuItems.push({ type: 'divider' });
    menuItems.push({
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        danger: true, // 红色警示样式
        onClick: handleLogout
    });

    return (
        <header style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 50px',
            height: '64px',
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px #f0f1f2',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            {/* 左侧 Logo */}
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1890ff', cursor: 'pointer' }} onClick={() => navigate('/')}>
                <HomeOutlined style={{ marginRight: 8 }} /> RentEase 租房网
            </div>

            {/* 中间主导航链接（示例） */}
            <div style={{ display: 'flex', gap: '30px' }}>
                <span style={{ cursor: 'pointer', fontWeight: '500' }} onClick={() => navigate('/')}>首页看房</span>
                <span style={{ cursor: 'pointer', color: '#666' }}>寻找房源</span>
                <span style={{ cursor: 'pointer', color: '#666' }}>关于我们</span>
            </div>


            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>

                {/* 常驻工业级小铃铛 🔔 */}
                {/* 🔔 极其清爽的常驻小铃铛：所有状态（noticeProps.xxxx）均绑定自 Hook */}
                <button
                    onClick={() => noticeProps.setIsTrayOpen(!noticeProps.isTrayOpen)}
                    className="relative p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition cursor-pointer flex items-center justify-center"
                    style={{ border: 'none', outline: 'none' }}
                >
                    <span className="text-xl leading-none">🔔</span>
                    {noticeProps.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center animate-pulse border-2 border-white">
                                {noticeProps.unreadCount}
                            </span>
                    )}
                </button>

                {/* 登录状态看板群组 */}
                <div>
                    {token ? (
                        /* 🌟 已登录状态：展示头像 + 悬浮菜单 */
                        <Dropdown menu={{ items: menuItems }} placement="bottomRight" arrow>
                            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Avatar style={{ backgroundColor: '#1890ff' }} icon={<UserOutlined />} />
                                <span style={{ fontSize: '14px', color: '#333', fontWeight: 600 }}>
                                    {role === 'ADMIN' ? '管理员' : role === 'LANDLORD' ? '房东大佬' : '普通租客'}
                                </span>
                            </div>
                        </Dropdown>
                    ) : (
                        /* 🌟 未登录状态：展示普通登录按钮 */
                        <Button type="primary" shape="round" onClick={() => navigate('/login')}>
                            登录 / 注册
                        </Button>
                    )}
                </div>
            </div>


            {/* 🌟 核心挂载点：将解耦出来的通知 UI 组件放到这里。
                1. 传入所有 Hook 获取的数据状态。
                2. onItemClick 里定义前台专用的跳转逻辑：点击哪条消息，就跳到对应房源的详情页。 */}
            <NotificationPortal
                {...noticeProps}
                onItemClick={(n) => navigate(`/properties/${n.propertyId}`)}
            />
        </header>
    );
}