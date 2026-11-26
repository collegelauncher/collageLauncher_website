import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/axios';
import { format } from 'date-fns';

export const useLeadTimeline = (id) => {
  return useQuery({
    queryKey: ['lead-timeline', id],
    queryFn: async () => {
      const res = await api.get(/super-admin/leads/ + id + /timeline);
      return res.data.data;
    },
    enabled: !!id,
  });
};

export default function LeadVisitorTimeline({ leadId }) {
  const { data: timeline, isLoading } = useLeadTimeline(leadId);

  if (isLoading) return <div className="p-4 text-gray-500 text-sm">Loading browsing history...</div>;
  if (!timeline?.length) return <div className="p-4 text-gray-500 text-sm italic">No browsing history available for this lead.</div>;

  // Calculate Summary
  const pagesViewed = timeline.filter(e => e.eventType === 'page_view').length;
  const collegesViewed = new Set(timeline.filter(e => e.eventType === 'college_view').map(e => e.collegeName)).size;
  const coursesViewed = new Set(timeline.filter(e => e.eventType === 'course_view').map(e => e.courseName)).size;
  const searches = timeline.filter(e => e.eventType === 'search').length;
  const totalSeconds = timeline.reduce((acc, curr) => acc + (curr.durationSeconds || 0), 0);
  const totalMins = Math.floor(totalSeconds / 60);
  const remainingSecs = totalSeconds % 60;
  
  // Group by sessions (simplified by day for now)
  const sessions = new Set(timeline.map(e => new Date(e.timestamp).toDateString())).size;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm">
        <div><span className="text-gray-500 block text-xs">Total Sessions</span><span className="font-semibold text-gray-800">{sessions}</span></div>
        <div><span className="text-gray-500 block text-xs">Pages Viewed</span><span className="font-semibold text-gray-800">{pagesViewed}</span></div>
        <div><span className="text-gray-500 block text-xs">Colleges Viewed</span><span className="font-semibold text-gray-800">{collegesViewed}</span></div>
        <div><span className="text-gray-500 block text-xs">Courses Viewed</span><span className="font-semibold text-gray-800">{coursesViewed}</span></div>
        <div><span className="text-gray-500 block text-xs">Searches</span><span className="font-semibold text-gray-800">{searches}</span></div>
        <div><span className="text-gray-500 block text-xs">Total Browsing Time</span><span className="font-semibold text-gray-800">{totalMins > 0 ? \\m \ : ''}{remainingSecs}s</span></div>
      </div>

      <div className="space-y-4 pl-2">
        {timeline.map((event, i) => {
          let mins = 0;
          let secs = 0;
          if (event.durationSeconds) {
            mins = Math.floor(event.durationSeconds / 60);
            secs = event.durationSeconds % 60;
          }

          let actionLabel = 'Page Visit';
          if (event.eventType === 'college_view') actionLabel = 'Viewed';
          if (event.eventType === 'course_view') actionLabel = 'Viewed';
          if (event.eventType === 'search') actionLabel = 'Searched';

          let detailsLabel = event.collegeName || event.courseName || event.title;
          if (event.eventType === 'search') detailsLabel = "";

          return (
            <div key={i} className="flex gap-4 border-b border-gray-100 pb-4 last:border-0 relative">
              <div className="flex flex-col items-center">
                <div className="w-2.5 h-2.5 rounded-full bg-primary-500 mt-2 z-10"></div>
                {i !== timeline.length - 1 && <div className="w-px h-full bg-gray-200 mt-2 absolute top-2 bottom-[-16px]"></div>}
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">
                  {format(new Date(event.timestamp), "d MMM yyyy — h:mm a")}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-800 text-sm">{actionLabel}:</span>
                  <span className="text-sm text-gray-600 font-medium">{detailsLabel}</span>
                </div>
                {event.durationSeconds > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    Time: {mins > 0 ? \\m \ : ''}{secs}s
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
