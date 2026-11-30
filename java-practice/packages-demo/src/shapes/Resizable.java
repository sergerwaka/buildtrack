package shapes;

/**
 * A second, independent capability. A class can implement many interfaces,
 * which is how Java gets "multiple inheritance of type" without the diamond
 * problem that multiple class inheritance causes.
 */
public interface Resizable {

    /**
     * Grows or shrinks this object in place.
     * Implementations must reject factor <= 0.
     */
    void scale(double factor);
}
