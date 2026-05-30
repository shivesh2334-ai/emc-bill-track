"use client";

import { Patient } from "@/types/patient";
import { Users, IndianRupee, CheckCircle2, Clock, TrendingUp, CreditCard } from "lucide-react";

interface DashboardStatsProps {
  patients: Patient[];
}

export default function DashboardStats({ patients }: DashboardStatsProps) {
  const totalPatients = patients.length;
  const totalBillAmount = patients.reduce((sum, p) => sum + (p.totalBill || 0), 0);
  const totalPayoutAmount = patients.reduce((sum, p) => sum + (p.finalPayout || 0), 0);
  const settledCount = patients.filter((p) => p.isSettled).length;
  const pendingCount = totalPatients - settledCount;
  
  const avgPayoutPercentage = totalBillAmount > 0
    ? Math.round((totalPayoutAmount / totalBillAmount) * 100 * 100) / 100
    : 0;

  const cashCount = patients.filter((p) => p.payType === "Cash").length;
  const tpaCount = patients.filter((p) => p.payType === "TPA").length;
  const cghsCount = patients.filter((p) => p.payType === "CGHS").length;

  const stats = [
    {
      label: "Total Patients",
      value: totalPatients,
      icon: Users,
      color: "bg-blue-500",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Total Bill Amount",
      value: `Rs ${totalBillAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: IndianRupee,
      color: "bg-amber-500",
      textColor: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      label: "Total Payout",
      value: `Rs ${totalPayoutAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: CreditCard,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      label: "Avg Payout %",
      value: `${avgPayoutPercentage}%`,
      icon: TrendingUp,
      color: "bg-violet-500",
      textColor: "text-violet-600",
      bgColor: "bg-violet-50",
    },
    {
      label: "Settled",
      value: settledCount,
      icon: CheckCircle2,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      label: "Pending",
      value: pendingCount,
      icon: Clock,
      color: "bg-rose-500",
      textColor: "text-rose-600",
      bgColor: "bg-rose-50",
    },
  ];

  const payTypeStats = [
    { label: "Cash", value: cashCount, color: "bg-sky-500" },
    { label: "TPA", value: tpaCount, color: "bg-orange-500" },
    { label: "CGHS", value: cghsCount, color: "bg-indigo-500" },
  ];

  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`${stat.bgColor} p-2 rounded-lg`}>
                <stat.icon className={`w-4 h-4 ${stat.textColor}`} />
              </div>
            </div>
            <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
            <p className="text-lg font-bold text-gray-800 mt-0.5">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Pay Type Distribution */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Pay Type Distribution</h3>
        <div className="flex gap-4 flex-wrap">
          {payTypeStats.map((pt) => (
            <div key={pt.label} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
              <div className={`w-3 h-3 rounded-full ${pt.color}`} />
              <span className="text-sm font-medium text-gray-700">{pt.label}</span>
              <span className="text-sm font-bold text-gray-900">{pt.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
