# Email Unchained SaaS

Email Unchained is a decoupled email automation platform built to separate business logic from core application code. Instead of hardcoding email templates and conditional rules inside your primary application, simply fire generic JSON events to our webhook. The built-in Rules Engine will evaluate the payload, format the HTML, and dispatch the email automatically.

## 🚀 Features

- **Dynamic Templating:** Create HTML templates using Handlebars-style variables (`{{user.name}}`).
- **Rules Engine:** Link generic application events (e.g., `plan_upgraded`) to specific templates.
- **Payload Evaluation:** Define rules using JSON conditions (e.g., `payload.plan == 'pro'`).
- **Database Constraints:** Prevent duplicate spamming by enabling the "Send once per user" config block.
- **AI Copy Assistant:** Generate high-converting email copy instantly using "Nami", a persistent AI chat widget powered by Vercel AI SDK v6 and Gemini 2.5 Flash.
- **Secure Backend:** Completely bypasses public Row Level Security (RLS) constraints using Next.js Server Actions and the Supabase `service_role` key.

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** Supabase (PostgreSQL)
- **Email Dispatch:** Resend API
- **AI Integration:** Vercel AI SDK v6 + Google Gemini
- **Styling:** Tailwind CSS + Lucide Icons

## 🧠 Trigger Engine Design

The core of the platform is the **Rules Engine**, designed for high resiliency and decoupled logic:
1. **Event Reception:** The `/api/events` route accepts a generic POST request containing an `event_name`, a `recipient_email`, and an arbitrary JSON `payload`.
2. **Rule Matching:** The backend queries Supabase for all active rules matching the `event_name`.
3. **Condition Evaluation:** The engine recursively parses the `payload` using dynamic dot-notation (e.g., matching `payload.plan` to the string `"pro"`). If conditions fail, execution halts silently.
4. **Constraint Checking:** The engine queries historical logs. If the rule enforces a `send_once_per_user` constraint, and the recipient has already received this template, the dispatch is blocked.
5. **Hydration & Dispatch:** The matched template is hydrated with the JSON payload variables and securely dispatched via the Resend API, logging the final status (success/error) back to Supabase.

## 💻 How to Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/email-unchained.git
cd email-unchained
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory and add the following keys:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
```

### 4. Database Setup
Run the `supabase-init.sql` script located in the root of the project in your Supabase SQL Editor. This will provision the required tables, RPC functions, and critical `GRANT` privileges for the API roles.

### 5. Start the Development Server
```bash
npm run dev
```
Navigate to `http://localhost:3000` to access the dashboard.
