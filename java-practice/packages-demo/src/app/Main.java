package app;

// Only classes from OTHER packages need importing. Nothing in package "app"
// is visible here because the package contains just this file.
import shapes.Circle;
import shapes.Rectangle;
import shapes.Resizable;
import shapes.Shape;
import util.Fmt;

public class Main {

    public static void main(String[] args) {

        // The array's type is the interface, so the loop below never needs to
        // know which concrete classes are inside it.
        Shape[] shapes = {
            new Circle(2),
            new Rectangle(3, 4),
            Shape.unitSquare()
        };

        System.out.println("-- polymorphism: one loop, three concrete types --");
        double total = 0;
        for (Shape s : shapes) {
            System.out.println(s.describe());
            total += s.area();
        }
        System.out.println("total area = " + Fmt.money(total));

        System.out.println();
        System.out.println("-- capability check: only Resizable shapes can scale --");
        for (Shape s : shapes) {
            // Pattern-matching instanceof (Java 16+): test and bind in one step.
            if (s instanceof Resizable r) {
                r.scale(2);
                System.out.println("scaled -> " + s.describe());
            } else {
                System.out.println(s.name() + " is not resizable");
            }
        }
    }
}
