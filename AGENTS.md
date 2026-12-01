<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Routing uses TanStack Router (not React Router, which the spec names) because the platform fixes it; internal console pages live under the `_authenticated` layout (client-only auth gate + sidebar shell); sign-in lives at `/auth`.
- Generic list modules render from `src/config/modules.ts` via `ModulePage` so modules stay consistent until each gets real data.
- Server-side trusted work uses createServerFn/server routes instead of Supabase Edge Functions, per platform rules.
- Roles live in `user_roles` and are checked with `has_role`/`has_any_role`/`is_staff` SQL helpers; RLS is the real permission boundary, and `RoleGate` + nav filtering are UI only.
- Workflow rules (status transitions, approved-design-before-production, QC-gated inbound, non-negative stock) are enforced by database triggers so every client path obeys them.
- The first signed-up user is auto-assigned Admin by the signup trigger; later users wait for an Admin to grant roles.
