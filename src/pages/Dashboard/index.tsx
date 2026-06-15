import { useMemo } from 'react';
import { Row, Col, Card, Tag, Button, List, Empty } from 'antd';
import ReactECharts from 'echarts-for-react';
import {
  Package,
  Thermometer,
  Leaf,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  ArrowRight,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import StatCard from '../../components/Common/StatCard';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import {
  STATUS_LABELS,
  STATUS_COLORS,
  CONTAMINATION_LABELS,
  LOCATION_TYPE_LABELS,
} from '../../types';

const Dashboard = () => {
  const navigate = useNavigate();
  const { batches, inspections, harvests, supplies } = useDataStore();
  const { user } = useAuthStore();

  const stats = useMemo(() => {
    const activeBatches = batches.filter((b) => b.status !== 'discarded');
    const currentMonth = dayjs().format('YYYY-MM');
    
    const monthHarvests = harvests.filter((h) => 
      dayjs(h.date).format('YYYY-MM') === currentMonth
    );
    
    const totalYield = monthHarvests.reduce((sum, h) => sum + h.totalWeight, 0);
    const totalSales = monthHarvests.reduce((sum, h) => sum + (h.sales?.totalAmount || 0), 0);
    
    const unhandledContaminations = inspections.reduce((count, inspection) => {
      return count + inspection.contaminations.filter((c) => !c.handled).length;
    }, 0);

    const lowStockSupplies = supplies.filter((s) => s.stock < s.minStock).length;

    return {
      activeBatches: activeBatches.length,
      totalBatches: batches.length,
      totalYield: totalYield.toFixed(0),
      totalSales: totalSales.toFixed(0),
      unhandledContaminations,
      lowStockSupplies,
    };
  }, [batches, inspections, harvests, supplies]);

  const statusDistribution = useMemo(() => {
    const statusCount: Record<string, number> = {};
    batches.forEach((b) => {
      if (b.status !== 'discarded') {
        statusCount[b.status] = (statusCount[b.status] || 0) + 1;
      }
    });
    return {
      names: Object.keys(statusCount).map((k) => STATUS_LABELS[k as keyof typeof STATUS_LABELS]),
      values: Object.values(statusCount),
    };
  }, [batches]);

  const monthlyYieldByVariety = useMemo(() => {
    const currentYear = dayjs().year();
    const varietyData: Record<string, number> = {};
    
    harvests.forEach((h) => {
      if (dayjs(h.date).year() === currentYear) {
        const batch = batches.find((b) => b.id === h.batchId);
        if (batch) {
          varietyData[batch.variety] = (varietyData[batch.variety] || 0) + h.totalWeight;
        }
      }
    });

    return {
      names: Object.keys(varietyData),
      values: Object.values(varietyData),
    };
  }, [harvests, batches]);

  const batchRanking = useMemo(() => {
    const batchYield: Record<string, { name: string; variety: string; total: number }> = {};
    
    harvests.forEach((h) => {
      const batch = batches.find((b) => b.id === h.batchId);
      if (batch) {
        if (!batchYield[h.batchId]) {
          batchYield[h.batchId] = {
            name: batch.batchNo,
            variety: batch.variety,
            total: 0,
          };
        }
        batchYield[h.batchId].total += h.totalWeight;
      }
    });

    return Object.values(batchYield)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [harvests, batches]);

  const contaminationTrend = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => 
      dayjs().subtract(29 - i, 'day').format('YYYY-MM-DD')
    );
    
    const infectionRate = last30Days.map((date) => {
      const dayInspections = inspections.filter((i) => i.date === date);
      const totalInfected = dayInspections.reduce((sum, i) => 
        sum + i.contaminations.reduce((s, c) => s + c.affectedCount, 0), 0
      );
      const totalBatchesCount = batches.filter((b) => b.status !== 'discarded').reduce((sum, b) => sum + b.quantity, 0);
      return totalBatchesCount > 0 ? ((totalInfected / totalBatchesCount) * 100).toFixed(2) : '0';
    });

    return {
      dates: last30Days.map((d) => dayjs(d).format('MM-DD')),
      rates: infectionRate,
    };
  }, [inspections, batches]);

  const environmentTrend = useMemo(() => {
    const last15Days = Array.from({ length: 15 }, (_, i) => 
      dayjs().subtract(14 - i, 'day').format('YYYY-MM-DD')
    );

    const tempData = last15Days.map((date) => {
      const dayInspections = inspections.filter((i) => i.date === date && i.location.type === 'fruiting_shed');
      if (dayInspections.length > 0) {
        return dayInspections.reduce((sum, i) => sum + i.temperature, 0) / dayInspections.length;
      }
      return null;
    });

    const humidityData = last15Days.map((date) => {
      const dayInspections = inspections.filter((i) => i.date === date && i.location.type === 'fruiting_shed');
      if (dayInspections.length > 0) {
        return dayInspections.reduce((sum, i) => sum + i.humidity, 0) / dayInspections.length;
      }
      return null;
    });

    return {
      dates: last15Days.map((d) => dayjs(d).format('MM-DD')),
      temperatures: tempData,
      humidities: humidityData,
    };
  }, [inspections]);

  const annualComparison = useMemo(() => {
    const currentYear = dayjs().year();
    const lastYear = currentYear - 1;
    
    const varieties = [...new Set(batches.map((b) => b.variety))];
    
    const currentYearData = varieties.map((v) => {
      return harvests
        .filter((h) => {
          const batch = batches.find((b) => b.id === h.batchId);
          return batch?.variety === v && dayjs(h.date).year() === currentYear;
        })
        .reduce((sum, h) => sum + h.totalWeight, 0);
    });

    const lastYearData = varieties.map((v) => {
      return harvests
        .filter((h) => {
          const batch = batches.find((b) => b.id === h.batchId);
          return batch?.variety === v && dayjs(h.date).year() === lastYear;
        })
        .reduce((sum, h) => sum + h.totalWeight, 0);
    });

    const salesData = varieties.map((v) => {
      return harvests
        .filter((h) => {
          const batch = batches.find((b) => b.id === h.batchId);
          return batch?.variety === v && dayjs(h.date).year() === currentYear;
        })
        .reduce((sum, h) => sum + (h.sales?.totalAmount || 0), 0);
    });

    return {
      varieties,
      currentYear: currentYearData,
      lastYear: lastYearData,
      sales: salesData,
    };
  }, [harvests, batches]);

  const unhandledAlerts = useMemo(() => {
    const alerts: Array<{
      id: string;
      type: string;
      location: string;
      count: number;
      date: string;
      inspectionId: string;
    }> = [];
    
    inspections.forEach((inspection) => {
      inspection.contaminations.forEach((c) => {
        if (!c.handled) {
          alerts.push({
            id: c.id,
            type: CONTAMINATION_LABELS[c.type] || c.type,
            location: `${LOCATION_TYPE_LABELS[inspection.location.type]} ${inspection.location.name}`,
            count: c.affectedCount,
            date: inspection.date,
            inspectionId: inspection.id,
          });
        }
      });
    });
    
    return alerts;
  }, [inspections]);

  const statusPieOption = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', right: 10, top: 'center' },
    color: ['#3b82f6', '#06b6d4', '#22c55e', '#f97316'],
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      label: { show: true, formatter: '{b}: {c}个' },
      data: statusDistribution.names.map((name, index) => ({
        value: statusDistribution.values[index],
        name,
      })),
    }],
  };

  const yieldBarOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['产量(公斤)'] },
    xAxis: { type: 'category', data: monthlyYieldByVariety.names },
    yAxis: { type: 'value', name: '公斤' },
    series: [{
      name: '产量',
      type: 'bar',
      data: monthlyYieldByVariety.values,
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#2D5A27' },
            { offset: 1, color: '#4a8c43' },
          ],
        },
        borderRadius: [4, 4, 0, 0],
      },
    }],
  };

  const contaminationLineOption = {
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: contaminationTrend.dates },
    yAxis: { type: 'value', name: '感染率(%)' },
    series: [{
      name: '感染率',
      type: 'line',
      smooth: true,
      data: contaminationTrend.rates,
      lineStyle: { color: '#ef4444', width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(239, 68, 68, 0.3)' },
            { offset: 1, color: 'rgba(239, 68, 68, 0.05)' },
          ],
        },
      },
    }],
  };

  const environmentLineOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['温度(℃)', '湿度(%)'] },
    xAxis: { type: 'category', data: environmentTrend.dates },
    yAxis: [
      { type: 'value', name: '温度(℃)', position: 'left' },
      { type: 'value', name: '湿度(%)', position: 'right' },
    ],
    series: [
      {
        name: '温度',
        type: 'line',
        smooth: true,
        data: environmentTrend.temperatures,
        lineStyle: { color: '#f97316', width: 2 },
        yAxisIndex: 0,
      },
      {
        name: '湿度',
        type: 'line',
        smooth: true,
        data: environmentTrend.humidities,
        lineStyle: { color: '#3b82f6', width: 2 },
        yAxisIndex: 1,
      },
    ],
  };

  const annualBarOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: [`${dayjs().year() - 1}年产量`, `${dayjs().year()}年产量`, '销售额(元)'] },
    xAxis: { type: 'category', data: annualComparison.varieties },
    yAxis: [
      { type: 'value', name: '产量(公斤)' },
      { type: 'value', name: '销售额(元)' },
    ],
    series: [
      {
        name: `${dayjs().year() - 1}年产量`,
        type: 'bar',
        data: annualComparison.lastYear,
        itemStyle: { color: '#94a3b8', borderRadius: [4, 4, 0, 0] },
      },
      {
        name: `${dayjs().year()}年产量`,
        type: 'bar',
        data: annualComparison.currentYear,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#2D5A27' },
              { offset: 1, color: '#4a8c43' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      },
      {
        name: '销售额',
        type: 'line',
        smooth: true,
        data: annualComparison.sales,
        lineStyle: { color: '#E67E22', width: 3 },
        yAxisIndex: 1,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">数据看板</h1>
          <p className="text-gray-500">欢迎回来，{user?.name}！</p>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="在菌批次"
            value={stats.activeBatches}
            unit="个"
            icon={Package}
            color="green"
            subtitle={`共 ${stats.totalBatches} 个批次`}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="本月鲜菇产量"
            value={stats.totalYield}
            unit="公斤"
            icon={Leaf}
            color="orange"
            trend={12.5}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="本月销售额"
            value={`¥${stats.totalSales}`}
            icon={DollarSign}
            color="blue"
            trend={8.3}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="待处理异常"
            value={stats.unhandledContaminations}
            unit="项"
            icon={AlertTriangle}
            color="red"
            subtitle={`${stats.lowStockSupplies} 项耗材低库存`}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title="批次状态分布" className="shadow-md rounded-xl border-0">
            <ReactECharts option={statusPieOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="本月各品种产量" className="shadow-md rounded-xl border-0">
            <ReactECharts option={yieldBarOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title="杂菌感染率趋势（近30天）"
            className="shadow-md rounded-xl border-0"
            extra={
              <Button type="link" onClick={() => navigate('/inspection')}>
              查看详情 <ArrowRight size={14} />
              </Button>
            }
          >
            <ReactECharts option={contaminationLineOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="批次产量排行" className="shadow-md rounded-xl border-0">
            {batchRanking.length > 0 ? (
              <List
                dataSource={batchRanking}
                renderItem={(item, index) => (
                  <List.Item className="border-b border-gray-100 last:border-0">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-gray-300'}`}>
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.variety}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#2D5A27]">{item.total.toFixed(0)} 公斤</p>
                    </div>
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description="暂无数据" />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="出菇棚温湿度变化（近15天）" className="shadow-md rounded-xl border-0">
            <ReactECharts option={environmentLineOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="年度各品种产量与销售额对比" className="shadow-md rounded-xl border-0">
            <ReactECharts option={annualBarOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      {unhandledAlerts.length > 0 && (
        <Card
          title={
            <div className="flex items-center gap-2">
              <AlertCircle className="text-red-500" size={20} />
              <span>待处理异常提醒</span>
            </div>
          }
          className="shadow-md rounded-xl border-0 border-l-4 border-l-red-500"
        >
          <List
            dataSource={unhandledAlerts}
            renderItem={(item) => (
              <List.Item className="border-b border-gray-100 last:border-0">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-4">
                    <Tag color="red">{item.type}</Tag>
                    <div>
                      <p className="font-medium">{item.location}</p>
                      <p className="text-sm text-gray-500">
                        感染数量：{item.count} 棒 | 记录日期：{item.date}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => navigate('/inspection')}
                    icon={<CheckCircle size={14} />}
                  >
                    标记处理
                  </Button>
                </div>
              </List.Item>
            )}
          />
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
