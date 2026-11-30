/**
 * Reference answers for Exercises.java, with the same test suite.
 *
 * Run: java Solutions
 *
 * Peek only after you have tried the task yourself -- reading a solution feels
 * productive but does not build the skill. The point is the struggle, briefly.
 */
public class Solutions {

    // 1. average
    static double average(int[] a) {
        if (a.length == 0) {
            return 0.0;
        }
        int sum = 0;
        for (int value : a) {
            sum += value;
        }
        return (double) sum / a.length;   // cast: otherwise int / int truncates
    }

    // 2. max
    static int max(int[] a) {
        int best = a[0];                  // seed with real data, not 0
        for (int i = 1; i < a.length; i++) {
            if (a[i] > best) {
                best = a[i];
            }
        }
        return best;
    }

    // 3. reverse in place
    static void reverse(int[] a) {
        for (int i = 0; i < a.length / 2; i++) {   // halfway: the rest is already swapped
            int j = a.length - 1 - i;
            int temp = a[i];
            a[i] = a[j];
            a[j] = temp;
        }
    }

    // 4. countAboveAverage
    static int countAboveAverage(int[] a) {
        double avg = average(a);          // reuse instead of recomputing by hand
        int count = 0;
        for (int value : a) {
            if (value > avg) {            // strict: equal is not above
                count++;
            }
        }
        return count;
    }

    // 5. evens
    static int[] evens(int[] src) {
        int count = 0;
        for (int value : src) {
            if (value % 2 == 0) {
                count++;
            }
        }
        int[] out = new int[count];       // exact size, so no trailing zeros
        int k = 0;
        for (int value : src) {
            if (value % 2 == 0) {
                out[k] = value;
                k++;
            }
        }
        return out;
    }

    // 6. BONUS mergeSorted
    static int[] mergeSorted(int[] a, int[] b) {
        int[] out = new int[a.length + b.length];
        int i = 0, j = 0, k = 0;
        while (i < a.length && j < b.length) {
            if (a[i] <= b[j]) {
                out[k] = a[i];
                i++;
            } else {
                out[k] = b[j];
                j++;
            }
            k++;
        }
        while (i < a.length) {            // leftover tails
            out[k] = a[i];
            i++;
            k++;
        }
        while (j < b.length) {
            out[k] = b[j];
            j++;
            k++;
        }
        return out;
    }

    // ------------- same tests as Exercises.main -------------
    public static void main(String[] args) {
        Harness h = new Harness();
        System.out.println("Arrays practice -- reference answers");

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
        System.exit(failures == 0 ? 0 : 1);
    }
}
