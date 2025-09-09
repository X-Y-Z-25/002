import React from "react";

export default function TemplateMinimal({ data }) {
  return (
    <div className="w-full max-w-2xl mx-auto bg-gray-950 text-gray-100 p-8 rounded-lg shadow font-sans border border-gray-800">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">{data.name}</h1>
        {data.role && <div className="text-base text-gray-400 font-medium mt-1">{data.role}</div>}
        <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
          {data.contactInfo?.email && <span>{data.contactInfo.email}</span>}
          {data.contactInfo?.mobile && <span>{data.contactInfo.mobile}</span>}
          {data.contactInfo?.linkedin && <span><a href={data.contactInfo.linkedin} className="underline">LinkedIn</a></span>}
          {data.contactInfo?.twitter && <span><a href={data.contactInfo.twitter} className="underline">Twitter</a></span>}
        </div>
      </div>
      {data.summary && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Summary</h3>
          <p className="text-gray-200 leading-relaxed border-l-2 border-gray-700 pl-4">{data.summary}</p>
        </section>
      )}
      {data.skills && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Skills</h3>
          <p className="text-gray-200 border-l-2 border-gray-700 pl-4">{data.skills}</p>
        </section>
      )}
      {data.experience?.length > 0 && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Experience</h3>
          <ul className="space-y-2">
            {data.experience.map((exp, i) => (
              <li key={i} className="border-b border-gray-800 pb-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">{exp.title}</span>
                  <span className="text-xs text-gray-500">{exp.startDate} - {exp.current ? "Present" : exp.endDate}</span>
                </div>
                <div className="text-xs text-gray-400">{exp.organization}</div>
                <div className="text-gray-300 mt-1 whitespace-pre-line text-sm">{exp.description}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.education?.length > 0 && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Education</h3>
          <ul className="space-y-2">
            {data.education.map((edu, i) => (
              <li key={i} className="border-b border-gray-800 pb-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">{edu.title}</span>
                  <span className="text-xs text-gray-500">{edu.startDate} - {edu.current ? "Present" : edu.endDate}</span>
                </div>
                <div className="text-xs text-gray-400">{edu.organization}</div>
                <div className="text-gray-300 mt-1 whitespace-pre-line text-sm">{edu.description}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.projects?.length > 0 && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Projects</h3>
          <ul className="space-y-2">
            {data.projects.map((proj, i) => (
              <li key={i} className="border-b border-gray-800 pb-2">
                <div className="font-bold text-white">{proj.title}</div>
                <div className="text-xs text-gray-400">{proj.organization}</div>
                <div className="text-gray-300 mt-1 whitespace-pre-line text-sm">{proj.description}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.achievements?.length > 0 && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Achievements</h3>
          <ul className="space-y-2">
            {data.achievements.map((ach, i) => (
              <li key={i} className="border-b border-gray-800 pb-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white">{ach.title}</span>
                  <span className="text-xs text-gray-500">{ach.startDate} - {ach.current ? "Present" : ach.endDate}</span>
                </div>
                <div className="text-xs text-gray-400">{ach.organization}</div>
                <div className="text-gray-300 mt-1 whitespace-pre-line text-sm">{ach.description}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.certificates?.length > 0 && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Certifications</h3>
          <ul className="space-y-2">
            {data.certificates.map((cert, i) => (
              <li key={i} className="border-b border-gray-800 pb-2">
                <div className="font-bold text-white">{cert.title}</div>
                <div className="text-xs text-gray-400">{cert.organization}</div>
                <div className="text-gray-300 mt-1 whitespace-pre-line text-sm">{cert.description}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data.languages?.length > 0 && (
        <section className="mb-5">
          <h3 className="text-sm font-semibold text-gray-400 mb-1 uppercase tracking-widest">Languages</h3>
          <ul className="flex flex-wrap gap-2">
            {data.languages.map((lang, i) => (
              <li key={i} className="bg-gray-800 rounded px-3 py-1 text-gray-200 text-xs">
                {lang.title} <span className="text-gray-500">({lang.organization})</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
} 