# Class diagrams (backend models)

This folder contains class-diagram sources for the backend entities.

Files:
- `class_diagram.puml` - PlantUML source (recommended for rendering to PNG/SVG)
- `class_diagram.mmd` - Mermaid source (quick inline in Markdown or in Mermaid live editor)

How to render PlantUML locally (requires Java & PlantUML):

```powershell
# from project root
java -jar path/to/plantuml.jar docs/diagrams/class_diagram.puml
# output: docs/diagrams/class_diagram.png
```

Or use VS Code PlantUML extension to preview and export.

Mermaid example (render in a Markdown preview that supports Mermaid or at mermaid.live):

```mermaid
classDiagram
  class User {
    Long id
    String username
    String email
    String role
    Long refId
  }
  class Customer {
    Long id
    String customerId
    String name
  }
  class MenuItem {
    Long id
    String name
    Double price
  }
  class Order {
    Long id
    Integer quantity
    String status
  }

  Order --> User : user (ManyToOne)
  Order --> MenuItem : menuItem (ManyToOne)
  Order --> Customer : customer (ManyToOne)
```

If you want, I can render PNG/SVG for you and add it to the docs folder (I can call a PlantUML renderer locally if you want).

CI rendering
------------

This repository contains a GitHub Actions workflow at `.github/workflows/render-diagrams.yml` that will render all `*.puml` files under `docs/diagrams/` into PNG and SVG and commit the generated images back to the repository when you run the workflow (or push a `.puml` change).

Render locally (Docker)
-----------------------

If you don't want to install PlantUML/Java locally you can render diagrams with Docker:

```powershell
# from repository root
docker run --rm -v ${PWD}:/workspace plantuml/plantuml:jetty -tpng -o docs/diagrams docs/diagrams/*.puml
docker run --rm -v ${PWD}:/workspace plantuml/plantuml:jetty -tsvg -o docs/diagrams docs/diagrams/*.puml
```

Render locally (PlantUML jar)
-----------------------------

If you have Java and PlantUML jar:

```powershell
java -jar path/to/plantuml.jar -tpng -o docs/diagrams docs/diagrams/*.puml
java -jar path/to/plantuml.jar -tsvg -o docs/diagrams docs/diagrams/*.puml
```