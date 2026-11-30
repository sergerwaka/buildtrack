/**
 * Arrays practice. Implement the six methods marked TODO.
 *
 * Compile:  javac *.java
 * Run:      java Exercises
 *
 * Read the spec comment above each method, then replace the TODO body.
 * main() at the bottom tests your work and prints PASS / FAIL for each check.
 *
 * Reference answers live in Solutions.java -- try the tasks first.
 */
public class Exercises {

    // ---------------------------------------------------------------
    // 1. average
    // ---------------------------------------------------------------
    /**
     * Returns the arithmetic mean of a as a double.
     * Return 0.0 when a is empty.
     * Must NOT lose the fractional part: average({1, 2}) is 1.5, not 1.
     */
    static double average(int[] a) {
        // TODO: sum every element, then divide by a.length (careful: int / int
        // drops the decimals -- cast one side to double).
        return 0.0;
    }

    // ---------------------------------------------------------------
    // 2. max
    // ---------------------------------------------------------------
    /**
     * Returns the largest element of a. Assume a is never empty.
     * Do not sort, and do not start from 0 -- an array of negatives
     * would then report 0 as the maximum.
     */
    static int max(int[] a) {
        // TODO: start with a[0] as "best", then scan the rest.
        return 0;
    }

    // ---------------------------------------------------------------
    // 3. reverse (in place)
    // ---------------------------------------------------------------
    /**
     * Reverses a IN PLACE: the caller's array is mutated, nothing is returned.
     * Do not allocate a second array.
     * Hint: swap a[i] with a[a.length - 1 - i], looping only to the halfway point.
     */
    static void reverse(int[] a) {
        // TODO
    }

    // ---------------------------------------------------------------
    // 4. countAboveAverage
    // ---------------------------------------------------------------
    /**
     * Counts how many elements are STRICTLY greater than the average.
     * Reuse average(). An empty array has average 0.0 and therefore count 0.
     */
    static int countAboveAverage(int[] a) {
        // TODO
        return 0;
    }

    // ---------------------------------------------------------------
    // 5. evens
    // ---------------------------------------------------------------
    /**
     * Returns a NEW array holding only the even values of src, in order.
     * Return an empty array (never null) when there are none.
     * Hint: count matching elements first, allocate that exact size, then fill.
     * Note: -2 and 0 are even; -3 is not (in Java, -3 % 2 is -1, not 1).
     */
    static int[] evens(int[] src) {
        // TODO
        return new int[0];
    }

    // ---------------------------------------------------------------
    // 6. BONUS mergeSorted
    // ---------------------------------------------------------------
    /**
     * a and b are each already sorted ascending. Return a NEW sorted array that
     * merges both, WITHOUT using Arrays.sort (do a classic two-pointer merge).
     */
    static int[] mergeSorted(int[] a, int[] b) {
        // TODO
        return new int[0];
    }

    // ---------------------------------------------------------------
    // Tests -- do not edit. (Reading them is encouraged.)
    // ---------------------------------------------------------------
    public static void main(String[] args) {
        Harness h = new Harness();
        System.out.println("Arrays practice -- your results");

        h.section("1. average");
        h.check("average({4,8,15,16,23,42})", average(new int[] {4, 8, 15, 16, 23, 42}), 18.0);
        h.check("average({7})", average(new int[] {7}), 7.0);
        h.check("average({})", average(new int[] {}), 0.0);
        h.check("average({1,2}) keeps decimals", average(new int[] {1, 2}), 1.5);
        h.check("average({-3,3})", average(new int[] {-3, 3}), 0.0);

        h.section("2. max");
        h.check("max({5,2,8,1})", max(new int[] {5, 2, 8, 1}), 8);
        h.check("max({-9,-2,-7})", max(new int[] {-9, -2, -7}), -2);
        h.check("max({42})", max(new int[] {42}), 42);
        h.check("max({3,3,3})", max(new int[] {3, 3, 3}), 3);

        h.section("3. reverse (in place)");
        int[] r1 = {1, 2, 3, 4, 5};
        reverse(r1);
        h.check("reverse({1,2,3,4,5})", r1, new int[] {5, 4, 3, 2, 1});

        int[] r2 = {1, 2, 3, 4};
        reverse(r2);
        h.check("reverse({1,2,3,4})", r2, new int[] {4, 3, 2, 1});

        int[] r3 = {9};
        reverse(r3);
        h.check("reverse({9})", r3, new int[] {9});

        int[] r4 = {};
        reverse(r4);
        h.check("reverse({})", r4, new int[] {});

        h.section("4. countAboveAverage");
        h.check("count({1,2,3,4}) vs avg 2.5", countAboveAverage(new int[] {1, 2, 3, 4}), 2);
        h.check("count({10,10,10})", countAboveAverage(new int[] {10, 10, 10}), 0);
        h.check("count({})", countAboveAverage(new int[] {}), 0);
        h.check("count({1,100})", countAboveAverage(new int[] {1, 100}), 1);

        h.section("5. evens");
        h.check("evens({1,2,3,4,5,6})", evens(new int[] {1, 2, 3, 4, 5, 6}), new int[] {2, 4, 6});
        h.check("evens({1,3,5})", evens(new int[] {1, 3, 5}), new int[] {});
        h.check("evens({})", evens(new int[] {}), new int[] {});
        h.check("evens({0,-2,7})", evens(new int[] {0, -2, 7}), new int[] {0, -2});

        h.section("6. BONUS mergeSorted");
        h.check("merge({1,4,7}, {2,3,9})", mergeSorted(new int[] {1, 4, 7}, new int[] {2, 3, 9}),
                new int[] {1, 2, 3, 4, 7, 9});
        h.check("merge({}, {1,2})", mergeSorted(new int[] {}, new int[] {1, 2}), new int[] {1, 2});
        h.check("merge({5}, {5})", mergeSorted(new int[] {5}, new int[] {5}), new int[] {5, 5});

        int failures = h.summary();
        if (failures > 0) {
            System.out.println("Stuck? The hints are in README.md. Answers: java Solutions");
        }
        System.exit(failures == 0 ? 0 : 1);
    }
}
