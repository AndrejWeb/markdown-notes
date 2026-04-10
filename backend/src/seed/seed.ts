import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { User } from '../models/User';
import { Folder } from '../models/Folder';
import { Note } from '../models/Note';
import { Tag } from '../models/Tag';

function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1')
    .replace(/#{1,6}\s?/g, '')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/>\s?/g, '')
    .replace(/[-+*]\s/g, '')
    .replace(/\d+\.\s/g, '')
    .replace(/\|/g, '')
    .replace(/-{3,}/g, '')
    .replace(/\n{2,}/g, ' ')
    .replace(/\n/g, ' ')
    .trim();
}

function computeExcerpt(content: string): string {
  return stripMarkdown(content).substring(0, 200);
}

function computeWordCount(content: string): number {
  const plain = stripMarkdown(content);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export async function seed() {
  console.log('Seeding database...');

  // Create demo user
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@example.com',
    password: 'Password1',
  });
  const userId = user._id;

  // Create folders
  const personal = await Folder.create({ userId, name: 'Personal', icon: '🏠', color: '#6366f1', position: 0 });
  const work = await Folder.create({ userId, name: 'Work', icon: '💼', color: '#f59e0b', position: 1 });
  const projects = await Folder.create({ userId, name: 'Projects', icon: '🚀', color: '#10b981', position: 2 });
  const sideProjects = await Folder.create({ userId, name: 'Side Projects', icon: '🎯', color: '#8b5cf6', position: 0, parentId: projects._id });
  const learning = await Folder.create({ userId, name: 'Learning', icon: '📚', color: '#ec4899', position: 3 });

  // Create tags
  const tagData = [
    { name: 'javascript', color: '#f7df1e' },
    { name: 'typescript', color: '#3178c6' },
    { name: 'react', color: '#61dafb' },
    { name: 'vue', color: '#42b883' },
    { name: 'nodejs', color: '#339933' },
    { name: 'python', color: '#3776ab' },
    { name: 'devops', color: '#ff6f00' },
    { name: 'design', color: '#ff4081' },
  ];

  const tags: Record<string, mongoose.Types.ObjectId> = {};
  for (const t of tagData) {
    const tag = await Tag.create({ userId, ...t });
    tags[t.name] = tag._id as mongoose.Types.ObjectId;
  }

  // Note content
  const notesData = [
    {
      folderId: work._id,
      title: 'Weekly Team Meeting Notes',
      content: `# Weekly Team Meeting — Sprint 14

**Date:** Monday, December 2, 2024
**Attendees:** Alice, Bob, Charlie, Dana

## Agenda

1. Sprint review
2. Blockers discussion
3. Upcoming milestones

## Key Decisions

- Move the **API refactor** to next sprint
- Prioritize the \`auth-service\` bug fix
- Schedule a design review for Friday

## Action Items

| Owner | Task | Deadline |
|-------|------|----------|
| Alice | Update API docs | Wed |
| Bob | Fix login redirect | Thu |
| Charlie | Deploy staging | Fri |

> "Let's focus on stability before adding new features." — Dana

## Notes

The deployment pipeline has been **flaky** lately. We need to:
- [ ] Investigate CI timeout issues
- [ ] Add retry logic to the deploy step
- [x] Update Node.js version in Docker image
`,
      tags: [tags.devops],
      isPinned: true,
      isFavorite: false,
    },
    {
      folderId: personal._id,
      title: 'Reading List 2024',
      content: `# 📚 Reading List 2024

## Currently Reading

- **"Designing Data-Intensive Applications"** by Martin Kleppmann
  - Chapter 5: Replication *(in progress)*

## Completed

1. ~~"Clean Code" by Robert C. Martin~~
2. ~~"The Pragmatic Programmer" by Hunt & Thomas~~
3. ~~"Atomic Habits" by James Clear~~

## Want to Read

- *"System Design Interview"* by Alex Xu
- *"Staff Engineer"* by Will Larson
- *"Building Microservices"* by Sam Newman

### Why This Matters

> Reading is the most efficient way to learn from others' decades of experience.

Keep track of key takeaways in separate notes linked from here.
`,
      tags: [],
      isPinned: false,
      isFavorite: true,
    },
    {
      folderId: projects._id,
      title: 'Project Architecture Plan',
      content: `# Markdown Notes App — Architecture

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript |
| Backend | Express 5 + MongoDB |
| Auth | JWT + bcrypt |
| Styling | Tailwind CSS |

## API Design

### Authentication
\`\`\`
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
\`\`\`

### Notes CRUD
\`\`\`
GET    /api/notes
POST   /api/notes
GET    /api/notes/:id
PUT    /api/notes/:id
DELETE /api/notes/:id
\`\`\`

## Folder Structure

\`\`\`
src/
├── config/
├── middleware/
├── models/
├── routes/
├── services/
└── index.ts
\`\`\`

## Database Schema

The notes collection uses a **text index** on \`title\` and \`content\` for full-text search. Tags use a compound unique index on \`[userId, name]\`.
`,
      tags: [tags.typescript, tags.nodejs, tags.react],
      isPinned: true,
      isFavorite: true,
    },
    {
      folderId: learning._id,
      title: 'TypeScript Advanced Patterns',
      content: `# TypeScript Advanced Patterns

## Discriminated Unions

\`\`\`typescript
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rectangle'; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2;
    case 'square':
      return shape.side ** 2;
    case 'rectangle':
      return shape.width * shape.height;
  }
}
\`\`\`

## Template Literal Types

\`\`\`typescript
type EventName = \`on\$\{Capitalize<string>}\`;
type CSSProperty = \`--\$\{string}\`;
\`\`\`

## Conditional Types

\`\`\`typescript
type IsString<T> = T extends string ? true : false;
type A = IsString<"hello">; // true
type B = IsString<42>;      // false
\`\`\`

## Key Takeaways

- Use discriminated unions for **type-safe** state machines
- Template literal types enable **string pattern matching**
- Conditional types allow **type-level programming**
`,
      tags: [tags.typescript],
      isPinned: false,
      isFavorite: true,
    },
    {
      folderId: learning._id,
      title: 'React Hooks Cheatsheet',
      content: `# React Hooks Cheatsheet

## useState
\`\`\`jsx
const [count, setCount] = useState(0);
setCount(prev => prev + 1);
\`\`\`

## useEffect
\`\`\`jsx
useEffect(() => {
  fetchData();
  return () => cleanup();
}, [dependency]);
\`\`\`

## useCallback
\`\`\`jsx
const handleClick = useCallback(() => {
  doSomething(a, b);
}, [a, b]);
\`\`\`

## useMemo
\`\`\`jsx
const expensive = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);
\`\`\`

## Custom Hooks

\`\`\`jsx
function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(() => {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : initialValue;
  });

  const setValue = (value) => {
    setStored(value);
    localStorage.setItem(key, JSON.stringify(value));
  };

  return [stored, setValue];
}
\`\`\`

**Rule of hooks:** Only call hooks at the top level!
`,
      tags: [tags.react, tags.javascript],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: work._id,
      title: 'API Rate Limiting Strategy',
      content: `# API Rate Limiting Strategy

## Requirements

- Protect against abuse
- Fair usage for all clients
- Graceful degradation

## Implementation

### Token Bucket Algorithm

\`\`\`javascript
class TokenBucket {
  constructor(capacity, refillRate) {
    this.capacity = capacity;
    this.tokens = capacity;
    this.refillRate = refillRate;
  }

  consume() {
    if (this.tokens > 0) {
      this.tokens--;
      return true;
    }
    return false;
  }
}
\`\`\`

### Rate Limits

| Tier | Requests/min | Burst |
|------|-------------|-------|
| Free | 60 | 10 |
| Pro | 300 | 50 |
| Enterprise | 1000 | 200 |

### Response Headers

- \`X-RateLimit-Limit\`: Maximum requests
- \`X-RateLimit-Remaining\`: Remaining requests
- \`X-RateLimit-Reset\`: Reset timestamp
`,
      tags: [tags.nodejs, tags.devops],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: sideProjects._id,
      title: 'CLI Tool Ideas',
      content: `# CLI Tool Ideas

## 1. git-clean

A tool to clean up old branches:

\`\`\`bash
$ git-clean --merged --older-than 30d
Found 12 merged branches older than 30 days:
  feature/old-login
  fix/typo-readme
  ...
Delete all? [y/N]
\`\`\`

## 2. env-sync

Sync \`.env\` files across team:

- Compare local vs remote \`.env.example\`
- Highlight missing variables
- *Never* sync actual secrets

## 3. md-slides

Convert markdown to a **presentation**:

\`\`\`markdown
---
# Slide 1
Content here
---
# Slide 2
More content
\`\`\`

### Priority: **High** for git-clean, Medium for others
`,
      tags: [tags.nodejs, tags.devops],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: personal._id,
      title: 'Fitness Tracker Log',
      content: `# Fitness Tracker — December 2024

## Weekly Summary

| Day | Activity | Duration | Calories |
|-----|----------|----------|----------|
| Mon | Running | 30 min | 350 |
| Tue | Weights | 45 min | 280 |
| Wed | Rest | — | — |
| Thu | Cycling | 40 min | 400 |
| Fri | Yoga | 30 min | 150 |

## Goals

- [x] Run 3x per week
- [ ] Bench press 100kg
- [ ] Complete a 10k run

## Notes

Started incorporating **HIIT** sessions on Tuesdays. Feeling more energetic overall. Need to improve *stretching* routine.
`,
      tags: [],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: learning._id,
      title: 'MongoDB Aggregation Pipeline',
      content: `# MongoDB Aggregation Pipeline

## Common Stages

### $match
\`\`\`javascript
{ $match: { status: "active", age: { $gte: 18 } } }
\`\`\`

### $group
\`\`\`javascript
{ $group: {
    _id: "$department",
    totalSalary: { $sum: "$salary" },
    avgAge: { $avg: "$age" },
    count: { $sum: 1 }
  }
}
\`\`\`

### $lookup (Join)
\`\`\`javascript
{ $lookup: {
    from: "orders",
    localField: "_id",
    foreignField: "userId",
    as: "userOrders"
  }
}
\`\`\`

### $project
\`\`\`javascript
{ $project: {
    fullName: { $concat: ["$first", " ", "$last"] },
    yearJoined: { $year: "$createdAt" }
  }
}
\`\`\`

## Best Practices

1. Put \`$match\` **early** to reduce documents
2. Use \`$project\` to drop unnecessary fields
3. Create indexes that support your \`$match\` and \`$sort\`
4. Use \`explain()\` to analyze performance
`,
      tags: [tags.nodejs],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: projects._id,
      title: 'Vue 3 Composition API Notes',
      content: `# Vue 3 Composition API

## Setup Function

\`\`\`vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

const count = ref(0);
const doubled = computed(() => count.value * 2);

function increment() {
  count.value++;
}

onMounted(() => {
  console.log('Component mounted');
});
</script>

<template>
  <button @click="increment">
    Count: {{ count }} ({{ doubled }})
  </button>
</template>
\`\`\`

## Composables

\`\`\`typescript
// useCounter.ts
export function useCounter(initial = 0) {
  const count = ref(initial);
  const increment = () => count.value++;
  const decrement = () => count.value--;
  return { count, increment, decrement };
}
\`\`\`

## vs React

| Feature | Vue 3 | React |
|---------|-------|-------|
| Reactivity | Proxy-based | setState/hooks |
| Template | HTML-based | JSX |
| State | ref/reactive | useState |
`,
      tags: [tags.vue, tags.typescript],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: work._id,
      title: 'Docker Deployment Checklist',
      content: `# Docker Deployment Checklist

## Pre-deployment

- [ ] All tests pass in CI
- [ ] Environment variables configured
- [ ] Docker image built and tagged
- [ ] Database migrations ready

## Dockerfile Best Practices

\`\`\`dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/index.js"]
\`\`\`

## Docker Compose

\`\`\`yaml
services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/app
    depends_on:
      - mongo
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db
\`\`\`

## Post-deployment

- [ ] Health check endpoint responds
- [ ] Logs are clean
- [ ] Monitor error rates for 30 minutes
`,
      tags: [tags.devops, tags.nodejs],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: sideProjects._id,
      title: 'Personal Portfolio Redesign',
      content: `# Portfolio Redesign Plan

## Inspiration

- Minimal, clean layout
- Dark mode by default
- Smooth scroll animations

## Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Primary | \`#6366f1\` | Buttons, links |
| Background | \`#0f172a\` | Page bg |
| Surface | \`#1e293b\` | Cards |
| Text | \`#e2e8f0\` | Body text |
| Accent | \`#22d3ee\` | Highlights |

## Sections

1. **Hero** — Name, title, animated tagline
2. **Projects** — Grid with hover effects
3. **Skills** — Interactive tag cloud
4. **Blog** — Latest 3 posts from markdown
5. **Contact** — Simple form + social links

## Tech

- **Next.js 14** with App Router
- **Tailwind CSS** + Framer Motion
- **MDX** for blog posts
- Deploy on **Vercel**
`,
      tags: [tags.design, tags.react, tags.typescript],
      isPinned: false,
      isFavorite: true,
    },
    {
      folderId: learning._id,
      title: 'Python Data Science Quick Ref',
      content: `# Python Data Science Quick Reference

## Pandas Basics

\`\`\`python
import pandas as pd

df = pd.read_csv('data.csv')
df.head()
df.describe()
df.groupby('category').mean()
\`\`\`

## NumPy

\`\`\`python
import numpy as np

arr = np.array([1, 2, 3, 4, 5])
print(arr.mean())    # 3.0
print(arr.std())     # 1.414
\`\`\`

## Matplotlib

\`\`\`python
import matplotlib.pyplot as plt

plt.figure(figsize=(10, 6))
plt.plot(x, y, 'b-', label='Data')
plt.xlabel('Time')
plt.ylabel('Value')
plt.title('My Chart')
plt.legend()
plt.show()
\`\`\`

## Key Libraries

- **pandas** — Data manipulation
- **numpy** — Numerical computing
- **matplotlib** / **seaborn** — Visualization
- **scikit-learn** — Machine learning
- **jupyter** — Interactive notebooks
`,
      tags: [tags.python],
      isPinned: false,
      isFavorite: false,
    },
    {
      folderId: personal._id,
      title: 'Travel Bucket List',
      content: `# Travel Bucket List

## Asia
- [ ] **Japan** — Cherry blossom season 🌸
- [ ] **Vietnam** — Street food tour
- [x] ~~Thailand — Bangkok + Chiang Mai~~

## Europe
- [ ] **Iceland** — Northern lights
- [ ] **Portugal** — Lisbon + Porto
- [x] ~~Italy — Rome, Florence, Venice~~

## Tips

> *"The world is a book, and those who do not travel read only one page."* — St. Augustine

### Packing Essentials

1. Passport & copies
2. Universal adapter
3. Portable charger
4. First aid kit
5. **Comfortable walking shoes**

### Budget Template

| Category | Daily Budget |
|----------|-------------|
| Accommodation | $80 |
| Food | $40 |
| Transport | $20 |
| Activities | $30 |
| **Total** | **$170** |
`,
      tags: [],
      isPinned: false,
      isFavorite: false,
    },
    // Trashed notes
    {
      folderId: null,
      title: 'Old Meeting Notes (Archived)',
      content: `# Old Meeting Notes

These notes are from Q2 2024 and are no longer relevant.

## Items
- Discussed legacy API migration
- Agreed to deprecate v1 endpoints
`,
      tags: [],
      isPinned: false,
      isFavorite: false,
      isTrashed: true,
    },
    {
      folderId: null,
      title: 'Draft: Blog Post Ideas',
      content: `# Blog Post Ideas (Draft)

- Getting started with TypeScript
- Why I switched to Vim
- Building a CLI tool with Node.js

*Moved to trash — consolidated into a Notion board.*
`,
      tags: [tags.typescript],
      isPinned: false,
      isFavorite: false,
      isTrashed: true,
    },
  ];

  for (const noteData of notesData) {
    const content = noteData.content;
    const excerpt = computeExcerpt(content);
    const wordCount = computeWordCount(content);
    const now = new Date();

    await Note.create({
      userId,
      folderId: noteData.folderId,
      title: noteData.title,
      content,
      excerpt,
      tags: noteData.tags,
      isPinned: noteData.isPinned,
      isFavorite: noteData.isFavorite,
      isTrashed: noteData.isTrashed || false,
      trashedAt: noteData.isTrashed ? now : null,
      wordCount,
      lastEditedAt: now,
    });
  }

  console.log(`Seeded: 1 user, 5 folders, 8 tags, ${notesData.length} notes`);
}

// Run directly
if (require.main === module) {
  if (process.env.NODE_ENV === 'production' && process.env.SEED_DATABASE !== 'true') {
    console.error('Refusing to seed in production without SEED_DATABASE=true');
    process.exit(1);
  }
  (async () => {
    await mongoose.connect(env.MONGO_URI);
    await mongoose.connection.db!.dropDatabase();
    await seed();
    await mongoose.disconnect();
    console.log('Seed complete!');
    process.exit(0);
  })();
}
