import { FiDownload } from 'react-icons/fi';
import resume from './resume.json';
import pdfUrl from './Antony_Prabu_Resume.pdf?url';
import wordUrl from './Antony_Prabu_Resume.docx?url';
import './Resume.css';

const [location, phone, email] = resume.contact;

export default function Resume() {
  return (
    <article className="antony-cv">
      <header>
        <img src="/Antony.jpg" alt={resume.name} />
        <div>
          <h1>{resume.name}</h1>
          <p>{resume.title}</p>
          <div className="cv-contact">
            <span>{location}</span>
            <a href={'tel:' + phone.replace(/\s/g, '')}>{phone}</a>
            <a href={'mailto:' + email}>{email}</a>
          </div>
        </div>
        <div className="cv-downloads">
          <a href={pdfUrl} download="Antony_Prabu_Resume.pdf">
            <FiDownload aria-hidden="true" /> Export PDF
          </a>
          <a href={wordUrl} download="Antony_Prabu_Resume.docx">
            <FiDownload aria-hidden="true" /> Export Word
          </a>
        </div>
      </header>
      <div className="cv-body">
        <p>{resume.summary}</p>
        <div className="cv-columns">
          <aside>
            <h2>Technical skills</h2>
            {resume.skills.map(([label, items]) => (
              <div key={label}>
                <h3>{label}</h3>
                <p>{items}</p>
              </div>
            ))}
            <h2>Education</h2>
            <p>{resume.school}</p>
            {resume.degrees.split('|').map(degree => <p key={degree}>{degree.trim()}</p>)}
            <h2>Profiles</h2>
            <div className="cv-contact">
              <a href="https://www.linkedin.com/in/antony-prabu-v-45618b219">LinkedIn</a>
              <a href="https://github.com/successprabu">GitHub</a>
            </div>
          </aside>
          <section>
            <h2>Professional experience</h2>
            {resume.jobs.map(job => (
              <section className="cv-job" key={job.company}>
                <strong>{job.dates}</strong>
                <h3>{job.company}</h3>
                <p className="cv-role">{job.role}</p>
                {job.projects.map(project => (
                  <div key={project.title || job.company}>
                    {project.title && <h4>{project.title}</h4>}
                    <p>{project.details}</p>
                  </div>
                ))}
              </section>
            ))}
          </section>
        </div>
      </div>
    </article>
  );
}
