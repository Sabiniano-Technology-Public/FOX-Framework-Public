# Scout: bootstrap-chat-files

- **Status:** accepted

## Why
Two bugs in every repository that adopts FOX:

- `fox bootstrap` copies `fox workspace` and `fox chat-pack`, but not the page and the chat kit that they read. Both
  commands stop with "not found", and 4 of the copied tests fail.
- A made-up key in `test/workspace.test.mjs` looks real to FOX's own pre-push guard, so an adopter's first push is blocked.

## What
- ADDED: bootstrap ships the page and the chat kit in `.fox/`, where they can't collide with a project's own `chat/`.
- CHANGED: tests of FOX's own page and README are skipped in adopted repositories, like the bootstrap tests.
- CHANGED: the made-up key is put together at runtime, as in the other tests.
- CHANGED: `--undo` also removes the git-ignored page and chat pack that `fox sync` writes.
