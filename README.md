<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>
# MediVault AI 🏥

MediVault AI is a project built to make managing medical records easier. It provides one place where patients can keep their medical reports, prescriptions, X-rays, and other health-related documents instead of searching through different files whenever they need them.

The idea is simple: when a patient visits a doctor again after months or years, their previous medical records should be easier to find and review.

The application also helps patients understand their reports and gives doctors a way to review the patient's available medical history.

## ✨ What Can You Do With MediVault AI?

- **Store Medical Records:** Upload medical reports, prescriptions, X-rays, MRI scans, and other documents in one place.
- **Understand Medical Reports:** Get important details from uploaded reports explained in simpler language.
- **Track Medical History:** View previous reports and follow changes in test results over time.
- **Ask Health-Related Questions:** Use the medical assistant to ask questions about your available records.
- **Doctor Dashboard:** Doctors can access patient information and review their medical records.
- **Clinical Summary:** Generate a summary of previous investigations, medical history, and important findings.
- **Manage Access:** Patients can manage doctor authorization for viewing their records.
- **Book Appointments:** Use the appointment interface to schedule a consultation.
- **Download Reports:** Export clinical summaries as PDF files.

## 🛠️ Technologies Used

- React.js
- TypeScript
- Tailwind CSS
- Node.js
- Express.js
- Google Gemini API
- Vite
- jsPDF
- Lucide React

## ⚙️ How to Run the Project

**Requirements**
- Node.js
- npm
- Google Gemini API key

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
```

**2. Open the project folder**

```bash
cd medivault-ai
```

**3. Install dependencies**

```bash
npm install
```

**4. Set up your API key**

Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key
```

**5. Start the application**

```bash
npm run dev
```

**6. Open in your browser**

```text
http://localhost:3000
```

## 🔭 What's Next?

There is still plenty of room to improve MediVault AI. Some things I would like to work on are:

- Adding a proper database to store patient records permanently.
- Improving login and account security.
- Making medical records accessible across different devices.
- Adding secure document sharing between patients and doctors.
- Improving the comparison of old and new medical reports.
- Adding appointment and medication reminders.
- Making the platform more useful for long-term medical record management.

## ⚠️ Important Note

MediVault AI is intended to help organize medical information and make reports easier to understand. It does not replace a doctor's advice, diagnosis, or treatment. Any findings should be reviewed by a qualified healthcare professional.

## 💡 Why I Built This

Medical reports are often scattered across paper files, PDFs, and different hospital records. Finding an old report at the right time can become difficult.

I wanted to work on a solution where patients could keep their medical history organized and doctors could review previous records more easily.

**MediVault AI – Your Medical History, All in One Place.**

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/8b8c6185-5f1e-46e7-acef-9a9eb04c9385

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
