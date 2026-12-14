"use client";

import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GoalBalancePoint } from "@/types/goal";
import { formatGoalRupiah } from "@/data/goalsData";

interface GoalBalanceChartProps {
  data: GoalBalancePoint[];
}

export default function GoalBalanceChart({ data }: GoalBalanceChartProps) {
  return (
    <div className="mt-3 h-[155px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
        >
          <CartesianGrid
            stroke="#d7eadb"
            strokeDasharray="3 3"
            vertical={true}
            horizontal={true}
          />
          <XAxis
            dataKey="month"
            axisLine={{ stroke: "#c4dfc9" }}
            tickLine={false}
            tick={{ fontSize: 10, fill: "#5a7263", fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 9.5, fill: "#698272" }}
            tickFormatter={(val: number) => {
              if (val >= 1000000) return `${(val / 1000000).toFixed(0)}M`;
              if (val >= 1000) return `${val}`;
              return `${val}`;
            }}
          />
          <Tooltip
            formatter={(value) => [
              formatGoalRupiah(Number(value) || 0),
              "Balance",
            ]}
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #d8f3dc",
              borderRadius: "12px",
              boxShadow: "0 8px 24px rgba(20,51,38,0.1)",
              fontSize: "12px",
              padding: "8px 12px",
            }}
          />
          <Line
            type="monotone"
            dataKey="balance"
            stroke="#243a2e"
            strokeWidth={1.8}
            dot={{ r: 2, fill: "#243a2e", strokeWidth: 0 }}
            activeDot={{ r: 4.5, fill: "#1b4332", stroke: "#d8f3dc", strokeWidth: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
