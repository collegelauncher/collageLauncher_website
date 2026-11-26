"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/shared/Card";
import { Badge } from "@/components/shared/Badge";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  Users, BookOpen, FileText, BarChart3, Calendar,
  MessageCircle, Settings, LogOut, Bell, Search, ChevronRight,
  GraduationCap, TrendingUp, CheckCircle, Clock, Eye
} from "lucide-react";

const STATS = [
  { icon: Users, label: "Total Students", value: "1,234", change: "+12%", color: "bg-primary-500" },
  { icon: BookOpen, label: "Active Courses", value: "48", change: "+3", color: "bg-accent" },
  { icon: FileText, label: "Applications", value: "567", change: "+24%", color: "bg-primary" },
  { icon: Calendar, label: "Upcoming Events", value: "12", change: "", color: "bg-accent" },
];

const RECENT_APPLICATIONS = [
  { id: 1, name: "Priya Sharma", course: "B.Tech Computer Science", status: "pending", date: "2 hours ago" },
  { id: 2, name: "Amit Kumar", course: "MBA Finance", status: "approved", date: "5 hours ago" },
  { id: 3, name: "Sneha Reddy", course: "MBBS", status: "reviewed", date: "1 day ago" },
  { id: 4, name: "Rahul Verma", course: "B.Sc Chemistry", status: "pending", date: "1 day ago" },
];

const NOTIFICATIONS = [
  { id: 1, text: "New application received for B.Tech", time: "2h", unread: true },
  { id: 2, text: "Payment confirmation for App #1234", time: "4h", unread: true },
  { id: 3, text: "System maintenance scheduled", time: "1d", unread: false },
];

export default function PortalPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role === "student") {
      window.location.href = "https://peru-lapwing-652741.hostingersite.com/";
    }
  }, [user]);

  return (
    <>
      <PageHeader
        title="Portal Dashboard"
        subtitle="Manage applications, students, and content"
        breadcrumbs={[{ label: "Portal" }]}
      />

      <main className="min-h-screen bg-secondary">
        <Container className="py-8">
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search students, applications..."
                  className="h-11 pl-10 pr-4 rounded-xl border border-border bg-background w-64 focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative p-2 rounded-lg hover:bg-secondary transition-colors">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full" />
              </button>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="gap-2 text-red-600 hover:text-red-700">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </Link>
            </div>
          </div>

          {/* Welcome Banner */}
          <Card className="p-6 bg-gradient-to-r from-primary to-primary-light text-white mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Welcome back, Admin!</h2>
                <p className="text-primary-100">You have 3 pending applications requiring review.</p>
              </div>
              <div className="hidden md:block">
                <Calendar className="h-12 w-12 text-primary-200" />
              </div>
            </div>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {STATS.map((stat, i) => (
              <Card key={i} className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`${stat.color} p-2.5 rounded-lg text-white`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  {stat.change && (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                      {stat.change}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </Card>
            ))}
          </div>

          {/* Main Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recent Applications */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-foreground">Recent Applications</h3>
                  <a href="https://peru-lapwing-652741.hostingersite.com/" className="text-sm text-primary hover:underline flex items-center gap-1">
                    View All <ChevronRight className="h-4 w-4" />
                  </a>
                </div>
                <div className="space-y-4">
                  {RECENT_APPLICATIONS.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-secondary hover:bg-secondary transition-colors border border-transparent hover:border-border"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center text-primary font-bold">
                          {app.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{app.name}</p>
                          <p className="text-sm text-muted-foreground">{app.course}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            app.status === "approved" ? "success" :
                            app.status === "reviewed" ? "warning" : "default"
                          }
                        >
                          {app.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{app.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Notifications */}
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Notifications</h3>
                <div className="space-y-3">
                  {NOTIFICATIONS.map((note) => (
                    <div
                      key={note.id}
                      className={`p-3 rounded-lg ${note.unread ? "bg-primary-50 border border-primary/10" : "bg-secondary"}`}
                    >
                      <div className="flex items-start gap-3">
                        {note.unread && (
                          <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className={`text-sm ${note.unread ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                            {note.text}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{note.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="ghost" size="sm" className="w-full mt-3">
                  View All Notifications
                </Button>
              </Card>

              {/* Quick Actions */}
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Quick Actions</h3>
                <div className="space-y-2">
                   <Link href="/colleges">
                    <Button variant="outline" size="sm" className="w-full justify-start rounded-lg">
                      <Eye className="h-4 w-4 mr-2" />
                      View Colleges
                    </Button>
                  </Link>
                  <Link href="/application/summary">
                    <Button variant="outline" size="sm" className="w-full justify-start rounded-lg">
                      <FileText className="h-4 w-4 mr-2" />
                      Review Applications
                    </Button>
                  </Link>
                  <Link href="/news">
                    <Button variant="outline" size="sm" className="w-full justify-start rounded-lg">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      View Reports
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
