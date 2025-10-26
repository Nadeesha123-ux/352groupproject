import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../utils/api';

interface ReportData {
  feedback: { week: any[]; month: any[] };
  menuPopularity: { week: any[]; month: any[] };
  income: { week: number; month: number };
  roomStats: { week: any[]; month: any[] };
}

const ReportsPage: React.FC = () => {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<'week' | 'month'>('week');

  useEffect(() => {
    apiFetch(`/api/admin/reports?period=${period}`)
      .then(res => res.json())
      .then(data => setReport(data))
      .catch(() => setError('Failed to load reports'))
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <div className="mb-4">
        <button
          className={`px-4 py-2 rounded-lg mr-2 ${period === 'week' ? 'bg-blue-600 text-white' : 'bg-white border'}`}
          onClick={() => setPeriod('week')}
        >
          Weekly
        </button>
        <button
          className={`px-4 py-2 rounded-lg ${period === 'month' ? 'bg-blue-600 text-white' : 'bg-white border'}`}
          onClick={() => setPeriod('month')}
        >
          Monthly
        </button>
      </div>
      {loading ? <p>Loading reports...</p> : error ? <p className="text-red-600">{error}</p> : report && (
        <div>
          <h2 className="text-xl font-bold mb-2">Feedback</h2>
          <pre className="bg-gray-100 p-4 rounded mb-4">{JSON.stringify(report.feedback[period], null, 2)}</pre>
          <h2 className="text-xl font-bold mb-2">Menu Popularity</h2>
          <pre className="bg-gray-100 p-4 rounded mb-4">{JSON.stringify(report.menuPopularity[period], null, 2)}</pre>
          <h2 className="text-xl font-bold mb-2">Income</h2>
          <p className="bg-gray-100 p-4 rounded mb-4">${report.income[period]}</p>
          <h2 className="text-xl font-bold mb-2">Room Stats</h2>
          <pre className="bg-gray-100 p-4 rounded mb-4">{JSON.stringify(report.roomStats[period], null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
