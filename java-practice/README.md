# Arrays practice (Java)

Five core tasks plus one bonus. Each one targets a specific array skill:
indexing, loops, in-place mutation, and allocating a new array of unknown size.

## Quick start

Open a terminal in this folder (`java-practice`) and run:

```powershell
javac *.java     # compile all three files
java Exercises   # run YOUR code -- all checks start out FAILing
java Solutions   # run the reference answers -- all checks PASS
```

You should start at `8/24 checks passed, 16 failed` (a few empty-array checks
pass by accident). Get it to `24/24 checks passed, 0 failed.`

Java 25 is installed here, so no setup is needed. If you ever want to skip the
compile step, `java Exercises.java` also works (single-file launch mode).

## Files

| File | Purpose |
|---|---|
| `Exercises.java` | Your work. Six `TODO` methods, plus the test `main`. |
| `Harness.java` | Tiny pass/fail checker. Do not edit. |
| `Solutions.java` | Reference answers with the same tests. Peek only after trying. |

## The tasks

| # | Method | What it must do |
|---|---|---|
| 1 | `average(int[])` | Mean as a `double`. `0.0` for an empty array. No truncation of decimals. |
| 2 | `max(int[])` | Largest element, no sorting. Array is never empty. |
| 3 | `reverse(int[])` | Reverse **in place**, return nothing, no second array. |
| 4 | `countAboveAverage(int[])` | Count elements **strictly** greater than the average. |
| 5 | `evens(int[])` | New array of the even values. Empty array (not `null`) if none. |
| 6 | `mergeSorted(int[], int[])` | **Bonus.** Merge two sorted arrays with two pointers, no `Arrays.sort`. |

## Hints (read one at a time)

**1. average** — Sum with a loop, then divide. `sum / a.length` is `int / int`,
which throws away the decimals: `7 / 2` is `3`. Cast one side: `(double) sum / a.length`.

**2. max** — Start `best` at `a[0]`, then loop from `i = 1`. If you start `best`
at `0`, then `max({-9, -2, -7})` answers `0`, which is not in the array at all.

**3. reverse** — Only iterate half the array; if you go over the whole length you
swap everything twice and end up where you started. For index `i`, its partner is
`a.length - 1 - i`. A swap needs a temporary variable:
`temp = a[i]; a[i] = a[j]; a[j] = temp;`

**4. countAboveAverage** — Call `average(a)` once, store it, then compare in a
loop. `>` not `>=`.

**5. evens** — Two passes: count matches, `new int[count]`, then fill with a
second cursor `k`. Returning a too-large array leaves trailing zeros, which the
tests will catch.

**6. mergeSorted** — Result length is `a.length + b.length`. Keep three cursors
(`i`, `j`, `k`). While both arrays have elements, copy the smaller head and
advance that side. Then copy whatever tail is left over.

## Debugging checklist

- Array prints as `[I@1b6d3586` → use `Arrays.toString(a)`.
- `ArrayIndexOutOfBoundsException` → an index reached `a.length`. Valid indices
  are `0 .. a.length - 1`, so loop conditions use `<`, never `<=`.
- `scores.length` (field) vs `name.length()` (method) vs `list.size()` (collection).
- Answer looks unchanged after a `for (int v : a) { v = ... }` loop → the
  loop variable is a copy. Write `a[i] = ...` instead.
- `a == b` on arrays compares references, not contents. Use `Arrays.equals(a, b)`.
- `int[] b = a;` then editing `b` changes `a` too. For an independent copy:
  `Arrays.copyOf(a, a.length)`.

## When you are done

Rewrite task 5 using `ArrayList<Integer>` and `list.toArray()`-style logic, and
you will have felt the difference between fixed-size arrays and growable
collections. Ask me when you want that lesson.
