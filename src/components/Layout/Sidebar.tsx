import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Thermometer,
  Leaf,
  Factory,
  PackageOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  UserCircle,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const menuItems = [
  {
    path: '/dashboard',
    label: '数据看板',
    icon: LayoutDashboard,
    roles: ['owner', 'worker'],
  },
  {
    path: '/batches',
    label: '菌棒批次',
    icon: Package,
    roles: ['owner', 'worker'],
  },
  {
    path: '/inspection',
    label: '环境巡检',
    icon: Thermometer,
    roles: ['owner', 'worker'],
  },
  {
    path: '/harvest',
    label: '采收记录',
    icon: Leaf,
    roles: ['owner', 'worker'],
  },
  {
    path: '/processing',
    label: '加工管理',
    icon: Factory,
    roles: ['owner', 'worker'],
  },
  {
    path: '/supplies',
    label: '耗材管理',
    icon: PackageOpen,
    roles: ['owner', 'worker'],
  },
  {
    path: '/system/users',
    label: '用户管理',
    icon: UserCircle,
    roles: ['owner'],
  },
  {
    path: '/system/config',
    label: '基础配置',
    icon: Settings,
    roles: ['owner'],
  },
];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredMenuItems = menuItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <div
      className={`h-screen bg-gradient-to-b from-[#2D5A27] to-[#1a3d18] text-white flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-green-700/30">
        {!collapsed && (
          <h1 className="text-lg font-bold font-serif tracking-wide">
            🍄 菌菇种植管理
          </h1>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 hover:bg-green-700/30 rounded-lg transition-colors"
        >
          {collapsed ? (
            <ChevronRight size={20} />
          ) : (
            <ChevronLeft size={20} />
          )}
        </button>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        {filteredMenuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 mx-2 my-1 rounded-lg transition-all duration-200 group ${
                isActive
                  ? 'bg-[#E67E22] text-white shadow-lg'
                  : 'text-green-100 hover:bg-green-700/30 hover:text-white'
              }`
            }
          >
            <item.icon size={20} className="shrink-0" />
            {!collapsed && (
              <span className="ml-3 font-medium">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-green-700/30 p-4">
        {!collapsed && user && (
          <div className="mb-3 px-2">
            <p className="text-sm text-green-200">当前用户</p>
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-green-300">
              {user.role === 'owner' ? '种植户' : '帮工'}
            </p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center py-2.5 px-4 bg-red-500/20 hover:bg-red-500/40 text-red-200 hover:text-red-100 rounded-lg transition-colors"
        >
          <LogOut size={18} />
          {!collapsed && <span className="ml-2">退出登录</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
