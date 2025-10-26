package com.example.restaurant.model;

import jakarta.persistence.*;

@Entity
@Table(name = "event_package")
public class EventPackage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String description;
    private double price;
    @Column(name = "min_guests")
    private int minGuests;
    @Column(name = "max_guests")
    private int maxGuests;
    @Column(name = "image")
    private String image;

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public int getMinGuests() { return minGuests; }
    public void setMinGuests(int minGuests) { this.minGuests = minGuests; }
    public int getMaxGuests() { return maxGuests; }
    public void setMaxGuests(int maxGuests) { this.maxGuests = maxGuests; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
}
