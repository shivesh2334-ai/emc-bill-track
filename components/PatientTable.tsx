"use client";

import { useState } from "react";
import { Patient } from "@/types/patient";
import { Edit2, Trash2, CheckCircle, XCircle, Search, ArrowUpDown, FileText } from "lucide-react";

interface PatientTableProps {
  patients: Patient[];
  onEdit: (patient: Patient) => void;
  onDelete: (id: string) => void;
  onToggleSettled: (patient: Patient) => void;
}

type SortKey = keyof Patient;
type SortOrder = "asc" | "desc";

export default function PatientTable({ patients, onEdit, onDelete, onToggleSettled }: PatientTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("dateOfAdmission");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [filterPayType, setFilterPayType] = useState<string>("All");
  const [filterSettled, setFilterSettled] = useState<string>("All");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const filteredPatients = patients
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.ipNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.procedure.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.referredBy?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      const matchesPayType = filterPayType === "All" || p.payType === filterPayType;
      const matchesSettled =
        filterSettled === "All" ||
        (filterSettled === "Settled" && p.isSettled) ||
        (filterSettled === "Pending" && !p.isSettled);
      return matchesSearch && matchesPayType && matchesSettled;
    })
    .sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }
      if (typeof aVal === "boolean" && typeof bVal === "boolean") {
        if (aVal === bVal) return 0;
        return sortOrder === "asc" ? (aVal ? 1 : -1) : (aVal ? -1 : 1);
      }
      return 0;
    });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatCurrency = (amount: number) => {
    return `Rs ${amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const SortableHeader = ({ label, sortKeyValue }: { label: string; sortKeyValue: SortKey }) => (
    <th
      onClick={() => handleSort(sortKeyValue)}
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none"
    >
      <div className="flex items-center gap-1">
        {label}
        <ArrowUpDown className="w-3 h-3" />
      </div>
    </th>
  );

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, IP no, procedure, referred by..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterPayType}
            onChange={(e) => setFilterPayType(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Pay Types</option>
            <option value="Cash">Cash</option>
            <option value="TPA">TPA</option>
            <option value="CGHS">CGHS</option>
          </select>
          <select
            value={filterSettled}
            onChange={(e) => setFilterSettled(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="All">All Status</option>
            <option value="Settled">Settled</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <FileText className="w-4 h-4" />
        <span>Showing <strong className="text-gray-700">{filteredPatients.length}</strong> of <strong className="text-gray-700">{patients.length}</strong> records</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <SortableHeader label="IP No" sortKeyValue="ipNo" />
                <SortableHeader label="Name" sortKeyValue="name" />
                <SortableHeader label="Age/Sex" sortKeyValue="age" />
                <SortableHeader label="Admission" sortKeyValue="dateOfAdmission" />
                <SortableHeader label="Pay Type" sortKeyValue="payType" />
                <SortableHeader label="Procedure" sortKeyValue="procedure" />
                <SortableHeader label="Referred By" sortKeyValue="referredBy" />
                <SortableHeader label="Total Bill" sortKeyValue="totalBill" />
                <SortableHeader label="Final Payout" sortKeyValue="finalPayout" />
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Payout %</th>
                <SortableHeader label="Payout Date" sortKeyValue="dateOfPayout" />
                <SortableHeader label="Status" sortKeyValue="isSettled" />
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-4 py-12 text-center text-gray-400">
                    <FileText className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm font-medium">No records found</p>
                    <p className="text-xs mt-1">Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className={`hover:bg-gray-50 transition-colors ${patient.isSettled ? "bg-emerald-50/30" : ""}`}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{patient.ipNo}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">{patient.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{patient.age} / {patient.sex}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(patient.dateOfAdmission)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          patient.payType === "Cash"
                            ? "bg-sky-100 text-sky-700"
                            : patient.payType === "TPA"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-indigo-100 text-indigo-700"
                        }`}
                      >
                        {patient.payType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate" title={patient.procedure}>
                      {patient.procedure}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[120px] truncate" title={patient.referredBy || ""}>
                      {patient.referredBy || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-800">{formatCurrency(patient.totalBill)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-emerald-700">{formatCurrency(patient.finalPayout)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-bold bg-violet-100 text-violet-700">
                        {patient.payoutPercentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(patient.dateOfPayout)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onToggleSettled(patient)}
                        className="cursor-pointer"
                        title={patient.isSettled ? "Mark as Pending" : "Mark as Settled"}
                      >
                        {patient.isSettled ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                            <CheckCircle className="w-3 h-3" /> Settled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            <XCircle className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEdit(patient)}
                          className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => onDelete(patient.id)}
                          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
