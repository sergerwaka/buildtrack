package shapes;

/**
 * A capability: anything with an area and a perimeter.
 *
 * An interface states WHAT an object can do, never HOW it stores its state.
 * Note there is no "public" on the methods -- interface methods are
 * implicitly public and abstract.
 */
public interface Shape {

    double area();

    double perimeter();

    /** Every implementation must supply a printable name. */
    String name();

    /**
     * A default method: concrete behaviour implementations inherit for free.
     * Classes may override it (see Rectangle) but do not have to.
     */
    default String describe() {
        return String.format("%-14s area=%7.2f  perimeter=%7.2f", name(), area(), perimeter());
    }

    /**
     * A static method: called as Shape.unitSquare(), never on an instance.
     * Interfaces can hold behaviour that is not tied to any object.
     */
    static Shape unitSquare() {
        return new Rectangle(1, 1);
    }

    /** Fields in an interface are implicitly public static final constants. */
    int MIN_SIDES = 3;
}
