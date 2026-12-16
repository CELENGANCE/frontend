"use client";

import { useEffect, useState } from "react";

const termsSections = [
  {
    title: "Scope of Services",
    body:
      "Celengance is a personal finance management application designed to help users track income and expenses, scan shopping receipts using OCR, manage savings goals, and access financial health analysis and AI-assisted financial planning.",
  },
  {
    title: "Account & User Responsibilities",
    body:
      "Users must register with accurate information and maintain the confidentiality of their passwords. Users are responsible for the accuracy of their transactions, income, expenses, and savings goals, as this information affects financial health scores and AI-generated analysis.",
  },
  {
    title: "Financial Analysis & AI Recommendations",
    body:
      "AI Insights, Financial Health Scores, financial goal settings, and the AI consultation assistant provide guidance on cash flow management, spending evaluation, and financial and investment strategies based on user profiles and goals.\n\nAI-generated results are intended for informational and consideration purposes and do not guarantee outcomes. All financial and investment decisions remain the sole responsibility and choice of the user.",
  },
  {
    title: "Privacy & Data Protection",
    body:
      "Account information, including names and email addresses, transaction records, receipt images, and financial behavior profiles, is collected and processed by the system and AI technology to operate application features and generate personalized recommendations.\n\nUsers' financial data is protected using encryption standards and is never sold or shared with third parties except where necessary for technical processing.\n\nUsers have the right to access, update, export, or permanently delete their transaction records and account information through the profile settings menu.",
  },
  {
    title: "Prohibited Use",
    body:
      "Users must not use the application for unlawful activities, upload illegal or harmful images or text through OCR or AI chatbot features, or attempt to hack, automatically extract data from, or reverse engineer the Celengance system.",
  },
  {
    title: "Changes to Services & Terms",
    body:
      "Celengance may update its features and these terms to improve service quality and security. Important changes will be communicated through in-app notifications.",
  },
];

const agreement =
  "By creating an account, you confirm that you have read and agree to Celengance's Terms and Conditions and Privacy Policy.";

export default function TermsAndConditions() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <>
      <section className="border-t border-slate-100 pt-8">
        <h2 className="text-lg font-bold text-[#0d2b1d]">Information</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Pelajari ketentuan penggunaan Celengance.
        </p>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mt-4 flex w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-left transition hover:border-[#c9d3cc] hover:bg-[#f8faf8]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8efeb] text-lg text-[#1b4332]" aria-hidden="true">
            §
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-[#173c2b]">
              Terms &amp; Conditions
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Read the Celengance terms of use
            </span>
          </span>
          <span className="text-xl text-slate-400" aria-hidden="true">›</span>
        </button>
      </section>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="terms-dialog-title"
            className="flex max-h-[85vh] w-full max-w-[600px] flex-col overflow-hidden rounded-[26px] bg-white shadow-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
              <div>
                <h2 id="terms-dialog-title" className="text-xl font-bold text-[#1b4332]">
                  Terms &amp; Privacy
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Please review our terms and privacy policy.
                </p>
              </div>
              <button
                type="button"
                autoFocus
                aria-label="Close terms and conditions"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100"
              >
                ×
              </button>
            </header>

            <div className="overflow-y-auto px-6 py-5">
              <ol className="space-y-6">
                {termsSections.map((section, index) => (
                  <li key={section.title} className="flex gap-4">
                    <span className="pt-0.5 text-xs font-bold text-[#2d6a4f]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold leading-relaxed text-slate-900">
                        {section.title}
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {section.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 rounded-xl bg-[#e8efeb]/70 p-4 text-sm leading-relaxed text-[#1b4332]">
                {agreement}
              </p>
            </div>

            <footer className="border-t border-slate-100 p-5">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full rounded-xl bg-[#1b4332] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#143326]"
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
