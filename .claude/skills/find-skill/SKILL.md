---
name: find-skill
description: Search and discover new agent skills by keyword
metadata:
  userInvocable: true
---

# Find Skill

Search the open agent skills ecosystem for installable skills matching the user's needs.

## How to Use

1. When the user provides a search keyword, run:
   ```bash
   npx skills find <keyword>
   ```
2. Present the results clearly: skill name, description, install count, and source reputation.
3. If the user wants to install a skill, run:
   ```bash
   npx skills add <owner/repo@skill> -g -y
   ```

If no keyword is provided, ask the user what they're looking for and then search.
