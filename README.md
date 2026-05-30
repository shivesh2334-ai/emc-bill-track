# Patient Billing Manager

A modern, responsive web application for managing patient billing records. Built with Next.js, React, TypeScript, and Tailwind CSS. Deployed on Vercel.

## Features

- **Patient Records**: Store and manage patient details including IP number, name, age, sex, date of admission, pay type, procedure, and referral info
- **Billing Management**: Track total bill amount, final payout, and automatically calculate payout percentage
- **Pay Types**: Support for Cash, TPA (Third Party Administrator), and CGHS (Central Government Health Scheme)
- **Settlement Tracking**: Mark records as settled or pending with visual indicators
- **Dashboard Stats**: Real-time statistics showing total patients, bill amounts, payout amounts, settlement status, and pay type distribution
- **Search & Filter**: Search by name, IP number, procedure, or referred by; filter by pay type and settlement status
- **Sorting**: Click any column header to sort ascending/descending
- **Export to CSV**: Download all records as a CSV file
- **Data Persistence**: All data stored in browser localStorage
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Deployment**: Vercel (Static Export)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Local Development

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/patient-billing-manager.git
cd patient-billing-manager

# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

### Build for Production

```bash
npm run build
```

This generates a static export in the `dist/` folder, ready for Vercel deployment.

## Deploy to Vercel

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Option 2: GitHub Integration (Recommended)

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) and click "Add New Project"
3. Import your GitHub repository
4. Vercel will auto-detect Next.js settings
5. Click **Deploy**

The app will be live at `https://your-project.vercel.app`

## Data Fields

| Field | Description |
|-------|-------------|
| IP Number | Unique inpatient identification number |
| Name | Patient full name |
| Age | Patient age in years |
| Sex | Male / Female / Other |
| Date of Admission | Admission date |
| Pay Type | Cash / TPA / CGHS |
| Procedure | Medical procedure performed |
| Referred By | Referring doctor or hospital |
| Total Bill | Total bill amount (Rs) |
| Final Payout | Actual payout received (Rs) |
| Payout % | Auto-calculated: (Payout / Total Bill) x 100 |
| Date of Payout | Date when payout was received |
| Settled | Toggle status: Settled / Pending |

## License

MIT
