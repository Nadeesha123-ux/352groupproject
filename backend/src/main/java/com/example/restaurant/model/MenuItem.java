package com.example.restaurant.model;

import jakarta.persistence.ElementCollection;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "menu")
public class MenuItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String description;
    private Double price;
    private String image;
    private String category;
    // Historically ingredients were modelled as an ElementCollection which requires a join table.
    // Some deployments do not have the join table, so we persist ingredients as a comma-separated
    // string in `ingredients_text` and expose a List<String> via the getter. This keeps the
    // repository findAll() and JSON serialization stable even if the join table is missing.
    //@ElementCollection
    //private java.util.List<String> ingredients;
    @Column(name = "ingredients_text")
    private String ingredientsText;
    private Boolean availability;

    // Getters and setters
    public String getCategory() {
        return category;
    }
    public void setCategory(String category) {
        this.category = category;
    }
    public java.util.List<String> getIngredients() {
        if (this.ingredientsText == null) return new java.util.ArrayList<>();
        String[] parts = this.ingredientsText.split(",");
        java.util.List<String> list = new java.util.ArrayList<>();
        for (String p : parts) {
            String t = p.trim();
            if (!t.isEmpty()) list.add(t);
        }
        return list;
    }
    public void setIngredients(java.util.List<String> ingredients) {
        if (ingredients == null) {
            this.ingredientsText = null;
            return;
        }
        this.ingredientsText = String.join(",", ingredients);
    }
    public Boolean getAvailability() {
        return availability;
    }
    public void setAvailability(Boolean availability) {
        this.availability = availability;
    }
        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public Double getPrice() {
            return price;
        }

        public void setPrice(Double price) {
            this.price = price;
        }

        public String getImage() {
            return image;
        }

        public void setImage(String image) {
            this.image = image;
        }
    // ...
}
