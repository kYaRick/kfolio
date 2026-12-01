import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { LANGS } from './lib/site';
import { YEAR_MONTH } from './lib/dates';

const cv = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/cv' }),
  schema: ({ image }) => z.object({
    lang: z.enum(LANGS),
    name: z.string(),
    title: z.string(),
    badge: z.string().optional(),
    avatar: image(),
    sessionHost: z.string().default('kyarick@hypervisor'),
    status: z.string().default('200 OK - Autonomous'),
    motto: z.string(),
    contacts: z.object({
      email: z.string(),
      telegram: z.string(),
      linkedin: z.string(),
      github: z.string(),
      twitter: z.string().optional(),
      bluesky: z.string().optional(),
      instagram: z.string().optional(),
      location: z.string(),
    }),
    toolsets: z.record(z.string(), z.array(z.string())),
    experience: z.array(
      z.object({
        company: z.string(),
        role: z.string(),
        /** YYYY-MM; the period label and total years are derived from these */
        start: z.string().regex(YEAR_MONTH, 'Use YYYY-MM'),
        /** YYYY-MM; omit for the current job */
        end: z.string().regex(YEAR_MONTH, 'Use YYYY-MM').optional(),
        summary: z.string().optional(),
        duties: z.array(z.string()),
        techStack: z.array(z.string()),
      })
    ),
    education: z.array(
      z.object({
        year: z.string(),
        degree: z.string(),
        institution: z.string(),
      })
    ),
    languages: z.array(
      z.object({
        name: z.string(),
        level: z.string(),
        flag: z.string().optional(),
        note: z.string().optional(),
      })
    ),
    interests: z.array(z.string()),
    aspirations: z.object({
      intro: z.string(),
      focus: z.array(z.object({ area: z.string(), desc: z.string() })),
      militaryProjects: z.string().optional(),
      personal: z.string().optional(),
    }),
    humor: z.object({
      lightbulb: z.object({ q: z.string(), a: z.string() }),
      deadLanguages: z.array(z.string()),
      bio: z.string(),
      realityDisclaimer: z.string(),
    }),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    lang: z.enum(LANGS),
    tags: z.array(z.string()).default([]),
    author: z.string().default('Yaroslav Kyliushyk'),
    draft: z.boolean().default(false),
  }),
});

const lab = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/lab' }),
  schema: z.object({
    lang: z.enum(LANGS),
    headline: z.string(),
    intro: z.string(),
    neofetch: z.object({
      host: z.string(),
      os: z.string(),
      shell: z.string(),
      editor: z.string(),
      homelab: z.string(),
      printer: z.string(),
      agents: z.string(),
      localLlm: z.string(),
    }),
    aiWorkflow: z.array(
      z.object({
        name: z.string(),
        category: z.string(),
        summary: z.string(),
        tools: z.array(z.string()),
        status: z.string().optional(),
      })
    ),
    projects: z.array(
      z.object({
        name: z.string(),
        tagline: z.string(),
        status: z.string(),
        category: z.string(),
        stack: z.array(z.string()),
        repo: z.string().optional(),
        demo: z.string().optional(),
        highlights: z.array(z.string()),
      })
    ),
  }),
});

export const collections = { cv, blog, lab };
