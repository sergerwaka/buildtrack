import java.util.Arrays;

/**
 * A tiny test harness so the practice files stay focused on arrays
 * instead of on test frameworks.
 *
 * Nothing here needs to be edited.
 */
public class Harness {

    private int pass = 0;
    private int fail = 0;

    /** Prints a heading before a group of checks. */
    public void section(String title) {
        System.out.println();
        System.out.println("== " + title + " ==");
    }

    public void check(String name, int actual, int expected) {
        report(actual == expected, name, "expected " + expected + ", got " + actual);
    }

    public void check(String name, double actual, double expected) {
        boolean ok = Math.abs(actual - expected) < 1e-9;
        report(ok, name, "expected " + expected + ", got " + actual);
    }

    public void check(String name, boolean actual, boolean expected) {
        report(actual == expected, name, "expected " + expected + ", got " + actual);
    }

    public void check(String name, int[] actual, int[] expected) {
        boolean ok = Arrays.equals(actual, expected);
        report(ok, name, "expected " + Arrays.toString(expected) + ", got " + Arrays.toString(actual));
    }

    private void report(boolean ok, String name, String detail) {
        if (ok) {
            pass++;
            System.out.println("  PASS  " + name);
        } else {
            fail++;
            System.out.println("  FAIL  " + name + "   ->   " + detail);
        }
    }

    /** Prints the totals and returns how many checks failed. */
    public int summary() {
        int total = pass + fail;
        System.out.println();
        System.out.println("---------------------------------------------");
        System.out.println(pass + "/" + total + " checks passed, " + fail + " failed.");
        if (fail == 0) {
            System.out.println("All green. Nice work.");
        } else {
            System.out.println("Fix the FAIL lines above, then recompile and run again.");
        }
        return fail;
    }
}
