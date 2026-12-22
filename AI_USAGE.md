# AI usage

| Date | Member | Tool and contribution | Verification |
| --- | --- | --- | --- |
| 2026-12-22 | Farid-Guliyev | OpenAI Codex set up the repo, React and Vite starter, routing, API helper and run instructions. | Codex ran a clean install and build, 32 supplied backend tests and the HTTP smoke checks. It verified the demo users, pagination, images and missing-user error through Vite, then checked the connection and fallback route in Chrome. Team review pending. |
| $(date +%F) | Farid-Guliyev | OpenAI Codex implemented the rental date, quantity and price calculations and wrote the unit tests. | All five tests passed with Node.js 24, including same-day rentals, a leap day, free loans and invalid inputs. Team review pending. |
| $(date +%F) | Farid-Guliyev | OpenAI Codex added the rental estimate page with API listing data and controlled inputs. | Production build passed. In Chrome, two kits for three days cost 26.70 AZN. Free loans, invalid dates, excess quantity and a missing listing also behaved as expected. Team review pending. |
