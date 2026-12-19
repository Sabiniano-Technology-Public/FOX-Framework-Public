---
name: fox-handoff-chat
description: Use when the person types "hand off", the conversation is getting long, or they want to continue in another chat or another AI.
---

# fox-handoff-chat

## Steps
1. Record every decision made in this chat as `lore_append`, and answer every question that was settled.
2. Write a FOX_PATCH with the current tasks, milestones, risks and open questions.
3. Write a continuation prompt under 150 words: the goal, where things stand, the next 3 tasks, open decisions,
   and "Use the FOX framework start prompt: https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public/blob/main/chat/START.md".
4. Tell the person: paste the FOX_PATCH into the FOX workspace page, then paste the page's prompt
   (Chat → Copy prompt) or the continuation prompt into the new chat.
