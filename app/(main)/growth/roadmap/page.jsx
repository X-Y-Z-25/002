"use client";
import React, { useState } from "react";
import { industries } from "@/data/industries";
// Optionally: npm install react-markdown if you want markdown fallback

export default function RoadmapPage() {
  const [selectedDomain, setSelectedDomain] = useState("");
  const [selectedSubdomain, setSelectedSubdomain] = useState("");
  const [months, setMonths] = useState(1);
  const [roadmap, setRoadmap] = useState(null);
  // Parsed steps and certificates
  const [parsedSteps, setParsedSteps] = useState([]);
  const [certificates, setCertificates] = useState({ free: null, paid: null });
  
  // Use industries array for domain and subdomain names
  const domains = industries;
  const selectedIndustry = industries.find(ind => ind.id === selectedDomain);
  const subdomains = selectedIndustry ? selectedIndustry.subIndustries : [];

  // Gemini API integration via /api/ai-chat
  const [loading, setLoading] = useState(false);
  // Parse markdown roadmap into steps and certificates
  function parseRoadmapMarkdown(md) {
    // Enhanced parser: split by headings, look for steps and certificate sections, and parse numbered lists with explanations
    const lines = md.split('\n');
    const steps = [];
    let currentStep = null;
    let inCertificates = false;
    let certs = { free: null, paid: null };
    let lastBullet = null;
    lines.forEach(line => {
      if (/^#+\s*(Step|Week|Month)/i.test(line)) {
        if (currentStep) steps.push(currentStep);
        currentStep = { title: line.replace(/^#+\s*/, ''), bullets: [] };
        inCertificates = false;
      } else if (/^#+\s*Certificate/i.test(line)) {
        if (currentStep) steps.push(currentStep);
        currentStep = null;
        inCertificates = true;
      } else if (inCertificates && /free/i.test(line)) {
        certs.free = line.replace(/^-\s*/,'');
      } else if (inCertificates && /paid/i.test(line)) {
        certs.paid = line.replace(/^-\s*/,'');
      } else if (currentStep && /^\d+\.\s+/.test(line)) {
        // Numbered bullet
        const text = line.replace(/^\d+\.\s+/, '');
        lastBullet = { point: text, explanation: null };
        currentStep.bullets.push(lastBullet);
      } else if (currentStep && (/^\s*\(([^)]+)\)/.test(line) || /^\s*-\s+/.test(line))) {
        // Explanation line (either in parentheses or as a sub-point)
        if (lastBullet) {
          // Remove leading dash or parentheses
          let expl = line.trim().replace(/^[-\s]+/, '').replace(/^\(([^)]+)\)/, '$1').trim();
          lastBullet.explanation = expl;
        }
      }
    });
    if (currentStep) steps.push(currentStep);
    return { steps, certs };
  }

  const handleGenerate = async () => {
    setLoading(true);
    setRoadmap(null);
    setParsedSteps([]);
    setCertificates({ free: null, paid: null });
    const domainName = selectedIndustry?.name || selectedDomain;
    const prompt = `You are generating a learning roadmap for a roadmap generator (not for a chat bot). For the subdomain '${selectedSubdomain}' in the domain '${domainName}' over ${months} month(s):

- Group the roadmap by month. For each month, break it down into week-wise steps (e.g., 'Month 1', then 'Week 1', 'Week 2', etc.).
- For each week, provide a numbered list of skills/topics (do NOT use '*' or '-' for bullets, use numbers only).
- For each point, provide a one-line explanation right below it (as a sub-point or in parentheses).
- For each week, estimate the number of study hours required.
- Highlight the week and month in each step (e.g., 'Month 1 - Week 2').
- At the end, provide:
  - One free certificate course (with platform name and link)
  - One paid certificate course (with platform name and link)
  - At least two high-quality, free YouTube video references (with title and link)
  - Any other useful free resources (with links)
- Add a 'References' section at the end for YouTube channels and other resources.
- Also, summarize the key skills, tools, and concepts to master for this subdomain in a separate section.
- Format the output in markdown with clear sections and headings. Use a visually clear, vertical step-by-step structure like roadmap.sh.
- Do not include any introductory or closing remarks, just the roadmap and resource recommendations.`;
    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: prompt, roadmapOnly: true }),
      });
      const data = await res.json();
      let answer = '';
      if (data?.messages?.length) {
        const last = data.messages[data.messages.length - 1];
        answer = last.answer;
      } else if (data?.answer) {
        answer = data.answer;
      }
      setRoadmap(answer);
      if (answer) {
        const { steps, certs } = parseRoadmapMarkdown(answer);
        setParsedSteps(steps);
        setCertificates(certs);
      }
    } catch (e) {
      setRoadmap("Error generating roadmap. Please try again.");
    }
    setLoading(false);
  };

  // Enhanced Roadmap Stepper with better alignment, arrows, and week/month highlight
  function RoadmapStepper({ steps }) {
    return (
      <div className="flex flex-col items-center w-full">
        {steps.map((step, idx) => {
          // Remove 'Step', 'Start', and trim
          let cleanTitle = step.title.replace(/^(Step|Start)\s*:?\s*/i, '').trim();
          // Highlight 'Week' or 'Month' if present
          const highlightMatch = cleanTitle.match(/^(Week|Month)\s*\d+/i);
          let highlight = '';
          if (highlightMatch) {
            highlight = highlightMatch[0];
            cleanTitle = cleanTitle.replace(highlight, '').trim();
          }
          return (
            <div key={idx} className="flex flex-col items-center w-full group relative">
              <div className="flex items-center w-full">
                <div className="rounded-full bg-gradient-to-br from-blue-500 to-blue-700 w-12 h-12 flex items-center justify-center text-2xl font-bold shadow-lg border-4 border-zinc-900 group-hover:scale-105 transition-transform duration-200">
                  {idx + 1}
                </div>
                <div className="ml-6 flex flex-col">
                  {highlight && (
                    <span className="text-blue-400 font-bold text-lg tracking-wide">{highlight}</span>
                  )}
                  <span className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors duration-200">{cleanTitle}</span>
                </div>
              </div>
              <ol className="ml-20 mt-3 text-gray-300 text-base w-full space-y-2">
                {step.bullets.map((b, i) => (
                  <li key={i} className="mb-1">
                    <span className="font-medium text-white">{b.point}</span>
                    {b.explanation && (
                      <div className="ml-4 text-blue-300 text-sm italic">{b.explanation}</div>
                    )}
                  </li>
                ))}
              </ol>
              {idx < steps.length - 1 && (
                <div className="flex flex-col items-center">
                  <svg width="32" height="32" className="my-2" viewBox="0 0 32 32">
                    <g>
                      <line x1="16" y1="0" x2="16" y2="24" stroke="#2563eb" strokeWidth="4" strokeDasharray="8 8"/>
                      <polygon points="16,32 10,24 22,24" fill="#2563eb" />
                    </g>
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#18181b] text-white flex flex-col items-center p-6">
      <div className="w-full max-w-3xl flex flex-col items-center mx-auto">
        {/* Form Card */}
        <div className="w-full bg-zinc-900 rounded-2xl shadow-2xl p-10 flex flex-col justify-center border border-zinc-800 mb-10">
          <h1 className="text-3xl font-extrabold mb-8 text-center text-blue-400 tracking-tight">AI Roadmap Generator</h1>
          <div className="mb-6">
            <label className="block mb-2 text-gray-300 font-medium">Select Domain</label>
            <select
              className="w-full p-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:ring-2 focus:ring-blue-500"
              value={selectedDomain}
              onChange={e => {
                setSelectedDomain(e.target.value);
                setSelectedSubdomain("");
              }}
            >
              <option value="">-- Select Domain --</option>
              {domains.map(domain => (
                <option key={domain.id} value={domain.id}>{domain.name}</option>
              ))}
            </select>
          </div>
          <div className="mb-6">
            <label className="block mb-2 text-gray-300 font-medium">Select Subdomain</label>
            <select
              className="w-full p-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:ring-2 focus:ring-blue-500"
              value={selectedSubdomain}
              onChange={e => setSelectedSubdomain(e.target.value)}
              disabled={!selectedDomain}
            >
              <option value="">-- Select Subdomain --</option>
              {subdomains.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
          <div className="mb-6">
            <label className="block mb-2 text-gray-300 font-medium">Study Duration (months)</label>
            <input
              type="number"
              min={1}
              max={24}
              className="w-full p-3 rounded-lg bg-zinc-800 text-white border border-zinc-700 focus:ring-2 focus:ring-blue-500"
              value={months}
              onChange={e => setMonths(Number(e.target.value))}
            />
          </div>
          <button
            className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-bold py-3 px-4 rounded-lg mb-4 shadow-lg transition-all duration-200 disabled:opacity-50"
            onClick={handleGenerate}
            disabled={!selectedDomain || !selectedSubdomain || loading}
          >
            {loading ? 'Generating...' : 'Generate Roadmap'}
          </button>
          {loading && (
            <div className="mt-6 bg-zinc-800 p-4 rounded-lg animate-pulse text-center text-blue-300">Generating roadmap...</div>
          )}
        </div>
        {/* Result Card */}
        <div className="w-full bg-zinc-900 rounded-2xl shadow-2xl p-10 flex flex-col border border-zinc-800 min-h-[400px]">
          <h2 className="text-2xl font-bold mb-8 text-center text-blue-300 tracking-tight">Your Roadmap</h2>
          {parsedSteps.length > 0 ? (
            <RoadmapStepper steps={parsedSteps} />
          ) : (
            roadmap && <div className="text-gray-400 text-center mt-10">{roadmap}</div>
          )}
          {(certificates.free || certificates.paid) && (
            <div className="mt-12 w-full max-w-lg mx-auto bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-xl shadow-lg p-6 border border-blue-700">
              <h3 className="text-xl font-bold mb-4 text-blue-400">Certificate Courses & Free Resources</h3>
              {certificates.free && (
                <div className="mb-3 p-3 rounded-lg bg-green-900/60 border border-green-700 text-green-200">
                  <span className="font-semibold">Free:</span> {certificates.free}
                </div>
              )}
              {certificates.paid && (
                <div className="mb-2 p-3 rounded-lg bg-yellow-900/60 border border-yellow-700 text-yellow-200">
                  <span className="font-semibold">Paid:</span> {certificates.paid}
                </div>
              )}
            </div>
          )}
          {/* Additional AI-provided info (YouTube, skills, etc.) can be parsed and rendered here if present */}
        </div>
      </div>
    </div>
  );
} 