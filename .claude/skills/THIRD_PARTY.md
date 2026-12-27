# Third-party skills

These folders were copied from public GitHub repositories on 27 December 2026 and are pinned to the commits below. They don't update by themselves. Each keeps its own licence. Every other skill here was written for this project.

| Folder | Source | Commit | Licence |
| --- | --- | --- | --- |
| `ponytail`, `ponytail-review` | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | `c018488` | MIT |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `6232af2` | MIT |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | `719bc4d` | Apache 2.0 |
| `web-design-guidelines`, `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | `18e8440` | MIT, stated in its README; it has no licence file |
| `supabase`, `supabase-postgres-best-practices` | [supabase/agent-skills](https://github.com/supabase/agent-skills) | `c9be0e9` | MIT |
| `stripe-best-practices` | [stripe/ai](https://github.com/stripe/ai) | `335fe82` | MIT |
| `systematic-debugging`, `verification-before-completion` | [obra/superpowers](https://github.com/obra/superpowers) | `522986d` | MIT |

Changes from the originals:

- `ui-ux-pro-max`: removed its own tests, data checker and three source-data files that the search doesn't read (about 1.8 MB). `catalog-summary.json` still mentions two of them.
- `vercel-react-best-practices` is the folder called `react-best-practices` upstream.
- Licence files were added to folders that lacked one, where the source repository has one.

`systematic-debugging` mentions a `test-driven-development` skill that isn't included here.

To update one, read the new version before copying it. Skills are instructions Claude follows, and some include scripts.
