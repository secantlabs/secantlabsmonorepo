# Secant Labs: instructions for every coding agent

More than one coding harness works in this folder (Claude Code, Google
Antigravity, possibly others), **one at a time**. A baton says whose turn it is.

## 1. The baton: do this first, every session

Your harness name is `claude-code`, `antigravity`, or your product's name in the
same style. Use it as `<you>` below, from the repo root.

**Start.** Unless a `[baton]` briefing is already in your context, run this
before anything else. It registers you and shows the goal, who holds the baton
and the last handoff:

```bash
.baton/baton status --as <you>
```

**Before changing anything** (files, commits, pushes, by any tool including the
shell), take the baton. Reading and answering questions doesn't need it.

```bash
.baton/baton take --as <you> --task "one line on what you are about to do"
```

**If another harness holds it,** don't change anything. Tell the user what that
harness was doing and ask whether to take over. Add `--force` only after they
say yes, then read `git status` and `git diff` before you build on its work.

**While you work,** leave a note after each meaningful step and before ending
any turn in which you changed something. If your session dies, the notes are all
the next harness gets.

```bash
.baton/baton note --as <you> "what changed, what is next"
```

**When the task is finished, or the user says they are switching tools,** pass it:

```bash
.baton/baton pass --as <you> --to anyone \
  --done "what is finished" \
  --next "what to do first, with file paths" \
  --checked "what you tested and how, or: nothing" \
  --watch "traps, open decisions, anything half-done"
```

Write for a reader who has none of your conversation. Say what you did not test.
Put user decisions and their reasons in the handoff, since neither chat history
nor your own private memory crosses between harnesses. Use single quotes if your text contains backticks or `$`.

Don't edit `.baton/state/` by hand. It is git-ignored because **this repo is
public**: keep strategy, user data and private notes in the baton, not in tracked
files. `.baton/baton log` shows history, `.baton/baton help` the rest. If hooks
are active they brief you at the start and refuse file edits made without the
baton. They don't cover shell commands, and they may be off, so follow the
protocol either way.

## 2. The project

Free, client-side math visualizers. React 18 + TypeScript + Vite, npm workspaces.
`README.md` has the full picture; `apps/flux/README.md` lists Flux's invariants,
each of which cost real debugging. Read it before touching Flux.

| Path | What | Live at |
| --- | --- | --- |
| `apps/landing` | Org page and tool cards | secantlabs.org |
| `apps/flux` | Flux, vector field sandbox | secantlabs.org/flux |
| `apps/warp` | Warp, linear algebra sandbox | warp.us.com (**see below**) |
| `apps/lessons` | MDX articles embedding live Warp scenes | toringastich.github.io/warp-lessons (**see below**) |
| `packages/engine` | Shared math kernel, the only tested package | - |

```bash
npm run dev | dev:warp | dev:flux | dev:lessons   # ports 5174, 5175, 5180, 5176
npm test                                          # engine tests
npm run build                                     # type-check and build the published site
```

## 3. Deploying

- **A push to `main` deploys** secantlabs.org and Flux to the public within
  minutes. Push only when the user asks. Run `npm test` and `npm run build` first.
- **Changing `apps/warp` or `apps/lessons` here does not change the live sites.**
  Those are still served by the separate `toringastich/warp` and
  `toringastich/warp-lessons` repos. The README's freeze on moving them ended on
  Aug 31, 2026, but the cutover it describes has not been done.
- **Both copies here are behind their live sites** (as of Dec 24, 2026), despite
  the README calling `apps/warp` the source of truth. Warp lacks `diag()` and the
  current Germinate logo (open PR 3 adds both); lessons lacks the "Reading a
  Matrix" article and later rewrites. Sync before editing or publishing either.
- Only one `CNAME` may reach the root of `gh-pages`. Warp's must never land there,
  or it takes over secantlabs.org's domain.
