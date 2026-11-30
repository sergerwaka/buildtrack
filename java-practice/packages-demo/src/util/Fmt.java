package util;

/**
 * Formatting helpers.
 *
 * "final class + private constructor" is the classic utility-class shape:
 * nobody can instantiate it and nobody can extend it.
 */
public final class Fmt {

    private Fmt() {
        throw new AssertionError("no instances");
    }

    public static String money(double value) {
        return String.format("$%,.2f", value);
    }
}
