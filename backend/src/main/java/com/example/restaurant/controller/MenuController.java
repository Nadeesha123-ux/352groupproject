package com.example.restaurant.controller;

import com.example.restaurant.model.MenuItem;
import com.example.restaurant.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/menu")
public class MenuController {
    @CrossOrigin(origins = "http://localhost:5173")
    // ...existing code...
    @PutMapping("/{id}")
    public MenuItem updateMenuItem(@PathVariable Long id, @RequestBody MenuItem item) {
        MenuItem existing = menuItemRepository.findById(id).orElse(null);
        if (existing == null) return null;
        existing.setName(item.getName());
        existing.setDescription(item.getDescription());
        existing.setPrice(item.getPrice());
        existing.setCategory(item.getCategory());
        existing.setIngredients(item.getIngredients());
        existing.setImage(item.getImage());
        existing.setAvailability(item.getAvailability());
        return menuItemRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public void deleteMenuItem(@PathVariable Long id) {
        menuItemRepository.deleteById(id);
    }
    @Autowired
    private MenuItemRepository menuItemRepository;

    @GetMapping
    public List<MenuItem> getMenu() {
        return menuItemRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<MenuItem> addMenuItem(
        @RequestParam("name") String name,
        @RequestParam("description") String description,
        @RequestParam("price") String price,
        @RequestParam("category") String category,
        @RequestParam("ingredients") String ingredients,
        @RequestParam(value = "image", required = false) MultipartFile imageFile,
        @RequestParam("availability") String availability
    ) {
        String imageUrl = null;
        if (imageFile != null && !imageFile.isEmpty()) {
            String fileName = System.currentTimeMillis() + "_" + imageFile.getOriginalFilename();
            Path imagePath = Paths.get("src/main/resources/static/images/", fileName);
            try {
                Files.createDirectories(imagePath.getParent());
                Files.write(imagePath, imageFile.getBytes());
                imageUrl = "/images/" + fileName;
            } catch (IOException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
            }
        }
        MenuItem menuItem = new MenuItem();
        menuItem.setName(name);
        menuItem.setDescription(description);
        menuItem.setPrice(Double.parseDouble(price));
        menuItem.setCategory(category);
        menuItem.setIngredients(List.of(ingredients.split(",")));
        menuItem.setImage(imageUrl);
        menuItem.setAvailability(Boolean.parseBoolean(availability));
        MenuItem saved = menuItemRepository.save(menuItem);
        return ResponseEntity.ok(saved);
    }
    @CrossOrigin(origins = "http://localhost:5173")
    @PatchMapping("/{id}/availability")
    public ResponseEntity<MenuItem> updateMenuItemAvailability(@PathVariable Long id, @RequestBody(required = true) java.util.Map<String, Object> payload) {
        MenuItem existing = menuItemRepository.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        Boolean availability = (Boolean) payload.get("availability");
        existing.setAvailability(availability);
        MenuItem updated = menuItemRepository.save(existing);
        return ResponseEntity.ok(updated);
    }
}
