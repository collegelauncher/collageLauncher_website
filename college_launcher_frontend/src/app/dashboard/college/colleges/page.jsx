"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useMyColleges, useDeleteCollegeRep } from "@/feature/college-dashboard/hooks/useCollegeProfile";
import CollegeFormModal from "@/feature/college/components/CollegeFormModal";
import Button from "@/shared/components/ui/Button";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import ConfirmModal from "@/shared/components/ui/ConfirmModal";
import { 
  RiAddLine, 
  RiBuildingLine, 
  RiMapPinLine, 
  RiEditLine, 
  RiGlobalLine, 
  RiCheckboxCircleLine, 
  RiSearchLine
} from "react-icons/ri";

const MyCollegesPage = () => {
  const { data: colleges, isLoading } = useMyColleges();
  const deleteMutation = useDeleteCollegeRep();
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [confirmState, setConfirmState] = useState({ 
    open: false, 
    title: "", 
    message: "", 
    onConfirm: null 
  });

  const handleEdit = (college) => {
    setSelectedCollege(college);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedCollege(null);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedCollege(null);
  };

  const filteredColleges = (colleges || []).filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.location?.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.location?.state?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <RiBuildingLine className="text-blue-600" /> College Management
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage your institution profile, listing details, and catalogs.
          </p>
        </div>
        {(!colleges || colleges.length === 0) && (
          <div className="flex items-center gap-3">
            <Button
              className="w-auto flex items-center gap-2 shadow-lg shadow-blue-100/50 hover:shadow-blue-200"
              onClick={handleAdd}
            >
              <RiAddLine className="text-lg" /> Add College
            </Button>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm max-w-md">
        <RiSearchLine className="text-gray-400 text-lg" />
        <input 
          type="text" 
          placeholder="Search by college name or city..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-sm outline-none text-gray-700 bg-transparent placeholder-gray-400"
        />
      </div>

      {/* College List Display */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="animate-pulse space-y-3">
            {[1].map((i) => (
              <div key={i} className="h-28 bg-gray-100 rounded-xl border border-gray-200/50" />
            ))}
          </div>
        </div>
      ) : filteredColleges.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <RiBuildingLine className="text-5xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-700">No colleges found</h3>
          <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
            Get started by creating your first college profile using the Add College button.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredColleges.map((college) => (
            <div 
              key={college._id} 
              className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div 
                className="flex items-start gap-4 cursor-pointer hover:opacity-80 transition-opacity flex-1"
                onClick={() => router.push(`/dashboard/college/colleges/${college._id}`)}
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-100 flex items-center justify-center shrink-0 shadow-inner">
                  {college.logo ? (
                    <img src={college.logo} alt="Logo" className="h-full w-full object-contain p-2" />
                  ) : (
                    <RiBuildingLine className="text-3xl text-blue-600" />
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-gray-900">{college.name}</h3>
                    {college.isVerified && (
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-blue-50 text-[10px] font-bold text-blue-600 border border-blue-100">
                        <RiCheckboxCircleLine className="text-xs" /> Verified
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 font-semibold">
                    <span className="flex items-center gap-1">
                      <RiMapPinLine className="text-gray-400" /> 
                      {college.location?.city || "N/A"}, {college.location?.state || "N/A"}
                    </span>
                    {college.website && (
                      <span className="flex items-center gap-1">
                        <RiGlobalLine className="text-gray-400" />
                        <span className="text-blue-600 hover:underline">
                          {college.website}
                        </span>
                      </span>
                    )}
                    <span className="capitalize px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200/50 rounded-lg">
                      {college.type}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 font-medium line-clamp-2 max-w-2xl pt-1">
                    {college.description || "No description provided."}
                  </p>
                </div>
              </div>

              <div className="flex md:flex-col items-end gap-3 justify-between md:justify-center shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                <StatusBadge status={college.status} />

                <div className="flex items-center gap-2 mt-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex items-center gap-1 py-2 font-bold px-4"
                    onClick={() => handleEdit(college)}
                  >
                    <RiEditLine /> Edit Details
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <CollegeFormModal 
          isOpen={isModalOpen} 
          onClose={handleClose} 
          initialData={selectedCollege}
        />
      )}
    </div>
  );
};

export default MyCollegesPage;
