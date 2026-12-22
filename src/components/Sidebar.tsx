"use client";

import {
  LayoutDashboard,
  Megaphone,
  ChartNoAxesCombined,
  Bot,
  Settings,
} from "lucide-react";

const navigation = [
  {
    name: "Overview",
    icon: LayoutDashboard,
  },
  {
    name: "Campaigns",
    icon: Megaphone,
  },
  {
    name: "Analytics",
    icon: ChartNoAxesCombined,
  },
  {
    name: "AI Assistant",
    icon: Bot,
  },
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white px-5 py-6">

      {/* Branding */}
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-lg font-bold text-white">
          I
        </div>

        <span className="text-xl font-bold tracking-tight text-gray-900">
          InsightAI
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Workspace
        </p>

        {navigation.map((item, index) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                index === 0
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="border-t border-gray-200 pt-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-600 hover:bg-gray-100">
          <Settings size={19} />
          Settings
        </button>
      </div>

    </aside>
  );
}