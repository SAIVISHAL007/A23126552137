# Stage 1: System Design

When a high volume of new notifications streams into the system, resorting the entire database or array every single time a notification comes in is slow. Standard sorting takes `O(M log M)` where M is the total count. 

To maintain the top 10 efficiently, we should use a Priority Queue (Min-Heap).

## Approach
1. Create a Min-Heap of size 10.
2. The comparison logic evaluates priority first:
   - Placement (3) > Result (2) > Event (1)
   - If weights match, newer timestamp wins.
3. The root of the Min-Heap always holds the "weakest" notification currently in our top 10.
4. When a new notification arrives:
   - If it has higher priority than the root, pop the root and push the new one.
   - If lower, ignore it.

## Complexity
- Pushing to a heap of size N takes `O(log N)`.
- Since N is only 10, the insertion cost is basically `O(1)`.
- We can handle thousands of incoming notifications per second without lag.

## Database Option
If we keep this logic at the database layer instead of in-memory, we would build a composite B-Tree index on `(Type, Timestamp DESC)`. A query like `SELECT * FROM notifications ORDER BY CASE type WHEN 'Placement' THEN 3 WHEN 'Result' THEN 2 ELSE 1 END DESC, timestamp DESC LIMIT 10` would run extremely fast in PostgreSQL. However, the in-memory Min-Heap is better if we are heavily caching at the application layer.
