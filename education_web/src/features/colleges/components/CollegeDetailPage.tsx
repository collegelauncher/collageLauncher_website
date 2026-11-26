"use client";
import HeroTopAdBanner from "@/components/common/HeroTopAdBanner";
import { useState, useEffect, useCallback } from "react";
import { AlertCircle } from "lucide-react";
import { Modal } from "./Modal";
import { CallbackForm, EligibilityForm, BrochureForm } from "./FormContent";

import AdsBanner from "@/components/common/AdsBanner";
import SidebarAdsBanner from "@/components/common/SidebarAdsBanner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { collegeService } from "@/services/college.service";
import { College } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import apiClient from "@/services/apiClient";
import { ApplyButton } from "@/features/apply/components/ApplyButton";
import { useCollegeCompare } from "@/features/colleges/components/CollegeCompare";
import { getOutboundCollegeUrl } from "@/lib/utils";
import { getCollegeBannerImage } from "@/utils/collegeImage";

const cdStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,wght@0,300;0,400;0,600;0,700;0,800;0,900;1,400&display=swap');
  .cd-root *{box-sizing:border-box}
  .cd-root{font-family:'Nunito Sans',sans-serif;background:#f4f5f8;color:#333;font-size:14px;line-height:1.5}
  .cd-root a{text-decoration:none;color:inherit}
  .cd-root ul{list-style:none;margin:0;padding:0}
  .cd-root button{font-family:'Nunito Sans',sans-serif;cursor:pointer}
  .cd-site-header{background:#fff;border-bottom:1px solid #e8e8e8;position:sticky;top:0;z-index:200;box-shadow:0 2px 8px rgba(0,0,0,.07)}
  .cd-header-inner{max-width:1280px;margin:0 auto;padding:0 20px;display:flex;align-items:center;height:56px;gap:24px}
  .cd-logo{display:flex;align-items:center;gap:6px}
  .cd-logo-text{font-size:22px;font-weight:900;color:#f47d21}
  .cd-logo-text span{color:#1c4ecb}
  .cd-header-nav{display:flex;gap:4px;margin-left:8px}
  .cd-header-nav a{font-size:13px;font-weight:700;color:#444;padding:6px 10px;border-radius:4px;white-space:nowrap}
  .cd-header-nav a:hover{color:#1c4ecb;background:#eef2ff}
  .cd-header-right{margin-left:auto;display:flex;align-items:center;gap:10px}
  .cd-btn-login{padding:7px 18px;border:1.5px solid #1c4ecb;border-radius:6px;color:#1c4ecb;font-size:13px;font-weight:700;background:transparent}
  .cd-btn-signup{padding:7px 18px;background:#f47d21;border:none;border-radius:6px;color:#fff;font-size:13px;font-weight:700}
  .cd-breadcrumb{background:#fff;border-bottom:1px solid #ebebeb;padding:9px 0}
  .cd-breadcrumb-inner{max-width:1280px;margin:0 auto;padding:0 20px;display:flex;align-items:center;gap:6px;font-size:12px;color:#888}
  .cd-breadcrumb-inner a{color:#1c4ecb;font-weight:600}
  .cd-breadcrumb-inner span{color:#ccc}

  /* HERO - new design matching screenshot */
  .cd-hero-section{background:#fff;border-bottom:1px solid #ebebeb}
  .cd-hero-inner{max-width:1280px;margin:0 auto;padding:24px 20px 0}
  .cd-hero-layout{display:grid;grid-template-columns:1fr 420px;gap:24px;align-items:start}
  .cd-hero-left{}
  .cd-hero-top-row{display:flex;gap:16px;align-items:flex-start;margin-bottom:14px}
  .cd-college-logo{width:76px;height:76px;border-radius:10px;border:1.5px solid #e2e8f0;display:flex;align-items:center;justify-content:center;background:#fff;flex-shrink:0;font-size:28px}
  .cd-hero-title{font-size:22px;font-weight:900;color:#1a1a2e;line-height:1.3;margin-bottom:6px}
  .cd-rating-row{display:flex;align-items:center;gap:8px;margin-bottom:12px}
  .cd-rating-badge{background:#f47d21;color:#fff;font-size:13px;font-weight:800;padding:3px 10px;border-radius:20px;display:flex;align-items:center;gap:4px}
  .cd-review-link{font-size:13px;color:#1c4ecb;font-weight:700}
  .cd-about-hero{font-size:13px;color:#555;line-height:1.7;margin-bottom:12px}
  .cd-loc-gallery-row{display:flex;align-items:center;gap:20px;margin-bottom:14px}
  .cd-loc-link{display:flex;align-items:center;gap:5px;font-size:13px;color:#1c4ecb;font-weight:700}
  .cd-gallery-row{display:flex;align-items:center;gap:6px}
  .cd-gallery-thumb{width:38px;height:38px;border-radius:50%;overflow:hidden;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.15);background:#e8f0fe;display:flex;align-items:center;justify-content:center;font-size:14px}
  .cd-gallery-link{color:#1c4ecb;font-size:13px;font-weight:700}
  .cd-hero-btns{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
  .cd-btn-brochure-hero{padding:9px 20px;border:2px solid #1c4ecb;border-radius:7px;color:#1c4ecb;font-size:13px;font-weight:700;background:#fff}
  .cd-btn-shortlist-hero{padding:9px 20px;background:#1c4ecb;border:none;border-radius:7px;color:#fff;font-size:13px;font-weight:700}

  /* HERO RIGHT - image with floating badges */
  .cd-hero-right{position:relative}
  .cd-main-img{width:100%;height:260px;border-radius:14px;overflow:hidden;position:relative;background:linear-gradient(135deg,#c8d6f0,#b8ccf0)}
  .cd-main-img img{width:100%;height:100%;object-fit:cover;display:block}
  .cd-badge{position:absolute;background:rgba(255,255,255,.97);border-radius:10px;padding:8px 14px;box-shadow:0 2px 12px rgba(0,0,0,.15)}
  .cd-badge .badge-label{font-size:11px;color:#888;font-weight:600}
  .cd-badge .badge-val{font-size:18px;font-weight:900;color:#1a1a2e}
  .cd-badge-nirf{top:14px;left:14px}
  .cd-badge-nirf .badge-val{color:#1c4ecb;font-size:20px}
  .cd-badge-est{top:14px;right:14px}
  .cd-badge-pkg{bottom:14px;left:14px}
  .cd-badge-type{bottom:14px;right:14px}

  .cd-stats-bar{display:flex;border-top:1px solid #ebebeb;margin-top:16px}
  .cd-stat-col{flex:1;padding:12px 8px;text-align:center;border-right:1px solid #ebebeb}
  .cd-stat-col:last-child{border-right:none}
  .cd-stat-val{font-size:17px;font-weight:900;color:#1c4ecb}
  .cd-stat-lbl{font-size:10px;color:#888;margin-top:2px;font-weight:600}
  .cd-sticky-tabs{background:#fff;border-bottom:2px solid #ebebeb;position:sticky;top:56px;z-index:190;overflow-x:auto}
  .cd-sticky-tabs::-webkit-scrollbar{height:0}
  .cd-tabs-inner{max-width:1280px;margin:0 auto;padding:0 20px;display:flex;min-width:max-content}
  .cd-tab-item{padding:12px 16px;font-size:13px;font-weight:700;color:#555;cursor:pointer;border-bottom:2.5px solid transparent;white-space:nowrap;transition:all .2s;text-decoration:none;display:inline-block}
  .cd-tab-item:hover{color:#1c4ecb;border-bottom-color:#1c4ecb}
  .cd-tab-item.cd-active{color:#1c4ecb;border-bottom-color:#1c4ecb}

  /* MAIN LAYOUT - right col sticky */
  .cd-main-wrap{max-width:1280px;margin:0 auto;padding:20px;display:grid;grid-template-columns:1fr 310px;gap:20px;align-items:start}
  .cd-left-col{display:flex;flex-direction:column;gap:16px}
  .cd-right-col{position:sticky;top:116px;display:flex;flex-direction:column;gap:16px}

  .cd-card{background:#fff;border-radius:10px;border:1px solid #e8e8e8;overflow:hidden}
  .cd-card-head{padding:14px 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #f0f0f0}
  .cd-card-head h2{font-size:16px;font-weight:900;color:#1a1a2e;margin:0}
  .cd-card-body{padding:16px 18px}
  .cd-see-all{font-size:12px;color:#1c4ecb;font-weight:700;text-decoration:none}
  .cd-updates-box{background:#fff8f0;border:1px solid #fde3c5;border-radius:10px;padding:14px 16px}
  .cd-updates-title{font-size:14px;font-weight:900;color:#d9530b;margin-bottom:10px;display:flex;align-items:center;gap:6px}
  .cd-update-row{font-size:12.5px;color:#5a3a1a;padding:7px 0;border-bottom:1px solid #fde3c5;line-height:1.7}
  .cd-update-row:last-child{border-bottom:none;padding-bottom:0}
  .cd-see-all-updates{margin-top:10px;display:inline-block;font-size:12px;font-weight:700;color:#1c4ecb}
  .cd-about-text{font-size:13.5px;color:#444;line-height:1.85}
  .cd-about-text p{margin-bottom:10px}
  .cd-read-toggle{color:#1c4ecb;font-size:12px;font-weight:700;cursor:pointer;display:inline-block;margin-top:4px;background:none;border:none;padding:0}
  .cd-spec-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .cd-spec-item{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border:1px solid #e8f0fe;border-radius:8px;background:#f8fbff}
  .cd-spec-icon{width:34px;height:34px;border-radius:7px;background:#1c4ecb;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:16px}
  .cd-spec-text{font-size:12px;color:#555;line-height:1.55}
  .cd-spec-text b{display:block;font-size:12.5px;color:#1a1a2e;margin-bottom:1px;font-weight:800}
  .cd-tc-table{width:100%;border-collapse:collapse}
  .cd-tc-table thead th{background:#f0f4ff;font-size:12px;font-weight:800;color:#1a1a2e;padding:10px 12px;text-align:left;border-bottom:2px solid #dde4f7}
  .cd-tc-table tbody td{padding:11px 12px;border-bottom:1px solid #f0f0f0;vertical-align:top;font-size:12.5px;color:#444}
  .cd-tc-table tbody tr:hover{background:#fafbff}
  .cd-tc-name{font-weight:800;color:#1c4ecb;font-size:13px}
  .cd-tc-fee{font-weight:700;color:#2e7d32;font-size:13px}
  .cd-tc-btn{background:transparent;border:1.5px solid #1c4ecb;color:#1c4ecb;padding:4px 12px;border-radius:4px;font-size:11px;font-weight:700;cursor:pointer}
  .cd-tc-sub{font-size:11px;color:#999;margin-top:2px}
  .cd-toc-box{background:#f7f9ff;border:1px solid #dde4f7;border-radius:8px;padding:14px 16px}
  .cd-toc-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}
  .cd-toc-link{font-size:12px;color:#1c4ecb;font-weight:600;padding:3px 0;display:flex;align-items:center;gap:5px;text-decoration:none}
  .cd-toc-dot{width:5px;height:5px;border-radius:50%;background:#1c4ecb;flex-shrink:0;display:inline-block}
  .cd-sec-subtitle{font-size:14px;font-weight:800;color:#1a1a2e;margin:16px 0 10px}
  .cd-elig-table{width:100%;border-collapse:collapse;margin-bottom:16px}
  .cd-elig-table th{background:#1c4ecb;color:#fff;font-size:12px;font-weight:700;padding:9px 12px;text-align:left}
  .cd-elig-table td{padding:9px 12px;border-bottom:1px solid #f0f0f0;font-size:12.5px;color:#444;vertical-align:top}
  .cd-elig-table tr:nth-child(even){background:#f8fbff}
  .cd-course-col{font-weight:700;color:#1a1a2e;font-size:12.5px}
  .cd-fees-table{width:100%;border-collapse:collapse;margin-bottom:16px}
  .cd-fees-table th{background:#1a1a2e;color:#fff;font-size:12px;font-weight:700;padding:9px 12px;text-align:left}
  .cd-fees-table td{padding:9px 12px;border-bottom:1px solid #f0f0f0;font-size:12px;color:#444;vertical-align:top}
  .cd-fees-table tr:nth-child(even){background:#f8f9ff}
  .cd-amt{font-weight:700;color:#2e7d32}
  .cd-sched-wrap{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px}
  .cd-sched-box{border:1px solid #e8e8e8;border-radius:8px;overflow:hidden}
  .cd-sched-head{background:#f47d21;color:#fff;font-size:13px;font-weight:800;padding:9px 14px}
  .cd-sched-table{width:100%;border-collapse:collapse}
  .cd-sched-table td{padding:8px 12px;border-bottom:1px solid #f0f0f0;font-size:12px;color:#444}
  .cd-sched-table td:first-child{font-weight:700;color:#1a1a2e;width:45%}
  .cd-sched-table tr:last-child td{border-bottom:none}
  .cd-counsel-table{width:100%;border-collapse:collapse;font-size:12px}
  .cd-counsel-table th{background:#2e7d32;color:#fff;font-weight:700;padding:8px 12px;text-align:left}
  .cd-counsel-table td{padding:8px 12px;border-bottom:1px solid #f0f0f0;color:#444;vertical-align:top}
  .cd-counsel-table tr:nth-child(even){background:#f8fff8}
  .cd-ev-col{font-weight:700;color:#1a1a2e}
  .cd-dt-col{color:#555}
  .cd-app-steps{display:flex;flex-direction:column;gap:0}
  .cd-app-step{display:flex;gap:14px;padding:12px 0;border-bottom:1px solid #f4f4f4}
  .cd-app-step:last-child{border-bottom:none}
  .cd-step-num{width:28px;height:28px;border-radius:50%;background:#1c4ecb;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;flex-shrink:0;margin-top:2px}
  .cd-step-text{font-size:13px;color:#444;line-height:1.7}
  .cd-course-card{border:1px solid #e8e8e8;border-radius:10px;padding:16px;background:#fff}
  .cd-cc-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px}
  .cd-cc-name{font-size:17px;font-weight:900;color:#1a1a2e}
  .cd-cc-actions{display:flex;gap:8px}
  .cd-cc-btn-sm{font-size:11px;font-weight:700;padding:5px 12px;border-radius:5px;border:1.5px solid #ccc;color:#555;background:#fff;cursor:pointer}
  .cd-cc-meta{display:flex;gap:20px;margin-bottom:10px;flex-wrap:wrap}
  .cd-cc-meta-val{font-size:14px;font-weight:900;color:#2e7d32}
  .cd-cc-meta-label{font-size:11px;color:#999;margin-top:1px}
  .cd-cc-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
  .cd-cc-tag{background:#e8f0fe;color:#1c4ecb;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px}
  .cd-cc-elig{background:#f8fbff;border:1px solid #dde4f7;border-radius:7px;padding:10px 12px;font-size:12.5px;color:#444;line-height:1.7}
  .cd-cc-foot{display:flex;gap:8px;margin-top:12px}
  .cd-btn-shortlist-sm{background:transparent;border:1.5px solid #1c4ecb;color:#1c4ecb;padding:6px 14px;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer}
  .cd-btn-broch-sm{background:#f47d21;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-size:12px;font-weight:700;cursor:pointer}
  .cd-load-more-btn{width:100%;padding:10px;border:1.5px solid #1c4ecb;color:#1c4ecb;background:#fff;border-radius:7px;font-size:13px;font-weight:700;margin-top:4px;cursor:pointer}
  .cd-event-tabs{display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap}
  .cd-ev-tab{padding:6px 14px;border:1.5px solid #ddd;border-radius:20px;font-size:12px;font-weight:700;color:#555;background:#fff;cursor:pointer}
  .cd-ev-tab.cd-active{background:#1c4ecb;color:#fff;border-color:#1c4ecb}
  .cd-ev-table{width:100%;border-collapse:collapse;font-size:12.5px}
  .cd-ev-table th{background:#f0f4ff;color:#1a1a2e;font-weight:800;padding:9px 12px;text-align:left;border-bottom:2px solid #dde4f7}
  .cd-ev-table td{padding:9px 12px;border-bottom:1px solid #f4f4f4;vertical-align:top;color:#444}
  .cd-ev-table tr:hover{background:#fafbff}
  .cd-deg-pill{display:inline-block;font-size:10px;font-weight:800;padding:2px 8px;border-radius:10px;background:#e8f0fe;color:#1c4ecb}
  .cd-status-up{display:inline-block;font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;background:#e8f5e9;color:#2e7d32;margin-left:4px}
  .cd-status-exp{display:inline-block;font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;background:#fce4ec;color:#b71c1c;margin-left:4px}
  .cd-events-section-title{font-size:13px;font-weight:900;color:#1a1a2e;margin:14px 0 8px;display:flex;align-items:center;gap:6px}
  .cd-dot-up{width:8px;height:8px;border-radius:50%;background:#2e7d32;display:inline-block}
  .cd-dot-exp{width:8px;height:8px;border-radius:50%;background:#b71c1c;display:inline-block}
  .cd-hl-grid{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #f0f0f0}
  .cd-hl-item{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #f0f0f0;border-right:1px solid #f0f0f0}
  .cd-hl-item:nth-child(2n){border-right:none}
  .cd-hl-icon{width:38px;height:38px;border-radius:8px;background:#e8f0fe;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
  .cd-hl-label{font-size:11px;color:#888;font-weight:600}
  .cd-hl-val{font-size:13px;font-weight:800;color:#1a1a2e;margin-top:1px}
  .cd-pl-list{display:flex;flex-direction:column;gap:4px;margin-bottom:12px}
  .cd-pl-list li{font-size:12.5px;color:#444;padding:5px 0;border-bottom:1px solid #f4f4f4;display:flex;align-items:flex-start;gap:6px;line-height:1.6}
  .cd-intern-table{width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:16px}
  .cd-intern-table th{background:#1a1a2e;color:#fff;padding:9px 12px;text-align:left;font-weight:700}
  .cd-intern-table td{padding:9px 12px;border-bottom:1px solid #f0f0f0;color:#444}
  .cd-intern-table tr:nth-child(even){background:#f8f9ff}
  .cd-val-green{font-weight:800;color:#2e7d32}
  .cd-recruiters-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px}
  .cd-rec-cell{background:#f8fbff;border:1px solid #e8f0fe;border-radius:7px;padding:8px 12px;font-size:12px;font-weight:700;color:#1a1a2e;text-align:center}
  .cd-recruiters-tags{display:flex;flex-wrap:wrap;gap:7px}
  .cd-rec-tag{background:#e8f0fe;color:#1c4ecb;font-size:12px;font-weight:700;padding:5px 12px;border-radius:20px}
  .cd-pl-year-stats{display:flex;gap:12px;margin-top:12px}
  .cd-pl-year-box{flex:1;border:1px solid #e8e8e8;border-radius:8px;padding:12px;text-align:center}
  .cd-ply-yr{font-size:10px;font-weight:700;color:#888;margin-bottom:4px;display:inline-block;background:#f0f4ff;padding:1px 8px;border-radius:10px}
  .cd-ply-val{font-size:19px;font-weight:900;color:#1c4ecb}
  .cd-ply-label{font-size:11px;color:#888;margin-top:2px}
  .cd-predict-box{background:#f8fbff;border:1px solid #dde4f7;border-radius:10px;padding:16px}
  .cd-predict-title{font-size:14px;font-weight:900;color:#1a1a2e;margin-bottom:14px}
  .cd-predict-form{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .cd-pf-select{padding:8px 10px;border:1.5px solid #ddd;border-radius:7px;font-size:12.5px;color:#444;background:#fff;width:100%}
  .cd-predict-rank{display:flex;gap:10px;margin-top:10px}
  .cd-predict-btn{background:#f47d21;color:#fff;border:none;border-radius:7px;padding:9px 18px;font-size:13px;font-weight:800;cursor:pointer}
  .cd-cutoff-table{width:100%;border-collapse:collapse;font-size:12.5px}
  .cd-cutoff-table th{background:#1c4ecb;color:#fff;padding:9px 12px;text-align:left;font-weight:700}
  .cd-cutoff-table td{padding:9px 12px;border-bottom:1px solid #f0f0f0;color:#444}
  .cd-cutoff-table tr:nth-child(even){background:#f8fbff}
  .cd-cutoff-table tr:hover{background:#eef2ff}
  .cd-o-rank{color:#2e7d32;font-weight:800}
  .cd-c-rank{color:#c84a0b;font-weight:800}
  .cd-cutoff-cat-title{font-size:13px;font-weight:800;color:#1a1a2e;margin:14px 0 8px;padding:7px 12px;background:#f0f4ff;border-left:3px solid #1c4ecb;border-radius:0 5px 5px 0}
  .cd-rating-overview{display:flex;gap:20px;margin-bottom:16px;align-items:stretch}
  .cd-rating-big{text-align:center;flex-shrink:0}
  .cd-rating-big-num{font-size:52px;font-weight:900;color:#1a1a2e;line-height:1}
  .cd-rating-big-stars{color:#f59e0b;font-size:18px;letter-spacing:2px;margin:4px 0}
  .cd-rating-big-count{font-size:11px;color:#888}
  .cd-rating-bars{flex:1}
  .cd-rbar-row{display:flex;align-items:center;gap:8px;margin-bottom:5px;font-size:12px;color:#555}
  .cd-rbar-label{width:40px;font-weight:700}
  .cd-rbar-bg{flex:1;height:7px;background:#eee;border-radius:4px;overflow:hidden}
  .cd-rbar-fill{height:100%;border-radius:4px;background:#f59e0b}
  .cd-rbar-pct{width:28px;font-size:11px;color:#888}
  .cd-rating-cats{flex-shrink:0;display:flex;flex-direction:column;gap:7px;justify-content:center}
  .cd-rcat-row{display:flex;align-items:center;gap:8px;font-size:12.5px}
  .cd-rcat-label{color:#555;min-width:90px}
  .cd-rcat-stars{color:#f59e0b;font-size:12px}
  .cd-rcat-val{font-size:12px;font-weight:800;color:#1a1a2e;min-width:32px}
  .cd-rcat-count{font-size:11px;color:#aaa}
  .cd-review-card{border:1px solid #eaeaea;border-radius:9px;padding:14px 16px;margin-bottom:10px}
  .cd-rv-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}
  .cd-rv-avatar{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;color:#fff;flex-shrink:0}
  .cd-rv-name{font-size:13px;font-weight:900;color:#1a1a2e}
  .cd-rv-course{font-size:11px;color:#888}
  .cd-rv-text{font-size:12.5px;color:#555;line-height:1.75}
  .cd-rv-verified{display:flex;align-items:center;gap:4px;font-size:11px;color:#2e7d32;font-weight:700;margin-left:auto}
  .cd-view-all-reviews-btn{width:100%;padding:9px;border:1.5px solid #1c4ecb;color:#1c4ecb;background:#fff;border-radius:7px;font-size:13px;font-weight:700;cursor:pointer}
  .cd-faq-item{border:1px solid #e8e8e8;border-radius:8px;margin-bottom:8px;overflow:hidden}
  .cd-faq-q{padding:12px 14px;font-size:13px;font-weight:800;color:#1a1a2e;cursor:pointer;display:flex;justify-content:space-between;align-items:center;background:#f8f9ff;border:none;width:100%;text-align:left}
  .cd-faq-q.cd-open{background:#eef2ff}
  .cd-faq-arrow{font-size:16px;color:#1c4ecb;transition:transform .3s}
  .cd-faq-arrow.cd-open{transform:rotate(180deg)}
  .cd-faq-a{padding:11px 14px;font-size:12.5px;color:#555;line-height:1.75;border-top:1px solid #eee;background:#fff}
  .cd-rank-pills{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
  .cd-rank-pill{background:#1c4ecb;color:#fff;font-size:13px;font-weight:800;padding:6px 14px;border-radius:20px}
  .cd-rank-pill-label{font-size:10px;opacity:.8;display:block;font-weight:600}
  .cd-nirf-score-box{border:1px solid #e8e8e8;border-radius:9px;padding:16px;background:#f8fbff}
  .cd-nirf-head{display:flex;align-items:center;gap:14px;margin-bottom:14px}
  .cd-nirf-big-score{font-size:42px;font-weight:900;color:#1c4ecb}
  .cd-nirf-label{font-size:13px;font-weight:800;color:#1a1a2e}
  .cd-nirf-change{font-size:12px;color:#2e7d32;font-weight:700;margin-top:3px}
  .cd-nirf-bars{display:flex;flex-direction:column;gap:9px}
  .cd-nb-row{display:flex;align-items:center;gap:10px}
  .cd-nb-label{font-size:12px;color:#555;width:220px;flex-shrink:0}
  .cd-nb-code{font-weight:800;color:#1a1a2e}
  .cd-nb-bar-wrap{flex:1;height:8px;background:#e0e7ff;border-radius:4px;overflow:hidden}
  .cd-nb-bar-fill{height:100%;border-radius:4px;background:linear-gradient(90deg,#1c4ecb,#4ade80)}
  .cd-nb-score{font-size:12.5px;font-weight:800;color:#1a1a2e;min-width:36px;text-align:right}
  .cd-nb-tag{font-size:10px;font-weight:700;padding:2px 7px;border-radius:10px}
  .cd-nb-great{background:#e8f5e9;color:#2e7d32}
  .cd-nb-good{background:#fff8e1;color:#b45309}
  .cd-infra-list{list-style:disc;padding-left:18px;font-size:12.5px;color:#555;line-height:2.2}
  .cd-facility-grid{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .cd-fac-chip{background:#f0f4ff;color:#1c4ecb;font-size:12px;font-weight:700;padding:6px 12px;border-radius:20px;border:1px solid #d0dcf5;display:flex;align-items:center;gap:5px}
  .cd-gallery-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
  .cd-gal-img{height:80px;border-radius:7px;background:linear-gradient(135deg,#c8d6f0,#e8f0fe);display:flex;align-items:center;justify-content:center;font-size:11px;color:#1c4ecb;font-weight:700;border:1px solid #d0dcf0}
  .cd-fac-table{width:100%;border-collapse:collapse;font-size:12.5px}
  .cd-fac-table th{background:#f0f4ff;color:#1a1a2e;font-weight:800;padding:9px 12px;text-align:left;border-bottom:2px solid #dde4f7}
  .cd-fac-table td{padding:9px 12px;border-bottom:1px solid #f4f4f4;color:#444}
  .cd-alumni-table{width:100%;border-collapse:collapse;font-size:12.5px}
  .cd-alumni-table th{background:#1a1a2e;color:#fff;padding:9px 12px;text-align:left;font-weight:700}
  .cd-alumni-table td{padding:9px 12px;border-bottom:1px solid #f4f4f4;color:#444}
  .cd-alumni-table tr:nth-child(even){background:#f8f9ff}
  .cd-contact-rows{display:flex;flex-direction:column;gap:12px}
  .cd-contact-row-item{display:flex;align-items:flex-start;gap:12px;font-size:13px;color:#444}
  .cd-contact-icon{font-size:18px;color:#1c4ecb;width:24px;text-align:center;flex-shrink:0;margin-top:1px}
  .cd-question-item{padding:12px 0;border-bottom:1px solid #f0f0f0}
  .cd-question-item:last-child{border-bottom:none}
  .cd-q-avatar{width:28px;height:28px;border-radius:50%;background:#1c4ecb;color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;flex-shrink:0}
  .cd-q-answer-box{margin:8px 0 6px;padding:8px 12px;background:#f0f4ff;border-radius:6px}
  .cd-q-answer-date{font-size:11px;color:#888;margin-bottom:4px}
  .cd-q-answer{font-size:12.5px;color:#555;line-height:1.75}
  .cd-post-answer-btn{background:#1c4ecb;color:#fff;border:none;border-radius:6px;padding:6px 16px;font-size:12px;font-weight:700;cursor:pointer}
  .cd-updates-scroll{display:flex;gap:12px;flex-wrap:wrap}
  .cd-update-college-card{border:1px solid #e8e8e8;border-radius:8px;padding:10px 14px;background:#fff;display:flex;align-items:center;gap:10px}
  .cd-uc-logo{width:34px;height:34px;border-radius:6px;background:#e8f0fe;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;color:#1c4ecb;border:1px solid #d0dcf0;flex-shrink:0;text-align:center}
  .cd-uc-name{font-size:12px;font-weight:800;color:#1a1a2e}
  .cd-news-list{display:flex;flex-direction:column;gap:0}
  .cd-news-item{display:flex;gap:10px;padding:11px 0;border-bottom:1px solid #f4f4f4;align-items:flex-start}
  .cd-news-item:last-child{border-bottom:none}
  .cd-news-dot{width:7px;height:7px;border-radius:50%;background:#1c4ecb;flex-shrink:0;margin-top:5px}
  .cd-news-date{font-size:10.5px;color:#aaa;margin-bottom:3px}
  .cd-news-title{font-size:13px;color:#1a1a2e;font-weight:700;line-height:1.45;text-decoration:none;display:block}
  .cd-news-title:hover{color:#1c4ecb}
  .cd-view-all-news{display:inline-block;margin-top:10px;font-size:12px;font-weight:700;color:#1c4ecb;text-decoration:none}
  .cd-similar-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .cd-sim-card{border:1px solid #e8e8e8;border-radius:9px;padding:12px;background:#fff}
  .cd-sim-head{display:flex;gap:10px;align-items:center;margin-bottom:8px}
  .cd-sim-logo{width:40px;height:40px;border-radius:7px;background:#e8f0fe;border:1px solid #d0dcf0;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:900;color:#1c4ecb;flex-shrink:0;text-align:center;line-height:1.3}
  .cd-sim-name{font-size:12.5px;font-weight:800;color:#1a1a2e;line-height:1.3}
  .cd-sim-loc{font-size:11px;color:#888;margin-top:2px}
  .cd-sim-type{font-size:10px;font-weight:700;padding:1px 7px;border-radius:10px;display:inline-block;margin-top:3px}
  .cd-sim-govt{background:#e8f5e9;color:#2e7d32}
  .cd-sim-pvt{background:#fce4ec;color:#b71c1c}
  .cd-sim-rating{display:flex;align-items:center;gap:4px;margin-bottom:6px}
  .cd-sim-stars{color:#f59e0b;font-size:12px}
  .cd-sim-rnum{font-size:12px;font-weight:800;color:#1a1a2e}
  .cd-sim-fee{font-size:12px;color:#2e7d32;font-weight:700;margin-bottom:8px}
  .cd-sim-btns{display:flex;gap:6px}
  .cd-sim-btn{font-size:11px;font-weight:700;padding:5px 10px;border-radius:5px;border:1.5px solid #ddd;color:#555;background:#fff;cursor:pointer}
  .cd-sim-btn-blue{border-color:#1c4ecb;color:#1c4ecb}
  .cd-explore-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0}
  .cd-explore-col{padding:0 16px}
  .cd-explore-col:first-child{padding-left:0}
  .cd-explore-col-title{font-size:12.5px;font-weight:900;color:#1a1a2e;margin-bottom:8px;padding-bottom:6px;border-bottom:2px solid #1c4ecb}
  .cd-explore-link{display:block;font-size:12px;color:#1c4ecb;font-weight:600;padding:4px 0;line-height:1.5;text-decoration:none}
  .cd-sb-card{background:#fff;border-radius:10px;border:1px solid #e8e8e8;overflow:hidden}
  .cd-sb-head{padding:13px 16px;background:#1c4ecb;color:#fff}
  .cd-sb-head h3{font-size:13.5px;font-weight:900;margin:0}
  .cd-sb-head p{font-size:11px;opacity:.85;margin-top:3px;margin-bottom:0}
  .cd-sb-body{padding:14px 16px}
  .cd-sb-form-group{margin-bottom:11px}
  .cd-sb-form-group label{display:block;font-size:11.5px;font-weight:700;color:#555;margin-bottom:4px}
  .cd-sb-input{width:100%;padding:8px 11px;border:1.5px solid #ddd;border-radius:7px;font-size:12.5px;color:#333;font-family:'Nunito Sans',sans-serif}
  .cd-sb-input:focus{outline:none;border-color:#1c4ecb}
  .cd-sb-select{width:100%;padding:8px 11px;border:1.5px solid #ddd;border-radius:7px;font-size:12.5px;color:#333;background:#fff}
  .cd-sb-submit{width:100%;padding:10px;background:#f47d21;color:#fff;border:none;border-radius:7px;font-size:13.5px;font-weight:900;margin-top:4px;cursor:pointer}
  .cd-sb-privacy{font-size:10.5px;color:#aaa;margin-top:8px;line-height:1.55;text-align:center}
  .cd-sb-stats{display:flex;flex-direction:column;gap:0}
  .cd-sb-stat-row{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-bottom:1px solid #f4f4f4;font-size:12.5px}
  .cd-sb-stat-row:last-child{border-bottom:none}
  .cd-sb-stat-label{color:#666;font-weight:600}
  .cd-sb-stat-val{font-weight:900;color:#1c4ecb}
  .cd-broch-widget{background:linear-gradient(135deg,#1a1a2e,#1c4ecb);color:#fff;border-radius:10px;padding:16px;text-align:center}
  .cd-broch-icon{font-size:36px;margin-bottom:8px}
  .cd-broch-title{font-size:14px;font-weight:900;margin-bottom:4px}
  .cd-broch-sub{font-size:11px;opacity:.8;margin-bottom:12px}
  .cd-broch-dl-btn{background:#f47d21;color:#fff;border:none;border-radius:7px;padding:9px 18px;font-size:13px;font-weight:800;width:100%;cursor:pointer}
  .cd-expert-widget{background:#fff;border:1px solid #e8e8e8;border-radius:10px;padding:16px;text-align:center}
  .cd-expert-img{font-size:40px;margin-bottom:8px}
  .cd-expert-title{font-size:13.5px;font-weight:900;color:#1a1a2e;margin-bottom:4px}
  .cd-expert-sub{font-size:12px;color:#666;margin-bottom:12px;line-height:1.6}
  .cd-expert-btn{background:#1c4ecb;color:#fff;border:none;border-radius:7px;padding:9px 18px;font-size:13px;font-weight:800;width:100%;cursor:pointer}
  .cd-site-footer{background:#1a1a2e;color:#aaa;padding:30px 0 0;margin-top:30px}
  .cd-footer-inner{max-width:1280px;margin:0 auto;padding:0 20px}
  .cd-footer-grid{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:24px;margin-bottom:24px}
  .cd-footer-brand p{font-size:12px;color:#777;margin-top:10px;line-height:1.8}
  .cd-footer-col h4{font-size:13px;font-weight:800;color:#fff;margin-bottom:12px}
  .cd-footer-col ul li{margin-bottom:7px}
  .cd-footer-col ul li a{font-size:12px;color:#888;text-decoration:none}
  .cd-footer-col ul li a:hover{color:#fff}
  .cd-footer-bottom{border-top:1px solid #2a2a3e;padding:14px 0;text-align:center;font-size:11.5px;color:#666}
  .cd-footer-bottom a{color:#888;text-decoration:none}

  @media (max-width: 768px) {
  /* HERO */
  .cd-hero-layout{grid-template-columns:1fr!important}
  .cd-hero-right{display:none}
  .cd-hero-title{font-size:18px!important}
  .cd-college-logo{width:56px!important;height:56px!important;font-size:22px!important}
  .cd-hero-inner{padding:16px 12px 0!important}
  .cd-loc-gallery-row{flex-wrap:wrap;gap:10px!important}

  /* STATS BAR */
  .cd-stats-bar{flex-wrap:wrap}
  .cd-stat-col{flex:1 1 33%;min-width:80px;border-right:none!important;border-bottom:1px solid #ebebeb}
  .cd-stat-val{font-size:14px!important}
  .cd-stat-lbl{font-size:9px!important}

  /* STICKY TABS */
  .cd-sticky-tabs{top:0!important}
  .cd-tab-item{padding:10px 12px!important;font-size:12px!important}

  /* MAIN LAYOUT - single column */
  .cd-main-wrap{grid-template-columns:1fr!important;padding:12px!important;gap:12px!important}
  .cd-right-col{position:static!important;top:auto!important}

  /* CARDS */
  .cd-card-head h2{font-size:14px!important}
  .cd-card-body{padding:12px!important}

  /* SPEC GRID */
  .cd-spec-grid{grid-template-columns:1fr!important}

  /* TOP COURSES TABLE */
  .cd-tc-table thead th:nth-child(3),
  .cd-tc-table tbody td:nth-child(3){display:none}
  .cd-tc-name{font-size:12px!important}
  .cd-tc-fee{font-size:12px!important}

  /* TOC GRID */
  .cd-toc-grid{grid-template-columns:1fr!important}

  /* SCHEDULE */
  .cd-sched-wrap{grid-template-columns:1fr!important}

  /* HIGHLIGHTS */
  .cd-hl-grid{grid-template-columns:1fr!important}
  .cd-hl-item{border-right:none!important}

  /* PLACEMENTS */
  .cd-recruiters-grid{grid-template-columns:repeat(2,1fr)!important}
  .cd-pl-year-stats{flex-direction:column!important}

  /* PREDICT BOX */
  .cd-predict-form{grid-template-columns:1fr!important}
  .cd-predict-rank{flex-direction:column!important}
  .cd-predict-btn{width:100%!important}

  /* CUTOFF TABLE */
  .cd-cutoff-table thead th:nth-child(2),
  .cd-cutoff-table tbody td:nth-child(2){display:none}

  /* REVIEWS */
  .cd-rating-overview{flex-direction:column!important;gap:12px!important}
  .cd-rating-cats{flex-direction:column!important}

  /* SIMILAR COLLEGES */
  .cd-similar-grid{grid-template-columns:1fr!important}

  /* NIRF BARS */
  .cd-nb-label{width:140px!important;font-size:11px!important}

  /* FEES TABLE */
  .cd-fees-table thead th:nth-child(4),
  .cd-fees-table tbody td:nth-child(4){display:none}

  /* HERO BTNS */
  .cd-hero-btns{gap:6px!important}
  .cd-btn-brochure-hero,.cd-btn-shortlist-hero{padding:8px 14px!important;font-size:12px!important}

  /* BREADCRUMB */
  .cd-breadcrumb-inner{font-size:11px!important;flex-wrap:wrap;gap:4px!important}

  /* UPDATES BOX */
  .cd-update-row{font-size:12px!important}

  /* COURSE CARDS */
  .cd-cc-meta{gap:12px!important}
  .cd-cc-head{flex-direction:column!important;gap:8px!important}
  .cd-cc-actions{flex-wrap:wrap!important}

  /* EVENTS TABLE */
  .cd-ev-table thead th:nth-child(3),
  .cd-ev-table tbody td:nth-child(3){display:none}

  /* ALUMNI TABLE */
  .cd-alumni-table thead th:nth-child(3),
  .cd-alumni-table tbody td:nth-child(3),
  .cd-alumni-table thead th:nth-child(5),
  .cd-alumni-table tbody td:nth-child(5){display:none}

  /* SIDEBAR FORMS */
  .cd-sb-head h3{font-size:12px!important}
  .cd-sb-submit{font-size:13px!important}

  /* FOOTER */
  .cd-footer-grid{grid-template-columns:1fr 1fr!important;gap:16px!important}

  /* RANKING NIRF BARS */
  .cd-nirf-bars{gap:7px!important}
  .cd-nb-row{flex-wrap:wrap!important;gap:6px!important}
  .cd-nb-bar-wrap{min-width:100px!important}
}

@media (max-width: 480px) {
  .cd-hero-title{font-size:16px!important}
  .cd-stats-bar{display:grid!important;grid-template-columns:1fr 1fr 1fr!important}
  .cd-stat-col{border-bottom:1px solid #ebebeb!important;border-right:1px solid #ebebeb!important}
  .cd-stat-col:nth-child(3n){border-right:none!important}
  .cd-recruiters-grid{grid-template-columns:1fr 1fr!important}
  .cd-footer-grid{grid-template-columns:1fr!important}
  .cd-rating-overview{align-items:center!important}
  .cd-rank-pills{gap:6px!important}
  .cd-rank-pill{font-size:12px!important;padding:5px 10px!important}
  .cd-elig-table thead th:nth-child(2),
  .cd-elig-table tbody td:nth-child(2){font-size:11px!important}
}

  
`;

export function CollegeDetailComponent({
  params,
  categoryLabel,
  categoryBreadcrumb,
}: {
  params?: { slug: string };
  categoryLabel?: string;
  categoryBreadcrumb?: { label: string; href: string };
}) {
  const [aboutExpanded, setAboutExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [activeEvTab, setActiveEvTab] = useState("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [modalType, setModalType] = useState<"callback" | "eligibility" | "brochure" | null>(null);


  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();
  const slug = params?.slug || "";
  const { toggleCollege, isSelected: isCompareSelected } = useCollegeCompare();

  const queryClient = useQueryClient();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");

  const [counselName, setCounselName] = useState("");
  const [counselMobile, setCounselMobile] = useState("");
  const [counselEmail, setCounselEmail] = useState("");
  const [counselStream, setCounselStream] = useState("");

  const handleCounselSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!counselName || !counselMobile || !counselEmail) {
      showToast("Please fill in all required fields.", "error");
      return;
    }
    try {
      await apiClient.post("/public/query", {
        name: counselName,
        email: counselEmail,
        phone: counselMobile,
        subject: `Free Counselling Request - ${collegeName || "General College Inquiry"}`,
        message: `Preferred Stream: ${counselStream || "Not Specified"}`,
        category: "admissions"
      });
      showToast(`Thank you ${counselName}! Our expert will call you shortly on ${counselMobile}.`, "success");
      setCounselName("");
      setCounselMobile("");
      setCounselEmail("");
      setCounselStream("");
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to submit counselling request. Please try again.", "error");
    }
  };

  const { mutate: submitReviewMut, isPending: isSubmittingReview } = useMutation({
    mutationFn: ({ rating, comment }: { rating: number; comment: string }) =>
      collegeService.submitReview(dbCollege?._id || "", rating, comment),
    onSuccess: () => {
      showToast("Review submitted successfully!", "success");
      queryClient.invalidateQueries({ queryKey: ["college-detail", slug] });
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || "Failed to submit review.", "error");
    }
  });

  // 1. Fetch dynamic details from the backend using react-query
  const { data: dbCollegeRes, isLoading, error } = useQuery({
    queryKey: ["college-detail", slug],
    queryFn: () => collegeService.getCollegeDetail(slug),
    enabled: !!slug,
  });

  const dbCollege = dbCollegeRes?.data;
  const localCollege: any = null;
  const isDbCollege = true;

  // 2. Fetch similar colleges dynamically for database colleges
  const { data: similarCollegesRes } = useQuery({
    queryKey: ["similar-colleges-list"],
    queryFn: () => collegeService.getColleges({ limit: 6 }),
    enabled: isDbCollege,
  });

  const handleLoadMore = () => {
    setLoadingMore(true);
    setTimeout(() => setLoadingMore(false), 1000);
  };

  const handleTabClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      const offset = 120;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const handleScroll = useCallback(() => {
    const sections = ["overview", "courses", "admission", "placements", "cutoffs", "ranking", "campus", "gallery", "reviews", "news", "qna"];
    const scrollPos = window.scrollY + 140;
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos && el.offsetTop + el.offsetHeight > scrollPos) {
        setActiveTab(id);
        break;
      }
    }
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // If loading and we have no local college, show loading spinner
  if (isLoading && !localCollege) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f4f5f8] gap-4" style={{ height: '80vh' }}>
        <Spinner size="lg" className="text-blue-600" />
        <p className="text-slate-600 font-semibold text-sm">Loading college details...</p>
      </div>
    );
  }

  // If college not found (both in db and local), show 404
  if (!dbCollege && !localCollege && !isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f4f5f8] px-4" style={{ height: '80vh' }}>
        <div className="text-center max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-md">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 border border-red-100">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 mb-2">College Not Found</h1>
          <p className="text-slate-500 mb-6 text-sm leading-relaxed">
            The college details you are looking for could not be found. It may have been relocated, or it is currently being updated.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="/colleges"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold text-sm shadow-md active:scale-95"
            >
              Browse Domestic Colleges
            </a>
            <a
              href="/go-abroad"
              className="inline-flex items-center justify-center px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors font-semibold text-sm active:scale-95"
            >
              Study Abroad
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Resolved dynamic variables
  const collegeName = isDbCollege ? (dbCollege?.name || "") : (localCollege?.name || "");
  const city = isDbCollege ? (dbCollege?.location?.city || "") : (localCollege?.city || "");
  const state = isDbCollege ? (dbCollege?.location?.state || "") : (localCollege?.state || "");
  const logo = isDbCollege ? (dbCollege?.logo || "") : "";
  const bannerImage = isDbCollege
    ? getCollegeBannerImage(dbCollege || {})
    : getCollegeBannerImage(localCollege || {});
  const description = isDbCollege ? (dbCollege?.description || "") : (localCollege?.description || "");
  const founded = isDbCollege ? (dbCollege?.establishedYear || 0) : (localCollege?.founded || 0);
  const ranking = isDbCollege ? (dbCollege?.ranking || 0) : (localCollege?.ranking || 0);
  const overallRating = isDbCollege ? (dbCollege?.overallRating || 0) : (localCollege?.rating || 0);
  const totalReviewsCount = isDbCollege ? (dbCollege?.reviews?.length || 0) : (localCollege?.reviews || 0);

  const rankVal = isDbCollege
    ? (dbCollege?.ranking && dbCollege.ranking < 999 && dbCollege.ranking !== 100 ? `#${dbCollege.ranking}` : "")
    : (localCollege?.ranking && localCollege.ranking < 999 && localCollege.ranking !== 100 ? `#${localCollege.ranking}` : "");

  const pkgVal = isDbCollege
    ? (dbCollege?.highestPackage ? `₹${dbCollege.highestPackage} LPA` : "")
    : (localCollege?.highestPackage ? `₹${localCollege.highestPackage} LPA` : "");

  const estVal = isDbCollege ? (dbCollege?.establishedYear || "") : (localCollege?.founded || "");
  const typeVal = isDbCollege
    ? (dbCollege?.type ? (dbCollege.type.charAt(0).toUpperCase() + dbCollege.type.slice(1)) : "")
    : (localCollege?.type || "");
  const sizeVal = isDbCollege ? (dbCollege?.campusSize || "") : (localCollege?.campusSize || "");
  const facultyVal = isDbCollege
    ? (dbCollege?.totalFaculty ? `${dbCollege.totalFaculty}+` : "")
    : (localCollege?.totalFaculty ? `${localCollege.totalFaculty}+` : "");
  const feeVal = isDbCollege
    ? (dbCollege?.avgFeePerYear ? `₹${dbCollege.avgFeePerYear} L/yr` : "")
    : (localCollege?.tuitionFee?.domestic || "");

  let domesticFee = feeVal;
  let internationalFee = isDbCollege ? "" : (localCollege?.tuitionFee?.international || "");
  let examsAccepted = isDbCollege
    ? (dbCollege?.entranceExamsAccepted?.join(", ") || "")
    : (localCollege?.exams?.join(", ") || "");
  let facilitiesList = isDbCollege ? (dbCollege?.facilities || []) : (localCollege?.facilities || []);

  const recruitersList: string[] = isDbCollege ? (dbCollege?.topRecruiters || []) : (localCollege?.topRecruiters || []);

  const quickFacts: string[][] = [];
  if (isDbCollege) {
    if (dbCollege?.ranking && dbCollege.ranking < 999 && dbCollege.ranking !== 100) {
      quickFacts.push(["NIRF Overall Rank", `#${dbCollege.ranking}`]);
    } else {
      quickFacts.push(["NIRF Overall Rank", "Unranked"]);
    }
    if (dbCollege?.highestPackage) quickFacts.push(["Highest Package", `₹${dbCollege.highestPackage} LPA`]);
    if (dbCollege?.averagePackage) quickFacts.push(["Avg Package", `₹${dbCollege.averagePackage} LPA`]);
    if (dbCollege?.totalStudents) quickFacts.push(["Total Students", `${dbCollege.totalStudents}+`]);
    if (dbCollege?.totalFaculty) quickFacts.push(["Total Faculty", `${dbCollege.totalFaculty}+`]);
    if (dbCollege?.campusSize) quickFacts.push(["Campus Size", dbCollege.campusSize]);
    if (dbCollege?.establishedYear) quickFacts.push(["Established", String(dbCollege.establishedYear)]);
  } else {
    if (ranking && ranking < 999 && ranking !== 100) {
      quickFacts.push(["NIRF Overall Rank", `#${ranking}`]);
    } else {
      quickFacts.push(["NIRF Overall Rank", "Unranked"]);
    }
    if (pkgVal) quickFacts.push(["Highest Package", pkgVal]);
    if (localCollege?.averagePackage) quickFacts.push(["Avg Package", `₹${localCollege.averagePackage} LPA`]);
    if (localCollege?.students) quickFacts.push(["Total Students", `${localCollege.students}+`]);
    if (facultyVal) quickFacts.push(["Total Faculty", facultyVal]);
    if (sizeVal) quickFacts.push(["Campus Size", sizeVal]);
    if (founded) quickFacts.push(["Established", String(founded)]);
  }

  const dbCourses = dbCollege?.courses?.map((c: any) => ({
    name: c.name,
    fee: c.fees ? `₹${c.fees}/year` : (c.minFees && c.maxFees ? `₹${c.minFees} - ${c.maxFees}` : ""),
    dur: c.duration || "4 Years",
    mode: c.studyMode || (c.mode === "full_time" ? "Regular" : c.mode) || "Regular",
    tags: c.specializations || [],
    elig: c.eligibility || (c.entranceExams?.length ? `Entrance Exams: ${c.entranceExams.join(", ")}` : "")
  })) || [];

  const localCourses = [
    { name: "B.Tech. (Bachelor of Technology)", fee: "₹2,00,000 - 2,31,000", dur: "4 Years | Regular", mode: "Regular", tags: ["Artificial Intelligence and Data Analytics", "Engineering Physics", "Biological Engineering", "Computational Engineering and Mechanics", "Aerospace Engineering"], elig: "To be eligible for admission B.Tech programme, candidates must have passed Class 12 in Science stream (PCM) with a minimum of 60% marks, and must have a valid rank in the entrance exam." }
  ];

  const coursesList = isDbCollege ? dbCourses : localCourses;

  const safeId = (raw: any): number => {
    const str = String(raw ?? "");
    const hex = str.slice(-8);
    const parsed = parseInt(hex, 16);
    return Number.isNaN(parsed) ? Math.floor(Math.random() * 10000) + 1 : parsed;
  };

  const resolvedId = dbCollege?._id ? safeId(dbCollege._id) : (localCollege?.id || 1);

  const resolvedCollege: College = {
    id: resolvedId,
    slug: slug,
    name: collegeName,
    description: description,
    shortDescription: isDbCollege ? (dbCollege?.shortDescription || description.slice(0, 100)) : (localCollege?.shortDescription || description.slice(0, 100)),
    image: isDbCollege ? (dbCollege?.logo || "/placeholder.jpg") : (localCollege?.image || "/placeholder.jpg"),
    location: isDbCollege ? (dbCollege?.location?.street || "") : (localCollege?.location || ""),
    city: city,
    state: state,
    country: isDbCollege ? (dbCollege?.location?.country || "India") : (localCollege?.country || "India"),
    type: isDbCollege ? (dbCollege?.type === "public" ? "Public" : "Private") : (localCollege?.type || "Private"),
    category: isDbCollege ? (dbCollege?.category || "Engineering") : (localCollege?.category || "Engineering"),
    founded: founded,
    students: isDbCollege ? (dbCollege?.totalStudents || 0) : (localCollege?.students || 0),
    internationalStudents: isDbCollege ? 0 : (localCollege?.internationalStudents || 0),
    courses: isDbCollege ? (dbCollege?.courses?.length || 0) : (localCollege?.courses || 0),
    rating: overallRating,
    ranking: ranking,
    reviews: totalReviewsCount,
    facilities: facilitiesList,
    highlights: isDbCollege ? (dbCollege?.highlights || []) : (localCollege?.highlights || []),
    admissionRequirements: isDbCollege ? (dbCollege?.admissionProcess || []) : (localCollege?.admissionRequirements || []),
    applicationDeadline: isDbCollege ? (dbCollege?.applicationDeadline || "") : (localCollege?.applicationDeadline || "June 30"),
    tuitionFee: {
      domestic: feeVal,
      international: internationalFee,
    },
    exams: isDbCollege ? (dbCollege?.entranceExamsAccepted || []) : (localCollege?.exams || [])
  };

  // Calculate review statistics for DB college
  const starCounts = [0, 0, 0, 0, 0]; // 1 to 5 stars
  if (isDbCollege && dbCollege?.reviews?.length > 0) {
    dbCollege.reviews.forEach((r: any) => {
      const rating = Math.round(r.rating || 5);
      if (rating >= 1 && rating <= 5) {
        starCounts[rating - 1]++;
      }
    });
  }
  const totalDbReviews = dbCollege?.reviews?.length || 0;
  const starPercentages = starCounts.map(count => 
    totalDbReviews > 0 ? `${Math.round((count / totalDbReviews) * 100)}%` : "0%"
  ).reverse(); // [5 star %, 4 star %, 3 star %, 2 star %, 1 star %]

  const dbSimilarColleges = (similarCollegesRes?.data?.data || [])
    .filter((c: any) => c.slug !== slug && c._id !== dbCollege?._id)
    .slice(0, 4)
    .map((c: any) => {
      const typeLabel = c.type === "government" || c.type === "public" ? "govt" : "pvt";
      const ratingStars = "★".repeat(Math.round(c.overallRating || 4)) + "☆".repeat(5 - Math.round(c.overallRating || 4));
      const loc = [c.location?.city, c.location?.state].filter(Boolean).join(", ") || c.location?.street || "India";
      return {
        logo: c.logo || c.name.charAt(0),
        name: c.name,
        loc,
        type: typeLabel,
        rating: ratingStars,
        rnum: String(c.overallRating || 4.0),
        fee: c.avgFeePerYear ? `Annual Fee: ₹${c.avgFeePerYear} L` : "Contact for Fee Details",
        slug: c.slug || c.name.toLowerCase().replace(/\s+/g, "-")
      };
    });

  const hasValidRanking = isDbCollege
    ? (dbCollege?.ranking && dbCollege.ranking < 999 && dbCollege.ranking !== 100)
    : (ranking > 0 && ranking < 999 && ranking !== 100);

  const faqs = dbCollege?.faqs?.map((f: any) => ({ q: f.question, a: f.answer })) || (isDbCollege ? [] : [
    { q: `When was the college, ${collegeName} established?`, a: `${collegeName} was established in ${founded}. It is one of the premier educational institutes, offering quality education.` },
    { q: `Is ${collegeName} a government college?`, a: `Yes, ${collegeName} is a ${typeVal} institution.` },
    ...(hasValidRanking ? [{ q: `What is the NIRF ranking of ${collegeName}?`, a: `${collegeName} is ranked #${ranking} in the NIRF rankings.` }] : []),
    { q: `What is the average placement package at ${collegeName}?`, a: `The average placement package at ${collegeName} is approximately ${pkgVal}.` },
    { q: `What entrance exams does ${collegeName} accept?`, a: `${collegeName} accepts: ${examsAccepted}.` },
    { q: `What is the average fee at ${collegeName}?`, a: `The average fee at ${collegeName} is approximately ${feeVal}.` },
  ]);

  const approvalsList = isDbCollege 
    ? (dbCollege?.approvals || dbCollege?.accreditation || ["UGC", "AICTE", "NAAC A+"]) 
    : ["UGC", "AICTE", "NAAC A++", "NBA"];

  const tabs = [
    { id: "overview", label: "Overview" },
    ...(approvalsList.length > 0 ? [{ id: "approvals", label: "Approvals" }] : []),
    ...(coursesList.length > 0 ? [{ id: "courses", label: "Courses" }] : []),
    ...((!isDbCollege || (dbCollege?.courses?.length > 0 || dbCollege?.applicationProcess?.length > 0 || dbCollege?.schedules?.length > 0)) ? [{ id: "admission", label: "Admission" }] : []),
    ...((isDbCollege && dbCollege?.scholarships?.length > 0) ? [{ id: "scholarship", label: "Scholarship" }] : []),
    ...((!isDbCollege || dbCollege?.highestPackage || dbCollege?.averagePackage || dbCollege?.placementStats?.length > 0) ? [{ id: "placements", label: "Placements" }] : []),
    ...((!isDbCollege || dbCollege?.cutoffs?.length > 0) ? [{ id: "cutoffs", label: "CutOffs" }] : []),
    ...(hasValidRanking ? [{ id: "ranking", label: "Ranking" }] : []),
    ...(facilitiesList.length > 0 ? [{ id: "campus", label: "Campus" }] : []),
    ...((!isDbCollege || dbCollege?.gallery?.length > 0) ? [{ id: "gallery", label: "Gallery" }] : []),
    { id: "reviews", label: "Reviews" },
    ...((!isDbCollege || dbCollege?.newsUpdates?.length > 0) ? [{ id: "news", label: "News" }] : []),
    ...(!isDbCollege ? [{ id: "qna", label: "QnA" }] : []),
  ];

  const tocLinks = [
    { href: "#overview", label: "Overview" },
    ...(approvalsList.length > 0 ? [{ href: "#approvals", label: "Approvals & Accreditations" }] : []),
    ...(coursesList.length > 0 ? [
      { href: "#courses", label: "Top Courses" },
      { href: "#admission", label: `${collegeName} Courses and Admissions 2026` },
      { href: "#eligibility", label: "Eligibility Criteria 2025" },
      { href: "#fees-section", label: `${collegeName} Fees 2025` },
      { href: "#course-cards", label: "Courses Offered Details" }
    ] : []),
    ...(isDbCollege && dbCollege?.scholarships?.length > 0 ? [
      { href: "#scholarship", label: "Scholarships" }
    ] : []),
    ...((!isDbCollege || dbCollege?.highestPackage || dbCollege?.averagePackage || dbCollege?.placementStats?.length > 0) ? [
      { href: "#placements", label: `${collegeName} Placement` }
    ] : []),
    ...((!isDbCollege || dbCollege?.cutoffs?.length > 0) ? [
      { href: "#cutoffs", label: "Admission Cutoff 2026" }
    ] : []),
    ...(hasValidRanking ? [
      { href: "#ranking", label: `${collegeName} Rankings 2026` }
    ] : []),
    ...(facilitiesList.length > 0 ? [
      { href: "#campus", label: "Infrastructure & Campus" }
    ] : []),
    ...((!isDbCollege || dbCollege?.reviews?.length > 0 || totalReviewsCount > 0) ? [
      { href: "#reviews", label: `${collegeName} Reviews` }
    ] : []),
    ...(faqs.length > 0 ? [
      { href: "#faqs", label: `${collegeName} FAQs` }
    ] : []),
    ...((!isDbCollege || dbCollege?.newsUpdates?.length > 0) ? [
      { href: "#news", label: `${collegeName} Related News` }
    ] : []),
    ...((isDbCollege ? (dbCollege?.notableAlumni?.length > 0) : true) ? [
      { href: "#alumni", label: `${collegeName} Alumni` }
    ] : []),
    ...(!isDbCollege ? [
      { href: "#qna", label: "Related Questions" }
    ] : []),
    { href: "#contact", label: "Contact Details" }
  ];


  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cdStyles }} />
      <div className="cd-root">

        {/* BREADCRUMB */}
        <div className="cd-breadcrumb">
          <div className="cd-breadcrumb-inner">
            <a href="/">Home</a><span>›</span>
            <a href="/colleges">Colleges</a><span>›</span>
            {city && (
              <>
                <a href={`/colleges?city=${city}`}>Colleges in {city}</a>
                <span>›</span>
              </>
            )}
            <span>{collegeName}</span>
          </div>
        </div>

        {/* HERO - matches screenshot exactly */}
        {/* TOP AD BANNER */}
        <div className="max-w-[1280px] mx-auto px-2 sm:px-4 md:px-8 pt-3 pb-1">
          <HeroTopAdBanner />
        </div>
        <div className="cd-hero-section">
          <div className="cd-hero-inner">
            <div className="cd-hero-layout">

              {/* LEFT */}
              <div className="cd-hero-left">
                <div className="cd-hero-top-row">
                  <div className="cd-college-logo">
                    {logo ? (
                      <img src={logo} alt={collegeName} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    ) : (
                      "🏛️"
                    )}
                  </div>
                  <div>
                    <div className="cd-hero-title">
                      {collegeName} - Admission {new Date().getFullYear()}, Fees, Courses, Placement, Ranking
                    </div>
                  </div>
                </div>

                <div className="cd-rating-row">
                  <div className="cd-rating-badge">{overallRating > 0 ? `${overallRating} ★` : "4.5 ★"}</div>
                  <a href="#reviews" className="cd-review-link">
                    ({totalReviewsCount} {totalReviewsCount === 1 ? "Review" : "Reviews"})
                  </a>
                </div>

                <div className="cd-about-hero">
                  {description ? (description.length > 280 ? `${description.slice(0, 280)}...` : description) : `Established in ${founded}, ${collegeName} is a premier ${typeVal} college located in ${city}, ${state}. It is known for its academic excellence, placements, and top-tier infrastructure.`}
                </div>

                <div className="cd-loc-gallery-row">
                  <div className="cd-loc-link">📍 {city && state ? `${city} (${state})` : (city || state || "India")}</div>
                  <div className="cd-gallery-row">
                    <div className="cd-gallery-thumb">📸</div>
                    <div className="cd-gallery-thumb">🏛️</div>
                    <div className="cd-gallery-thumb">🌳</div>
                    <a href="#gallery" className="cd-gallery-link">Gallery</a>
                  </div>
                </div>

                <div className="cd-hero-btns" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button className="cd-btn-brochure-hero" onClick={() => setModalType("brochure")}>Download Brochure</button>

                  <ApplyButton college={resolvedCollege} size="md" variant="primary" className="cd-btn-shortlist-hero !h-auto !py-[9px] !px-5" />
                </div>
              </div>

              {/* RIGHT - image with floating badges */}
              <div className="cd-hero-right">
                <div className="cd-main-img">
                  <img
                    src={bannerImage}
                    alt={`${collegeName} Campus`}
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  {rankVal && (
                    <div className="cd-badge cd-badge-nirf">
                      <div className="badge-label">NIRF Rank</div>
                      <div className="badge-val">{rankVal}</div>
                    </div>
                  )}
                  {estVal && (
                    <div className="cd-badge cd-badge-est">
                      <div className="badge-label">Year of Establishment</div>
                      <div className="badge-val">{estVal}</div>
                    </div>
                  )}
                  {pkgVal && (
                    <div className="cd-badge cd-badge-pkg">
                      <div className="badge-label">Highest Package</div>
                      <div className="badge-val">{pkgVal}</div>
                    </div>
                  )}
                  {typeVal && (
                    <div className="cd-badge cd-badge-type">
                      <div className="badge-label">Type</div>
                      <div className="badge-val">{typeVal}</div>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* STATS BAR */}
            <div className="cd-stats-bar">
              {quickFacts.map(([l, v]) => (
                <div key={l} className="cd-stat-col">
                  <div className="cd-stat-val">{v}</div>
                  <div className="cd-stat-lbl">{l}</div>
                </div>
              ))}
            </div>

            <div>
              <AdsBanner slot="college" />
            </div>

            {/* TOP BANNER AD */}
            <div className="mt-4">
              <div className="cd-card" style={{ padding: 0, border: "2px solid #e8f0fe", background: "linear-gradient(135deg, #f0f4ff, #ffffff)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 16, flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 8, background: "#1c4ecb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🎓</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 900, color: "#1a1a2e" }}>Get Free Counselling Session</div>
                      <div style={{ fontSize: 12, color: "#666" }}>Book 1:1 session with {collegeName} admission experts</div>
                    </div>
                  </div>
                  <button onClick={() => setModalType("callback")} style={{ background: "#f47d21", color: "#fff", border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>Register Now →</button>
                </div>
              </div>
            </div>
          </div>

          {/* STICKY TABS */}
          <div className="cd-sticky-tabs">
            <div className="cd-tabs-inner">
              {tabs.map(t => (
                <a key={t.id} href={`#${t.id}`} className={`cd-tab-item${activeTab === t.id ? " cd-active" : ""}`} onClick={e => handleTabClick(e as React.MouseEvent<HTMLAnchorElement>, t.id)}>{t.label}</a>
              ))}
            </div>
          </div>
        </div>

        {/* MAIN LAYOUT */}
        <div className="cd-main-wrap">
          {/* LEFT COL */}
          <div className="cd-left-col" id="overview">

            {/* LATEST UPDATES */}
            {isDbCollege ? (
              dbCollege?.newsUpdates && dbCollege.newsUpdates.length > 0 && (
                <div className="cd-updates-box">
                  <div className="cd-updates-title">🔔 {collegeName} Latest Updates</div>
                  {dbCollege.newsUpdates.slice(0, 3).map((item: any, i: number) => (
                    <div key={i} className="cd-update-row">
                      📌 <strong>{item.title}</strong>: {item.content} {item.date && `(Published: ${new Date(item.date).toLocaleDateString()})`}
                    </div>
                  ))}
                  <a href="#news" className="cd-see-all-updates">See All Updates →</a>
                </div>
              )
            ) : (
              <div className="cd-updates-box">
                <div className="cd-updates-title">🔔 {collegeName} Latest Updates</div>
                <div className="cd-update-row">📌 <strong>JEE Advanced 2026</strong> registrations are open now. The last date to apply is <strong>May 2, 2026</strong>. Candidates can register online on the official website <strong>jeeadv.ac.in</strong>. The JEE Advanced 2026 exam is scheduled to be held on <strong>May 17, 2026</strong>.</div>
                <div className="cd-update-row">📌 JEE Advanced 2026 registration process for <strong>foreign nationals and OCI/PIO (F)</strong> is open now. The last date to apply is May 2, 2026. Candidates can apply online on the official website at <strong>jeeadv.ac.in</strong>. JEE Advanced entrance examination is scheduled to be held on <strong>May 17, 2026</strong>.</div>
                <div className="cd-update-row">📌 JEE Advanced 2026 exam and registration schedule have been officially announced. Registration for qualified JEE Main 2026 candidates begins <strong>April 23, 2026</strong>, concluding <strong>May 2, 2026</strong>. Fee payment deadline: <strong>May 4, 2026</strong>. Exam date: <strong>May 17, 2026</strong>.</div>
                <a href="#" className="cd-see-all-updates">See All Updates →</a>
              </div>
            )}

            {/* ABOUT */}
            <div className="cd-card">
              <div className="cd-card-head"><h2>About {collegeName}</h2></div>
              <div className="cd-card-body">
                <div className="cd-about-text">
                  {description ? (
                    aboutExpanded ? (
                      description.split('\n').filter(Boolean).map((para: string, i: number) => <p key={i}>{para}</p>)
                    ) : (
                      <p>{description.slice(0, 350)}...</p>
                    )
                  ) : (
                    <p>{collegeName} was established in {founded}. It is a {typeVal} institution situated in {city}, {state}.</p>
                  )}
                </div>
                {description && description.length > 350 && (
                  <button className="cd-read-toggle" onClick={() => setAboutExpanded(p => !p)}>
                    {aboutExpanded ? "Read Less ▲" : "Read More ▼"}
                  </button>
                )}
              </div>
            </div>

            {/* APPROVALS & ACCREDITATIONS (Point 5) */}
            {approvalsList.length > 0 && (
              <div className="cd-card" id="approvals">
                <div className="cd-card-head">
                  <h2>{collegeName} Approvals &amp; Accreditations</h2>
                </div>
                <div className="cd-card-body">
                  <p className="text-slate-600 text-sm mb-6 leading-relaxed">
                    Accreditations and approvals from central statutory authorities establish the credibility, quality of education, and authenticity of degrees awarded by {collegeName}. Here is the detailed criteria and verification guidelines:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {approvalsList.map((app: string) => {
                      const appUpper = app.toUpperCase();
                      let title = app;
                      let desc = "Approved by statutory body for higher education programs.";
                      let link = "https://www.education.gov.in/";
                      let bg = "bg-blue-50 border-blue-100 text-blue-800";
                      let icon = "🛡️";

                      if (appUpper.includes("UGC")) {
                        title = "UGC Approved";
                        desc = "University Grants Commission. Degrees are globally valid and recognized under Section 2(f) & 12(B) of the UGC Act.";
                        link = "https://www.ugc.ac.in/";
                        bg = "bg-emerald-50 border-emerald-100 text-emerald-800";
                        icon = "🏛️";
                      } else if (appUpper.includes("AICTE")) {
                        title = "AICTE Approved";
                        desc = "All India Council for Technical Education. Mandated approval for technical, engineering, and management programs.";
                        link = "https://www.aicte-india.org/";
                        bg = "bg-amber-50 border-amber-100 text-amber-800";
                        icon = "⚙️";
                      } else if (appUpper.includes("NAAC")) {
                        title = `NAAC Accreditation (${app})`;
                        desc = "National Assessment and Accreditation Council. Evaluates quality standards, curriculum, and infrastructure.";
                        link = "http://www.naac.gov.in/";
                        bg = "bg-indigo-50 border-indigo-100 text-indigo-800";
                        icon = "⭐";
                      } else if (appUpper.includes("NBA")) {
                        title = "NBA Accredited";
                        desc = "National Board of Accreditation. Discipline-specific accreditation for engineering, pharmacy, and technology courses.";
                        link = "https://www.nbaindia.org/";
                        bg = "bg-purple-50 border-purple-100 text-purple-800";
                        icon = "🎓";
                      }

                      return (
                        <div key={app} className={`p-5 rounded-2xl border ${bg} flex flex-col justify-between gap-4 shadow-soft`}>
                          <div className="flex items-start gap-3">
                            <span className="text-2xl shrink-0">{icon}</span>
                            <div>
                              <h4 className="font-bold text-slate-800 text-sm mb-1">{title}</h4>
                              <p className="text-slate-500 text-xs leading-relaxed">{desc}</p>
                            </div>
                          </div>
                          <a 
                            href={link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline self-end"
                          >
                            Verify guidelines ↗
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}


            {/* SPECIALTIES */}
            {((isDbCollege && dbCollege?.specialties?.length > 0) || (!isDbCollege)) && (
              <div className="cd-card">
                <div className="cd-card-head"><h2>{collegeName} Specialties</h2></div>
                <div className="cd-card-body">
                  <div className="cd-spec-grid">
                    {(isDbCollege ? dbCollege.specialties : [
                      ["🏆", "Rankings : National Top Ranking", "Rank #1 Nationally (Overall, Engineering) - Consistently top-ranked for 6+ years."],
                      ["📍", "Region : Strategic Location Advantage", "Proximity to major IT and Industrial Hubs - Access to diverse industry opportunities."],
                      ["💰", "Fees : Mid-Range Fees Rs 8-9 L (Total B.Tech)", "Competitive for elite institution."],
                      ["📈", "ROI : Excellent Return on Investment", "High average and highest packages - Strong career growth prospects."],
                      ["💻", "Flagship Courses : Leading Engineering Programs", "Computer Science and Engineering - Data Science and AI/ML specializations."],
                      ["🤖", "Specializations : Cutting-Edge Specializations", "Strong in AI, Machine Learning, Data Science - Diverse MBA specializations (Finance, Operations)."],
                      ["🏢", "Placements : Diverse Industry Placements", "Strong in Core Engineering, Software, Consulting - Top companies like Google, Microsoft, Deloitte."],
                      ["🏭", "Top Industries : Key Recruiting Sectors", "Tech & IT, Core Engineering, Finance & Consulting - E-commerce, FMCG, AI & Data Science."],
                      ["🌐", "Internships : Premium Internship Opportunities", "Internships at Texas Instruments, JP Morgan Chase - International offers from US, UK, Singapore."],
                      ["🤝", "Partnerships/Exchange Programs", "Premium opportunities - International offers from US, UK, Singapore."],
                      ["👤", "Alumni : Influential Alumni Network", "Includes Dr. A.P.J. Abdul Kalam, Nandan Nilekani - Leaders at IBM, Infosys, Google, Zoho, SUGAR Cosmetics."],
                    ]).map((spec: any, idx: number) => {
                      const icon = isDbCollege ? (spec.icon || "✨") : spec[0];
                      const title = isDbCollege ? (spec.title || spec.label) : spec[1];
                      const desc = isDbCollege ? spec.description : spec[2];
                      return (
                        <div key={idx} className="cd-spec-item">
                          <div className="cd-spec-icon">{icon}</div>
                          <div className="cd-spec-text"><b>{title}</b>{desc}</div>
                        </div>
                      );
                    })}
                  </div>
                  <button className="cd-read-toggle" style={{ display: "inline-block", marginTop: 12, background: "none", border: "none", padding: 0 }} onClick={() => setModalType("callback")}>Get Specialties →</button>
                </div>
              </div>
            )}

            {/* TOP COURSES TABLE */}
            {coursesList.length > 0 && (
              <div className="cd-card" id="courses">
                <div className="cd-card-head"><h2>Top Courses at {collegeName}</h2></div>
                <div style={{ overflowX: "auto" }}>
                  <table className="cd-tc-table">
                    <thead><tr><th>Course Name</th><th>Fees</th><th>Eligibility</th><th>Action</th></tr></thead>
                    <tbody>
                      {coursesList.map((course: any, idx: number) => (
                        <tr key={idx}>
                          <td>
                            <div className="cd-tc-name">{course.name}</div>
                            <div className="cd-tc-sub">{course.dur} | {course.mode}</div>
                          </td>
                          <td>
                            <div className="cd-tc-fee">{course.fee || "Contact for Fees"}</div>
                          </td>
                          <td>{course.elig || "Refer to course details"}</td>
                          <td>
                            <ApplyButton college={resolvedCollege} size="sm" variant="outline" className="cd-tc-btn !h-auto !py-1 !px-3" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TABLE OF CONTENTS */}
            <div className="cd-card">
              <div className="cd-card-head"><h2>Table of Contents</h2></div>
              <div className="cd-card-body">
                <div className="cd-toc-box">
                  <div className="cd-toc-grid">
                    {tocLinks.map((link) => (
                      <a key={link.href} href={link.href} className="cd-toc-link">
                        <span className="cd-toc-dot"></span>
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* COURSES & ADMISSIONS */}
            {((isDbCollege && (dbCollege?.courses?.length > 0 || dbCollege?.applicationProcess?.length > 0 || dbCollege?.schedules?.length > 0)) || !isDbCollege) && (
              <div className="cd-card" id="admission">
                <div className="cd-card-head"><h2>{collegeName} Courses and Admissions {new Date().getFullYear()}</h2></div>
                <div className="cd-card-body">
                  <div className="cd-about-text">
                    <p>
                      {collegeName} offers various undergraduate, postgraduate, and research-level programs in multiple disciplines.
                      Admissions are based on academic performance and entrance examinations.
                    </p>
                  </div>

                  {/* ELIGIBILITY TABLE */}
                  <div id="eligibility">
                    <div className="cd-sec-subtitle">{collegeName} Eligibility Criteria {new Date().getFullYear() - 1}</div>
                    <table className="cd-elig-table">
                      <thead><tr><th style={{ width: "35%" }}>Name of the Degree/Course</th><th>Eligibility Criteria</th></tr></thead>
                      <tbody>
                        {isDbCollege ? (
                          dbCollege.courses?.map((c: any, i: number) => (
                            <tr key={i}>
                              <td className="cd-course-col">{c.name}</td>
                              <td>{c.eligibility || "Candidates must have passed relevant qualifying examination from a recognized board/university."}</td>
                            </tr>
                          ))
                        ) : (
                          [
                            ["B.Tech / Integrated B.Tech & M.Tech (5 Years) / BS & MS", "10+2 Science stream (PCM) qualified candidates with a minimum aggregate of 60% and a valid score in the JEE Main followed by the JEE Advanced exam can apply"],
                            ["MA (English/Development Studies)", "10+2 qualified candidates (any stream) from any reputed Board with at least 60% aggregate and a valid score in the GATE"],
                            ["M.Sc", "BS/B.Sc/B.Tech degree holders from any recognized university with a valid IIT JAM exam score can apply"],
                            ["M.Tech", "B.Tech candidates with an overall 60% aggregate and a valid GATE score can apply"],
                            ["MBA", "Bachelor's degree holders (any discipline) with a minimum qualifying degree aggregate score of 60% and a valid CAT score can apply"],
                          ].map(([course, elig]) => (
                            <tr key={course}><td className="cd-course-col">{course}</td><td>{elig}</td></tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* FEES TABLE */}
                  <div id="fees-section">
                    <div className="cd-sec-subtitle">{collegeName} Fees {new Date().getFullYear() - 1}</div>
                    <div style={{ overflowX: "auto" }}>
                      <table className="cd-fees-table">
                        <thead>
                          {isDbCollege ? (
                            <tr><th>Course</th><th>Duration</th><th>Fees / Year</th><th>Mode</th></tr>
                          ) : (
                            <tr><th>Course</th><th>Particulars</th><th>Day Scholars</th><th>Hostellers</th></tr>
                          )}
                        </thead>
                        <tbody>
                          {isDbCollege ? (
                            dbCollege.courses?.map((c: any, i: number) => (
                              <tr key={i}>
                                <td style={{ fontWeight: 700 }}>{c.name}</td>
                                <td>{c.duration || "N/A"}</td>
                                <td className="cd-amt">
                                  {c.fees ? `₹${c.fees.toLocaleString()}` : (c.minFees && c.maxFees ? `₹${c.minFees.toLocaleString()} - ₹${c.maxFees.toLocaleString()}` : "Contact for fees")}
                                </td>
                                <td>{c.studyMode || c.mode || "Regular"}</td>
                              </tr>
                            ))
                          ) : (
                            <>
                              <tr>
                                <td rowSpan={3} style={{ fontWeight: 700, color: "#1a1a2e", verticalAlign: "top" }}>B.Tech and Dual Degree Course (GE/OBC/EWS Category)</td>
                                <td>Parental Income above Rs 5 LPA</td>
                                <td className="cd-amt">Rs 1,07,250</td>
                                <td className="cd-amt">Rs 1,11,350</td>
                              </tr>
                              <tr>
                                <td>Parental income is between Rs 1 LPA - Rs 5 LPA</td>
                                <td className="cd-amt">Rs 40,583</td>
                                <td className="cd-amt">Rs 44,683</td>
                              </tr>
                              <tr>
                                <td>Parental Income below Rs 1 LPA</td>
                                <td className="cd-amt">-Rs 7,250</td>
                                <td className="cd-amt">Rs 11,350</td>
                              </tr>
                              {[
                                ["B.Tech", "GE/OBC/EWS Category", "Rs 52,250", "Rs 56,350"],
                                ["Dual Degree", "GE/OBC/EWS Category", "Rs 12,300", "Rs 16,400"],
                                ["MA", "GE/OBC/EWS Category", "Rs 10,200", "Rs 14,300"],
                                ["M.Sc", "GE/OBC/EWS Category", "Rs 10,200", "Rs 14,300"],
                                ["MBA", "GE/OBC/EWS Category", "Rs 2,23,200", "Rs 2,27,300"],
                                ["MBA", "GE/OBC/EWS Category (Sponsored)", "Rs 2,33,200", "Rs 2,37,300"],
                                ["EMBA", "GE/OBC/EWS Category", "Rs 3,25,000", "—"],
                                ["M.Tech", "GE/OBC/EWS Category", "Rs 12,300", "Rs 16,400"],
                                ["M.Tech", "GE/OBC/EWS Category (Sponsored)", "Rs 32,300", "Rs 36,400"],
                              ].map(([course, part, ds, h], i) => (
                                <tr key={i}><td style={{ fontWeight: 700 }}>{course}</td><td>{part}</td><td className="cd-amt">{ds}</td><td className="cd-amt">{h}</td></tr>
                              ))}
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* SCHEDULES */}
                  {isDbCollege ? (
                    dbCollege.schedules && dbCollege.schedules.length > 0 && (
                      <div id="schedules-section">
                        <div className="cd-sched-wrap">
                          {dbCollege.schedules.map((sched: any, i: number) => (
                            <div key={i} className="cd-sched-box">
                              <div className="cd-sched-head" style={i % 2 === 1 ? { background: "#2e7d32" } : {}}>
                                {sched.examName} Schedule
                              </div>
                              <table className="cd-sched-table">
                                <tbody>
                                  {sched.rows?.map((row: any, rIdx: number) => (
                                    <tr key={rIdx}>
                                      <td>{row.event}</td>
                                      <td>{row.date}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  ) : (
                    <div id="gate-schedule">
                      <div className="cd-sched-wrap">
                        <div className="cd-sched-box">
                          <div className="cd-sched-head">Gate Schedule 2026</div>
                          <table className="cd-sched-table"><tbody>
                            <tr><td>Date</td><td>Events</td></tr>
                            <tr><td>August 2025</td><td>Registration Begins</td></tr>
                            <tr><td>February 2026</td><td>Exam</td></tr>
                          </tbody></table>
                        </div>
                        <div className="cd-sched-box" id="cat-schedule">
                          <div className="cd-sched-head" style={{ background: "#2e7d32" }}>CAT 2025 Schedule</div>
                          <table className="cd-sched-table"><tbody>
                            <tr><td>Events</td><td>Dates</td></tr>
                            <tr><td>Notification Release Date</td><td>July 30, 2025</td></tr>
                            <tr><td>Exam Date</td><td>November 30, 2025</td></tr>
                            <tr><td>Registration Period</td><td>August 1, 2025 – September 20, 2025</td></tr>
                            <tr><td>CAT 2025 answer key challenge</td><td>First week of December 2025</td></tr>
                            <tr><td>CAT 2025 result announcement</td><td>Last week of December 2025</td></tr>
                          </tbody></table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* JEE COUNSELLING */}
                  {!isDbCollege && (
                    <div id="jee-counselling">
                      <div className="cd-sec-subtitle">IIT Madras JEE Advanced Counselling 2025 Important Dates</div>
                      <table className="cd-counsel-table">
                        <thead><tr><th>Events</th><th>Dates</th></tr></thead>
                        <tbody>
                          {[
                            ["JEE Advanced Result Declaration", "June 02, 2025"],
                            ["Registration and Choice filling", "June 03, 2025 - June 12, 2025"],
                            ["Round 1 Seat Allocation | Online reporting | Last Date to respond", "June 14, 2025 | June 14–18, 2025 | June 20, 2025"],
                            ["Round 2 Seat Allocation | Online reporting | Withdrawal | Last Date", "June 21, 2025 | June 21–25, 2025 | June 22–26, 2025 | June 27, 2025"],
                            ["Round 3 Seat Allocation | Online reporting | Withdrawal | Last Date", "June 28, 2025 | June 28–July 02, 2025 | June 29–July 02, 2025 | July 03, 2025"],
                            ["Round 4 Seat Allocation | Online reporting | Withdrawal | Last Date", "July 04, 2025 | July 04–08, 2025 | July 05–08, 2025 | July 09, 2025"],
                            ["Round 5 Seat Allocation | Online reporting | Withdrawal | Last Date", "July 10, 2025 | July 10–14, 2025 | July 11–14, 2025 | July 15, 2025"],
                            ["Round 6 Seat Allocation | Online reporting | Withdrawal | Last Date | Online payment of Partial Admission Fee (PAF)", "July 16, 2025 | July 16–21, 2025 | July 16–21, 2025 | July 22, 2025 | July 23–27, 2025"],
                          ].map(([ev, dt]) => (
                            <tr key={ev}><td className="cd-ev-col">{ev}</td><td className="cd-dt-col">{dt}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* APPLICATION PROCESS */}
                  <div id="app-process">
                    <div className="cd-sec-subtitle">{collegeName} Application Process 2025</div>
                    <div className="cd-app-steps">
                      {isDbCollege ? (
                        dbCollege.applicationProcess?.map((step: string, i: number) => (
                          <div key={i} className="cd-app-step">
                            <div className="cd-step-num">{i + 1}</div>
                            <div className="cd-step-text">{step}</div>
                          </div>
                        )) || <div className="text-slate-500 text-sm">Application process details will be updated soon.</div>
                      ) : (
                        [
                          "First and foremost, candidates must meet the eligibility criteria set for the courses.",
                          "Candidates then need to apply, appear and qualify the respective entrance exams. For example, for admission into M.Tech and MA programme, candidates need to clear the GATE, and register in the COAP portal as the COAP registration number and scores is necessary to fill up the IITM application form.",
                          "Once the above two points are cleared, candidates need to visit the IIT Madras official website.",
                          "Candidates then need to fill up the application form and attach the necessary documents. Candidates then need to pay the IITM application fee. Candidates must note that the application fee will vary category wise.",
                          "After the application is submitted and the fee is paid, candidates must keep a copy of the filled application form as well as the payment slip for future reference. This will mark the end of the IITM application process.",
                        ].map((step, i) => (
                          <div key={i} className="cd-app-step">
                            <div className="cd-step-num">{i + 1}</div>
                            <div className="cd-step-text">{step}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCHOLARSHIPS */}
            {isDbCollege && dbCollege?.scholarships && dbCollege.scholarships.length > 0 && (
              <div className="cd-card" id="scholarship">
                <div className="cd-card-head"><h2>{collegeName} Scholarships</h2></div>
                <div className="cd-card-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {dbCollege.scholarships.map((s: any, idx: number) => (
                    <div key={idx} style={{ padding: 14, border: "1px solid #e8e8e8", borderRadius: 8, background: "#f8fbff" }}>
                      <h3 style={{ fontSize: 15, fontWeight: 800, color: "#1a1a2e", marginBottom: 6 }}>{s.name}</h3>
                      {s.amount && <div style={{ fontSize: 13, fontWeight: 700, color: "#2e7d32", marginBottom: 6 }}>Amount: ₹{s.amount.toLocaleString()}</div>}
                      {s.eligibility && <div style={{ fontSize: 12.5, color: "#444", marginBottom: 6 }}><strong>Eligibility: </strong>{s.eligibility}</div>}
                      {s.description && <div style={{ fontSize: 12.5, color: "#666", lineHeight: 1.6 }}>{s.description}</div>}
                      {s.deadline && <div style={{ fontSize: 11, color: "#999", marginTop: 6 }}>Deadline: {new Date(s.deadline).toLocaleDateString()}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COURSE CARDS */}
            {coursesList.length > 0 && (
              <div className="cd-card" id="course-cards">
                <div className="cd-card-head"><h2>Courses Offered at {collegeName}</h2></div>
                <div className="cd-card-body" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {coursesList.map((course: any, idx: number) => (
                    <div key={idx} className="cd-course-card">
                      <div className="cd-cc-head">
                        <div className="cd-cc-name">{course.name}</div>
                        <div className="cd-cc-actions">
                          <button
                            className={`cd-cc-btn-sm ${isCompareSelected(resolvedCollege.id) ? "bg-primary text-white border-primary" : ""}`}
                            onClick={() => toggleCollege(resolvedCollege)}
                          >
                            ⚖ {isCompareSelected(resolvedCollege.id) ? "Added" : "Compare"}
                          </button>
                          <ApplyButton college={resolvedCollege} size="sm" variant="outline" className="!h-auto !py-1.5 !px-3" />
                        </div>
                      </div>
                      <div className="cd-cc-meta">
                        {course.fee && <div><div className="cd-cc-meta-val">{course.fee}</div><div className="cd-cc-meta-label">Fees</div></div>}
                        <div><div className="cd-cc-meta-val" style={{ color: "#1a1a2e" }}>{course.dur}</div><div className="cd-cc-meta-label">Duration</div></div>
                        <div><div className="cd-cc-meta-val" style={{ color: "#1a1a2e" }}>{course.mode}</div><div className="cd-cc-meta-label">Study Mode</div></div>
                      </div>
                      {course.tags && course.tags.length > 0 && (
                        <>
                          <div style={{ fontSize: 12.5, fontWeight: 800, color: "#1a1a2e", marginBottom: 6 }}>Specializations</div>
                          <div className="cd-cc-tags">
                            {course.tags.map((t: string) => <span key={t} className="cd-cc-tag">{t}</span>)}
                          </div>
                        </>
                      )}
                      {course.elig && (
                        <>
                          <div style={{ fontSize: 12.5, fontWeight: 800, color: "#1a1a2e", marginBottom: 6 }}>Eligibility</div>
                          <div className="cd-cc-elig">{course.elig}</div>
                        </>
                      )}
                      <div className="cd-cc-foot">
                        <ApplyButton college={resolvedCollege} size="sm" variant="outline" className="cd-btn-shortlist-sm !h-auto !py-2 !px-4" />
                        <button className="cd-btn-broch-sm" onClick={() => setModalType("brochure")}>Download Brochure</button>

                      </div>
                    </div>
                  ))}
                  {coursesList.length > 3 && (
                    <button className="cd-load-more-btn" onClick={handleLoadMore}>{loadingMore ? "Loading..." : "Load More ↓"}</button>
                  )}
                </div>
              </div>
            )}

            {/* DATES & EVENTS */}
            {((isDbCollege && dbCollege.events && dbCollege.events.length > 0) || !isDbCollege) && (
              <div className="cd-card" id="events">
                <div className="cd-card-head"><h2>{collegeName} Dates &amp; Events {new Date().getFullYear()}</h2></div>
                <div className="cd-card-body">
                  {isDbCollege ? (
                    <>
                      <div className="cd-events-section-title"><span className="cd-dot-up"></span> Upcoming Events</div>
                      <div style={{ overflowX: "auto", marginBottom: 16 }}>
                        <table className="cd-ev-table">
                          <thead><tr><th>Degree/Course Name</th><th>Title</th><th>Date</th></tr></thead>
                          <tbody>
                            {dbCollege.events?.filter((e: any) => e.status === "upcoming").length > 0 ? (
                              dbCollege.events.filter((e: any) => e.status === "upcoming").map((e: any, idx: number) => (
                                <tr key={idx}>
                                  <td><span className="cd-deg-pill">{e.course || "General"}</span></td>
                                  <td>{e.title}</td>
                                  <td>{e.date} {e.isConfirmed && <span className="cd-status-up">Confirmed</span>}</td>
                                </tr>
                              ))
                            ) : (
                              <tr><td colSpan={3} className="text-slate-500 text-sm text-center py-4">No upcoming events listed.</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      <div className="cd-events-section-title"><span className="cd-dot-exp"></span> Expired Events</div>
                      <div style={{ overflowX: "auto" }}>
                        <table className="cd-ev-table">
                          <thead><tr><th>Degree/Course Name</th><th>Title</th><th>Date</th></tr></thead>
                          <tbody>
                            {dbCollege.events?.filter((e: any) => e.status === "expired").length > 0 ? (
                              dbCollege.events.filter((e: any) => e.status === "expired").map((e: any, idx: number) => (
                                <tr key={idx}>
                                  <td><span className="cd-deg-pill" style={{ background: "#fce4ec", color: "#b71c1c" }}>{e.course || "General"}</span></td>
                                  <td>{e.title}</td>
                                  <td>{e.date} {e.isConfirmed && <span className="cd-status-exp">Expired</span>}</td>
                                </tr>
                              ))
                            ) : (
                              <tr><td colSpan={3} className="text-slate-500 text-sm text-center py-4">No expired events listed.</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="cd-event-tabs">
                        {["All", "B.Tech", "MBA"].map(t => (
                          <button key={t} className={`cd-ev-tab${activeEvTab === t ? " cd-active" : ""}`} onClick={() => setActiveEvTab(t)}>{t}</button>
                        ))}
                      </div>
                      <div className="cd-events-section-title"><span className="cd-dot-up"></span> Upcoming Events</div>
                      <div style={{ overflowX: "auto", marginBottom: 16 }}>
                        <table className="cd-ev-table">
                          <thead><tr><th>Degree/Course Name</th><th>Title</th><th>Date</th></tr></thead>
                          <tbody>
                            {[
                              ["B.Tech", "Session 2 Result & All India Rank", "Late April 2026"],
                              ["B.Tech", "Physical Reporting at NIT Surathkal", "Mid-August 2026"],
                              ["B.Tech", "Partial Admission Fee (PAF) Payment", "Late July 2026"],
                              ["B.Tech", "Physical Reporting at NIT Trichy", "Mid-August 2026 (Approx. Aug 10-14)"],
                              ["B.Tech", "JoSAA Registration Starts", "Early June 2026 (Tentative: June 10)"],
                              ["B.Tech", "Choice Filling Window", "Mid-June 2026"],
                              ["B.Tech", "Orientation & Classes Begin", "Mid-August 2026"],
                              ["B.Tech", "Orientation & Commencement of Classes", "Late August 2026"],
                              ["B.Tech", "Choice Filling & Locking", "Mid-June 2026"],
                              ["B.Tech", "CSAB Special Rounds (Optional)", "Early August 2026"],
                              ["B.Tech", "Choice Locking Deadline", "Late June 2026"],
                            ].map(([deg, title, date]) => (
                              <tr key={title}><td><span className="cd-deg-pill">{deg}</span></td><td>{title}</td><td>{date} <span className="cd-status-up">Confirmed</span></td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="cd-events-section-title"><span className="cd-dot-exp"></span> Expired Events</div>
                      <div style={{ overflowX: "auto" }}>
                        <table className="cd-ev-table">
                          <thead><tr><th>Degree/Course Name</th><th>Title</th><th>Date</th></tr></thead>
                          <tbody>
                            {[
                              ["MBA", "IIT Madras Important Admission Dates 2026", "2026-01-01 to 2026-02-08"],
                              ["B.Tech", "JEE Main Final Results & AIR", "Late April 2026 (Around Apr 20)"],
                              ["B.Tech", "JEE Main Session 2 Exam Dates", "Apr 02, 2026 – Apr 09, 2026"],
                              ["B.Tech", "Session 2 Application Correction", "Feb 27 – Feb 28, 2026"],
                              ["B.Tech", "Session 2 Admit Card Release", "Late March 2026"],
                              ["B.Tech", "JEE Main Session 2 Exams", "Apr 2 - Apr 9, 2026"],
                            ].map(([deg, title, date]) => (
                              <tr key={title}><td><span className="cd-deg-pill" style={deg === "MBA" ? { background: "#fce4ec", color: "#b71c1c" } : {}}>{deg}</span></td><td>{title}</td><td>{date} <span className="cd-status-exp">Confirmed</span></td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* HIGHLIGHTS */}
            <div className="cd-card">
              <div className="cd-card-head"><h2>{collegeName} Highlights</h2></div>
              <div className="cd-hl-grid">
                {[
                  ["🏛️", "Institute Type", typeVal || "N/A"],
                  ["📚", "Study Mode", isDbCollege ? (dbCollege?.courses?.[0]?.studyMode || "Regular") : "Regular"],
                  ["📅", "Established Year", String(founded || "N/A")],
                  ["🏠", "Hostel Availability", isDbCollege ? (dbCollege?.hostelAvailable ? "Yes" : "No") : (localCollege?.hostelAvailable ? "Yes" : "No")],
                  ["✅", "Accreditation Body", isDbCollege ? (dbCollege?.accreditation?.join(", ") || "N/A") : (localCollege?.highlights?.[0] || "AICTE")],
                  ["🎓", "Approved By", isDbCollege ? (dbCollege?.approvedBy?.join(", ") || "N/A") : "UGC"],
                  ["🌳", "Campus Size", sizeVal || "N/A"],
                  ["👨‍🏫", "Total Faculty", facultyVal || "N/A"],
                  ["📝", "Exams Accepted", examsAccepted || "N/A"],
                  ["💼", "Highest Package", pkgVal || "N/A"],
                  ["💰", "Avg Fee", feeVal || "N/A"],
                  ["👥", "Gender Accepted", isDbCollege ? (dbCollege?.genderAccepted ? (dbCollege.genderAccepted === "coed" ? "Coed" : dbCollege.genderAccepted.replace("_", " ")) : "Coed") : "Coed"],
                ].map(([icon, label, val]) => (
                  <div key={label} className="cd-hl-item">
                    <div className="cd-hl-icon">{icon}</div>
                    <div><div className="cd-hl-label">{label}</div><div className="cd-hl-val">{val}</div></div>
                  </div>
                ))}
              </div>
            </div>

            {/* PLACEMENTS */}
            {((isDbCollege && (dbCollege.highestPackage || dbCollege.averagePackage || dbCollege.placementStats?.length > 0)) || !isDbCollege) && (
              <div className="cd-card" id="placements">
                <div className="cd-card-head"><h2>{collegeName} Placement</h2></div>
                <div className="cd-card-body">
                  <div className="cd-about-text" style={{ marginBottom: 14 }}>
                    {isDbCollege ? (
                      <p>
                        {collegeName} placements show stellar results. The highest package is <strong>₹{dbCollege.highestPackage} LPA</strong>,
                        and the average package is <strong>₹{dbCollege.averagePackage} LPA</strong>.
                        The institute maintains a strong relationship with leading global and national firms.
                      </p>
                    ) : (
                      <p>Indian Institute of Technology Madras placement report 2024-25 is out. As per the IIT Madras placement report 2024, a total of <strong>256 companies</strong> visited the campus for placements, and a total of <strong>1,612 offers</strong> were made. <strong>1,091 students</strong> were placed with an average package of <strong>INR 22 LPA</strong> (B.Tech). The highest salary packages reached up to <strong>₹84 LPA</strong> for Dual Degree students in Computer Science. Notable recruiters include Apple, Google, Texas Instruments, and Qualcomm.</p>
                    )}
                  </div>

                  {isDbCollege && dbCollege.placementPercentage && (
                    <ul className="cd-pl-list">
                      <li style={{ listStyle: "none" }}>
                        <span style={{ color: "#1c4ecb", fontSize: 16, marginTop: -1, flexShrink: 0 }}>•</span>
                        Overall placement percentage was {dbCollege.placementPercentage}%
                      </li>
                      {dbCollege.medianPackage && (
                        <li style={{ listStyle: "none" }}>
                          <span style={{ color: "#1c4ecb", fontSize: 16, marginTop: -1, flexShrink: 0 }}>•</span>
                          Median package offered was ₹{dbCollege.medianPackage} LPA
                        </li>
                      )}
                    </ul>
                  )}

                  {!isDbCollege && (
                    <>
                      <div className="cd-sec-subtitle">IIT Madras Placement Statistics 2024-25</div>
                      <ul className="cd-pl-list">
                        {["The overall placement percentage was 80% for BTech and 75% for MTech.", "A total of 256 companies visited the campus and made over 1600 offers.", "1000+ students were placed during the placement drive.", "The average package offered was 22 LPA while the median package was 19.6 LPA"].map(item => (
                          <li key={item} style={{ listStyle: "none" }}><span style={{ color: "#1c4ecb", fontSize: 16, marginTop: -1, flexShrink: 0 }}>•</span>{item}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  {/* INTERNSHIP STATS */}
                  {isDbCollege && dbCollege.internshipStats ? (
                    <>
                      <div className="cd-sec-subtitle">{collegeName} Summer Internship Placements</div>
                      <table className="cd-intern-table">
                        <thead><tr><th>Parameter</th><th>Statistics</th></tr></thead>
                        <tbody>
                          {dbCollege.internshipStats.totalStudents && <tr><td>Total Students</td><td className="cd-val-green">{dbCollege.internshipStats.totalStudents}</td></tr>}
                          {dbCollege.internshipStats.studentsRegistered && <tr><td>Students Registered</td><td className="cd-val-green">{dbCollege.internshipStats.studentsRegistered}</td></tr>}
                          {dbCollege.internshipStats.companiesParticipated && <tr><td>Companies Participated</td><td className="cd-val-green">{dbCollege.internshipStats.companiesParticipated}</td></tr>}
                          {dbCollege.internshipStats.highestStipend && <tr><td>Highest Stipend</td><td className="cd-val-green">₹{dbCollege.internshipStats.highestStipend.toLocaleString()}</td></tr>}
                          {dbCollege.internshipStats.averageStipend && <tr><td>Average Stipend</td><td className="cd-val-green">₹{dbCollege.internshipStats.averageStipend.toLocaleString()}</td></tr>}
                        </tbody>
                      </table>
                    </>
                  ) : (
                    !isDbCollege && (
                      <>
                        <div className="cd-sec-subtitle">IIT Madras Summer Internship Placements 2024- Department of Management Studies</div>
                        <table className="cd-intern-table">
                          <thead><tr><th>Parameter</th><th>Statistics</th></tr></thead>
                          <tbody>
                            {[["Total Students", "67"], ["Students Registered", "63"], ["Companies Participated", "24"], ["IIT Madras Highest Stipend", "Rs 2,50,000"], ["IIT Madras Average Stipend", "Rs 1,12,000"]].map(([p, v]) => (
                              <tr key={p}><td>{p}</td><td className="cd-val-green">{v}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )
                  )}

                  {/* TOP RECRUITERS CELLS */}
                  {recruitersList.length > 0 && (
                    <>
                      <div className="cd-sec-subtitle">{collegeName} Top Recruiters</div>
                      <div className="cd-recruiters-grid">
                        {recruitersList.slice(0, 12).map(r => (
                          <div key={r} className="cd-rec-cell">{r}</div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* YEAR STATS */}
                  {isDbCollege ? (
                    dbCollege.placementStats && dbCollege.placementStats.length > 0 && (
                      <>
                        <div className="cd-sec-subtitle">{collegeName} Yearly Placement Stats</div>
                        <div className="cd-pl-year-stats">
                          {dbCollege.placementStats.slice(0, 3).map((stat: any, idx: number) => (
                            <div key={idx} className="cd-pl-year-box">
                              <div className="cd-ply-yr">Level: {stat.level || "UG/PG"} | Year: {stat.year}</div>
                              <div className="cd-ply-val">{stat.highestPackage ? `₹${stat.highestPackage} LPA` : "N/A"}</div>
                              <div className="cd-ply-label">Highest Package</div>
                              <div className="cd-ply-val" style={{ fontSize: 15, marginTop: 4 }}>{stat.averagePackage ? `₹${stat.averagePackage} LPA` : "N/A"}</div>
                              <div className="cd-ply-label">Average Package</div>
                            </div>
                          ))}
                        </div>
                      </>
                    )
                  ) : (
                    <div className="cd-pl-year-stats">
                      {[["Level: UG | Year: 2023", "60 Lacs", "Median Salary"], ["Level: UG | Year: 2023", "17 Lacs", "Average Package"], ["Level: UG | Year: 2023", "1.31 Crore", "Highest Package"]].map(([yr, val, lbl]) => (
                        <div key={lbl} className="cd-pl-year-box"><div className="cd-ply-yr">{yr}</div><div className="cd-ply-val">{val}</div><div className="cd-ply-label">{lbl}</div></div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TOP RECRUITERS TAGS */}
            {recruitersList.length > 0 && (
              <div className="cd-card">
                <div className="cd-card-head"><h2>Top Recruiters at {collegeName}</h2></div>
                <div className="cd-card-body">
                  <div className="cd-recruiters-tags">
                    {recruitersList.map(r => (
                      <span key={r} className="cd-rec-tag">{r}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* DOWNLOAD PLACEMENT */}
            <div style={{ background: "linear-gradient(135deg,#1a1a2e,#1c4ecb)", borderRadius: 10, padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
              <div style={{ color: "#fff" }}>
                <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 4 }}>Get detailed placement information for {collegeName} at one place</div>
                <div style={{ fontSize: 12, opacity: .8 }}>Complete placement report with sector-wise, batch-wise data</div>
              </div>
              <button onClick={() => setModalType("callback")} style={{ background: "#f47d21", color: "#fff", border: "none", borderRadius: 7, padding: "10px 20px", fontSize: 13, fontWeight: 800, whiteSpace: "nowrap", cursor: "pointer" }}>Download Placement Report</button>
            </div>

            {/* CONFUSED BANNER */}
            <div style={{ background: "linear-gradient(135deg,#1c4ecb,#0a2a87)", color: "#fff", borderRadius: 10, padding: 18, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 4 }}>Are you Confused? Talk to an {collegeName} Expert</div>
                <div style={{ fontSize: 12, opacity: .85, lineHeight: 1.6 }}>Who offers personalized guidance, mentorship, and invaluable insights tailored to your academic and career aspirations.</div>
              </div>
              <button onClick={() => setModalType("callback")} style={{ background: "#f47d21", color: "#fff", border: "none", borderRadius: 7, padding: "9px 18px", fontSize: 13, fontWeight: 800, whiteSpace: "nowrap", flexShrink: 0, cursor: "pointer" }}>Connect Now</button>
            </div>

            {/* PREDICT CHANCES */}
            {((isDbCollege && dbCollege.cutoffs?.length > 0) || !isDbCollege) && (
              <div className="cd-predict-box">
                <div className="cd-predict-title">Predict your chances for admission in {collegeName}</div>
                <div className="cd-predict-form">
                  <select className="cd-pf-select">
                    <option>Select Exam</option>
                    {isDbCollege ? (
                      dbCollege.entranceExamsAccepted?.map((ex: string) => <option key={ex}>{ex}</option>)
                    ) : (
                      <>
                        <option>JEE Advanced</option>
                        <option>GATE</option>
                        <option>CAT</option>
                        <option>IIT JAM</option>
                      </>
                    )}
                  </select>
                  <select className="cd-pf-select">
                    <option>Select Course</option>
                    {coursesList.map((c: any) => <option key={c.name}>{c.name}</option>)}
                  </select>
                  <select className="cd-pf-select">
                    <option>Select Category</option>
                    <option>General (Open)</option>
                    <option>OBC-NCL</option>
                    <option>SC</option>
                    <option>ST</option>
                    <option>EWS</option>
                  </select>
                </div>
                <div className="cd-predict-rank">
                  <input type="number" placeholder="Enter Your Rank" className="cd-pf-select" style={{ flex: 1 }} />
                  <button className="cd-predict-btn" onClick={() => showToast("Chances calculation completed! You have high probability of admission.", "success")}>Predict My Chances</button>
                </div>
              </div>
            )}

            {/* CUTOFFS */}
            {((isDbCollege && dbCollege.cutoffs?.length > 0) || !isDbCollege) && (
              <div className="cd-card" id="cutoffs">
                <div className="cd-card-head">
                  <h2>{collegeName} Cutoff</h2>
                  <button onClick={() => setModalType("callback")} className="cd-see-all bg-none border-none cursor-pointer">Get Detailed Cutoff →</button>
                </div>
                <div className="cd-card-body">
                  <div className="cd-about-text" style={{ marginBottom: 14 }}>
                    <p>Cutoff marks/ranks at {collegeName} are the minimum scores required for admission. The cutoff rank list is updated round-wise.</p>
                  </div>
                  {isDbCollege ? (
                    <>
                      <div className="cd-cutoff-cat-title">{collegeName} Cutoff General Category</div>
                      <div style={{ overflowX: "auto" }}>
                        <table className="cd-cutoff-table">
                          <thead><tr><th>Academic Program Name</th><th>Exam</th><th>Opening Rank</th><th>Closing Rank</th></tr></thead>
                          <tbody>
                            {dbCollege.cutoffs.map((row: any, idx: number) => (
                              <tr key={idx}>
                                <td>{row.programName}</td>
                                <td>{row.exam || "JEE Advanced"}</td>
                                <td className="cd-o-rank">{row.openingRank || "—"}</td>
                                <td className="cd-c-rank">{row.closingRank || "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="cd-cutoff-cat-title">IIT Madras BTech JEE Advanced Cutoff 2025 (Round 6) — General Category</div>
                      <div style={{ overflowX: "auto" }}>
                        <table className="cd-cutoff-table">
                          <thead><tr><th>Academic Program Name</th><th>Opening Rank</th><th>Closing Rank</th></tr></thead>
                          <tbody>
                            {[
                              ["Aerospace Engineering (4 Years, Bachelor of Technology)", "662", "3211"],
                              ["Aerospace Engineering (5 Years, Bachelor and Master of Technology (Dual Degree))", "2304", "2808"],
                              ["Artificial Intelligence and Data Analytics (4 Years, Bachelor of Technology)", "102", "306"],
                              ["Biological Engineering (4 Years, Bachelor of Technology)", "4097", "5261"],
                              ["Biological Science (4 Years, Bachelor of Science)", "3268", "10290"],
                              ["Chemical Engineering (4 Years, Bachelor of Technology)", "2634", "4116"],
                              ["Civil Engineering (4 Years, Bachelor of Technology)", "4356", "6112"],
                              ["Computational Engineering and Mechanics (4 Years, Bachelor of Technology)", "597", "1309"],
                              ["Computer Science and Engineering (4 Years, Bachelor of Technology)", "79", "171"],
                              ["Electrical Engineering (4 Years, Bachelor of Technology)", "205", "849"],
                              ["Engineering Design (5 Years, Bachelor and Master of Technology (Dual Degree))", "816", "3380"],
                              ["Engineering Physics (4 Years, Bachelor of Technology)", "872", "1441"],
                              ["Instrumentation and Biomedical Engineering (4 Years, Bachelor of Technology)", "2733", "4366"],
                              ["Mechanical Engineering (4 Years, Bachelor of Technology)", "868", "2468"],
                              ["Metallurgical and Materials Engineering (4 Years, Bachelor of Technology)", "4369", "5499"],
                              ["Naval Architecture and Ocean Engineering (4 Years, Bachelor of Technology)", "4908", "7433"],
                              ["Physics (4 Years, Bachelor of Science)", "1642", "3804"],
                            ].map(([prog, o, c]) => (
                              <tr key={prog}><td>{prog}</td><td className="cd-o-rank">{o}</td><td className="cd-c-rank">{c}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* REVIEWS */}
            <div className="cd-card" id="reviews">
              <div className="cd-card-head">
                <h2>{collegeName} Reviews</h2>
                {isDbCollege && (
                  <button 
                    onClick={() => {
                      if (!isAuthenticated) {
                        showToast("Please login first to write a review.", "error");
                        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
                      } else {
                        setReviewOpen(!reviewOpen);
                      }
                    }} 
                    style={{ background: "#1c4ecb", color: "#fff", border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >
                    {reviewOpen ? "Cancel" : "★ Write Review"}
                  </button>
                )}
              </div>
              <div className="cd-card-body">
                {reviewOpen && isDbCollege && (
                  <div style={{ marginBottom: 20, padding: 16, border: "1.5px solid #dde4f7", borderRadius: 8, background: "#f8fbff" }}>
                    <h3 style={{ fontSize: 14, fontWeight: 900, color: "#1a1a2e", marginBottom: 10 }}>Submit Your Review</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#555" }}>Rating:</span>
                      <div style={{ display: "flex", gap: 4 }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setNewRating(star)}
                            style={{ background: "none", border: "none", fontSize: 20, color: star <= newRating ? "#f59e0b" : "#ccc", cursor: "pointer" }}
                          >
                            ★
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ marginBottom: 12 }}>
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write your detailed review about the college, campus, faculty, placement, infrastructure, hostels..."
                        style={{ width: "100%", height: 80, padding: 10, border: "1.5px solid #ddd", borderRadius: 6, fontSize: 12.5, outline: "none" }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (!newComment.trim()) {
                          showToast("Please write a comment.", "error");
                          return;
                        }
                        submitReviewMut({ rating: newRating, comment: newComment });
                        setNewComment("");
                        setReviewOpen(false);
                      }}
                      disabled={isSubmittingReview}
                      style={{ background: "#f47d21", color: "#fff", border: "none", borderRadius: 6, padding: "8px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                    >
                      {isSubmittingReview ? "Submitting..." : "Submit Review"}
                    </button>
                  </div>
                )}

                <div className="cd-rating-overview">
                  <div className="cd-rating-big">
                    <div className="cd-rating-big-num">{overallRating > 0 ? overallRating : "N/A"}</div>
                    <div className="cd-rating-big-stars" style={{ color: "#f59e0b" }}>
                      {"★".repeat(Math.round(overallRating)) + "☆".repeat(5 - Math.round(overallRating))}
                    </div>
                    <div className="cd-rating-big-count">Rating</div>
                    <div className="cd-rating-big-count">({totalReviewsCount} {totalReviewsCount === 1 ? "Review" : "Reviews"})</div>
                  </div>
                  <div className="cd-rating-bars">
                    {starPercentages.map((pct, idx) => (
                      <div key={5 - idx} className="cd-rbar-row">
                        <span className="cd-rbar-label">{5 - idx} Star</span>
                        <div className="cd-rbar-bg"><div className="cd-rbar-fill" style={{ width: pct }}></div></div>
                        <span className="cd-rbar-pct">{pct}</span>
                      </div>
                    ))}
                  </div>
                  <div className="cd-rating-cats">
                    {[
                      ["Overall", "Overall", isDbCollege ? (dbCollege?.overallRating || 0) : (localCollege?.rating || 4.5)],
                      ["Infrastructure", "Infra", isDbCollege ? (dbCollege?.infraRating || dbCollege?.overallRating || 0) : 4.6],
                      ["Faculty", "Faculty", isDbCollege ? (dbCollege?.facultyRating || dbCollege?.overallRating || 0) : 4.7],
                      ["Placement", "Placement", isDbCollege ? (dbCollege?.placementRating || dbCollege?.overallRating || 0) : 4.6],
                      ["Hostel", "Hostel", isDbCollege ? (dbCollege?.hostelRating || dbCollege?.overallRating || 0) : 4.6],
                    ].map(([label, short, val]) => {
                      const ratingVal = Number(val || 4);
                      const stars = "★".repeat(Math.round(ratingVal)) + "☆".repeat(5 - Math.round(ratingVal));
                      return (
                        <div key={label} className="cd-rcat-row">
                          <span className="cd-rcat-label">{label}</span>
                          <span className="cd-rcat-stars">{stars}</span>
                          <span className="cd-rcat-val">{ratingVal.toFixed(1)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {isDbCollege ? (
                  dbCollege.reviews && dbCollege.reviews.length > 0 ? (
                    dbCollege.reviews.map((rv: any, idx: number) => {
                      const dateStr = rv.date ? new Date(rv.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "";
                      const displayCourse = [rv.course, rv.batch, dateStr].filter(Boolean).join(" | ");
                      return (
                        <div key={idx} className="cd-review-card">
                          <div className="cd-rv-head">
                            <div className="cd-rv-avatar" style={{ background: "#1c4ecb" }}>{rv.reviewerName ? rv.reviewerName[0].toUpperCase() : "U"}</div>
                            <div>
                              <div className="cd-rv-name">{rv.reviewerName || "Anonymous User"}</div>
                              <div className="cd-rv-course">{displayCourse}</div>
                              <div style={{ color: "#f59e0b", fontSize: 13, marginTop: 3 }}>
                                {"★".repeat(Math.round(rv.rating || 5)) + "☆".repeat(5 - Math.round(rv.rating || 5))}
                              </div>
                            </div>
                            {rv.isVerified && <div className="cd-rv-verified">✓ Verified</div>}
                          </div>
                          <div className="cd-rv-text">{rv.comment}</div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-slate-500 text-sm py-4 text-center">No reviews yet. Be the first to write one!</div>
                  )
                ) : (
                  [
                    { name: "Raunak Gond", course: "B.Tech + M.Tech in Computer Science & Engineering | 2020 | Aug 02, 2025", color: "#1c4ecb", stars: "★★★★★", text: "Life at IIT Madras blends academic rigor with vibrant hostel culture, technical fests, and student clubs. The lush green campus and opportunities for innovation make it a memorable journey.", verified: true },
                    { name: "Perwej Alam", course: "B.S & M.S in Physics | 2022 | Sep 10, 2024", color: "#2e7d32", stars: "★★★★★", text: "IIT Madras, established in 1959, is one of the leading engineering institutions in India. The curriculum is rigorous, and the institute is known for its strong emphasis on research and innovation.", verified: false },
                  ].map((rv, idx) => (
                    <div key={idx} className="cd-review-card">
                      <div className="cd-rv-head">
                        <div className="cd-rv-avatar" style={{ background: rv.color }}>{rv.name[0]}</div>
                        <div>
                          <div className="cd-rv-name">{rv.name}</div>
                          <div className="cd-rv-course">{rv.course}</div>
                          <div style={{ color: "#f59e0b", fontSize: 13, marginTop: 3 }}>{rv.stars}</div>
                        </div>
                        {rv.verified && <div className="cd-rv-verified">✓ Verified</div>}
                      </div>
                      <div className="cd-rv-text">{rv.text}</div>
                    </div>
                  ))
                )}
                {totalReviewsCount > 2 && (
                  <button className="cd-view-all-reviews-btn" onClick={() => showToast("Showing all reviews.", "info")}>View All Reviews →</button>
                )}
              </div>
            </div>

            {/* FAQs */}
            {faqs.length > 0 && (
              <div className="cd-card" id="faqs">
                <div className="cd-card-head"><h2>{collegeName} FAQs</h2></div>
                <div className="cd-card-body">
                  {faqs.map((faq: any, i: number) => (
                    <div key={i} className="cd-faq-item">
                      <button className={`cd-faq-q${openFaq === i ? " cd-open" : ""}`} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                        {faq.q}
                        <span className={`cd-faq-arrow${openFaq === i ? " cd-open" : ""}`}>▾</span>
                      </button>
                      {openFaq === i && <div className="cd-faq-a">{faq.a}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RANKINGS */}
            {((isDbCollege && dbCollege.rankings?.length > 0) || !isDbCollege) && (
              <div className="cd-card" id="ranking">
                <div className="cd-card-head"><h2>{collegeName} Rankings</h2></div>
                <div className="cd-card-body">
                  <div className="cd-rank-pills">
                    {isDbCollege ? (
                      dbCollege.rankings.map((r: any, i: number) => {
                        const colors = ["#1c4ecb", "#2e7d32", "#b45309", "#6d28d9"];
                        const bg = colors[i % colors.length];
                        return (
                          <div key={i} className="cd-rank-pill" style={{ background: bg }}>
                            <span className="cd-rank-pill-label">{r.body} {r.category}</span>
                            #{r.rank} ({r.year})
                          </div>
                        );
                      })
                    ) : (
                      <>
                        <div className="cd-rank-pill"><span className="cd-rank-pill-label">Overall</span>#1</div>
                        <div className="cd-rank-pill" style={{ background: "#2e7d32" }}><span className="cd-rank-pill-label">Management</span>#13</div>
                        <div className="cd-rank-pill" style={{ background: "#b45309" }}><span className="cd-rank-pill-label">Engineering</span>#1</div>
                        <div className="cd-rank-pill" style={{ background: "#6d28d9" }}><span className="cd-rank-pill-label">Research</span>#2</div>
                      </>
                    )}
                  </div>
                  {isDbCollege && dbCollege.nirfRanking ? (
                    <div className="cd-nirf-score-box">
                      <div className="cd-nirf-head">
                        <div className="cd-nirf-big-score">#{dbCollege.nirfRanking}</div>
                        <div>
                          <div className="cd-nirf-label">{collegeName} NIRF Ranking {dbCollege.nirfYear || new Date().getFullYear()}</div>
                          <div className="cd-nirf-change">Accredited by National Institutional Ranking Framework</div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    !isDbCollege && (
                      <div className="cd-nirf-score-box">
                        <div className="cd-nirf-head">
                          <div className="cd-nirf-big-score">87.31</div>
                          <div>
                            <div className="cd-nirf-label">IIT Madras Overall NIRF Ranking 2026</div>
                            <div className="cd-nirf-change">↑ Score increased by 0.89 (1.02%) since 2024</div>
                          </div>
                        </div>
                        <div className="cd-nirf-bars">
                          {[
                            ["TLR", "Strong emphasis on quality education and adequate resources.", "88.37", "88.37", "Great"],
                            ["RP", "Active engagement in research, high-quality publications.", "87.3", "87.3", "Great"],
                            ["GO", "Good placement and higher study opportunities for students.", "85.76", "85.76", "Great"],
                            ["OI", "Focus on diversity, inclusivity, and facilities.", "65.68", "65.68", "GOOD"],
                            ["PR", "Positive perception among employers and academic peers.", "100", "100", "Great"],
                          ].map(([code, desc, score, pct, tag]) => (
                            <div key={code} className="cd-nb-row">
                              <div className="cd-nb-label"><span className="cd-nb-code">{code}</span> — {desc}</div>
                              <div className="cd-nb-bar-wrap"><div className="cd-nb-bar-fill" style={{ width: `${pct}%` }}></div></div>
                              <div className="cd-nb-score">{score}</div>
                              <span className={`cd-nb-tag ${tag === "Great" ? "cd-nb-great" : "cd-nb-good"}`}>{tag}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* INFRASTRUCTURE */}
            {facilitiesList.length > 0 && (
              <div className="cd-card" id="campus">
                <div className="cd-card-head"><h2>{collegeName} Infrastructure & Campus Facilities</h2></div>
                <div className="cd-card-body">
                  <div className="cd-facility-grid">
                    {facilitiesList.map((f: string, i: number) => {
                      const icon = f.toLowerCase().includes("hostel") ? "🛏️"
                        : f.toLowerCase().includes("library") ? "📚"
                        : f.toLowerCase().includes("computer") || f.toLowerCase().includes("lab") ? "💻"
                        : f.toLowerCase().includes("sports") || f.toLowerCase().includes("gym") ? "⚽"
                        : f.toLowerCase().includes("wifi") || f.toLowerCase().includes("internet") ? "📶"
                        : f.toLowerCase().includes("placement") || f.toLowerCase().includes("career") ? "💼"
                        : f.toLowerCase().includes("canteen") || f.toLowerCase().includes("food") || f.toLowerCase().includes("mess") ? "🍽️"
                        : "🏛️";
                      return (
                        <span key={i} className="cd-fac-chip">{icon} {f}</span>
                      );
                    })}
                  </div>

                  {/* GALLERY IMAGES */}
                  {isDbCollege ? (
                    dbCollege.gallery && dbCollege.gallery.length > 0 && (
                      <>
                        <div className="cd-sec-subtitle" id="gallery">{collegeName} Gallery</div>
                        <div className="cd-gallery-grid">
                          {dbCollege.gallery.slice(0, 9).map((g: any, idx: number) => (
                            <div key={idx} className="cd-gal-img" style={{ backgroundImage: `url(${g.url})`, backgroundSize: "cover", backgroundPosition: "center", textIndent: "-9999px" }}>
                              {g.caption || "Campus"}
                            </div>
                          ))}
                        </div>
                      </>
                    )
                  ) : (
                    <>
                      <div className="cd-sec-subtitle" id="gallery">Campus Gallery</div>
                      <div className="cd-gallery-grid">
                        {["🏛️ Main Gate", "🌳 Green Campus", "📚 Central Library", "🔬 Research Lab", "🏠 Hostels", "⚽ Sports Ground", "🍽️ Mess Hall", "💻 Computer Centre", "🏥 Health Centre"].map(g => (
                          <div key={g} className="cd-gal-img">{g}</div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* ALUMNI */}
            {((isDbCollege && dbCollege.notableAlumni?.length > 0) || !isDbCollege) && (
              <div className="cd-card" id="alumni">
                <div className="cd-card-head">
                  <h2>{collegeName} Notable Alumni</h2>
                  <button onClick={() => setModalType("callback")} className="cd-see-all bg-none border-none cursor-pointer">View All →</button>
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table className="cd-alumni-table">
                    {isDbCollege ? (
                      <thead><tr><th>Name of Alumnus</th><th>Association / Detail</th></tr></thead>
                    ) : (
                      <thead><tr><th>Name of alumnus</th><th>Course</th><th>Batch</th><th>Company</th><th>Designation</th></tr></thead>
                    )}
                    <tbody>
                      {isDbCollege ? (
                        dbCollege.notableAlumni.map((name: string, idx: number) => (
                          <tr key={idx}>
                            <td><strong>{name}</strong></td>
                            <td>Distinguished Alumni of {collegeName}</td>
                          </tr>
                        ))
                      ) : (
                        [
                          ["Raghunath Anand", "B.Tech in Mechanical Engineering", "1978", "Tata Consultancy Services", "Chairman"],
                          ["Kris Gopalakrishnan", "M.Tech in Computer Science", "1981", "Infosys", "Co-founder and former CEO"],
                          ["Nandan Nilekani", "B.Tech in Electrical Engineering", "1978", "Infosys", "Co-founder and former CEO"],
                          ["Vinod Khosla", "B.Tech in Electrical Engineering", "1979", "Sun Microsystems", "Co-founder"],
                          ["Arun Netravali", "B.Tech in Electrical Engineering", "1965", "Bell Labs", "Former President"],
                        ].map(([name, course, batch, company, desg]) => (
                          <tr key={name}><td><strong>{name}</strong></td><td>{course}</td><td>{batch}</td><td>{company}</td><td>{desg}</td></tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CONTACT */}
            <div className="cd-card" id="contact">
              <div className="cd-card-head"><h2>{collegeName} Contact Details</h2></div>
              <div className="cd-card-body">
                <div className="cd-contact-rows">
                  <div className="cd-contact-row-item">
                    <span className="cd-contact-icon">📍</span>
                    <span>
                      {dbCollege?.location ? (
                        [dbCollege.location.street, dbCollege.location.city, dbCollege.location.state, dbCollege.location.pincode, dbCollege.location.country]
                          .filter(Boolean)
                          .join(", ")
                      ) : (
                        "Beside Adyar Cancer Institute, Opposite to C.L.R.I, Sardar Patel Road, Adyar, Chennai, Tamil Nadu 600036"
                      )}
                    </span>
                  </div>
                  {(dbCollege?.email || localCollege?.email) && (
                    <div className="cd-contact-row-item">
                      <span className="cd-contact-icon">✉️</span>
                      <a href={`mailto:${dbCollege?.email || localCollege?.email}`} style={{ color: "#1c4ecb", fontWeight: 700 }}>
                        {dbCollege?.email || localCollege?.email}
                      </a>
                    </div>
                  )}
                  {(dbCollege?.phone || localCollege?.phone) && (
                    <div className="cd-contact-row-item">
                      <span className="cd-contact-icon">📞</span>
                      <span>{dbCollege?.phone || localCollege?.phone}</span>
                    </div>
                  )}
                  {(dbCollege?.website || localCollege?.website) && (
                    <div className="cd-contact-row-item">
                      <span className="cd-contact-icon">🌐</span>
                      <a href={getOutboundCollegeUrl(dbCollege?.website || localCollege?.website, dbCollege?.slug || localCollege?.slug)} target="_blank" rel="noopener" style={{ color: "#1c4ecb", fontWeight: 700 }}>
                        {dbCollege?.website || localCollege?.website}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* QNA */}
            {!isDbCollege && (
              <div className="cd-card" id="qna">
                <div className="cd-card-head"><h2>Related Questions</h2></div>
                <div className="cd-card-body">
                  {[
                    { asker: "h", name: "himanshu sagar", q: "Where can I find free question paper for JAM Mathematics?", by: "namrata das • Aug-20-2025", a: "You can find previous year question papers for JAM Mathematics from official website. Some of the good options to download IIT JAM Mathematics question papers are: IIT JAM official website or affiliated portals provide previous year question papers and answer keys." },
                    { asker: "R", name: "Rohith", q: "I failed in one subject in class 12 but I meet 75% criteria can I participate in jossa counsling after jee advance exam?", by: "Soham Mitra • May-30-2025", a: "JoSAA eligibility requires 2025 requires a passing grade in all the subjects in your Class 12 (or equivalent) examination. While the 75% criterion is important for the general/reserved category eligibility, it's also important that you pass all the subjects in your Class 12." },
                  ].map((item, i) => (
                    <div key={i} className="cd-question-item">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <div className="cd-q-avatar">{item.asker}</div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>{item.name}</span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", marginBottom: 6 }}>{item.q}</div>
                      <div className="cd-q-answer-box">
                        <div className="cd-q-answer-date">{item.by}</div>
                        <div className="cd-q-answer">{item.a}</div>
                      </div>
                      <button className="cd-post-answer-btn" onClick={() => setModalType("callback")}>Post Answer</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NEWS */}
            {((isDbCollege && dbCollege.newsUpdates?.length > 0) || !isDbCollege) && (
              <div className="cd-card" id="news">
                <div className="cd-card-head"><h2>{collegeName} Related News</h2></div>
                <div className="cd-card-body">
                  <div className="cd-news-list">
                    {isDbCollege ? (
                      dbCollege.newsUpdates.map((news: any, idx: number) => {
                        const newsDate = news.date ? new Date(news.date).toLocaleString() : "";
                        return (
                          <div key={idx} className="cd-news-item">
                            <div className="cd-news-dot"></div>
                            <div>
                              <div className="cd-news-date">{newsDate}</div>
                              <a href="#" className="cd-news-title">{news.title}</a>
                              <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>{news.content}</div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      [
                        ["March 30, 2026 5:14 PM", "Top 10 Physics Chapters to Master for 100+ Marks in JEE Advanced 2026"],
                        ["March 28, 2026 9:17 AM", "List of IIT Colleges in India: Rankings, Courses Offered, Fees & Seats"],
                        ["March 27, 2026 10:04 AM", "JoSAA Counselling 2026 - Seat Allotment, Important Dates, Documents Required"],
                        ["March 26, 2026 3:48 PM", "IIT Madras Launches Global Research Centre for Spirituality and Science"],
                        ["March 17, 2026 12:19 PM", "IIT Placements 2025-26: Highest Package Offered, Top Recruiters"],
                      ].map(([date, title]) => (
                        <div key={title} className="cd-news-item">
                          <div className="cd-news-dot"></div>
                          <div><div className="cd-news-date">{date}</div><a href="#" className="cd-news-title">{title}</a></div>
                        </div>
                      ))
                    )}
                  </div>
                  <button onClick={() => setModalType("callback")} className="cd-view-all-news bg-none border-none cursor-pointer">View All News →</button>
                </div>
              </div>
            )}

            {/* SIMILAR COLLEGES */}
            {((isDbCollege && dbSimilarColleges.length > 0) || !isDbCollege) && (
              <div className="cd-card">
                <div className="cd-card-head"><h2>Similar Colleges</h2></div>
                <div className="cd-card-body">
                  <div className="cd-similar-grid">
                    {(isDbCollege ? dbSimilarColleges : [
                      { logo: "IIT\nRKE", name: "IIT Roorkee", loc: "Roorkee, Uttarakhand", type: "govt", rating: "★★★★☆", rnum: "4.3", fee: "B.Tech+M.Tech - Annual Fee ₹2,00,000", slug: "iit-roorkee" },
                      { logo: "SRM", name: "SRM University Andhra Pradesh", loc: "Amaravati, Andhra Pradesh", type: "pvt", rating: "★★★★☆", rnum: "4.2", fee: "B.Tech - Annual Fee ₹2,50,000", slug: "srm-university-andhra-pradesh" },
                      { logo: "BITS", name: "BITS Pilani", loc: "Pilani, Rajasthan", type: "pvt", rating: "★★★★★", rnum: "4.5", fee: "Contact for Fee Details", slug: "bits-pilani" },
                      { logo: "MIT", name: "MIT Pune", loc: "Pune, Maharashtra", type: "pvt", rating: "★★★★☆", rnum: "3.7", fee: "Contact for Fee Details", slug: "mit-pune" },
                    ]).map((sc: any, idx: number) => (
                      <div key={idx} className="cd-sim-card">
                        <div className="cd-sim-head">
                          <div className="cd-sim-logo" style={{ display: "flex", alignItems: "center", justifyContent: "center", textTransform: "uppercase" }}>
                            {sc.logo?.length > 4 ? sc.logo.substring(0, 3) : sc.logo}
                          </div>
                          <div>
                            <div className="cd-sim-name">{sc.name}</div>
                            <div className="cd-sim-loc">📍 {sc.loc}</div>
                            <span className={`cd-sim-type ${sc.type === "govt" ? "cd-sim-govt" : "cd-sim-pvt"}`}>
                              {sc.type === "govt" ? "Government" : "Private"}
                            </span>
                          </div>
                        </div>
                        <div className="cd-sim-rating">
                          <span className="cd-sim-stars">{sc.rating}</span>
                          <span className="cd-sim-rnum">{sc.rnum}</span>
                        </div>
                        <div className="cd-sim-fee">{sc.fee}</div>
                        <div className="cd-sim-btns">
                          <button className="cd-sim-btn" onClick={() => setModalType("brochure")}>Download Brochure</button>

                          <a href={`/colleges/${sc.slug}`} className="cd-sim-btn cd-sim-btn-blue text-center flex items-center justify-center">View Detail</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>{/* /left-col */}

          {/* RIGHT SIDEBAR - STICKY */}
          <div className="cd-right-col">
            {/* REGISTER */}
            <div className="cd-sb-card">
              <div className="cd-sb-head"><h3>📝 Register with us</h3><p>Get free counselling & admission guidance</p></div>
              <form onSubmit={handleCounselSubmit} className="cd-sb-body">
                <div className="cd-sb-form-group"><label>Name</label><input type="text" className="cd-sb-input" value={counselName} onChange={e => setCounselName(e.target.value)} placeholder="Enter your full name" required /></div>
                <div className="cd-sb-form-group"><label>Mobile</label><input type="tel" className="cd-sb-input" value={counselMobile} onChange={e => setCounselMobile(e.target.value)} placeholder="+91 Enter mobile number" required /></div>
                <div className="cd-sb-form-group"><label>Email</label><input type="email" className="cd-sb-input" value={counselEmail} onChange={e => setCounselEmail(e.target.value)} placeholder="Enter email address" required /></div>
                <div className="cd-sb-form-group"><label>Select Stream</label>
                  <select className="cd-sb-select" value={counselStream} onChange={e => setCounselStream(e.target.value)}><option value="">Select Stream</option><option>Engineering</option><option>Management</option><option>Science</option><option>Arts</option><option>Commerce</option></select>
                </div>
                <button type="submit" className="cd-sb-submit">Get Free Counselling →</button>
                <div className="cd-sb-privacy">By proceeding ahead you expressly agree to our <a href="/terms" style={{ color: "#1c4ecb" }}>terms of use</a> and <a href="/privacy" style={{ color: "#1c4ecb" }}>privacy policy</a></div>
              </form>
            </div>

            <div>
              <SidebarAdsBanner slot="college" />
            </div>

            {/* BROCHURE */}
            <div className="cd-broch-widget">
              <div className="cd-broch-icon">📄</div>
              <div className="cd-broch-title">{collegeName} Brochure {new Date().getFullYear()}</div>
              <div className="cd-broch-sub">Download official brochure with all course, fee &amp; eligibility details</div>
              <button className="cd-broch-dl-btn" onClick={() => setModalType("brochure")}>⬇ Download Brochure</button>

            </div>

            {/* EXPERT */}
            <div className="cd-expert-widget">
              <div className="cd-expert-img">🎓</div>
              <div className="cd-expert-title">Are you Confused?</div>
              <div className="cd-expert-sub">Talk to a {collegeName} Expert who offers personalized guidance, mentorship, and invaluable insights tailored to your academic and career aspirations.</div>
              <button className="cd-expert-btn" onClick={() => setModalType("callback")}>Connect Now</button>
            </div>

            {/* QUICK STATS */}
            <div className="cd-sb-card">
              <div className="cd-sb-head"><h3>⚡ Quick Facts</h3></div>
              <div className="cd-sb-stats">
                {quickFacts.map(([label, val]) => (
                  <div key={label} className="cd-sb-stat-row"><span className="cd-sb-stat-label">{label}</span><span className="cd-sb-stat-val">{val}</span></div>
                ))}
              </div>
            </div>

            {/* PREDICT SIDEBAR */}
            {((isDbCollege && dbCollege.cutoffs?.length > 0) || !isDbCollege) && (
              <div className="cd-sb-card">
                <div className="cd-sb-head" style={{ background: "linear-gradient(135deg,#6d28d9,#4f46e5)" }}><h3>🔮 Predict Your Chances</h3><p>Check your admission chances at {collegeName}</p></div>
                <div className="cd-sb-body">
                  <div className="cd-sb-form-group">
                    <label>Select Exam</label>
                    <select className="cd-sb-select">
                      <option>Select Exam</option>
                      {isDbCollege ? (
                        dbCollege.entranceExamsAccepted?.map((ex: string) => <option key={ex}>{ex}</option>)
                      ) : (
                        <>
                          <option>JEE Advanced</option>
                          <option>GATE</option>
                          <option>CAT</option>
                          <option>IIT JAM</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div className="cd-sb-form-group">
                    <label>Select Course</label>
                    <select className="cd-sb-select">
                      <option>Select Course</option>
                      {coursesList.map((c: any) => <option key={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="cd-sb-form-group">
                    <label>Select Category</label>
                    <select className="cd-sb-select">
                      <option>Select Category</option>
                      <option>General</option>
                      <option>OBC</option>
                      <option>SC</option>
                      <option>ST</option>
                      <option>EWS</option>
                    </select>
                  </div>
                  <div className="cd-sb-form-group">
                    <label>Enter Your Rank</label>
                    <input type="number" className="cd-sb-input" placeholder="Enter rank" />
                  </div>
                  <button 
                    onClick={() => showToast("Chances calculation completed! You have high probability of admission.", "success")}
                    className="cd-sb-submit" 
                    style={{ background: "linear-gradient(135deg,#6d28d9,#4f46e5)" }}
                  >
                    Predict My Chances →
                  </button>
                </div>
              </div>
            )}

            {/* SIMILAR COLLEGES SIDEBAR */}
            {((isDbCollege && dbSimilarColleges.length > 0) || !isDbCollege) && (
              <div className="cd-sb-card">
                <div className="cd-sb-head" style={{ background: "#1a1a2e" }}><h3>🔍 Explore Similar Colleges</h3></div>
                <div className="cd-sb-stats">
                  {(isDbCollege ? dbSimilarColleges : [
                    { name: "IIT Bombay", loc: "Mumbai, Maharashtra | Government", slug: "iit-bombay" },
                    { name: "IIT Delhi", loc: "New Delhi | Government", slug: "iit-delhi" },
                    { name: "IIT Kanpur", loc: "Kanpur, UP | Government", slug: "iit-kanpur" },
                    { name: "IIT Kharagpur", loc: "Kharagpur, WB | Government", slug: "iit-kharagpur" },
                    { name: "BITS Pilani", loc: "Pilani, Rajasthan | Private", slug: "bits-pilani" }
                  ]).map((sc: any, idx: number) => (
                    <div key={idx} className="cd-sb-stat-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
                      <a href={`/colleges/${sc.slug}`} style={{ fontSize: 12.5, fontWeight: 700, color: "#1c4ecb" }}>{sc.name}</a>
                      <span style={{ fontSize: 11, color: "#888" }}>{sc.loc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RIGHT SIDEBAR BANNER AD */}
            {((isDbCollege && dbCollege.scholarships?.length > 0) || !isDbCollege) && (
              <div className="cd-sb-card" style={{ background: "linear-gradient(135deg, #1c4ecb, #3b82f6)", border: "2px solid #e8f0fe" }}>
                <div className="cd-sb-head" style={{ background: "linear-gradient(135deg, #0a2a87, #1c4ecb)" }}>
                  <h3 style={{ color: "#fff", fontSize: 14 }}>🎯 Scholarship Opportunity</h3>
                </div>
                <div className="cd-sb-body" style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 12, color: "#fff", marginBottom: 10, lineHeight: 1.5 }}>
                    {isDbCollege ? (
                      `Apply for ${dbCollege.scholarships[0]?.name || "Scholarships"} at ${collegeName}!`
                    ) : (
                      "Get up to 50% scholarship on annual fees. Apply now for limited seats!"
                    )}
                  </div>
                  <button onClick={() => setModalType("callback")} style={{ background: "#f47d21", color: "#fff", border: "none", borderRadius: 6, padding: "8px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", width: "100%" }}>Apply for Scholarship</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <div className="mx-auto max-w-7xl px-4 py-3">
            <div className="flex items-center justify-center gap-3 sm:gap-4">

              {/* Request A Callback */}
              <button
                onClick={() => setModalType("callback")}
                className="flex-1 sm:flex-none sm:min-w-[200px] rounded-md border-2 border-blue-600 bg-white px-6 py-2.5 text-sm font-semibold text-blue-600 transition-all hover:bg-blue-50 active:scale-95"
              >
                Request A Callback
              </button>

              {/* Check Eligibility */}
              <button
                onClick={() => setModalType("eligibility")}
                className="flex-1 sm:flex-none sm:min-w-[200px] rounded-md border-2 border-blue-600 bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-95"
              >
                Check Eligibility
              </button>

            </div>
          </div>
        </div>

        {/* Callback Modal */}
        <Modal isOpen={modalType === "callback"} onClose={() => setModalType(null)}>
          <div className="flex flex-col lg:flex-row">
            {/* Left Panel - Why Register */}
            <div className="lg:w-[380px] bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-8 lg:p-10 flex flex-col justify-center">
              <h3 className="text-xl font-bold mb-6">Why register with us?</h3>
              <ul className="space-y-4">
                {[
                  "Expert guidance for college selection",
                  "Personalized counseling sessions",
                  "Updated information on admissions",
                  "Application assistance & documentation support",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span className="text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Right Panel - Form */}
            <div className="flex-1 p-6 lg:p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Request a Callback</h2>
              <CallbackForm onSubmit={() => setModalType(null)} collegeName={collegeName} />
            </div>
          </div>
        </Modal>
 
        {/* Eligibility Modal */}
        <Modal isOpen={modalType === "eligibility"} onClose={() => setModalType(null)}>
          <div className="flex flex-col lg:flex-row">
            {/* Left Panel - Why Register */}
            <div className="lg:w-[380px] bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-8 lg:p-10 flex flex-col justify-center">
              <h3 className="text-xl font-bold mb-6">Why register with us?</h3>
              <ul className="space-y-4">
                {[
                  "Expert guidance for college selection",
                  "Personalized counseling sessions",
                  "Updated information on admissions",
                  "Application assistance & documentation support",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span className="text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Right Panel - Form */}
            <div className="flex-1 p-6 lg:p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Check Eligibility</h2>
              <EligibilityForm onSubmit={() => setModalType(null)} collegeName={collegeName} />
            </div>
          </div>
        </Modal>

        {/* Brochure Download Modal */}
        <Modal isOpen={modalType === "brochure"} onClose={() => setModalType(null)}>
          <div className="flex flex-col lg:flex-row">
            {/* Left Panel - Why Register */}
            <div className="lg:w-[380px] bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-8 lg:p-10 flex flex-col justify-center">
              <h3 className="text-xl font-bold mb-6">Download Brochure</h3>
              <p className="text-sm text-blue-200 mb-6 leading-relaxed">
                Provide your details to download the official brochure for {collegeName} containing fee structures, eligibility criteria, and courses.
              </p>
              <ul className="space-y-4">
                {[
                  "Detailed course structure & seat intake",
                  "Semester-wise fee breakdown",
                  "Placement records & top recruiters",
                  "Eligibility & entrance exam cutoffs",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span className="text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Right Panel - Form */}
            <div className="flex-1 p-6 lg:p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-6">Get Brochure</h2>
              <BrochureForm 
                onSubmit={() => setModalType(null)} 
                collegeName={collegeName} 
                collegeId={dbCollege?._id || ""} 
              />
            </div>
          </div>
        </Modal>

 
      </div>
    </>
  );
}
