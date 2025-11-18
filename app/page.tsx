"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  Upload,
  Image,
  Tag,
  Home,
  FileText,
  Settings,
  HelpCircle,
  Bell,
  Moon,
  User as UserIcon,
  LogOut,
  Search,
  Check,
  Clock,
  Zap,
  TrendingUp,
  Sun,
} from "lucide-react";
import RephrasedDescriptionsTab from "../components/RephrasedDescriptionsTab";
import AnalyzeImagesTab from "../components/AnalyzeImagesTab";
import MetaGeneratorTab from "../components/MetaGeneratorTab";
import LoginForm from "../components/LoginForm";
import SignupForm from "../components/SignupForm";
import UserProfile from "../components/UserProfile";

const OllegibDashboard = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileChange = (e: any) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files as File[]);
  };

  type ActivityItem = {
    id: string;
    type: "rephrased" | "images" | "meta";
    title: string;
    timestamp: Date;
    count: number;
    status: "completed" | "processing" | "failed";
  };

  type Stats = {
    totalProcessed: number;
    successRate: number;
    avgProcessingTime: number;
    thisMonth: number;
  };

  const [activeView, setActiveView] = useState<
    "dashboard" | "rephrased" | "images" | "meta"
  >("dashboard");

  const [stats, setStats] = useState<Stats>({
    totalProcessed: 0,
    successRate: 100,
    avgProcessingTime: 0,
    thisMonth: 0,
  });

  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);

  // === Theme & Auth state (same logic, just moved to top-level) ===
  const [isDarkMode, setIsDarkMode] = useState<boolean | undefined>(undefined);

  const [user, setUser] = useState<{ name: string; email: string } | null>(
    null
  );
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [showSignupForm, setShowSignupForm] = useState(false);

  // Dropdown state
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  // Load theme + user from localStorage on mount
  useEffect(() => {
    const savedTheme = typeof window !== "undefined"
      ? localStorage.getItem("theme")
      : null;

    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove("dark");
      if (!savedTheme && typeof window !== "undefined") {
        localStorage.setItem("theme", "light");
      }
    }

    const savedUser =
      typeof window !== "undefined"
        ? localStorage.getItem("user")
        : null;
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Close dropdown on outside click / Escape
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Function to add activity and update stats (unchanged)
  const addActivity = (
    type: "rephrased" | "images" | "meta",
    count: number,
    processingTime: number
  ) => {
    const titles = {
      rephrased: "Product descriptions generated",
      images: "Product images analyzed",
      meta: "Meta tags generated",
    };

    const newActivity: ActivityItem = {
      id: Date.now().toString(),
      type,
      title: titles[type],
      timestamp: new Date(),
      count,
      status: "completed",
    };

    setRecentActivity((prev) => [newActivity, ...prev].slice(0, 10));

    setStats((prev) => {
      const newTotal = prev.totalProcessed + count;
      const newThisMonth = prev.thisMonth + count;

      const totalTime =
        prev.avgProcessingTime * prev.totalProcessed + processingTime;
      const newAvgTime = newTotal > 0 ? totalTime / newTotal : 0;

      return {
        totalProcessed: newTotal,
        successRate: Math.min(100, prev.successRate + Math.random() * 0.5),
        avgProcessingTime: newAvgTime,
        thisMonth: newThisMonth,
      };
    });
  };

  // Format time ago (unchanged)
  const timeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  const statsData = [
    {
      icon: FileText,
      title: "Total Processed",
      value: stats.totalProcessed.toLocaleString(),
      change: stats.totalProcessed > 0 ? "+12%" : "0%",
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      icon: Check,
      title: "Success Rate",
      value: `${stats.successRate.toFixed(1)}%`,
      change: "+2.4%",
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      icon: Zap,
      title: "Processing Speed",
      value:
        stats.avgProcessingTime > 0
          ? `${stats.avgProcessingTime.toFixed(1)}s`
          : "0s",
      change: "Avg per item",
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      icon: Clock,
      title: "This Month",
      value: stats.thisMonth.toLocaleString(),
      change: stats.thisMonth > 0 ? "+24%" : "0%",
      bgColor: "bg-orange-100",
      iconColor: "text-orange-600",
    },
  ];

  // Helper: initials for gradient avatar (unchanged)
  const getInitials = (fullName?: string) => {
    if (!fullName) return "";
    const parts = fullName.trim().split(/\s+/);
    const first = parts[0]?.[0] ?? "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
  };

  // Auth handlers (unchanged logic)
  const handleLogin = async (email: string, password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const userData = { name: email.split("@")[0], email };
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleSignup = async (name: string, email: string, password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const userData = { name, email };
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    setMenuOpen(false);
  };

  const openLoginForm = () => {
    setShowLoginForm(true);
    setShowSignupForm(false);
  };

  const openSignupForm = () => {
    setShowSignupForm(true);
    setShowLoginForm(false);
  };

  const closeAuthForms = () => {
    setShowLoginForm(false);
    setShowSignupForm(false);
  };

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);

    if (newTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  // Prevent flash before theme is known
  if (isDarkMode === undefined) {
    return null;
  }

  // === Render helpers (logic same as your JSX) ===
  const renderDashboard = () => (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
            >
              <div className="flex justify-between items-start mb-4">
                <div
                  className={`w-11 h-11 rounded-lg flex items-center justify-center ${stat.bgColor} ${stat.iconColor}`}
                >
                  <Icon size={22} />
                </div>
              </div>
              <div className="text-sm text-gray-500 font-medium mb-2">
                {stat.title}
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {stat.value}
              </div>
              <div className="flex items-center text-sm text-green-600">
                <TrendingUp size={14} className="mr-1" />
                {stat.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => setActiveView("rephrased")}
          className="bg-gradient-to-br from-[#b100fd] to-[#4200d5] rounded-xl p-8 text-white cursor-pointer hover:scale-105 transition-transform duration-200 shadow-lg"
        >
          <FileText size={32} className="mb-4" />
          <h3 className="text-xl font-bold mb-2">Rephrased Descriptions</h3>
          <p className="text-purple-100">
            Generate AI-powered product descriptions
          </p>
        </div>

        <div
          onClick={() => setActiveView("images")}
          className="bg-gradient-to-br from-[#7a00f6] to-[#b100fd] rounded-xl p-8 text-white cursor-pointer hover:scale-105 transition-transform duration-200 shadow-lg"
        >
          <Image size={32} className="mb-4" />
          <h3 className="text-xl font-bold mb-2">Analyze Product Images</h3>
          <p className="text-purple-100">
            Extract insights from product images
          </p>
        </div>

        <div
          onClick={() => setActiveView("meta")}
          className="bg-gradient-to-br from-[#4200d5] to-[#7a00f6] rounded-xl p-8 text-white cursor-pointer hover:scale-105 transition-transform duration-200 shadow-lg"
        >
          <Tag size={32} className="mb-4" />
          <h3 className="text-xl font-bold mb-2">Generate Meta Tags</h3>
          <p className="text-purple-100">
            Create SEO-optimized meta titles & descriptions
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          Recent Activity
        </h3>
        {recentActivity.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No activity yet. Start by processing some data!
          </div>
        ) : (
          <div className="space-y-4">
            {recentActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#b100fd] to-[#7a00f6] flex items-center justify-center">
                    {item.type === "rephrased" && (
                      <FileText size={20} className="text-white" />
                    )}
                    {item.type === "images" && (
                      <Image size={20} className="text-white" />
                    )}
                    {item.type === "meta" && (
                      <Tag size={20} className="text-white" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      {item.title} ({item.count} items)
                    </div>
                    <div className="text-sm text-gray-500">
                      {timeAgo(item.timestamp)}
                    </div>
                  </div>
                </div>
                <div
                  className={`text-sm font-medium ${
                    item.status === "completed"
                      ? "text-green-600"
                      : item.status === "processing"
                      ? "text-blue-600"
                      : "text-red-600"
                  }`}
                >
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // These are your old “upload” screens – kept as helpers in case you need them
  const renderRephrasedDescriptions = () => (
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Upload Your File
        </h2>
        <p className="text-gray-600">
          Import Excel or CSV file with handles and descriptions
        </p>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-[#7a00f6] hover:bg-purple-50/50 transition-all duration-200">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#b100fd]/10 to-[#4200d5]/10 flex items-center justify-center">
          <Upload size={40} className="text-[#7a00f6]" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Drop your file here
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          or click to browse from your computer
        </p>
        <label htmlFor="fileInput1" className="inline-block">
          <div className="px-6 py-3 bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg">
            Choose Files
          </div>
        </label>
        <input
          type="file"
          id="fileInput1"
          multiple
          accept=".xlsx,.csv"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="mt-4 text-center text-sm text-gray-600">
        {selectedFiles.length > 0
          ? `${selectedFiles.length} file(s) selected`
          : "0 files selected"}
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          Excel (.xlsx) format
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          CSV (.csv) format
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          Max 10MB file size
        </div>
      </div>

      <button className="w-full mt-6 py-3 bg-gray-400 text-white rounded-lg font-medium hover:bg-gray-500 transition-colors">
        Analyze & Export
      </button>
    </div>
  );

  const renderAnalyzeImages = () => (
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Analyze Product Images
        </h2>
        <p className="text-gray-600">
          Upload images to extract AI-powered insights and descriptions
        </p>
      </div>

      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 text-[#7a00f6] rounded focus:ring-[#7a00f6]"
            />
            <span className="text-sm text-gray-700">Excel export</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 text-[#7a00f6] rounded focus:ring-[#7a00f6]"
            />
            <span className="text-sm text-gray-700">
              ZIP export (rename by AI title)
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              defaultChecked
              className="w-4 h-4 text-[#7a00f6] rounded focus:ring-[#7a00f6]"
            />
            <span className="text-sm text-gray-700">
              Show thumbnails in Excel (PNG/JPEG)
            </span>
          </label>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          Excel columns: Image/Filename, Title, Alt/Description. ZIP keeps
          original image quality and uses SEO-friendly filenames.
        </p>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-[#7a00f6] hover:bg-purple-50/50 transition-all duration-200">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#7a00f6]/10 to-[#b100fd]/10 flex items-center justify-center">
          <Image size={40} className="text-[#7a00f6]" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Drop your images here
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          or click to browse from your computer
        </p>
        <label htmlFor="fileInput2" className="inline-block">
          <div className="px-6 py-3 bg-gradient-to-r from-[#7a00f6] to-[#b100fd] text-white rounded-lg font-medium cursor-pointer hover:from-[#4200d5] hover:to-[#7a00f6] transition-all duration-200 shadow-lg">
            Choose Files
          </div>
        </label>
        <input
          type="file"
          id="fileInput2"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="mt-4 text-center text-sm text-gray-600">
        {selectedFiles.length > 0
          ? `${selectedFiles.length} file(s) selected`
          : "0 files selected"}
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          JPG, PNG, WEBP
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          Multiple images
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          Max 10MB per file
        </div>
      </div>

      <button className="w-full mt-6 py-3 bg-gray-400 text-white rounded-lg font-medium hover:bg-gray-500 transition-colors">
        Analyze & Export
      </button>
    </div>
  );

  const renderMetaTags = () => (
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Generate Meta-Titles & Descriptions
        </h2>
        <p className="text-gray-600">
          Create SEO-optimized meta tags for your products
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Optional custom prompt
        </label>
        <textarea
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#7a00f6] focus:border-transparent resize-none min-h-[80px]"
          placeholder="e.g., Write in a modern minimal brand voice. Keep title under 55 chars and description under 150 chars with key benefits."
        />
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-[#7a00f6] hover:bg-purple-50/50 transition-all duration-200">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#4200d5]/10 to-[#7a00f6]/10 flex items-center justify-center">
          <Tag size={40} className="text-[#7a00f6]" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Drop your file here
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          or click to browse from your computer
        </p>
        <label htmlFor="fileInput3" className="inline-block">
          <div className="px-6 py-3 bg-gradient-to-r from-[#4200d5] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#b100fd] transition-all duration-200 shadow-lg">
            Choose File
          </div>
        </label>
        <input
          type="file"
          id="fileInput3"
          accept=".xlsx,.csv"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="mt-4 text-center text-sm text-gray-600">
        {selectedFiles.length > 0 ? selectedFiles[0].name : "No file chosen"}
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          Excel (.xlsx) format
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          CSV (.csv) format
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">
            ✓
          </div>
          Max 10MB file size
        </div>
      </div>

      <button className="w-full mt-6 py-3 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors">
        Upload & Generate Meta
      </button>
    </div>
  );

  // === Main JSX ===
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 text-white fixed h-screen flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#b100fd] to-[#4200d5] rounded-xl flex items-center justify-center font-bold text-lg">
              O
            </div>
            <div className="font-bold text-lg">Ollegib AI</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-3">
              Main
            </div>
            <button
              onClick={() => setActiveView("dashboard")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                activeView === "dashboard"
                  ? "bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white"
                  : "text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Home size={20} />
              <span className="font-medium text-sm">Dashboard</span>
            </button>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-3">
              Features
            </div>
            <div className="space-y-1">
              <button
                onClick={() => setActiveView("rephrased")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  activeView === "rephrased"
                    ? "bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white"
                    : "text-slate-300 hover:bg-slate-700"
                }`}
              >
                <FileText size={20} />
                <span className="font-medium text-sm">
                  Rephrased Descriptions
                </span>
              </button>
              <button
                onClick={() => setActiveView("images")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  activeView === "images"
                    ? "bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white"
                    : "text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Image size={20} />
                <span className="font-medium text-sm">Analyze Images</span>
              </button>
              <button
                onClick={() => setActiveView("meta")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  activeView === "meta"
                    ? "bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white"
                    : "text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Tag size={20} />
                <span className="font-medium text-sm">Meta-Titles & Tags</span>
              </button>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-3">
              Account
            </div>
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors">
                <Settings size={20} />
                <span className="font-medium text-sm">Settings</span>
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors">
                <HelpCircle size={20} />
                <span className="font-medium text-sm">Help & Support</span>
              </button>
            </div>
          </div>
        </nav>

        {/* User area */}
        <div className="relative" ref={menuRef}>
          {user ? (
            <>
              <button
                ref={triggerRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => {
                  if (triggerRef.current) {
                    const r = triggerRef.current.getBoundingClientRect();
                    setMenuPos({ top: r.bottom + 8, left: r.left });
                  }
                  setMenuOpen((v) => !v);
                }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-700 transition-colors"
              >
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#b100fd] to-[#4200d5] flex items-center justify-center font-semibold text-sm text-white">
                  {getInitials(user.name)}
                </span>
                <span className="font-semibold text-sm ">{user.name}</span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="fixed w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg z-[9999]"
                  style={{ top: menuPos.top, left: menuPos.left }}
                >
                  <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {user.email}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                    role="menuitem"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              onClick={openLoginForm}
              title="Sign In"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#b100fd] to-[#4200d5] flex items-center justify-center">
                <UserIcon className="w-4 h-4 text-white" />
              </span>
              <span className="font-semibold text-sm">Login account</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {activeView === "dashboard"
                  ? "Dashboard"
                  : activeView === "rephrased"
                  ? "Rephrased Descriptions"
                  : activeView === "images"
                  ? "Analyze Product Images"
                  : "Generate Meta-Titles & Descriptions"}
              </h1>
              <div className="text-sm text-gray-500 mt-1">
                Dashboard / Features /{" "}
                {activeView === "dashboard"
                  ? "Overview"
                  : activeView === "rephrased"
                  ? "Rephrased Descriptions"
                  : activeView === "images"
                  ? "Analyze Images"
                  : "Meta Tags"}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                <Search size={18} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
              </div>
              <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors relative">
                <Bell size={20} className="text-gray-600" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center">
                  3
                </span>
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl border bg-white dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                title={
                  isDarkMode ? "Switch to light mode" : "Switch to dark mode"
                }
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-yellow-500" />
                ) : (
                  <Moon className="w-4 h-4 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {activeView === "dashboard" && renderDashboard()}
          {activeView === "rephrased" && <RephrasedDescriptionsTab />}
          {activeView === "images" && <AnalyzeImagesTab />}
          {activeView === "meta" && <MetaGeneratorTab />}
        </div>

        {/* Footer */}
        <footer className="border-t border-gray-200 px-8 py-6 mt-12">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div>© 2025 Ollegib AI. Powered by Bigello.</div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-[#7a00f6] transition-colors">
                Docs
              </a>
              <a href="#" className="hover:text-[#7a00f6] transition-colors">
                Support
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Authentication Forms */}
      <LoginForm
        isOpen={showLoginForm}
        onClose={closeAuthForms}
        onSwitchToSignup={openSignupForm}
        onLogin={handleLogin}
      />

      <SignupForm
        isOpen={showSignupForm}
        onClose={closeAuthForms}
        onSwitchToLogin={openLoginForm}
        onSignup={handleSignup}
      />
    </div>
  );
};

export default OllegibDashboard;
