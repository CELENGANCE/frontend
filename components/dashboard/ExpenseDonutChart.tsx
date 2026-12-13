"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export interface ExpenseSlice {
  name: string;
  percentage: number;
  amount: number;
  color: string;
}

interface ExpenseDonutChartProps {
  data: ExpenseSlice[];
  totalLabel: string;
}

function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export default function ExpenseDonutChart({
  data,
  totalLabel,
}: ExpenseDonutChartProps) {
  return (
    <div className="relative flex h-[210px] w-[210px] shrink-0 items-center justify-center">
      {/* Ambient Soft Coral/Pink Glowing Halo Matching Reference Design */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,1) 48%, rgba(251,111,146,0.55) 60%, rgba(255,143,171,0.38) 69%, rgba(255,229,236,0) 79%)",
          filter: "blur(5px)",
        }}
      />

      {/* Interactive Recharts Donut Ring */}
      <div className="relative z-10 h-full w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="percentage"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={82}
              paddingAngle={1.5}
              stroke="none"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                  fillOpacity={0.86}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(_value, _name, item) => {
                const payload = item?.payload as ExpenseSlice | undefined;
                if (!payload) return ["", ""];
                return [
                  `${formatRupiah(payload.amount)} (${payload.percentage}%)`,
                  payload.name,
                ];
              }}
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #ffe4ec",
                borderRadius: "14px",
                boxShadow: "0 10px 28px rgba(251,111,146,0.16)",
                fontSize: "12px",
                padding: "8px 12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Crisp White Inner Center Circle with Total Expenses */}
      <div className="pointer-events-none absolute z-20 flex h-[122px] w-[122px] flex-col items-center justify-center rounded-full bg-white text-center shadow-[0_0_24px_rgba(255,255,255,0.95)]">
        <span className="text-[14.5px] font-extrabold tracking-tight text-[#0f2419]">
          {totalLabel}
        </span>
        <span className="mt-0.5 text-[10.5px] font-medium text-[#708077]">
          Total Expenses
        </span>
      </div>
    </div>
  );
}
