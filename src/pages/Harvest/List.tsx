import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Tag,
  Space,
  Select,
  Card,
  Row,
  Col,
  Tooltip,
} from 'antd';
import { Plus, TrendingUp, DollarSign, Package, BarChart3 } from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';
import { useDataStore } from '../../store/dataStore';
import { useAuthStore } from '../../store/authStore';
import { HarvestRecord, MushroomBatch } from '../../types';

const { Option } = Select;

const HarvestList = () => {
  const navigate = useNavigate();
  const { harvests, batches, systemConfig, users } = useDataStore();
  const { user } = useAuthStore();
  const [batchFilter, setBatchFilter] = useState<string>('');
  const [varietyFilter, setVarietyFilter] = useState<string>('');

  const getBatchInfo = (batchId: string): MushroomBatch | undefined => {
    return batches.find((b) => b.id === batchId);
  };

  const getOperatorName = (operatorId: string): string => {
    const operator = users.find((u) => u.id === operatorId);
    return operator?.name || '未知';
  };

  const filteredHarvests = useMemo(() => {
    return harvests.filter((harvest) => {
      const batch = getBatchInfo(harvest.batchId);
      const matchBatch = batchFilter === '' || harvest.batchId === batchFilter;
      const matchVariety = varietyFilter === '' || batch?.variety === varietyFilter;
      return matchBatch && matchVariety;
    });
  }, [harvests, batchFilter, varietyFilter, batches]);

  const batchStats = useMemo(() => {
    const stats: Record<string, {
      batchNo: string;
      variety: string;
      totalWeight: number;
      flushCount: number;
      totalAmount: number;
      avgPerFlush: number;
    }> = {};

    harvests.forEach((h) => {
      const batch = getBatchInfo(h.batchId);
      if (!batch) return;

      if (!stats[h.batchId]) {
        stats[h.batchId] = {
          batchNo: batch.batchNo,
          variety: batch.variety,
          totalWeight: 0,
          flushCount: 0,
          totalAmount: 0,
          avgPerFlush: 0,
        };
      }

      stats[h.batchId].totalWeight += h.totalWeight;
      stats[h.batchId].flushCount += 1;
      stats[h.batchId].totalAmount += h.sales?.totalAmount || 0;
    });

    Object.values(stats).forEach((s) => {
      s.avgPerFlush = s.flushCount > 0 ? s.totalWeight / s.flushCount : 0;
    });

    return Object.values(stats).sort((a, b) => b.totalWeight - a.totalWeight);
  }, [harvests, batches]);

  const flushComparison = useMemo(() => {
    const flushData: Record<number, { weight: number; count: number }> = {};

    harvests.forEach((h) => {
      if (!flushData[h.flushNo]) {
        flushData[h.flushNo] = { weight: 0, count: 0 };
      }
      flushData[h.flushNo].weight += h.totalWeight;
      flushData[h.flushNo].count += 1;
    });

    const sortedFlushes = Object.entries(flushData)
      .map(([flush, data]) => ({
        flush: parseInt(flush),
        ...data,
        avgWeight: data.count > 0 ? data.weight / data.count : 0,
      }))
      .sort((a, b) => a.flush - b.flush);

    return {
      flushes: sortedFlushes.map((f) => `第${f.flush}潮`),
      totalWeights: sortedFlushes.map((f) => f.weight.toFixed(0)),
      avgWeights: sortedFlushes.map((f) => f.avgWeight.toFixed(0)),
      counts: sortedFlushes.map((f) => f.count),
    };
  }, [harvests]);

  const totalStats = useMemo(() => {
    const totalWeight = harvests.reduce((sum, h) => sum + h.totalWeight, 0);
    const totalAmount = harvests.reduce((sum, h) => sum + (h.sales?.totalAmount || 0), 0);
    const totalBatches = new Set(harvests.map((h) => h.batchId)).size;
    const avgWeightPerFlush = harvests.length > 0 ? totalWeight / harvests.length : 0;

    return {
      totalWeight: totalWeight.toFixed(0),
      totalAmount: totalAmount.toFixed(0),
      totalBatches,
      avgWeightPerFlush: avgWeightPerFlush.toFixed(0),
    };
  }, [harvests]);

  const flushChartOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    legend: {
      data: ['总产量(公斤)', '平均产量(公斤/批次)', '采收次数'],
    },
    xAxis: {
      type: 'category',
      data: flushComparison.flushes,
      axisLabel: {
        interval: 0,
        rotate: 0,
      },
    },
    yAxis: [
      {
        type: 'value',
        name: '产量(公斤)',
        position: 'left',
      },
      {
        type: 'value',
        name: '采收次数',
        position: 'right',
      },
    ],
    series: [
      {
        name: '总产量',
        type: 'bar',
        data: flushComparison.totalWeights,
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
        name: '平均产量',
        type: 'bar',
        data: flushComparison.avgWeights,
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#E67E22' },
              { offset: 1, color: '#f39c12' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
      },
      {
        name: '采收次数',
        type: 'line',
        smooth: true,
        data: flushComparison.counts,
        lineStyle: {
          color: '#3b82f6',
          width: 3,
        },
        itemStyle: {
          color: '#3b82f6',
        },
        yAxisIndex: 1,
      },
    ],
  };

  const gradingRender = (grading: HarvestRecord['grading']) => (
    <Space size={[4, 4]} wrap>
      <Tooltip title="特级">
        <Tag color="gold">特:{grading.special}kg</Tag>
      </Tooltip>
      <Tooltip title="一级">
        <Tag color="green">一:{grading.grade1}kg</Tag>
      </Tooltip>
      <Tooltip title="二级">
        <Tag color="blue">二:{grading.grade2}kg</Tag>
      </Tooltip>
      <Tooltip title="等外品">
        <Tag color="default">次:{grading.substandard}kg</Tag>
      </Tooltip>
    </Space>
  );

  const salesRender = (sales?: HarvestRecord['sales']) => {
    if (!sales) {
      return <Tag color="gray">待销售</Tag>;
    }
    return (
      <div>
        <p className="font-medium">{sales.buyer}</p>
        <p className="text-xs text-gray-500">
          单价: ¥{sales.unitPrice}/kg | 金额: ¥{sales.totalAmount}
        </p>
      </div>
    );
  };

  const columns = [
    {
      title: '批次号',
      dataIndex: 'batchId',
      key: 'batchId',
      render: (batchId: string) => {
        const batch = getBatchInfo(batchId);
        return (
          <div>
            <span className="font-mono font-medium">{batch?.batchNo || batchId}</span>
            {batch && (
              <Tag color="green" className="ml-2">{batch.variety}</Tag>
            )}
          </div>
        );
      },
    },
    {
      title: '品种',
      key: 'variety',
      render: (_: unknown, record: HarvestRecord) => {
        const batch = getBatchInfo(record.batchId);
        return <Tag color="green">{batch?.variety || '-'}</Tag>;
      },
    },
    {
      title: '采收日期',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '潮次',
      dataIndex: 'flushNo',
      key: 'flushNo',
      render: (flushNo: number) => (
        <Tag color={flushNo === 1 ? 'gold' : flushNo === 2 ? 'orange' : 'blue'}>
          第{flushNo}潮
        </Tag>
      ),
    },
    {
      title: '总产量(kg)',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
      render: (weight: number) => (
        <span className="font-bold text-[#2D5A27]">{weight}</span>
      ),
    },
    {
      title: '分级详情',
      dataIndex: 'grading',
      key: 'grading',
      render: gradingRender,
    },
    {
      title: '销售信息',
      dataIndex: 'sales',
      key: 'sales',
      render: salesRender,
    },
    {
      title: '操作员',
      dataIndex: 'operatorId',
      key: 'operatorId',
      render: (operatorId: string) => getOperatorName(operatorId),
    },
  ];

  const batchOptions = useMemo(() => {
    const batchIds = [...new Set(harvests.map((h) => h.batchId))];
    return batchIds.map((id) => {
      const batch = getBatchInfo(id);
      return {
        value: id,
        label: `${batch?.batchNo || id} (${batch?.variety || '-'})`,
      };
    });
  }, [harvests, batches]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 font-serif">采收记录管理</h1>
          <p className="text-gray-500">查看和管理各批次采收记录与产量统计</p>
        </div>
        {user?.role === 'owner' && (
          <Button
            type="primary"
            size="large"
            icon={<Plus size={18} />}
            onClick={() => navigate('/harvest/new')}
            className="bg-gradient-to-r from-[#2D5A27] to-[#3a6b32] hover:from-[#3a6b32] hover:to-[#2D5A27] border-0"
          >
            新增采收记录
          </Button>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Package size={20} className="text-[#2D5A27]" />
              <p className="text-gray-500 text-sm">采收批次</p>
            </div>
            <p className="text-3xl font-bold text-gray-800">{totalStats.totalBatches}</p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp size={20} className="text-orange-500" />
              <p className="text-gray-500 text-sm">累计总产量</p>
            </div>
            <p className="text-3xl font-bold text-orange-500">{totalStats.totalWeight} <span className="text-sm font-normal">kg</span></p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BarChart3 size={20} className="text-blue-500" />
              <p className="text-gray-500 text-sm">平均潮产量</p>
            </div>
            <p className="text-3xl font-bold text-blue-500">{totalStats.avgWeightPerFlush} <span className="text-sm font-normal">kg</span></p>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="text-center shadow-md rounded-xl border-0">
            <div className="flex items-center justify-center gap-2 mb-2">
              <DollarSign size={20} className="text-green-500" />
              <p className="text-gray-500 text-sm">累计销售额</p>
            </div>
            <p className="text-3xl font-bold text-green-500">¥{totalStats.totalAmount}</p>
          </Card>
        </Col>
      </Row>

      {batchStats.length > 0 && (
        <Card title="各批次产量汇总" className="shadow-md rounded-xl border-0">
          <Row gutter={[16, 16]}>
            {batchStats.slice(0, 4).map((stat, index) => (
              <Col xs={24} sm={12} lg={6} key={stat.batchNo}>
                <Card
                  className="shadow-sm rounded-lg border-0 h-full"
                  style={{
                    background: index === 0
                      ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'
                      : index === 1
                      ? 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'
                      : index === 2
                      ? 'linear-gradient(135deg, #fed7aa 0%, #fdba74 100%)'
                      : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold mr-2 ${
                        index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                      }`}>
                        {index + 1}
                      </span>
                      <span className="font-mono font-medium text-gray-800">{stat.batchNo}</span>
                    </div>
                    <Tag color="green">{stat.variety}</Tag>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">总产量</span>
                      <span className="font-bold text-[#2D5A27]">{stat.totalWeight.toFixed(0)} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">采收潮数</span>
                      <span className="font-medium">{stat.flushCount} 潮</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">平均潮产</span>
                      <span className="font-medium">{stat.avgPerFlush.toFixed(0)} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">销售额</span>
                      <span className="font-medium text-orange-500">¥{stat.totalAmount.toFixed(0)}</span>
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}

      <Card title="潮次产量对比" className="shadow-md rounded-xl border-0">
        <ReactECharts option={flushChartOption} style={{ height: 350 }} />
      </Card>

      <Card className="shadow-md rounded-xl border-0">
        <div className="flex flex-wrap gap-4 mb-6">
          <Select
            placeholder="按批次筛选"
            value={batchFilter || undefined}
            onChange={(value) => setBatchFilter(value || '')}
            className="w-64"
            allowClear
            showSearch
            optionFilterProp="label"
          >
            {batchOptions.map((opt) => (
              <Option key={opt.value} value={opt.value} label={opt.label}>
                {opt.label}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="按品种筛选"
            value={varietyFilter || undefined}
            onChange={(value) => setVarietyFilter(value || '')}
            className="w-40"
            allowClear
          >
            {systemConfig.varieties?.map((v: string) => (
              <Option key={v} value={v}>{v}</Option>
            ))}
          </Select>
        </div>

        <Table
          columns={columns}
          dataSource={filteredHarvests}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default HarvestList;
