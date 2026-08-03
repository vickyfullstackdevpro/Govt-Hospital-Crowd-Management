import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Search, Calendar, Filter, FileText, Activity } from 'lucide-react';

export const HistoryTab = () => {
  const { historyRecords } = useGlobalContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');

  const filteredRecords = historyRecords.filter(record => {
    const matchesSearch = record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          record.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.action.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDate = dateFilter ? record.date.startsWith(dateFilter) : true;
    const matchesDept = departmentFilter ? record.department === departmentFilter : true;

    return matchesSearch && matchesDate && matchesDept;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const departments = Array.from(new Set(historyRecords.map(r => r.department)));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FileText className="text-indigo-600" />
          Hospital Records History
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search patient name, ID, or action..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
          </div>
          
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="date" 
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <select 
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm appearance-none"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredRecords.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-500">
            No records found matching your filters.
          </div>
        ) : (
          filteredRecords.map(record => (
            <div key={record.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg text-slate-800">{record.patientName}</h3>
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">ID: {record.patientId}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(record.date).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Filter size={14} /> {record.department}</span>
                  </div>
                </div>
                <div className="self-start sm:self-auto">
                  <span className="text-sm font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                    {record.action}
                  </span>
                </div>
              </div>
              
              {record.notes && (
                <div className="mt-2 text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {record.notes}
                </div>
              )}

              {record.aiSummary && (
                <div className="mt-2 p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                  <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Activity size={14} />
                    AI Summary
                  </h4>
                  <p className="text-sm text-indigo-900 leading-relaxed">{record.aiSummary}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
