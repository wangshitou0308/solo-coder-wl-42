import { useState } from 'react';
import {
  Table,
  Button,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Popconfirm,
  message,
  Card,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Plus, Edit2, Trash2, Users } from 'lucide-react';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import { User, UserRole } from '../../types';

const { Option } = Select;

const ROLE_LABELS: Record<UserRole, string> = {
  owner: '种植户',
  worker: '帮工',
};

const ROLE_COLORS: Record<UserRole, string> = {
  owner: 'green',
  worker: 'blue',
};

const UsersPage = () => {
  const { user } = useAuthStore();
  const { users, addUser, updateUser, deleteUser } = useDataStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: User) => {
    setEditingUser(record);
    form.setFieldsValue({
      username: record.username,
      name: record.name,
      role: record.role,
      password: '',
    });
    setModalVisible(true);
  };

  const handleDelete = (record: User) => {
    if (user?.id === record.id) {
      message.error('不能删除自己！');
      return;
    }
    deleteUser(record.id);
    message.success('删除成功！');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (editingUser) {
        const updates: Partial<User> = {
          username: values.username,
          name: values.name,
          role: values.role,
        };
        if (values.password) {
          updates.password = values.password;
        }
        updateUser(editingUser.id, updates);
        message.success('编辑成功！');
      } else {
        addUser({
          username: values.username,
          name: values.name,
          password: values.password,
          role: values.role,
        });
        message.success('新增成功！');
      }

      setModalVisible(false);
      setEditingUser(null);
    } catch (error) {
      console.error('表单验证失败:', error);
    }
  };

  const columns: ColumnsType<User> = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      width: 200,
      render: (text: string) => <span className="font-medium">{text}</span>,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      align: 'center' as const,
      render: (role: UserRole) => (
        <Tag color={ROLE_COLORS[role]}>{ROLE_LABELS[role]}</Tag>
      ),
    },
    {
      title: '创建日期',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: User) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<Edit2 size={14} />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该用户吗？"
            description={user?.id === record.id ? '不能删除自己！' : '删除后无法恢复'}
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
            disabled={user?.id === record.id}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<Trash2 size={14} />}
              disabled={user?.id === record.id}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">用户管理</h1>
          <p className="text-gray-500">管理系统用户账号和权限</p>
        </div>
        <Button
          type="primary"
          size="large"
          icon={<Plus size={18} />}
          onClick={handleAdd}
          className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
        >
          新增用户
        </Button>
      </div>

      <Card className="shadow-md rounded-xl border-0">
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          scroll={{ x: 900 }}
        />
      </Card>

      <Modal
        title={
          <Space>
            <Users size={20} />
            <span>{editingUser ? '编辑用户' : '新增用户'}</span>
          </Space>
        }
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => {
          setModalVisible(false);
          setEditingUser(null);
        }}
        okText="确认提交"
        cancelText="取消"
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item
            name="name"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select placeholder="请选择角色">
              <Option value="owner">种植户</Option>
              <Option value="worker">帮工</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="password"
            label={editingUser ? '新密码（不修改请留空）' : '密码'}
            rules={
              editingUser
                ? []
                : [{ required: true, message: '请输入密码' }]
            }
          >
            <Input.Password placeholder={editingUser ? '不修改请留空' : '请输入密码'} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UsersPage;
