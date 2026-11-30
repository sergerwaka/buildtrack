package shapes;

/** A circle implements two interfaces, so it is usable as both types. */
public class Circle implements Shape, Resizable {

    private double radius;   // private: only this class touches the state

    public Circle(double radius) {
        if (radius <= 0) {
            throw new IllegalArgumentException("radius must be > 0");
        }
        this.radius = radius;
    }

    @Override
    public double area() {
        return Math.PI * radius * radius;
    }

    @Override
    public double perimeter() {
        return 2 * Math.PI * radius;
    }

    @Override
    public String name() {
        return String.format("circle r=%.1f", radius);
    }

    @Override
    public void scale(double factor) {
        if (factor <= 0) {
            throw new IllegalArgumentException("factor must be > 0");
        }
        radius *= factor;
    }
}
