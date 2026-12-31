# Design: bootstrap-chat-files

`asset()` in `scripts/lib/paths.mjs` finds a shipped file: in `.fox/` in an adopted repository, else at its place in the
FOX source. Existing adopters get the files by running bootstrap again.

A new test adopts FOX into an empty repository, then runs the copied test suite, both commands and the guard's pattern
there. It would have caught both bugs.
