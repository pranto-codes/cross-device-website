# EDGORA

A crowdfunding platform where supporters pledge credits to campaigns and creators raise them.
This is the front end, running on example data kept in the browser. Accounts, card payments and
picture storage are not connected yet.

- Live website: not published yet
- Admin email and password: not created yet; use "Enter demo as Admin" on the login page

## Features

- Three roles, each with its own dashboard: supporter, creator and admin
- Layouts for phone, tablet and desktop, with bottom navigation on phones
- Campaign search with category, deadline, goal and status filters
- Contributions that set credits aside until the creator reviews them
- Automatic refunds for rejected contributions and deleted campaigns
- Campaign creation, editing, deletion and admin approval
- Four credit packages with a free demo top-up
- Withdrawal requests at 20 credits to $1, from 200 credits
- Notifications for contributions, approvals and withdrawals
- Campaign reports that an admin can act on by suspending or deleting
- Payment history and paginated contribution history
- User management with role changes

## Run

`bun install`, `bun run dev`, `bun run build`, `bun run test`
