"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface DailyActivityPoint {
  day: string;
  users: number;
}

interface UserActivityBarChartProps {
  data: DailyActivityPoint[];
}

export default function UserActivityBarChart({
  data,
}: UserActivityBarChartProps) {
  return (
    <div className="mt-5 h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
          barCategoryGap="24%"
        >
          <CartesianGrid
            stroke="#eef2ef"
            strokeDasharray="3 3"
            vertical={true}
            horizontal={true}
          />
          <XAxis
            dataKey="day"
            axisLine={{ stroke: "#e2e8e4" }}
            tickLine={false}
            tick={{ fontSize: 11, fill: "#6f7f76", fontWeight: 500 }}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 20, 40, 60, 80, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10.5, fill: "#7c8b83" }}
          />
          <Tooltip
            cursor={{ fill: "rgba(252, 165, 165, 0.12)", radius: 8 }}
            formatter={(value) => [`${Number(value) || 0} active users`, "Activity"]}
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #ffe4e6",
              borderRadius: "12px",
              boxShadow: "0 10px 26px rgba(251,113,133,0.14)",
              fontSize: "12px",
              padding: "8px 12px",
            }}
          />
          <Bar
            dataKey="users"
            fill="#fca5a5"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
