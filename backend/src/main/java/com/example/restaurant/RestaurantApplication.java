package com.example.restaurant;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class RestaurantApplication {
    // ...existing code...
    // Ensure static resources from /images are served
    // Spring Boot by default serves static files from src/main/resources/static
    // No extra config needed unless you want to customize the path
    public static void main(String[] args) {
        SpringApplication.run(RestaurantApplication.class, args);
    }
}
