# Project Hoot

A mobile-first, persistent digital companion project.

This public repository contains code and synthetic fixtures only. The private home, actual saves, conversation history, character artwork and credentials are not included.

## Current milestone: integration lab

The lab checks whether completing a task or receiving praise can produce precisely one reward event. It uses an isolated synthetic save, a fixed two-event XP model, and a transactional, owner-scoped event ledger. Run `node test.mjs` with Node.js 22+. The SQLite migration is `schema.sql`.

The prototype is designed for an owner-authenticated Site runtime which supplies trusted identity headers. Do not expose this Worker directly to the internet without verified authentication and server-controlled identity. No actual pet-save data is connected. No direct public deployment is configured.

Future milestones: renderer-independent simulation, a 2D home, accessible interactions, real-time adventures, inventory and owner-controlled persistence.
