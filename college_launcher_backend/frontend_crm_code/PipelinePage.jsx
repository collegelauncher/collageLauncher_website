import LeadPipeline from "@/feature/lead/components/LeadPipeline";

export const metadata = {
  title: "Lead Pipeline | College Launcher",
  description: "Kanban board for lead pipeline management",
};

export default function PipelinePage() {
  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Lead Pipeline
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Drag and drop leads to update their status in the pipeline.
          </p>
        </div>
      </div>

      <LeadPipeline />
    </div>
  );
}
