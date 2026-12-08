# Security Specification & Dirty Dozen Payloads

## Data Invariants
1. A `UserProfile` at `/users/{userId}` can only be read or written by the authenticated user whose `request.auth.uid == userId`.
2. A `Task` at `/users/{userId}/tasks/{taskId}` belongs strictly to `userId` (`ownerId == request.auth.uid == userId`).
3. All document IDs (`userId`, `taskId`) must match `^[a-zA-Z0-9_-]+$` and have length <= 128.
4. `createdAt` and `updatedAt` must strictly equal `request.time`; `createdAt` and `ownerId` and `id` are immutable after creation.
5. `title` is non-empty (1..140 chars), `description` <= 500 chars, `dueDate` matches `^\d{4}-\d{2}-\d{2}$`, `dueTime` matches `^(\d{2}:\d{2})?$`, and `priority` is strictly in `['High', 'Medium', 'Low']`.
6. No shadow/unlisted keys are permitted on create (`hasOnly`) or update (`affectedKeys().hasOnly(...)`).

## Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/tasks/t1`.
2. Cross-user read of `/users/u2/tasks/t1` while signed in as `u1`.
3. Cross-user list query on `/users/u2/tasks` while signed in as `u1`.
4. Identity spoofing on create: writing `ownerId: "u2"` inside `/users/u1/tasks/t1` while signed in as `u1`.
5. Shadow field injection on create: adding `isAdmin: true` to `UserProfile` or `Task`.
6. Shadow field injection on update: updating `completed: true` along with `extraField: "hack"`.
7. Immutable field tampering: changing `ownerId` or `createdAt` during task update.
8. Client timestamp forgery: submitting a past/future `createdAt` instead of `request.time`.
9. Oversized string resource poisoning: submitting a 2,000-character `title` or `description`.
10. Invalid document ID poisoning: creating `/users/u1/tasks/bad..id$!` with invalid characters.
11. Invalid enum poisoning: submitting `priority: "Critical"` instead of `High | Medium | Low`.
12. Invalid date format poisoning: submitting `dueDate: "tomorrow"` instead of `YYYY-MM-DD`.
