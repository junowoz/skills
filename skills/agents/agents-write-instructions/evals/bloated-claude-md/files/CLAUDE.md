# CLAUDE.md

You are a world-class senior engineer with 20 years of experience. Always do your best work and think step by step.

## About
This is a Node project. It has a package.json. Source code is in src. Tests are in test.

## Rules
- Write clean, readable, maintainable code.
- Follow best practices.
- IMPORTANT: ALWAYS run the tests before finishing!!!
- Run `npm run test` to test.
- Run tests with `npm test -- --run`.
- Use 2 spaces.
- Never use `any`.
- Use meaningful variable names.
- Amounts are integers in cents. Never use floats for money, a rounding bug cost us a refund run in March.
- NEVER EVER edit files in migrations/. Add a new one.
- Use yarn.
- Handle errors properly.
- Do not add comments.
- Add comments explaining complex code.
- The function formatMoney in src/money.js formats money. The function parseMoney in src/money.js parses money.
- We decided in 2024 to move from Express to Fastify. Then we moved back.
- Deploys: pushing to main deploys to production. Do not push to main.
- Don't be lazy.
- Dates are stored in UTC and shown in the store's time zone, not the user's.
