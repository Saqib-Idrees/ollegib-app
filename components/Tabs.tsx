// components/Tabs.tsx
"use client";

import React, { useState } from "react";

type Tab = {
  id: string;
  label: string;
  content: React.ReactNode;
};

type TabsProps = {
  tabs: Tab[];
  defaultTabId?: string;
};

export default function Tabs({ tabs, defaultTabId }: TabsProps) {
  const [activeTab, setActiveTab] = useState(
    defaultTabId || (tabs.length > 0 ? tabs[0].id : "")
  );

  return (
    <div className="w-full">
      {/* Tabs header bar */}
      <div className="flex items-center gap-8 text-base font-medium text-gray-800 border-b">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={[
                "relative py-3 transition-colors",
                active ? "text-black" : "text-gray-600 hover:text-black",
              ].join(" ")}
            >
              {tab.label}
              {/* underline */}
              <span
                className={[
                  "absolute left-0 -bottom-px h-[2px] w-full",
                  active ? "bg-black" : "bg-transparent",
                ].join(" ")}
              />
            </button>
          );
        })}
      </div>

      {/* Active tab content */}
      <div className="mt-8">{tabs.find((t) => t.id === activeTab)?.content}</div>
    </div>
  );
}
