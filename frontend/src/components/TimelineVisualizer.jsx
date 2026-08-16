import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
} from 'chart.js';
import { Bar, Scatter } from 'react-chartjs-2';
import { Clock, GitCommit, Filter, ArrowDownRight, ArrowUpRight, AlertCircle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function TimelineVisualizer({ commits = [], eventWindow }) {
  const [filter, setFilter] = useState('ALL'); // ALL, PRE, INSIDE, MASSIVE

  if (!commits || commits.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 text-center text-slate-400">
        No commit data available to visualize.
      </div>
    );
  }

  const startTime = new Date(eventWindow.startTime).getTime();
  const endTime = new Date(eventWindow.endTime).getTime();

  // Filter commits for table
  const filteredCommits = commits.filter((c) => {
    const isPre = new Date(c.date).getTime() < startTime;
    const isMassive = (c.stats?.additions || 0) > 1000;

    if (filter === 'PRE') return isPre;
    if (filter === 'INSIDE') return !isPre && new Date(c.date).getTime() <= endTime;
    if (filter === 'MASSIVE') return isMassive;
    return true;
  });

  // Prepare Bar Chart Data
  const chartLabels = commits.map((c, idx) => `C${idx + 1}: ${c.sha?.substring(0, 6)}`);
  const additionsData = commits.map(c => c.stats?.additions || 0);
  const deletionsData = commits.map(c => -(c.stats?.deletions || 0));

  const barColors = commits.map(c => {
    const t = new Date(c.date).getTime();
    if (t < startTime) return 'rgba(244, 63, 94, 0.8)'; // Red for pre-event
    if (t > endTime) return 'rgba(245, 158, 11, 0.8)'; // Amber for post-event
    return 'rgba(6, 182, 212, 0.8)'; // Cyan for inside window
  });

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Lines Added (+)',
        data: additionsData,
        backgroundColor: barColors,
        borderRadius: 6
      },
      {
        label: 'Lines Deleted (-)',
        data: deletionsData,
        backgroundColor: 'rgba(148, 163, 184, 0.4)',
        borderRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#38bdf8',
        bodyColor: '#e2e8f0',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          afterLabel: function(context) {
            const commit = commits[context.dataIndex];
            if (!commit) return '';
            const status = new Date(commit.date).getTime() < startTime ? '⚠️ PRE-EVENT COMMIT' : '✅ Inside 24h Window';
            return `Msg: ${commit.message}\nAuthor: ${commit.author}\nDate: ${new Date(commit.date).toLocaleString()}\nStatus: ${status}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#64748b', font: { family: 'Fira Code', size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#64748b', font: { family: 'Fira Code', size: 10 } }
      }
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <span>Commit Timeline & Diff Volume Visualizer</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Color-coded chronological inspection against the official HackFusion 24-hour window.
          </p>
        </div>

        {/* Legend / Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filter === 'ALL' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({commits.length})
          </button>
          <button
            onClick={() => setFilter('PRE')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filter === 'PRE' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Pre-Event
          </button>
          <button
            onClick={() => setFilter('MASSIVE')}
            className={`px-3 py-1 rounded-lg font-medium transition ${
              filter === 'MASSIVE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Diff Spikes (&gt;1k)
          </button>
        </div>
      </div>

      {/* Chart Visualizer */}
      <div className="h-64 w-full bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 relative">
        <Bar data={chartData} options={chartOptions} />
      </div>

      {/* Commit Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <th className="py-2.5 px-3">SHA / Hash</th>
              <th className="py-2.5 px-3">Commit Message</th>
              <th className="py-2.5 px-3">Author</th>
              <th className="py-2.5 px-3">Timestamp</th>
              <th className="py-2.5 px-3 text-right">Diff Size</th>
              <th className="py-2.5 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50 font-mono">
            {filteredCommits.map((c) => {
              const isPre = new Date(c.date).getTime() < startTime;
              const isPost = new Date(c.date).getTime() > endTime;
              const isMassive = (c.stats?.additions || 0) > 1000;

              return (
                <tr key={c.sha} className="hover:bg-slate-800/30 transition">
                  <td className="py-2 px-3 text-cyan-400 font-medium">
                    {c.sha.substring(0, 7)}
                  </td>
                  <td className="py-2 px-3 font-sans text-slate-200 max-w-xs truncate">
                    {c.message}
                  </td>
                  <td className="py-2 px-3 text-slate-400 font-sans">
                    {c.author}
                  </td>
                  <td className="py-2 px-3 text-slate-400">
                    {new Date(c.date).toLocaleDateString()} {new Date(c.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-2 px-3 text-right">
                    <span className="text-emerald-400">+{c.stats?.additions || 0}</span>
                    <span className="text-slate-500 mx-1">/</span>
                    <span className="text-rose-400">-{c.stats?.deletions || 0}</span>
                  </td>
                  <td className="py-2 px-3 text-center">
                    {isPre ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-rose-950 text-rose-400 border border-rose-800/50">
                        PRE-EVENT
                      </span>
                    ) : isPost ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-amber-950 text-amber-400 border border-amber-800/50">
                        POST-EVENT
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800/50">
                        IN-WINDOW
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
