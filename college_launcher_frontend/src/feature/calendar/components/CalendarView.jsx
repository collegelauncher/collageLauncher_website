"use client";
import React, { useState, useEffect } from 'react';
import apiClient from '@/services/axios';
import { RiCalendarCheckLine, RiTimeLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

export default function CalendarView() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await apiClient.get('/super-admin/calendar');
      if (res.data?.success) {
        setEvents(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Calendar...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <RiCalendarCheckLine className="text-primary-600" />
            Admission Calendar
          </h1>
          <p className="text-sm text-gray-500 mt-1">Track upcoming college application deadlines and exam dates</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
            <tr>
              <th className="px-6 py-4">College & Course</th>
              <th className="px-6 py-4">Start Date</th>
              <th className="px-6 py-4">Deadline</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {events.length === 0 ? (
              <tr><td colSpan="4" className="text-center py-8 text-gray-400">No events scheduled.</td></tr>
            ) : (
              events.map(event => {
                const isClosingSoon = event.status === 'closing_soon';
                return (
                  <tr key={event._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-800">{event.collegeId?.name || 'Unknown College'}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{event.courseName} | {event.academicYear}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(event.admissionStartDate)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        <RiTimeLine className={isClosingSoon ? 'text-red-500' : 'text-gray-400'} />
                        <span className={isClosingSoon ? 'text-red-600' : 'text-gray-700'}>
                          {formatDate(event.admissionEndDate)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs rounded-full border ${
                        isClosingSoon ? 'bg-red-50 text-red-600 border-red-200' :
                        event.status === 'active' ? 'bg-green-50 text-green-600 border-green-200' :
                        'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                        {event.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
