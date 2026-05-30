"use client";

import { Patient } from "@/types/patient";

const STORAGE_KEY = "patient_billing_records";

export function getPatients(): Patient[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error parsing patient data:", error);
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
  try {
    const patients = getPatients();
    patients.unshift(patient);
    savePatients(patients);
  } catch (error) {
    console.error("Error adding patient:", error);
  }
}

export function updatePatient(updatedPatient: Patient): void {
  try {
    const patients = getPatients();
    const index = patients.findIndex((p) => p.id === updatedPatient.id);
    if (index !== -1) {
      patients[index] = updatedPatient;
      savePatients(patients);
    }
  } catch (error) {
    console.error("Error updating patient:", error);
  }
}

export function deletePatient(id: string): void {
  try {
    const patients = getPatients();
    const filtered = patients.filter((p) => p.id !== id);
    savePatients(filtered);
  } catch (error) {
    console.error("Error deleting patient:", error);
  }
}

export function getPatientById(id: string): Patient | undefined {
  try {
    return getPatients().find((p) => p.id === id);
  } catch (error) {
    console.error("Error getting patient by id:", error);
    return undefined;
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 11);
}
