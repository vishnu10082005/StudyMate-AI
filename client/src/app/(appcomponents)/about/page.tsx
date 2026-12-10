"use client"
import Image from "next/image";
import React from "react";
import { Timeline } from "@/components/ui/timeline";

export default function About() {
  const data = [
    {
      title: "Company's Journey",
      content: (
        <div>
          <p className="text-ink-body text-sm md:text-base font-normal leading-relaxed mb-8">
            StudyMate AI was founded by educators and technologists to simplify how students learn with AI.
            We&apos;ve grown into a calm, focused workspace making education more{" "}
            <span className="text-primary font-semibold">
              accessible and personalized
            </span>.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {["/T1-1.png", "/T1-2.png", "/T1-3.png", "/T1-4.png"].map((src, index) => (
              <div
                key={index}
                className="relative aspect-[560/460] overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_3px_rgba(24,24,27,0.06)] transition-transform duration-200 motion-safe:hover:scale-[1.015] motion-reduce:transition-none"
              >
                <Image
                  src={src}
                  alt={`StudyMate AI feature ${index + 1}`}
                  width={560}
                  height={460}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Purpose and Goals",
      content: (
        <div>
          <p className="text-ink-body text-sm md:text-base font-normal leading-relaxed mb-8">
            StudyMate AI was built to turn scattered study materials into structured understanding, making education{" "}
            <span className="text-primary font-semibold">
              more accessible and personalized
            </span>.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Image
              src="https://assets.aceternity.com/pro/hero-sections.png"
              alt="hero template"
              width={500}
              height={500}
              className="rounded-xl border border-border bg-card object-cover h-24 md:h-44 lg:h-60 w-full shadow-[0_1px_3px_rgba(24,24,27,0.06)] transition-transform duration-200 motion-safe:hover:scale-[1.015] motion-reduce:transition-none"
            />
            <Image
              src="https://assets.aceternity.com/features-section.png"
              alt="feature template"
              width={500}
              height={500}
              className="rounded-xl border border-border bg-card object-cover h-24 md:h-44 lg:h-60 w-full shadow-[0_1px_3px_rgba(24,24,27,0.06)] transition-transform duration-200 motion-safe:hover:scale-[1.015] motion-reduce:transition-none"
            />
            <Image
              src="https://assets.aceternity.com/pro/bento-grids.png"
              alt="bento template"
              width={500}
              height={500}
              className="rounded-xl border border-border bg-card object-cover h-24 md:h-44 lg:h-60 w-full shadow-[0_1px_3px_rgba(24,24,27,0.06)] transition-transform duration-200 motion-safe:hover:scale-[1.015] motion-reduce:transition-none"
            />
            <Image
              src="/T2-4.png"
              alt="cards template"
              width={500}
              height={500}
              className="rounded-xl border border-border bg-card object-cover h-24 md:h-44 lg:h-60 w-full shadow-[0_1px_3px_rgba(24,24,27,0.06)] transition-transform duration-200 motion-safe:hover:scale-[1.015] motion-reduce:transition-none"
            />
          </div>
        </div>
      ),
    },
    {
      title: "Features to Use",
      content: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-card border border-border p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_6px_20px_rgba(24,24,27,0.05)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 mb-4 rounded-lg bg-brand-indigo-subtle border border-brand-indigo-border text-primary flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">AI Mind Maps</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Watch as AI transforms your scattered thoughts into clear, organized mind maps that reveal hidden connections.
              </p>
            </div>
            <div className="text-xs font-medium text-primary bg-brand-indigo-subtle/70 border border-brand-indigo-border rounded-lg px-3 py-2">
              Automatically structures related concepts
            </div>
          </div>

          <div className="rounded-xl bg-card border border-border p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_6px_20px_rgba(24,24,27,0.05)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 mb-4 rounded-lg bg-brand-teal-subtle border border-brand-teal-border text-brand-teal flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Smart Summaries</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Extract key insights from dense material while preserving nuance for faster review.
              </p>
            </div>
            <div className="text-xs font-medium text-brand-teal bg-brand-teal-subtle border border-brand-teal-border rounded-lg px-3 py-2">
              Highlights key takeaways and knowledge gaps
            </div>
          </div>

          <div className="rounded-xl bg-card border border-border p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_6px_20px_rgba(24,24,27,0.05)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 mb-4 rounded-lg bg-brand-teal-subtle border border-brand-teal-border text-brand-teal flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Study Chat</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                A dedicated AI tutor that adapts explanations to your learning pace with persistent context.
              </p>
            </div>
            <div className="text-xs font-medium text-brand-teal bg-brand-teal-subtle border border-brand-teal-border rounded-lg px-3 py-2">
              Rephrases complex topics step by step
            </div>
          </div>

          <div className="rounded-xl bg-card border border-border p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:border-border/80 hover:shadow-[0_6px_20px_rgba(24,24,27,0.05)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none flex flex-col justify-between gap-4">
            <div>
              <div className="w-10 h-10 mb-4 rounded-lg bg-brand-indigo-subtle border border-brand-indigo-border text-primary flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Smart Todo&apos;s</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Organize daily study tasks, track progress across subjects, and plan what to tackle next.
              </p>
            </div>
            <div className="text-xs font-medium text-primary bg-brand-indigo-subtle/70 border border-brand-indigo-border rounded-lg px-3 py-2">
              Keeps daily study priorities organized
            </div>
          </div>
        </div>
      ),
    },
  ];
  return <Timeline data={data} />;
}
