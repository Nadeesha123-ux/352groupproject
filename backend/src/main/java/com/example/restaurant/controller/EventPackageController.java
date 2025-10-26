package com.example.restaurant.controller;

import com.example.restaurant.model.EventPackage;
import com.example.restaurant.service.EventPackageService;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/event-packages")
public class EventPackageController {
    @Autowired
    private EventPackageService eventPackageService;

    @GetMapping
    public List<EventPackage> getAllEventPackages() {
        return eventPackageService.getAllEventPackages();
    }

    @PostMapping
    public ResponseEntity<?> createEventPackage(@RequestHeader(value = "role", required = false) String role, @RequestBody EventPackage eventPackage) {
        if (role == null || !("admin".equals(role) || "event coordinator".equals(role))) {
            return ResponseEntity.status(403).body("Forbidden: only admin or event coordinator can create packages");
        }
        // Basic server-side validation
        if (eventPackage.getName() == null || eventPackage.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Name is required");
        }
        if (eventPackage.getDescription() == null || eventPackage.getDescription().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Description is required");
        }
        if (eventPackage.getPrice() <= 0) {
            return ResponseEntity.badRequest().body("Price must be greater than 0");
        }
        if (eventPackage.getMinGuests() <= 0) {
            return ResponseEntity.badRequest().body("Min guests must be at least 1");
        }
        if (eventPackage.getMaxGuests() < eventPackage.getMinGuests()) {
            return ResponseEntity.badRequest().body("Max guests must be >= min guests");
        }
        EventPackage created = eventPackageService.createEventPackage(eventPackage);
        return ResponseEntity.ok(created);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<EventPackage> updateEventPackage(@RequestHeader(value = "role", required = false) String role, @PathVariable Long id, @RequestBody EventPackage pkg) {
        if (role == null || !("admin".equals(role) || "event coordinator".equals(role))) {
            return ResponseEntity.status(403).build();
        }
        try {
            EventPackage existing = eventPackageService.getAllEventPackages().stream().filter(p -> p.getId().equals(id)).findFirst().orElseThrow();
            // validate incoming fields
            if (pkg.getName() == null || pkg.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            if (pkg.getDescription() == null || pkg.getDescription().trim().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            if (pkg.getPrice() <= 0) {
                return ResponseEntity.badRequest().build();
            }
            if (pkg.getMinGuests() <= 0) {
                return ResponseEntity.badRequest().build();
            }
            if (pkg.getMaxGuests() < pkg.getMinGuests()) {
                return ResponseEntity.badRequest().build();
            }
            existing.setName(pkg.getName());
            existing.setDescription(pkg.getDescription());
            existing.setPrice(pkg.getPrice());
            existing.setMinGuests(pkg.getMinGuests());
            existing.setMaxGuests(pkg.getMaxGuests());
            existing.setImage(pkg.getImage());
            EventPackage saved = eventPackageService.createEventPackage(existing);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEventPackage(@RequestHeader(value = "role", required = false) String role, @PathVariable Long id) {
        if (role == null || !("admin".equals(role) || "event coordinator".equals(role))) {
            return ResponseEntity.status(403).build();
        }
        try {
            eventPackageService.deleteEventPackage(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<?> uploadImage(@RequestHeader(value = "role", required = false) String role, @PathVariable Long id, @RequestParam("file") MultipartFile file) {
        if (role == null || !("admin".equals(role) || "event coordinator".equals(role))) {
            return ResponseEntity.status(403).body("Forbidden: only admin or event coordinator can upload images");
        }
        if (file.isEmpty()) return ResponseEntity.badRequest().body("Empty file");
        try {
            // Save to runtime uploads directory (./uploads) so files are served from filesystem
            String uploadsDir = "./uploads";
            File dir = new File(uploadsDir);
            if (!dir.exists()) dir.mkdirs();
            String filename = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path dest = Paths.get(uploadsDir).resolve(filename);
            Files.copy(file.getInputStream(), dest);
            // Update package record image field
            EventPackage existing = eventPackageService.getAllEventPackages().stream().filter(p -> p.getId().equals(id)).findFirst().orElse(null);
            if (existing == null) {
                // remove the uploaded file if we created it
                try { Files.deleteIfExists(dest); } catch (Exception ex) { /* ignore */ }
                return ResponseEntity.status(404).body("Event package not found");
            }
            existing.setImage("/uploads/" + filename);
            eventPackageService.createEventPackage(existing);
            return ResponseEntity.ok(java.util.Map.of("url", "/uploads/" + filename, "filename", filename));
        } catch (IOException e) {
            return ResponseEntity.status(500).body("Failed to save file: " + e.getMessage());
        }
    }
}
