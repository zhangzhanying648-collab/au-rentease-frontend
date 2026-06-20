import { Form, Input, Button, Checkbox, message } from 'antd';

export default function UserLoginForm() {
    // 创建可编程控制的表单实例
    const [form] = Form.useForm();

    const onFinish = (values: any) => {
        console.log('清洗后的表单提交数据:', values);
        message.success('登录验证成功，正在同步状态...');
    };

    return (
        <Form
            form={form}
            name="auth_login"
            layout="vertical"
            onFinish={onFinish}
            initialValues={{ remember: true }}
            style={{ maxWidth: 400 }}
        >
            {/* 声明式校验规约 */}
            <Form.Item
                label="电子邮箱 (Username)"
                name="email"
                rules={[
                    { required: true, message: '请输入邮箱地址！' },
                    { type: 'email', message: '请输入有效的合法邮箱结构！' }
                ]}
            >
                <Input placeholder="example@rentease.com" />
            </Form.Item>

            <Form.Item
                label="安全密码 (Password)"
                name="password"
                rules={[{ required: true, min: 6, message: '密码长度不能少于 6 位！' }]}
            >
                <Input.Password placeholder="请输入密码" />
            </Form.Item>

            <Form.Item name="remember" valuePropName="checked">
                <Checkbox>记住这台设备的登录凭证</Checkbox>
            </Form.Item>

            <Form.Item>
                <Button type="primary" htmlType="submit" block>
                    立即安全登录
                </Button>
            </Form.Item>
        </Form>
    );
}