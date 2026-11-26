"use client";
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { RiMapPinLine, RiStarFill, RiDownload2Line, RiArrowRightSLine, RiBuildingLine } from 'react-icons/ri';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function CollegeProfilePage() {
  const { slug } = useParams();
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  // Lead Form State
  const [leadForm, setLeadForm] = useState({ name: '', email: '', phone: '', courseInterest: '' });
  const [leadLoading, setLeadLoading] = useState(false);

  useEffect(() => {
    const fetchCollege = async () => {
      try {
        const res = await axios.get(`${API_URL}/public/colleges/slug/${slug}`);
        setCollege(res.data.data);
      } catch (error) {
        console.error(error);
        toast.error('Failed to load college details.');
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchCollege();
  }, [slug]);

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    setLeadLoading(true);
    try {
      await axios.post(`${API_URL}/public/leads`, {
        ...leadForm,
        collegeName: college?.name,
        collegeInterest: [college?.name],
        source: 'college_profile_page',
      });
      toast.success('Thank you! Our counselor will contact you soon.');
      setLeadForm({ name: '', email: '', phone: '', courseInterest: '' });
    } catch (err) {
      toast.error('Failed to submit enquiry.');
    } finally {
      setLeadLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full"></div></div>;
  }

  if (!college) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><h1 className="text-2xl font-bold text-gray-700">College not found</h1></div>;
  }

  const tabs = [
    { id: 'info', label: 'Info' },
    { id: 'courses', label: 'Courses & Fees' },
    { id: 'admission', label: 'Admission' },
    { id: 'placements', label: 'Placements' },
    { id: 'gallery', label: 'Gallery' },
  ];

  const scrollToSection = (id) => {
    setActiveTab(id);
    const element = document.getElementById(id);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#F8F9FA] min-h-screen pb-16 font-sans text-gray-800">
      
      {/* HEADER / HERO SECTION */}
      <header className="relative bg-white border-b border-gray-200">
        <div className="h-[250px] md:h-[320px] w-full relative overflow-hidden bg-gray-900">
          {college.bannerImage ? (
            <img src={college.bannerImage} alt={college.name} className="w-full h-full object-cover opacity-60" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-900 to-indigo-900 opacity-80" />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          
          <div className="absolute bottom-0 left-0 w-full p-4 md:p-8">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-end gap-6">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl bg-white p-2 shadow-lg shrink-0 overflow-hidden border-4 border-white">
                {college.logo ? (
                  <img src={college.logo} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <RiBuildingLine className="w-full h-full text-gray-300" />
                )}
              </div>
              <div className="flex-1 text-white pb-2">
                <h1 className="text-2xl md:text-4xl font-bold mb-2 text-white">{college.name}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm md:text-base font-medium text-gray-200">
                  <div className="flex items-center gap-1">
                    <RiMapPinLine className="text-rose-400" />
                    {college.location?.city || 'City'}, {college.location?.state || 'State'}
                  </div>
                  {college.overallRating > 0 && (
                    <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded backdrop-blur-sm">
                      <RiStarFill className="text-yellow-400" />
                      <span className="font-bold text-white">{college.overallRating} / 5</span>
                      <span className="text-xs ml-1 opacity-80">({college.reviews?.length || 0} Reviews)</span>
                    </div>
                  )}
                  {college.type && (
                    <span className="capitalize bg-blue-600/80 px-2 py-1 rounded text-xs">{college.type}</span>
                  )}
                </div>
              </div>
              
              <div className="flex gap-3 md:pb-2 w-full md:w-auto">
                <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-lg font-bold transition-colors shadow-lg shadow-rose-600/30">
                  Apply Now <RiArrowRightSLine className="text-xl" />
                </button>
                <button className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 px-6 py-3 rounded-lg font-bold transition-colors shadow-lg">
                  <RiDownload2Line className="text-rose-600" /> Brochure
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* STICKY NAV */}
        <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 md:px-8">
            <nav className="flex overflow-x-auto hide-scrollbar">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => scrollToSection(tab.id)}
                  className={`whitespace-nowrap px-6 py-4 text-sm font-bold border-b-2 transition-colors ${activeTab === tab.id ? 'border-rose-600 text-rose-600' : 'border-transparent text-gray-600 hover:text-rose-600'}`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* 70% LEFT COLUMN */}
        <div className="w-full lg:w-2/3 space-y-8">
          
          {/* INFO SECTION */}
          <section id="info" className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">{college.name} Highlights</h2>
            
            <div className="prose prose-blue max-w-none mb-8 text-gray-600 leading-relaxed">
              <p>{college.description || 'Welcome to our esteemed institution. We provide top tier education with world class facilities and placement opportunities.'}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex border-b border-gray-100 pb-3">
                <span className="w-1/2 text-gray-500 font-medium text-sm">Established Year</span>
                <span className="w-1/2 text-gray-900 font-bold text-sm">{college.establishedYear || 'N/A'}</span>
              </div>
              <div className="flex border-b border-gray-100 pb-3">
                <span className="w-1/2 text-gray-500 font-medium text-sm">Institution Type</span>
                <span className="w-1/2 text-gray-900 font-bold text-sm capitalize">{college.type || 'N/A'}</span>
              </div>
              <div className="flex border-b border-gray-100 pb-3">
                <span className="w-1/2 text-gray-500 font-medium text-sm">Approvals</span>
                <span className="w-1/2 text-gray-900 font-bold text-sm">{college.approvedBy || 'UGC, AICTE'}</span>
              </div>
              <div className="flex border-b border-gray-100 pb-3">
                <span className="w-1/2 text-gray-500 font-medium text-sm">Campus Size</span>
                <span className="w-1/2 text-gray-900 font-bold text-sm">{college.campusSize || 'N/A'}</span>
              </div>
            </div>
          </section>

          {/* COURSES & FEES SECTION */}
          <section id="courses" className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">Courses & Fees</h2>
            {college.courses && college.courses.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-sm border-y border-gray-200">
                      <th className="py-4 px-4 font-bold">Course Name</th>
                      <th className="py-4 px-4 font-bold">Duration</th>
                      <th className="py-4 px-4 font-bold">Fees (1st Year)</th>
                      <th className="py-4 px-4 font-bold">Eligibility</th>
                    </tr>
                  </thead>
                  <tbody>
                    {college.courses.map((course, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-4">
                          <p className="font-bold text-blue-700">{course.name}</p>
                          <p className="text-xs text-gray-500 mt-1 capitalize">{course.mode || 'Full Time'}</p>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-700">{course.duration || '-'}</td>
                        <td className="py-4 px-4 text-sm font-bold text-gray-900">
                          {course.fees ? `₹${course.fees.toLocaleString()}` : 'N/A'}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600 truncate max-w-[200px]" title={course.eligibility}>
                          {course.eligibility || '10+2 with minimum 50%'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center bg-gray-50 rounded-lg text-gray-500">No courses listed yet.</div>
            )}
          </section>

          {/* PLACEMENTS SECTION */}
          <section id="placements" className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 scroll-mt-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">Placement Highlights</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-sm text-blue-600 font-medium mb-1">Highest Package</p>
                <p className="text-2xl font-black text-gray-900">{college.highestPackage ? `₹${college.highestPackage} LPA` : 'N/A'}</p>
              </div>
              <div className="bg-emerald-50 rounded-lg p-4 text-center">
                <p className="text-sm text-emerald-600 font-medium mb-1">Average Package</p>
                <p className="text-2xl font-black text-gray-900">{college.averagePackage ? `₹${college.averagePackage} LPA` : 'N/A'}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <p className="text-sm text-purple-600 font-medium mb-1">Placement %</p>
                <p className="text-2xl font-black text-gray-900">{college.placementPercentage ? `${college.placementPercentage}%` : 'N/A'}</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-4 text-center">
                <p className="text-sm text-amber-600 font-medium mb-1">Top Recruiters</p>
                <p className="text-lg font-bold text-gray-900 truncate" title={college.topRecruiters}>
                  {college.topRecruiters ? college.topRecruiters.split(',')[0] + ' & more' : 'Various MNCs'}
                </p>
              </div>
            </div>
          </section>

          {/* MAP SECTION */}
          <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b border-gray-100">Location Map</h2>
            <div className="w-full h-[300px] md:h-[400px] bg-gray-200 rounded-lg overflow-hidden relative">
              {/* Dummy Map Visual - Replace with real Google Maps iframe if coordinates exist */}
              <iframe 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                scrolling="no" 
                marginHeight="0" 
                marginWidth="0" 
                src={`https://maps.google.com/maps?q=${encodeURIComponent((college.name + ' ' + (college.location?.city || '')).trim())}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
              ></iframe>
            </div>
          </section>

        </div>

        {/* 30% RIGHT COLUMN (SIDEBAR) */}
        <div className="w-full lg:w-1/3">
          <div className="sticky top-[100px] space-y-6">
            
            {/* ENQUIRY FORM */}
            <div className="bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-700 to-indigo-800 p-6 text-white text-center">
                <h3 className="text-xl font-bold mb-1">Request Free Counselling</h3>
                <p className="text-blue-100 text-sm">Get expert guidance for admission in {college.name}</p>
              </div>
              <form onSubmit={handleLeadSubmit} className="p-6 space-y-4">
                <div>
                  <input required type="text" placeholder="Your Full Name *" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" value={leadForm.name} onChange={e => setLeadForm({...leadForm, name: e.target.value})} />
                </div>
                <div>
                  <input required type="email" placeholder="Email Address *" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" value={leadForm.email} onChange={e => setLeadForm({...leadForm, email: e.target.value})} />
                </div>
                <div>
                  <input required type="tel" placeholder="Mobile Number *" className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" value={leadForm.phone} onChange={e => setLeadForm({...leadForm, phone: e.target.value})} />
                </div>
                <div>
                  <select required className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" value={leadForm.courseInterest} onChange={e => setLeadForm({...leadForm, courseInterest: e.target.value})}>
                    <option value="" disabled>Select Interested Course *</option>
                    {college.courses?.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
                    <option value="Other">Other</option>
                  </select>
                </div>
                <button type="submit" disabled={leadLoading} className="w-full bg-rose-600 hover:bg-rose-700 text-white rounded-lg px-4 py-3.5 font-bold transition-colors disabled:opacity-70 mt-2 shadow-lg shadow-rose-600/20">
                  {leadLoading ? 'Submitting...' : 'Submit Request'}
                </button>
                <p className="text-[11px] text-gray-400 text-center mt-4">By submitting this form, you agree to our Terms of Use and Privacy Policy.</p>
              </form>
            </div>

            {/* QUICK CONTACT WIDGET */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2">College Contact Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex gap-3 text-gray-600">
                  <span className="font-medium text-gray-900 w-20 shrink-0">Address:</span>
                  <span>{college.location?.street}, {college.location?.city}, {college.location?.state} - {college.location?.pincode}</span>
                </div>
                <div className="flex gap-3 text-gray-600">
                  <span className="font-medium text-gray-900 w-20 shrink-0">Website:</span>
                  <a href={college.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all">{college.website || 'N/A'}</a>
                </div>
                <div className="flex gap-3 text-gray-600">
                  <span className="font-medium text-gray-900 w-20 shrink-0">Phone:</span>
                  <span>{college.phone || 'N/A'}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
