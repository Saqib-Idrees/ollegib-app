"use client";

import React, { useState } from "react";
import { User, Mail, Calendar, X } from "lucide-react";

interface UserProfileProps {
  user: {
    name: string;
    email: string;
  };
}

export default function UserProfile({ user }: UserProfileProps) {
  const [visible, setVisible] = useState(true);

  if (!visible) return null; // Hide the section when closed

  return (
    <div className="relative bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-6 shadow-lg">
      {/* Close Button */}
      <button
        onClick={() => setVisible(false)}
        aria-label="Close profile"
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="flex items-center space-x-4 mb-6">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
          <User className="w-8 h-8 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{user.name}</h3>
          <p className="text-gray-600 dark:text-gray-400">Welcome back!</p>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <Mail className="w-5 h-5 text-gray-400" />
          <span className="text-gray-700 dark:text-gray-300">{user.email}</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <Calendar className="w-5 h-5 text-gray-400" />
          <span className="text-gray-700 dark:text-gray-300">
            Member since {new Date().toLocaleDateString()}
          </span>
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <p className="text-sm text-blue-800 dark:text-blue-200">
          🎉 You're now logged in! You can access all features of the application.
        </p>
      </div>
    </div>
  );
}
