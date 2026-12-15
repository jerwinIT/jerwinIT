/* "How I build": the flow nodes, the step text and a code example per step. */

export type StepId = "understand" | "design" | "build" | "ai" | "test" | "ship";
export type IconId = "i-search" | "i-pen" | "i-code" | "i-spark" | "i-check" | "i-rocket";

export type FlowNode = {
  step: StepId;
  /** steps this node draws an edge to */
  to: StepId[];
  title: string;
  sub: string;
  icon: IconId;
  /** grid column on wide screens (CSS var --c) */
  column: number;
  /** the dashed, optional AI branch */
  branch?: boolean;
  end?: boolean;
};

export const buildIntro = {
  title: "How I build",
  intro:
    "The same path for every project. AI is a branch I take when it earns its place, not a default.",
};

export const flowNodes: FlowNode[] = [
  { step: "understand", to: ["design"], title: "Understand", sub: "Who uses it, and why", icon: "i-search", column: 1 },
  { step: "design", to: ["build"], title: "Design", sub: "Flows, data, interface", icon: "i-pen", column: 2 },
  { step: "build", to: ["test", "ai"], title: "Build", sub: "Frontend, API, database", icon: "i-code", column: 3 },
  { step: "ai", to: ["test"], title: "Add AI or automation", sub: "Only when it helps", icon: "i-spark", column: 3, branch: true },
  { step: "test", to: ["ship"], title: "Test", sub: "E2E, API, security", icon: "i-check", column: 4 },
  { step: "ship", to: [], title: "Ship and document", sub: "So others can run it", icon: "i-rocket", column: 5, end: true },
];

export const steps: Record<StepId, { title: string; text: string }> = {
  understand: { title: "Understand the problem", text: "Before writing code I ask why the feature exists, who uses it, and what slows them down today." },
  design: { title: "Design the flow and the data", text: "Map the user flows, model the data, and sketch the interface in Figma, so the build has fewer surprises." },
  build: { title: "Build it end to end", text: "Frontend in React or Next.js, APIs in Node.js, Express or FastAPI, and data in PostgreSQL or Supabase." },
  ai: { title: "Add AI or automation, when it helps", text: "If a step is repetitive or needs summarizing and sorting, I automate it with n8n or an LLM. If it doesn't need AI, it doesn't get AI." },
  test: { title: "Test early, not at the end", text: "Playwright for end-to-end flows, Pytest or Postman for APIs, and an OWASP ZAP scan before launch." },
  ship: { title: "Ship it and write it down", text: "Deploy with Docker, Vercel or Firebase, and document decisions so the next person moves faster." },
};

/** A short, real-world example of what each step produces. */
export const snippets: Record<StepId, { file: string; code: string }> = {
  understand: {
    file: "problem.md",
    code: `# Before any code
- Who uses this, and how often?
- What do they do today, step by step?
- Where does time or data get lost?
- What does "done" look like?`,
  },
  design: {
    file: "types.ts",
    code: `type Request = {
  id: string;
  status: "draft" | "submitted" | "approved";
  ownerId: User["id"];
  updatedAt: Date;
};`,
  },
  build: {
    file: "routes/requests.py",
    code: `@router.post("/requests", status_code=201)
async def create_request(body: RequestIn, user=Depends(current_user)):
    # validate, save, return the new record
    return await requests.create(body, owner_id=user.id)`,
  },
  ai: {
    file: "summarize.ts",
    code: `// only where a person would otherwise read everything
const summary = await llm.complete({
  system: "Summarize for a busy manager. Three bullets at most.",
  input: tickets.map((t) => t.title).join("\\n"),
});`,
  },
  test: {
    file: "requests.spec.ts",
    code: `test("student submits a request", async ({ page }) => {
  await page.goto("/requests/new");
  await page.getByLabel("Subject").fill("Transcript copy");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Request submitted")).toBeVisible();
});`,
  },
  ship: {
    file: "server.js",
    code: `// protect every endpoint before it goes live
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
app.use(helmet());
app.listen(process.env.PORT ?? 3000);`,
  },
};
