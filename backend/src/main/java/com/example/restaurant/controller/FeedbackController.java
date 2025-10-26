package com.example.restaurant.controller;

import com.example.restaurant.model.Feedback;
import com.example.restaurant.service.FeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {
    @Autowired
    private FeedbackService feedbackService;

    @GetMapping
    public List<Feedback> getAllFeedback() {
        return feedbackService.getAllFeedback();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Feedback> getFeedbackById(@PathVariable Long id) {
        return feedbackService.getFeedbackById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Feedback createFeedback(@RequestBody Feedback feedback) {
        return feedbackService.createFeedback(feedback);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Feedback> updateFeedback(@PathVariable Long id, @RequestBody Feedback feedbackDetails) {
        try {
            Feedback updated = feedbackService.updateFeedback(id, feedbackDetails);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable Long id) {
        feedbackService.deleteFeedback(id);
        return ResponseEntity.noContent().build();
    }
    // Get feedback for orders
    @GetMapping("/orders")
    public List<Feedback> getOrderFeedback() {
        return feedbackService.getAllFeedback().stream()
            .filter(f -> f.getComments() != null && f.getComments().toLowerCase().contains("order"))
            .toList();
    }

    // Get feedback for menu
    @GetMapping("/menu")
    public List<Feedback> getMenuFeedback() {
        return feedbackService.getAllFeedback().stream()
            .filter(f -> f.getComments() != null && f.getComments().toLowerCase().contains("menu"))
            .toList();
    }

    // Get feedback for events
    @GetMapping("/events")
    public List<Feedback> getEventFeedback() {
        return feedbackService.getAllFeedback().stream()
            .filter(f -> f.getComments() != null && f.getComments().toLowerCase().contains("event"))
            .toList();
    }

    // Get feedback for restaurant
    @GetMapping("/restaurant")
    public List<Feedback> getRestaurantFeedback() {
        return feedbackService.getAllFeedback().stream()
            .filter(f -> f.getComments() != null && f.getComments().toLowerCase().contains("restaurant"))
            .toList();
    }
}
