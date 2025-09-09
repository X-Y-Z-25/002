import React from "react";

export default function TemplateModern({ data }) {
  return (
    <div className="w-full max-w-4xl mx-auto bg-gray-900 text-gray-100 rounded-xl shadow-lg flex overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-1/3 bg-blue-900 p-8 flex flex-col items-center justify-start min-h-full">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-white">{data.name}</h1>
          {data.role && <h2 className="text-base text-blue-200 font-semibold mt-1">{data.role}</h2>}
        </div>
        <div className="space-y-2 text-blue-100 text-sm w-full">
          {data.contactInfo?.email && <div>📧 {data.contactInfo.email}</div>}
          {data.contactInfo?.mobile && <div>📱 {data.contactInfo.mobile}</div>}
          {data.contactInfo?.linkedin && <div>💼 <a href={data.contactInfo.linkedin} className="underline text-blue-200">LinkedIn</a></div>}
          {data.contactInfo?.twitter && <div>🐦 <a href={data.contactInfo.twitter} className="underline text-blue-200">Twitter</a></div>}
        </div>
        {data.languages?.length > 0 && (
          <div className="mt-8 w-full">
            <h3 className="text-blue-300 font-semibold mb-2 text-sm">Languages</h3>
            <ul className="space-y-1">
              {data.languages.map((lang, i) => (
                <li key={i} className="text-blue-100 text-xs">
                  {lang.title} <span className="text-blue-300">({lang.organization})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.certificates?.length > 0 && (
          <div className="mt-8 w-full">
            <h3 className="text-blue-300 font-semibold mb-2 text-sm">Certifications</h3>
            <ul className="space-y-1">
              {data.certificates.map((cert, i) => (
                <li key={i} className="text-blue-100 text-xs">
                  {cert.title} <span className="text-blue-300">({cert.organization})</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
      {/* Main Content */}
      <main className="flex-1 p-10">
        {data.summary && (
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-blue-400 mb-1">Summary</h3>
            <p className="text-gray-200 leading-relaxed">{data.summary}</p>
          </section>
        )}
        {data.skills && (
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-purple-400 mb-1">Skills</h3>
            <p className="text-gray-200">{data.skills}</p>
          </section>
        )}
        {data.experience?.length > 0 && (
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-orange-400 mb-1">Experience</h3>
            <ul className="space-y-3">
              {data.experience.map((exp, i) => (
                <li key={i} className="bg-gray-800 rounded p-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{exp.title}</span>
                    <span className="text-xs text-gray-400">{exp.startDate} - {exp.current ? "Present" : exp.endDate}</span>
                  </div>
                  <div className="text-sm text-blue-200">{exp.organization}</div>
                  <div className="text-gray-300 mt-1 whitespace-pre-line">{exp.description}</div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {data.education?.length > 0 && (
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-indigo-400 mb-1">Education</h3>
            <ul className="space-y-3">
              {data.education.map((edu, i) => (
                <li key={i} className="bg-gray-800 rounded p-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{edu.title}</span>
                    <span className="text-xs text-gray-400">{edu.startDate} - {edu.current ? "Present" : edu.endDate}</span>
                  </div>
                  <div className="text-sm text-blue-200">{edu.organization}</div>
                  <div className="text-gray-300 mt-1 whitespace-pre-line">{edu.description}</div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {data.projects?.length > 0 && (
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-teal-400 mb-1">Projects</h3>
            <ul className="space-y-3">
              {data.projects.map((proj, i) => (
                <li key={i} className="bg-gray-800 rounded p-3">
                  <div className="font-bold text-white">{proj.title}</div>
                  <div className="text-sm text-blue-200">{proj.organization}</div>
                  <div className="text-gray-300 mt-1 whitespace-pre-line">{proj.description}</div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {data.achievements?.length > 0 && (
          <section className="mb-6">
            <h3 className="text-lg font-semibold text-yellow-400 mb-1">Achievements</h3>
            <ul className="space-y-3">
              {data.achievements.map((ach, i) => (
                <li key={i} className="bg-gray-800 rounded p-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white">{ach.title}</span>
                    <span className="text-xs text-gray-400">{ach.startDate} - {ach.current ? "Present" : ach.endDate}</span>
                  </div>
                  <div className="text-sm text-yellow-200">{ach.organization}</div>
                  <div className="text-gray-300 mt-1 whitespace-pre-line">{ach.description}</div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
} 