import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import App from './App';
import './index.css';
import { initializeData } from './utils/storage';
import { useAuthStore } from './store/authStore';
import { useDataStore } from './store/dataStore';

dayjs.locale('zh-cn');

const RootComponent = () => {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const loadData = useDataStore((state) => state.loadData);

  useEffect(() => {
    initializeData();
    checkAuth();
    loadData();
  }, [checkAuth, loadData]);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#2D5A27',
          colorInfo: '#2D5A27',
          colorSuccess: '#22c55e',
          colorWarning: '#f97316',
          colorError: '#ef4444',
          borderRadius: 8,
          fontFamily: 'Noto Sans SC, -apple-system, BlinkMacSystemFont, sans-serif',
        },
        components: {
          Button: {
            colorPrimary: '#2D5A27',
            algorithm: true,
          },
          Card: {
            borderRadiusLG: 12,
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootComponent />
  </StrictMode>,
);
