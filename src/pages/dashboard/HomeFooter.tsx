import { useNavigate } from "react-router-dom";

export default function HomeFooter() {
    const navigate = useNavigate();

    return (
        <footer style={{
            backgroundColor: '#f5f5f5',
            padding: '24px 50px',
            textAlign: 'center',
            color: '#666',
            fontSize: '14px',
            borderTop: '1px solid #e8e8e8'
        }}>
            <div>Copyright © 2026 RentEase | Tel: 0423-298-658</div>

            {/* 🌟 方案二核心：低调的隐藏入口 */}
            <div style={{ marginTop: '8px' }}>
                <span
                    onClick={() => navigate('/login')}
                    style={{
                        color: '#bfbfbf',       // 使用极浅的灰色，让它不显眼
                        cursor: 'pointer',
                        fontSize: '12px',
                        transition: 'color 0.3s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#1890ff'} // 鼠标悬浮时才变蓝
                    onMouseLeave={(e) => e.currentTarget.style.color = '#bfbfbf'}
                >
                    Stuff Entry
                </span>
            </div>
        </footer>
    );
}