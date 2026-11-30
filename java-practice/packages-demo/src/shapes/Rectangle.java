package shapes;

public class Rectangle implements Shape, Resizable {

    private double width;
    private double height;

    public Rectangle(double width, double height) {
        if (width <= 0 || height <= 0) {
            throw new IllegalArgumentException("sides must be > 0");
        }
        this.width = width;
        this.height = height;
    }

    @Override
    public double area() {
        return width * height;
    }

    @Override
    public double perimeter() {
        return 2 * (width + height);
    }

    @Override
    public String name() {
        return String.format("rect %.1fx%.1f", width, height);
    }

    @Override
    public void scale(double factor) {
        if (factor <= 0) {
            throw new IllegalArgumentException("factor must be > 0");
        }
        width *= factor;
        height *= factor;
    }

    /**
     * Overriding a default method: Shape.super.describe() runs the inherited
     * version, then we append extra detail. Without "Shape.super." you would
     * call this same method again and recurse forever.
     */
    @Override
    public String describe() {
        return Shape.super.describe() + "  [w x h]";
    }
}
