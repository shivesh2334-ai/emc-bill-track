"use client";

import { Patient } from "@/types/patient";

const STORAGE_KEY = "patient_billing_records";

export function getPatients(): Patient[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function savePatients(patients: Patient[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  } catch (error) {
    console.error("Error saving patients:", error);
  }
}

export function addPatient(patient: Patient): void {
  const patients = getPatients();
  patients.unshift(patient);
  savePatients(patients);
}

export function updatePatient(updatedPatient: Patient): void {
  const patients = getPatients();
  const index = patients.findIndex((p) => p.id === updatedPatient.id);
  if (index !== -1) {
    patients[index] = updatedPatient;
    savePatients(patients);
  }
}

export function deletePatient(id: string): void {
  const patients = getPatients();
  const filtered = patients.filter((p) => p.id !== id);
  savePatients(filtered);
}

export function getPatientById(id: string): Patient | undefined {
  return getPatients().find((p) => p.id === id);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}
