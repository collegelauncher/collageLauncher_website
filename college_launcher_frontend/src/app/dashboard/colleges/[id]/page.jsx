"use client";

import React from "react";
import { useCollegeById, usePublicCollegeById } from "@/feature/college/hooks/useCollege";
import { useAuthContext } from "@/provider/AuthContext";
import { useRouter } from "next/navigation";
import Card from "@/shared/components/ui/Card";
import StatusBadge from "@/shared/components/ui/StatusBadge";
import Button from "@/shared/components/ui/Button";
import { 
  RiBuildingLine, RiMapPinLine, RiMoneyRupeeCircleLine, RiStarLine, RiToggleLine,
  RiCheckLine, RiCalendarLine, RiTeamLine, RiTrophyLine, RiShieldCheckLine, RiBookOpenLine
} from "react-icons/ri";

const CollegeDetailsPage = ({ params: paramsPromise }) => {
  const params = React.use(paramsPromise);
  const { id } = params;
  const router = useRouter();
  const { user } = useAuthContext();

  const userRole = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const isSuperAdmin = userRole === "super_admin" || userRole === "admin";

  const adminQuery = useCollegeById(id);
  const publicQuery = usePublicCollegeById(id);

  const { data: college, isLoading, isError } = isSuperAdmin ? adminQuery : publicQuery;

  if (isLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><p>Loading...</p></div>;
  }

  if (isError || !college) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-red-600 mb-2">College not found</h2>
          <Button variant="outline" onClick={() => router.back()} className="mt-4">
            Back to List
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900">{college.name}</h1>
          <p className="text-gray-500 mt-2">{college.slug}</p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>Back</Button>
      </div>

      {/* Banner & Logo */}
      {(college.bannerImage || college.logo) && (
        <Card className="overflow-hidden">
          {college.bannerImage && (
            <img src={college.bannerImage} alt="Banner" className="w-full h-48 object-cover" />
          )}
          <div className="p-6 flex items-start gap-4">
            {college.logo && (
              <img src={college.logo} alt="Logo" className="h-20 w-20 rounded-lg object-contain" />
            )}
            <div>
              <p className="text-gray-600">{college.description}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Basic Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-2">Type</div>
          <div className="font-semibold text-lg capitalize">{college.type}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-2">Established</div>
          <div className="font-semibold text-lg">{college.establishedYear}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-2">Total Faculty</div>
          <div className="font-semibold text-lg">{college.totalFaculty}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-2">Total Students</div>
          <div className="font-semibold text-lg">{college.totalStudents?.toLocaleString()}</div>
        </Card>
      </div>

      {/* Contact & Location */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Contact & Location</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold mb-3">Contact Information</h3>
            <div className="space-y-2 text-sm">
              {college.email && <p>📧 {college.email}</p>}
              {college.phone && <p>📞 {college.phone}</p>}
              {college.website && (
                <p>
                  🌐{" "}
                  <a href={college.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {college.website}
                  </a>
                </p>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Location</h3>
            <div className="space-y-1 text-sm">
              {college.location?.street && <p>{college.location.street}</p>}
              <p>{college.location?.city}, {college.location?.state} {college.location?.pincode}</p>
              {college.location?.country && <p>{college.location.country}</p>}
            </div>
          </div>
        </div>
      </Card>

      {/* Status & Verification */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Status & Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Status</p>
            <StatusBadge status={college.status} />
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Verification</p>
            <p className="font-semibold">{college.isVerified ? "✅ Verified" : "❌ Unverified"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-2">Hostel</p>
            <p className="font-semibold">{college.hostelAvailable ? "✅ Available" : "❌ Not Available"}</p>
          </div>
        </div>
      </Card>

      {/* Rankings */}
      {(college.ranking || college.rankings?.length > 0) && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <RiTrophyLine /> Rankings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {college.ranking && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Overall Ranking</p>
                <p className="text-2xl font-bold">#{college.ranking}</p>
              </div>
            )}
            {college.rankings?.map((r) => (
              <div key={r._id} className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">{r.body} {r.category}</p>
                <p className="text-2xl font-bold">#{r.rank}</p>
                <p className="text-xs text-gray-500">{r.year}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Accreditation & Approvals */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <RiShieldCheckLine /> Accreditation
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold mb-3">Accreditations</h3>
            <div className="space-y-2">
              {college.accreditation?.map((acc, i) => (
                <p key={i} className="text-sm flex items-center gap-2">
                  <RiCheckLine className="text-green-600" /> {acc}
                </p>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Approved By</h3>
            <div className="space-y-2">
              {college.approvedBy?.map((app, i) => (
                <p key={i} className="text-sm flex items-center gap-2">
                  <RiCheckLine className="text-green-600" /> {app}
                </p>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Courses */}
      {college.courses?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <RiBookOpenLine /> Courses ({college.courses.length})
          </h2>
          <div className="space-y-4">
            {college.courses.map((course) => (
              <div key={course._id} className="border rounded-lg p-4 bg-gray-50">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold">{course.name}</h3>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{course.duration}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Seats</p>
                    <p className="font-semibold">{course.seats}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Fees</p>
                    <p className="font-semibold">₹{course.fees?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Mode</p>
                    <p className="font-semibold capitalize">{course.mode?.replace("_", " ")}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Entrance</p>
                    <p className="font-semibold text-xs">{course.entranceExams?.join(", ")}</p>
                  </div>
                </div>
                {course.specializations?.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-gray-600 mb-2">Specializations:</p>
                    <div className="flex gap-2 flex-wrap">
                      {course.specializations.map((spec, i) => (
                        <span key={i} className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Placements */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Placement Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Placement %</p>
            <p className="text-2xl font-bold text-green-600">{college.placementPercentage}%</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Avg Package</p>
            <p className="text-xl font-bold text-blue-600">₹{(college.averagePackage / 100000).toFixed(2)}L</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Median Package</p>
            <p className="text-xl font-bold text-purple-600">₹{(college.medianPackage / 100000).toFixed(2)}L</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Highest Package</p>
            <p className="text-xl font-bold text-orange-600">₹{(college.highestPackage / 100000).toFixed(2)}L</p>
          </div>
        </div>

        {college.topRecruiters?.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Top Recruiters</h3>
            <div className="flex gap-2 flex-wrap">
              {college.topRecruiters.map((rec, i) => (
                <span key={i} className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm">
                  {rec}
                </span>
              ))}
            </div>
          </div>
        )}

        {college.placementStats?.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <h3 className="font-semibold mb-3">Year-wise Breakdown</h3>
            <div className="space-y-3">
              {college.placementStats.map((stat) => (
                <div key={stat._id} className="bg-gray-50 p-3 rounded text-sm">
                  <p className="font-semibold">{stat.year} - {stat.level}</p>
                  <p className="text-gray-600">{stat.placementPercentage}% placed | {stat.companiesVisited} companies | {stat.offersTotal} offers</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Facilities */}
      {college.facilities?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Facilities</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {college.facilities.map((fac, i) => (
              <div key={i} className="bg-blue-50 p-3 rounded-lg text-center text-sm font-semibold text-blue-900">
                {fac}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Entrance Exams */}
      {college.entranceExamsAccepted?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Entrance Exams Accepted</h2>
          <div className="flex gap-2 flex-wrap">
            {college.entranceExamsAccepted.map((exam, i) => (
              <span key={i} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold">
                {exam}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Events */}
      {college.events?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <RiCalendarLine /> Events
          </h2>
          <div className="space-y-3">
            {college.events.map((event) => (
              <div key={event._id} className="border rounded-lg p-3 bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{event.title}</p>
                    <p className="text-sm text-gray-600">{event.course}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{new Date(event.date).toLocaleDateString()}</p>
                    <span className={`text-xs px-2 py-1 rounded ${event.isConfirmed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {event.isConfirmed ? 'Confirmed' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Scholarships */}
      {college.scholarships?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Scholarships</h2>
          <div className="space-y-4">
            {college.scholarships.map((sch) => (
              <div key={sch._id} className="border rounded-lg p-4 bg-green-50">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{sch.name}</h3>
                  <span className="text-lg font-bold text-green-600">₹{sch.amount?.toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{sch.description}</p>
                <p className="text-xs text-gray-500">Eligibility: {sch.eligibility}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* FAQs */}
      {college.faqs?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">FAQs</h2>
          <div className="space-y-3">
            {college.faqs.map((faq) => (
              <div key={faq._id} className="border rounded-lg p-3">
                <p className="font-semibold text-sm mb-2">{faq.question}</p>
                <p className="text-sm text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Notable Alumni */}
      {college.notableAlumni?.length > 0 && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <RiTeamLine /> Notable Alumni
          </h2>
          <div className="flex gap-2 flex-wrap">
            {college.notableAlumni.map((alumni, i) => (
              <span key={i} className="bg-purple-100 text-purple-800 px-3 py-2 rounded-full text-sm font-semibold">
                {alumni}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default CollegeDetailsPage;