import { ArrowUpRight, CalendarDays, MessageSquareText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { LeaveRecord } from '../types';

export function RequestRow({ record }: { record: LeaveRecord }) {
  const navigate = useNavigate();
  const status = record.feedback?.outcome ?? record.status;
  return <button className="request-row" onClick={() => navigate('/app/history')}>
    <span className="request-type-icon"><MessageSquareText size={17} /></span>
    <span className="request-copy"><b>{record.leaveType}</b><small><CalendarDays size={12} /> {record.startDate || 'Date not set'} · {record.format}</small></span>
    <span className={`pill ${String(status).toLowerCase().replaceAll(' ', '-')}`}>{status}</span>
    <ArrowUpRight size={16} className="row-arrow" />
  </button>;
}
