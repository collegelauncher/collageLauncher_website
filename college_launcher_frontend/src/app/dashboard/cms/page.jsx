"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import DataTable from "@/shared/components/ui/DataTable";
import BlogFormModal from "@/feature/cms/components/BlogFormModal";
import PageFormModal from "@/feature/cms/components/PageFormModal";
import CampaignFormModal from "@/feature/cms/components/CampaignFormModal";
import ExamFormModal from "@/feature/cms/components/ExamFormModal";

import {
  getBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  publishBlog,
  exportBlogs,
  getPages,
  createPage,
  updatePage,
  deletePage,
  exportPages,
  getCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  updateCampaignStatus,
  exportCampaigns,
  getExams,
  createExam,
  updateExam,
  deleteExam,
  getReviews,
  updateReviewStatus,
  deleteReview
} from "@/feature/cms/api/cms.service";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";

import {
  RiArticleLine,
  RiPagesLine,
  RiMegaphoneLine,
  RiAddLine,
  RiDownloadLine,
  RiEditLine,
  RiDeleteBinLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiCalendarLine,
  RiMoneyRupeeCircleLine,
  RiFileTextLine,
  RiStarLine
} from "react-icons/ri";

const CMSPage = () => {
  const [activeTab, setActiveTab] = useState("blogs");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const invalidate = useInvalidateQueries();

  const { data: blogs, isLoading: blogsLoading } = useQuery({
    queryKey: ["cms-blogs"],
    queryFn: () => getBlogs({ page: 1, limit: 10 })
  });

  const { data: pages, isLoading: pagesLoading } = useQuery({
    queryKey: ["cms-pages"],
    queryFn: () => getPages({ page: 1, limit: 10 })
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery({
    queryKey: ["cms-campaigns"],
    queryFn: () => getCampaigns({ page: 1, limit: 10 })
  });

  const { data: exams, isLoading: examsLoading } = useQuery({
    queryKey: ["cms-exams"],
    queryFn: () => getExams({ page: 1, limit: 10 })
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ["cms-reviews"],
    queryFn: () => getReviews({ page: 1, limit: 10 })
  });

  // ================= BLOGS =================

  const createBlogMutation = useMutation({
    mutationFn: createBlog,
    onSuccess: () => {
      invalidate(["cms-blogs"]);
      handleClose();
    }
  });

  const updateBlogMutation = useMutation({
    mutationFn: ({ id, data }) => updateBlog(id, data),
    onSuccess: () => {
      invalidate(["cms-blogs"]);
      handleClose();
    }
  });

  const deleteBlogMutation = useMutation({
    mutationFn: deleteBlog,
    onSuccess: () => invalidate(["cms-blogs"])
  });

  const publishBlogMutation = useMutation({
    mutationFn: ({ id, status }) => publishBlog(id, status),
    onSuccess: () => invalidate(["cms-blogs"])
  });

  // ================= PAGES =================

  const createPageMutation = useMutation({
    mutationFn: createPage,
    onSuccess: () => {
      invalidate(["cms-pages"]);
      handleClose();
    }
  });

  const updatePageMutation = useMutation({
    mutationFn: ({ id, data }) => updatePage(id, data),
    onSuccess: () => {
      invalidate(["cms-pages"]);
      handleClose();
    }
  });

  const deletePageMutation = useMutation({
    mutationFn: deletePage,
    onSuccess: () => invalidate(["cms-pages"])
  });

  // ================= CAMPAIGNS =================

  const createCampaignMutation = useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      invalidate(["cms-campaigns"]);
      handleClose();
    }
  });

  const updateCampaignMutation = useMutation({
    mutationFn: ({ id, data }) => updateCampaign(id, data),
    onSuccess: () => {
      invalidate(["cms-campaigns"]);
      handleClose();
    }
  });

  const deleteCampaignMutation = useMutation({
    mutationFn: deleteCampaign,
    onSuccess: () => invalidate(["cms-campaigns"])
  });

  const campaignStatusMutation = useMutation({
    mutationFn: ({ id, status }) => updateCampaignStatus(id, status),
    onSuccess: () => invalidate(["cms-campaigns"])
  });

  // ================= EXAMS =================

  const createExamMutation = useMutation({
    mutationFn: createExam,
    onSuccess: () => {
      invalidate(["cms-exams"]);
      handleClose();
    }
  });

  const updateExamMutation = useMutation({
    mutationFn: ({ id, data }) => updateExam(id, data),
    onSuccess: () => {
      invalidate(["cms-exams"]);
      handleClose();
    }
  });

  const deleteExamMutation = useMutation({
    mutationFn: deleteExam,
    onSuccess: () => invalidate(["cms-exams"])
  });

  // ================= REVIEWS =================

  const updateReviewStatusMutation = useMutation({
    mutationFn: ({ id, status }) => updateReviewStatus(id, status),
    onSuccess: () => invalidate(["cms-reviews"])
  });

  const deleteReviewMutation = useMutation({
    mutationFn: deleteReview,
    onSuccess: () => invalidate(["cms-reviews"])
  });

  // ================= EXPORT =================

  const exportMutation = useMutation({
    mutationFn: async ({ exportFn, filename }) => {
      const blob = await exportFn({});
      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${filename}_${new Date().getTime()}.csv`
      );

      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  });

  const handleExport = (exportFn, filename) => {
    exportMutation.mutate({ exportFn, filename });
  };

  // ================= MODAL =================

  const handleAdd = () => {
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setSelectedItem(null);
    setIsModalOpen(false);
  };

  const handleSubmit = (data) => {
    if (activeTab === "blogs") {
      if (selectedItem) {
        updateBlogMutation.mutate({
          id: selectedItem._id || selectedItem.id,
          data
        });
      } else {
        createBlogMutation.mutate(data);
      }
    }

    if (activeTab === "pages") {
      if (selectedItem) {
        updatePageMutation.mutate({
          id: selectedItem._id || selectedItem.id,
          data
        });
      } else {
        createPageMutation.mutate(data);
      }
    }

    if (activeTab === "campaigns") {
      if (selectedItem) {
        updateCampaignMutation.mutate({
          id: selectedItem.id || selectedItem._id,
          data
        });
      } else {
        createCampaignMutation.mutate(data);
      }
    }

    if (activeTab === "exams") {
      if (selectedItem) {
        updateExamMutation.mutate({
          id: selectedItem.id || selectedItem._id,
          data
        });
      } else {
        createExamMutation.mutate(data);
      }
    }
  };

  const getLoadingState = () => {
    if (activeTab === "blogs") {
      return (
        createBlogMutation.isPending ||
        updateBlogMutation.isPending
      );
    }

    if (activeTab === "pages") {
      return (
        createPageMutation.isPending ||
        updatePageMutation.isPending
      );
    }

    if (activeTab === "campaigns") {
      return (
        createCampaignMutation.isPending ||
        updateCampaignMutation.isPending
      );
    }

    if (activeTab === "exams") {
      return (
        createExamMutation.isPending ||
        updateExamMutation.isPending
      );
    }

    return false;
  };

  // ================= TABS =================

  const tabs = [
    {
      id: "blogs",
      label: "Blogs",
      icon: RiArticleLine
    },
    {
      id: "pages",
      label: "Pages",
      icon: RiPagesLine
    },
    {
      id: "campaigns",
      label: "Campaigns",
      icon: RiMegaphoneLine
    },
    {
      id: "exams",
      label: "Exams",
      icon: RiFileTextLine
    },
    {
      id: "reviews",
      label: "Reviews",
      icon: RiStarLine
    }
  ];

  // ================= BLOG TABLE =================

  const blogColumns = [
    {
      key: "title",
      label: "Blog",
      render: (blog) => (
        <div>
          <p className="font-semibold text-gray-900">
            {blog.title}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            {blog.category || "General"}
          </p>
        </div>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (blog) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${blog.status === "published"
            ? "bg-emerald-50 text-emerald-600"
            : "bg-gray-100 text-gray-600"
            }`}
        >
          {blog.status}
        </span>
      )
    },

    {
      key: "created",
      label: "Created",
      render: (blog) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine />
          {blog.created || "-"}
        </div>
      )
    },

    {
      key: "actions",
      label: "Actions",
      render: (blog) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(blog)}
            className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition"
          >
            <RiEditLine />
          </button>

          <button
            onClick={() =>
              publishBlogMutation.mutate({
                id: blog._id || blog.id,
                status:
                  blog.status === "published"
                    ? "draft"
                    : "published"
              })
            }
            className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-100 transition"
          >
            {blog.status === "published" ? (
              <RiCloseCircleLine />
            ) : (
              <RiCheckboxCircleLine />
            )}
          </button>

          <button
            onClick={() =>
              deleteBlogMutation.mutate(blog._id || blog.id)
            }
            className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
          >
            <RiDeleteBinLine />
          </button>
        </div>
      )
    }
  ];

  // ================= PAGE TABLE =================

  const pageColumns = [
    {
      key: "title",
      label: "Page",
      render: (page) => (
        <div>
          <p className="font-semibold text-gray-900">
            {page.title}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            /{page.slug}
          </p>
        </div>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (page) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${page.status === "published"
            ? "bg-emerald-50 text-emerald-600"
            : "bg-gray-100 text-gray-600"
            }`}
        >
          {page.status}
        </span>
      )
    },

    {
      key: "updated",
      label: "Updated",
      render: (page) => (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <RiCalendarLine />
          {page.updated || "-"}
        </div>
      )
    },

    {
      key: "actions",
      label: "Actions",
      render: (page) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(page)}
            className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition"
          >
            <RiEditLine />
          </button>

          <button
            onClick={() =>
              deletePageMutation.mutate(page.id)
            }
            className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
          >
            <RiDeleteBinLine />
          </button>
        </div>
      )
    }
  ];

  // ================= CAMPAIGN TABLE =================

  const campaignColumns = [
    {
      key: "name",
      label: "Campaign",
      render: (campaign) => (
        <div>
          <p className="font-semibold text-gray-900">
            {campaign.name}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            {campaign.type}
          </p>
        </div>
      )
    },

    {
      key: "budget",
      label: "Budget",
      render: (campaign) => (
        <div className="flex items-center gap-2 font-semibold text-gray-900">
          <RiMoneyRupeeCircleLine className="text-emerald-600" />
          ₹{campaign.budget?.toLocaleString()}
        </div>
      )
    },

    {
      key: "status",
      label: "Status",
      render: (campaign) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${campaign.status === "active"
            ? "bg-emerald-50 text-emerald-600"
            : campaign.status === "paused"
              ? "bg-amber-50 text-amber-600"
              : "bg-gray-100 text-gray-600"
            }`}
        >
          {campaign.status}
        </span>
      )
    },

    {
      key: "actions",
      label: "Actions",
      render: (campaign) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(campaign)}
            className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition"
          >
            <RiEditLine />
          </button>

          <button
            onClick={() =>
              campaignStatusMutation.mutate({
                id: campaign.id,
                status:
                  campaign.status === "active"
                    ? "paused"
                    : "active"
              })
            }
            className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center hover:bg-amber-100 transition"
          >
            {campaign.status === "active" ? (
              <RiCloseCircleLine />
            ) : (
              <RiCheckboxCircleLine />
            )}
          </button>

          <button
            onClick={() =>
              deleteCampaignMutation.mutate(campaign.id)
            }
            className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
          >
            <RiDeleteBinLine />
          </button>
        </div>
      )
    }
  ];

  // ================= EXAM TABLE =================

  const examColumns = [
    {
      key: "name",
      label: "Exam Name",
      render: (exam) => (
        <div>
          <p className="font-semibold text-gray-900">
            {exam.name}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {exam.fullName}
          </p>
        </div>
      )
    },
    {
      key: "conductingBody",
      label: "Conducting Body",
      render: (exam) => (
        <span className="text-sm text-gray-600">
          {exam.conductingBody || "-"}
        </span>
      )
    },
    {
      key: "examLevel",
      label: "Level",
      render: (exam) => (
        <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-600">
          {exam.examLevel}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (exam) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(exam)}
            className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition"
          >
            <RiEditLine />
          </button>
          <button
            onClick={() =>
              deleteExamMutation.mutate(exam.id || exam._id)
            }
            className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
          >
            <RiDeleteBinLine />
          </button>
        </div>
      )
    }
  ];

  // ================= REVIEW TABLE =================

  const reviewColumns = [
    {
      key: "student",
      label: "Student",
      render: (review) => (
        <div>
          <p className="font-semibold text-gray-900">
            {review.studentId?.name || "Unknown"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {review.studentId?.email || ""}
          </p>
        </div>
      )
    },
    {
      key: "college",
      label: "College",
      render: (review) => (
        <span className="text-sm font-medium text-gray-900">
          {review.collegeId?.name || "-"}
        </span>
      )
    },
    {
      key: "rating",
      label: "Rating",
      render: (review) => (
        <div className="flex items-center gap-1 text-amber-500 font-bold">
          {review.rating} <RiStarLine />
        </div>
      )
    },
    {
      key: "comment",
      label: "Comment",
      render: (review) => (
        <div className="text-sm text-gray-600 max-w-xs truncate" title={review.comment}>
          {review.comment}
        </div>
      )
    },
    {
      key: "status",
      label: "Status",
      render: (review) => (
        <span
          className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold ${
            review.status === "approved"
              ? "bg-emerald-50 text-emerald-600"
              : review.status === "rejected"
              ? "bg-rose-50 text-rose-600"
              : "bg-amber-50 text-amber-600"
          }`}
        >
          {review.status || "pending"}
        </span>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (review) => (
        <div className="flex items-center gap-2">
          {review.status !== "approved" && (
            <button
              onClick={() =>
                updateReviewStatusMutation.mutate({
                  id: review._id || review.id,
                  status: "approved"
                })
              }
              title="Approve"
              className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center hover:bg-emerald-100 transition"
            >
              <RiCheckboxCircleLine />
            </button>
          )}

          {review.status !== "rejected" && (
            <button
              onClick={() =>
                updateReviewStatusMutation.mutate({
                  id: review._id || review.id,
                  status: "rejected"
                })
              }
              title="Reject"
              className="h-9 w-9 rounded-lg bg-gray-50 text-gray-600 flex items-center justify-center hover:bg-gray-200 transition"
            >
              <RiCloseCircleLine />
            </button>
          )}

          <button
            onClick={() =>
              deleteReviewMutation.mutate(review._id || review.id)
            }
            title="Delete"
            className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100 transition"
          >
            <RiDeleteBinLine />
          </button>
        </div>
      )
    }
  ];

  // ================= RENDER TABLE =================

  const renderContent = () => {
    if (activeTab === "blogs") {
      return (
        <DataTable
          data={blogs?.data || []}
          columns={blogColumns}
          isLoading={blogsLoading}
          totalItems={blogs?.pagination?.total || 0}
          totalPages={blogs?.pagination?.totalPages || 1}
          currentPage={1}
          itemsPerPage={10}
          emptyMessage="No blogs found"
          tableId="blogs"
          searchPlaceholder="Search blogs..."
          renderToolbar={() => (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">
                Blogs Management
              </h2>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() =>
                    handleExport(exportBlogs, "blogs")
                  }
                >
                  <RiDownloadLine />
                  Export
                </Button>

                <Button onClick={handleAdd}>
                  <RiAddLine />
                  Add Blog
                </Button>
              </div>
            </div>
          )}
        />
      );
    }

    if (activeTab === "pages") {
      return (
        <DataTable
          data={pages?.data || []}
          columns={pageColumns}
          isLoading={pagesLoading}
          totalItems={pages?.pagination?.total || 0}
          totalPages={pages?.pagination?.totalPages || 1}
          currentPage={1}
          itemsPerPage={10}
          emptyMessage="No pages found"
          tableId="pages"
          searchPlaceholder="Search pages..."
          renderToolbar={() => (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">
                Pages Management
              </h2>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() =>
                    handleExport(exportPages, "pages")
                  }
                >
                  <RiDownloadLine />
                  Export
                </Button>

                <Button onClick={handleAdd}>
                  <RiAddLine />
                  Add Page
                </Button>
              </div>
            </div>
          )}
        />
      );
    }

    if (activeTab === "exams") {
      return (
        <DataTable
          data={exams?.data || []}
          columns={examColumns}
          isLoading={examsLoading}
          totalItems={exams?.pagination?.total || exams?.data?.length || 0}
          totalPages={exams?.pagination?.totalPages || 1}
          currentPage={1}
          itemsPerPage={10}
          emptyMessage="No exams found"
          tableId="exams"
          searchPlaceholder="Search exams..."
          renderToolbar={() => (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">
                Exams Management
              </h2>

              <div className="flex gap-3">
                <Button onClick={handleAdd}>
                  <RiAddLine />
                  Add Exam
                </Button>
              </div>
            </div>
          )}
        />
      );
    }

    if (activeTab === "reviews") {
      return (
        <DataTable
          data={reviews?.data || []}
          columns={reviewColumns}
          isLoading={reviewsLoading}
          totalItems={reviews?.pagination?.total || reviews?.data?.length || 0}
          totalPages={reviews?.pagination?.totalPages || 1}
          currentPage={1}
          itemsPerPage={10}
          emptyMessage="No reviews found"
          tableId="reviews"
          searchPlaceholder="Search reviews..."
          renderToolbar={() => (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-gray-900">
                Student Reviews
              </h2>
            </div>
          )}
        />
      );
    }

    return (
      <DataTable
        data={campaigns?.data || []}
        columns={campaignColumns}
        isLoading={campaignsLoading}
        totalItems={campaigns?.pagination?.total || 0}
        totalPages={campaigns?.pagination?.totalPages || 1}
        currentPage={1}
        itemsPerPage={10}
        emptyMessage="No campaigns found"
        tableId="campaigns"
        searchPlaceholder="Search campaigns..."
        renderToolbar={() => (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-gray-900">
              Campaigns Management
            </h2>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() =>
                  handleExport(exportCampaigns, "campaigns")
                }
              >
                <RiDownloadLine />
                Export
              </Button>

              <Button onClick={handleAdd}>
                <RiAddLine />
                Add Campaign
              </Button>
            </div>
          </div>
        )}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Content Management
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage blogs, pages and campaigns.
          </p>
        </div>
      </div>

      {/* Stats */}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        <Card className="p-5 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <RiArticleLine className="text-2xl" />
            </div>

            <div>
              <p className="text-2xl font-black text-gray-900">
                {blogsLoading
                  ? "..."
                  : blogs?.data?.length || 0}
              </p>

              <p className="text-sm text-gray-500">
                Total Blogs
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <RiPagesLine className="text-2xl" />
            </div>

            <div>
              <p className="text-2xl font-black text-gray-900">
                {pagesLoading
                  ? "..."
                  : pages?.data?.length || 0}
              </p>

              <p className="text-sm text-gray-500">
                Total Pages
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <RiMegaphoneLine className="text-2xl" />
            </div>

            <div>
              <p className="text-2xl font-black text-gray-900">
                {campaignsLoading
                  ? "..."
                  : campaigns?.data?.length || 0}
              </p>

              <p className="text-sm text-gray-500">
                Total Campaigns
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <RiFileTextLine className="text-2xl" />
            </div>

            <div>
              <p className="text-2xl font-black text-gray-900">
                {examsLoading
                  ? "..."
                  : exams?.data?.length || 0}
              </p>

              <p className="text-sm text-gray-500">
                Total Exams
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <RiStarLine className="text-2xl" />
            </div>

            <div>
              <p className="text-2xl font-black text-gray-900">
                {reviewsLoading
                  ? "..."
                  : reviews?.data?.length || 0}
              </p>

              <p className="text-sm text-gray-500">
                Total Reviews
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}

      <div className="border-b border-gray-200">
        <nav className="flex gap-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${activeTab === tab.id
                ? "border-primary-600 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
            >
              <tab.icon className="text-lg" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}

      {renderContent()}

      {/* Modals */}

      {activeTab === "blogs" && (
        <BlogFormModal
          isOpen={isModalOpen}
          onClose={handleClose}
          initialData={selectedItem}
          onSubmit={handleSubmit}
          loading={getLoadingState()}
        />
      )}

      {activeTab === "pages" && (
        <PageFormModal
          isOpen={isModalOpen}
          onClose={handleClose}
          initialData={selectedItem}
          onSubmit={handleSubmit}
          loading={getLoadingState()}
        />
      )}

      {activeTab === "campaigns" && (
        <CampaignFormModal
          isOpen={isModalOpen}
          onClose={handleClose}
          initialData={selectedItem}
          onSubmit={handleSubmit}
          loading={getLoadingState()}
        />
      )}

      {activeTab === "exams" && (
        <ExamFormModal
          isOpen={isModalOpen}
          onClose={handleClose}
          initialData={selectedItem}
          onSubmit={handleSubmit}
          loading={getLoadingState()}
        />
      )}
    </div>
  );
};

export default CMSPage;

