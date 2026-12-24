# Think
Run with Node 22.13+ and a persistent writable working directory.
`npm install` and `npm run dev` serve the app at http://localhost:3000.

Set AUTH_URL, AUTH_SECRET, FORTYTWO_CLIENT_ID and FORTYTWO_CLIENT_SECRET in .env. Register AUTH_URL followed by /api/auth/callback in Intra.

Every virtual wallet uses the signed-in student’s current Intra balance as its base, refreshed at most once per minute. Site profits, losses and reserved stakes are stored separately and survive Intra refreshes. The dashboard reconciles open bets when loaded or refreshed. The server stores tokens and predictions in data/eval.sqlite. Keep this directory private and persistent across restarts. A pending or lost stake deducts its value from the virtual balance. A win adds the stake as profit. Betting closes 24 hours after team submission or earlier when its status changes. Cancellation is scored as Fail. Each account gets one bet per team attempt. Intra wallet operations are read-only.

Corrections cover a rolling 72-hour window, using updated_at for waiting projects and marked_at for results. Both feeds cache for one minute and validate all pages against X-Total. The active campus roster caches for one hour and persists in SQLite across restarts. Concurrent refreshes share work. Tailwind loading skeletons cover cold reads; visited tabs reuse their last response during refresh.

New winning Pass bets return 1.50 times the stake, Fail bets 2.39 times, including the reserved stake. Money rounds to two decimals. Existing bets retain their original multiplier. Settlement checks run on dashboard reads, at most every 30 seconds per account; the open dashboard refreshes each minute. Cancellation is Fail.

Team submissions share a card. Internship steps merge into a display-only card. Promo, project and search filters run locally. Wallet eligibility controls betting, while matching cards remain visible. Signed photo URLs use the small image variant and failures show initials.

Campus selection supports Khouribga (16), Benguerir (21), Tétouan (55), and Rabat (75). Both feed reads and bet writes validate the selected campus. Promo options come from its complete active roster. The 24-hour betting deadline remains independent of the 72-hour display window.

The personal dashboard at /me shows base Intra balance, available balance, total including reserved stakes, net settled profit, payouts, win/loss counts and bet activity. Earlier bets without timestamps show “Earlier bet”.


The personal dashboard focuses on wallet balances, payouts, prediction win rate, pending/won/lost counts and bet activity. The Intra wallet and a minimal profile identity (name, login and signed photo reference) share a cached read. Stakes are whole-number amounts from $10 through $30, shown with a dollar sign across the site.

The portfolio dashboard shows realized per-bet returns, settled return on stake, win rate, total staked, average stake and payouts. Pending bets are excluded from realized profit statistics. Historical settled bets without recorded settlement timestamps contribute to totals but are omitted from the chart.

Settlement reads use the application token and check the original project attempt before requesting its team. Inaccessible records remain pending and never imply a loss. Wallet refresh and result verification report independent statuses; an expired user token offers an Intra reconnect link. The shared dark market style covers sign-in, corrections, the personal dashboard and stake dialogs.
