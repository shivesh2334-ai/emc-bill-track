export interface Patient {
  id: string;
  ipNo: string;
  name: string;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  dateOfAdmission: string;
  payType: 'Cash' | 'TPA' | 'CGHS';
  procedure: string;
  referredBy: string;
  totalBill: number;
  finalPayout: number;
  payoutPercentage: number;
  dateOfPayout: string;
  isSettled: boolean;
  createdAt: string;
}

export type PayType = 'Cash' | 'TPA' | 'CGHS';
export type SexType = 'Male' | 'Female' | 'Other';
