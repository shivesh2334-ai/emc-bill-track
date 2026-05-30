"use client";

import { useState, useEffect, useCallback } from "react";
import { Patient } from "@/types/patient";
import { getPatients, updatePatient, deletePatient } from "@/lib/patientStorage";
import PatientForm from "@/components/PatientForm";
import PatientTable from "@/components/PatientTable";
import DashboardStats from "@/components/DashboardStats";
import { Plus, Hospital, Download, Trash2, AlertTriangle } from "lucide-react";

export default function Home() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | undefined>(undefined);
  const [isClient, setIsClient] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const loadPatients = useCallback(() => {
    setPatients(getPatients());
  }, []);

  useEffect(() => {
    setIsClient(true);
    loadPatients();
  }, [loadPatients]);

  const handleAddNew = () => {
    setEditingPatient(undefined);
    setShowForm(true);
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleSave = () => {
    setShowForm(false);
    setEditingPatient(undefined);
    loadPatients();
  };

  const handleDelete = (id: string) => {
    setShowDeleteConfirm(id);
  };

  const confirmDelete = () => {
    if (showDeleteConfirm) {
      deletePatient(showDeleteConfirm);
      loadPatients();
      setShowDeleteConfirm(null);
    }
  };

  const handleToggleSettled = (patient: Patient) => {
    const updated = { ...patient, isSettled: !patient.isSettled };
    updatePatient(updated);
    loadPatients();
  };

  const handleExportCSV = () => {
    if (patients.length === 0) return;
    const headers = [
      "IP No", "Name", "Age", "Sex", "Date of Admission", "Pay Type",
      "Procedure", "Referred By", "Total Bill", "Final Payout", "Payout %",
      "Date of Payout", "Settled"
    ];
    const rows = patients.map((p) => [
      escapeCSV(p.ipNo),
      escapeCSV(p.name),
      p.age,
      p.sex,
      p.dateOfAdmission,
      p.payType,
      escapeCSV(p.procedure),
      escapeCSV(p.referredBy || ""),
      p.totalBill,
      p.finalPayout,
      p.payoutPercentage,
      p.dateOfPayout,
      p.isSettled ? "Yes" : "No"
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `patient_billing_records_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const escapeCSV = (value: string): string => {
    if (value.includes(",") || value.includes('"') || value.includes("\n")) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  const handleClearAll = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("patient_billing_records");
      loadPatients();
    }
    setShowClearConfirm(false);
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <Hospital className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Patient Billing Manager</h1>
                <p className="text-xs text-gray-500">Track patient records, bills & payouts</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {patients.length > 0 && (
                <>
                  <button
                    onClick={handleExportCSV}
                    className="hidden sm:flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export CSV
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    className="hidden sm:flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All
                  </button>
                </>
              )}
              <button
                onClick={handleAddNew}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Patient</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Dashboard Stats */}
        <DashboardStats patients={patients} />

        {/* Patient Table */}
        <PatientTable
          patients={patients}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleSettled={handleToggleSettled}
        />
      </main>

      {/* Patient Form Modal */}
      {showForm && (
        <PatientForm
          patient={editingPatient}
          onClose={() => {
            setShowForm(false);
            setEditingPatient(undefined);
          }}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-2 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Delete Record?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete this patient record? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-2 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Clear All Records?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              This will permanently delete all {patients.length} patient records. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleClearAll}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition-colors cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
