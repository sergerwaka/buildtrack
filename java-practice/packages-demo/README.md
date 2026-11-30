# Packages + interfaces demo

A three-package project that actually compiles. `app` depends on `shapes` and
`util`; `shapes` knows nothing about `app`.

## Layout

```
packages-demo/
├─ src/                     <- source root (the path that matches the packages)
│  ├─ app/Main.java         package app;
│  ├─ shapes/Shape.java     package shapes;      interface
│  ├─ shapes/Resizable.java package shapes;      second interface
│  ├─ shapes/Circle.java    package shapes;
│  ├─ shapes/Rectangle.java package shapes;
│  └─ util/Fmt.java         package util;
└─ out/                     <- compiled .class files, package dirs recreated here
```

Package `shapes` lives in `src/shapes/`. That is not a style preference --
`javac` and `java` both require the directory to match the package name.

## Build and run

From this folder:

```powershell
javac -d out -sourcepath src src/app/Main.java
java -cp out app.Main
```

- `-d out` tells javac to write `out/app/Main.class`, `out/shapes/Circle.class`, ...
  Without `-d`, the `.class` files land next to the `.java` files and pollute
  your source tree.
- `-sourcepath src` lets javac find `shapes/*` and `util/*` by itself, so you
  only name the entry point.
- `-cp out` at run time is the classpath: the root that contains the package
  folders, NOT the package folder itself. `java -cp out/app app.Main` fails.

Expected output:

```
-- polymorphism: one loop, three concrete types --
circle r=2.0   area=  12.57  perimeter=  12.57
rect 3.0x4.0   area=  12.00  perimeter=  14.00  [w x h]
rect 1.0x1.0   area=   1.00  perimeter=   4.00  [w x h]
total area = $25.57
```

## Experiments that teach more than reading does

1. **Break the package rule.** In `src/shapes/Circle.java` change
   `package shapes;` to `package geometry;` and rebuild. Read the error.
2. **Reduce visibility.** Remove `public` from `Rectangle`. `app.Main` fails with
   `Rectangle is not public in shapes; cannot be accessed from outside package`.
   That is *package-private* access doing its job.
3. **Add a class.** Create `src/shapes/Square.java` with `package shapes;` and
   `class Square { }` (no `public`). Compile it, then try to use it from `app` --
   it is invisible outside `shapes`.
4. **Add an interface.** Make `Rotatable` with `void rotate90();`, implement it in
   `Rectangle` only, then use `instanceof Rotatable` in `Main`.
5. **See a default-method clash.** Create two interfaces that both declare
   `default String name()`, implement both in one class, and watch the compiler
   force you to override it (`InterfaceA.super.name()` picks one).
6. **Add a static import.** Replace `Fmt.money(total)` with
   `import static util.Fmt.money;` and call `money(total)` directly.

## Reference

Access modifiers, from most to least restrictive:

| Modifier | Same class | Same package | Subclass elsewhere | Anywhere |
|---|---|---|---|---|
| `private` | yes | no | no | no |
| *(none)* package-private | yes | yes | no | no |
| `protected` | yes | yes | yes | no |
| `public` | yes | yes | yes | yes |

Interface vs abstract class:

| | Interface | Abstract class |
|---|---|---|
| State (fields) | constants only | full instance fields |
| Constructors | none | yes |
| Multiple | implement many | extend one |
| Meaning | "can do" / capability | "is a kind of" / shared skeleton |
| When | unrelated types share a contract | related types share code + state |

Conventions: package names are lowercase reverse-domain (`com.acme.billing`),
no hyphens, no underscores, and never start with a number or a Java keyword.
