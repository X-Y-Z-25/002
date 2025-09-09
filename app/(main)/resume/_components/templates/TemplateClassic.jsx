import React from "react";

export default function TemplateClassic({ data }) {
  // data: { name, role, contactInfo, summary, skills, experience, education, projects, achievements, certificates, languages }
  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-900 text-gray-100 p-10 rounded-xl shadow-lg font-sans">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-white">{data.name}</h1>
        {data.role && <h2 className="text-lg text-blue-300 font-semibold mt-1">{data.role}</h2>}
        <div className="flex flex-wrap justify-center gap-4 mt-2 text-sm text-gray-400">
          {data.contactInfo?.email && <span>📧 {data.contactInfo.email}</span>}
          {data.contactInfo?.mobile && <span>📱 {data.contactInfo.mobile}</span>}
          {data.contactInfo?.linkedin && <span>💼 <a href={data.contactInfo.linkedin} className="underline text-blue-400">LinkedIn</a></span>}
          {data.contactInfo?.twitter && <span>🐦 <a href={data.contactInfo.twitter} className="underline text-blue-400">Twitter</a></span>}
          {data.contactInfo?.github && <span>👨‍💻 <a href={data.contactInfo.github} className="underline text-blue-400">GitHub</a></span>}
        </div>
      </div>
      {data.summary && (
        <section className="mb-6">
          <h3 className="text-xl font-semibold text-blue-300 mb-1">Professional Summary</h3>
          <p className="text-gray-200 leading-relaxed">{data.summary}</p>
        </section>
      )}
      {data.skills && (
        <section className="mb-6">
          <h3 className="text-xl font-semibold text-purple-300 mb-1">Skills</h3>
          <p className="text-gray-200">{data.skills}</p>
        </section>
      )}
      {data.experience?.length > 0 && (
        <section className="mb-6">
          <h3 className="text-xl font-semibold text-orange-300 mb-1">Work Experience</h3>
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
          <h3 className="text-xl font-semibold text-indigo-300 mb-1">Education</h3>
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
          <h3 className="text-xl font-semibold text-teal-300 mb-1">Projects</h3>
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
          <h3 className="text-xl font-semibold text-yellow-300 mb-1">Achievements & Awards</h3>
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
      {data.certificates?.length > 0 && (
        <section className="mb-6">
          <h3 className="text-xl font-semibold text-pink-300 mb-1">Certifications</h3>
          <ul className="space-y-3">
            {data.certificates.map((cert, i) => (
              <li key={i} className="bg-gray-800 rounded p-3">
                <div className="font-bold text-white">{cert.title}</div>
                <div className="text-sm text-pink-200">{cert.organization}</div>
                <div className="text-gray-300 mt-1 whitespace-pre-line">{cert.description}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.languages?.length > 0 && (
        <section className="mb-6">
          <h3 className="text-xl font-semibold text-cyan-300 mb-1">Languages</h3>
          <ul className="flex flex-wrap gap-3">
            {data.languages.map((lang, i) => (
              <li key={i} className="bg-gray-800 rounded px-4 py-2 text-cyan-200 font-semibold">
                {lang.title} <span className="text-xs text-gray-400">({lang.organization})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
} 