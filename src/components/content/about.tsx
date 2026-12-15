import React from 'react';
import { MapPin } from 'lucide-react';
import { portfolioConfig } from '@/config/portfolio';

const AboutContent = () => {
  const { personal } = portfolioConfig;
  const initials = personal.name.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase();
  
  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6 md:p-8">
      <header className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <div
          className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-3xl font-semibold tracking-tight text-white shadow-lg shadow-sky-900/30"
          role="img"
          aria-label={personal.name}
        >
          {initials}
        </div>
        <div className="min-w-0 space-y-1.5">
          <h1 className="text-3xl font-semibold tracking-[-0.02em] [text-wrap:balance]">{personal.name}</h1>
          <p className="text-base font-medium text-primary">{personal.title}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {personal.location}
          </p>
        </div>
      </header>

      <p className="max-w-[65ch] text-[15px] leading-relaxed text-muted-foreground">
        {personal.bio}
      </p>

      <div className="max-w-[65ch] space-y-8 text-[15px] leading-relaxed">
        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">Welcome to HegdeOS</h2>
          <p>
            I'm a passionate developer who believes in the power of technology to solve real-world problems. 
            HegdeOS is more than just a portfolio—it's a reflection of my journey in tech, designed as 
             a professional desktop environment to demonstrate both my technical skills and creative approach to 
            problem-solving.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">What drives me</h2>
          <p>
            My journey in development is driven by three core principles: thoughtful design, clean code, and 
            continuous learning. I specialize in creating intuitive, efficient applications that make a real 
            difference in how people interact with technology.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold tracking-tight">My expertise</h2>
          <p>
            With a strong foundation in full-stack development, I've developed expertise in:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-primary">
            <li>Modern frontend development with React, Next.js, and TypeScript</li>
            <li>Building scalable backend systems using Node.js and Python</li>
            <li>Creating engaging user experiences with thoughtful UI/UX design</li>
            <li>Implementing efficient CI/CD pipelines and DevOps practices</li>
            <li>Cloud services with AWS and other platforms</li>
            <li>Self-hosted solutions and system administration</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default AboutContent;