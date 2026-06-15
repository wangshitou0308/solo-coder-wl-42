import { Bell, Calendar, UserCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import dayjs from 'dayjs';

const Header = () => {
  const { user } = useAuthStore();
  const { inspections } = useDataStore();

  const unhandledCount = inspections.reduce((count, inspection) => {
    return count + inspection.contaminations.filter((c) => !c.handled).length;
  }, 0);

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-gray-600">
          <Calendar size={18} />
          <span className="font-medium">{dayjs().format('YYYY年MM月DD日 dddd')}</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors relative">
            <Bell size={20} className="text-gray-600" />
            {unhandledCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {unhandledCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#2D5A27] to-[#4a8c43] flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="hidden sm:block">
            <p className="font-medium text-gray-800 text-sm">{user?.name}</p>
            <p className="text-xs text-gray-500">
              {user?.role === 'owner' ? '种植户' : '帮工'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
