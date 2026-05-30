"use client";

import { useState, useEffect } from "react";
import { Patient, PayType, SexType } from "@/types/patient";
import { addPatient, updatePatient, generateId } from "@/lib/patientStorage";
import { X, Save, UserPlus, Edit } from "lucide-react";

interface PatientFormProps {
  patient?: Patient;
  onClose: () => void;
  onSave: () => void;
}

export default function PatientForm({ patient, onClose, onSave }: PatientFormProps) {
  const isEditing = !!patient;

  const [formData, setFormData] = useState({
    ipNo: "",
    name: "",
    age: "",
    sex: "Male" as SexType,
    dateOfAdmission: "",
    payType: "Cash" as PayType,
    procedure: "",
    referredBy: "",
    totalBill: "",
    finalPayout: "",
    dateOfPayout: "",
    isSettled: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (patient) {
      setFormData({
        ipNo: patient.ipNo,
        name: patient.name,
        age: patient.age.toString(),
        sex: patient.sex,
        dateOfAdmission: patient.dateOfAdmission,
        payType: patient.payType,
        procedure: patient.procedure,
        referredBy: patient.referredBy,
        totalBill: patient.totalBill.toString(),
        finalPayout: patient.finalPayout.toString(),
        dateOfPayout: patient.dateOfPayout,
        isSettled: patient.isSettled,
      });
    }
  }, [patient]);

  const calculatePayoutPercentage = (total: number, payout: number): number => {
    if (total === 0) return 0;
    return Math.round((payout / total) * 100 * 100) / 100;
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.ipNo.trim()) newErrors.ipNo = "IP Number is required";
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.age || parseInt(formData.age) <= 0) newErrors.age = "Valid age is required";
    if (!formData.dateOfAdmission) newErrors.dateOfAdmission = "Date of admission is required";
    if (!formData.procedure.trim()) newErrors.procedure = "Procedure is required";
    
    const totalBillNum = parseFloat(formData.totalBill);
    const finalPayoutNum = parseFloat(formData.finalPayout);
    
    if (!formData.totalBill || isNaN(totalBillNum) || totalBillNum <= 0) {
      newErrors.totalBill = "Valid total bill amount is required";
    }
    if (!formData.finalPayout || isNaN(finalPayoutNum) || finalPayoutNum < 0) {
      newErrors.finalPayout = "Valid final payout amount is required";
    }
    if (!isNaN(totalBillNum) && !isNaN(finalPayoutNum) && finalPayoutNum > totalBillNum) {
      newErrors.finalPayout = "Payout cannot exceed total bill";
    }
    if (!formData.dateOfPayout) newErrors.dateOfPayout = "Date of payout is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const totalBill = parseFloat(formData.totalBill);
    const finalPayout = parseFloat(formData.finalPayout);
    const payoutPercentage = calculatePayoutPercentage(totalBill, finalPayout);

    const patientData: Patient = {
      id: patient?.id || generateId(),
      ipNo: formData.ipNo,
      name: formData.name,
      age: parseInt(formData.age),
      sex: formData.sex,
      dateOfAdmission: formData.dateOfAdmission,
      payType: formData.payType,
      procedure: formData.procedure,
      referredBy: formData.referredBy,
      totalBill,
      finalPayout,
      payoutPercentage,
      dateOfPayout: formData.dateOfPayout,
      isSettled: formData.isSettled,
      createdAt: patient?.createdAt || new Date().toISOString(),
    };

    if (isEditing) {
      updatePatient(patientData);
    } else {
      addPatient(patientData);
    }

    onSave();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  if (!isClient) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            {isEditing ? <Edit className="w-6 h-6 text-blue-600" /> : <UserPlus className="w-6 h-6 text-emerald-600" />}
            <h2 className="text-xl font-bold text-gray-800">
              {isEditing ? "Edit Patient Record" : "Add New Patient"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                IP Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="ipNo"
                value={formData.ipNo}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.ipNo ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
                placeholder="e.g., IP-2024-001"
              />
              {errors.ipNo && <p className="text-xs text-red-500 mt-1">{errors.ipNo}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.name ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
                placeholder="Full name"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Age <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="0"
                max="150"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.age ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
                placeholder="Years"
              />
              {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Sex <span className="text-red-500">*</span>
              </label>
              <select
                name="sex"
                value={formData.sex}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Date of Admission <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="dateOfAdmission"
                value={formData.dateOfAdmission}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.dateOfAdmission ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
              />
              {errors.dateOfAdmission && <p className="text-xs text-red-500 mt-1">{errors.dateOfAdmission}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Pay Type <span className="text-red-500">*</span>
              </label>
              <select
                name="payType"
                value={formData.payType}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              >
                <option value="Cash">Cash</option>
                <option value="TPA">TPA</option>
                <option value="CGHS">CGHS</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Procedure <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="procedure"
                value={formData.procedure}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.procedure ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
                placeholder="e.g., Laparoscopic Cholecystectomy"
              />
              {errors.procedure && <p className="text-xs text-red-500 mt-1">{errors.procedure}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Referred By
              </label>
              <input
                type="text"
                name="referredBy"
                value={formData.referredBy}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-200 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                placeholder="Doctor / Hospital name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Total Bill (Rs) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="totalBill"
                value={formData.totalBill}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.totalBill ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
                placeholder="0.00"
              />
              {errors.totalBill && <p className="text-xs text-red-500 mt-1">{errors.totalBill}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Final Payout (Rs) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="finalPayout"
                value={formData.finalPayout}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.finalPayout ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
                placeholder="0.00"
              />
              {errors.finalPayout && <p className="text-xs text-red-500 mt-1">{errors.finalPayout}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Payout %
              </label>
              <div className="w-full px-4 py-2.5 border border-gray-200 bg-gray-100 rounded-xl text-sm text-gray-600 font-medium">
                {formData.totalBill && formData.finalPayout
                  ? `${calculatePayoutPercentage(parseFloat(formData.totalBill) || 0, parseFloat(formData.finalPayout) || 0)}%`
                  : "0%"}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Date of Payout <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="dateOfPayout"
                value={formData.dateOfPayout}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                  errors.dateOfPayout ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50 focus:bg-white"
                }`}
              />
              {errors.dateOfPayout && <p className="text-xs text-red-500 mt-1">{errors.dateOfPayout}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              name="isSettled"
              id="isSettled"
              checked={formData.isSettled}
              onChange={handleChange}
              className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
            />
            <label htmlFor="isSettled" className="text-sm font-medium text-gray-700 cursor-pointer select-none">
              Mark as Settled
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isEditing ? "Update Record" : "Save Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
