package com.example.restaurant.controller;

import com.example.restaurant.dto.EventDTO;

import com.example.restaurant.model.Event;
import com.example.restaurant.service.EventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {
    @Autowired
    private EventService eventService;

    @GetMapping
    public List<EventDTO> getAllEvents() {
        List<Event> events = eventService.getAllEvents();
        return events.stream()
            .map(e -> new EventDTO(e.getId(), e.getEventCode(), e.getCustomerCode(), e.getPackageName(), e.getDate(), e.getTime(), e.getGuests(), e.getStatus(), e.getAdvance(), e.getRemaining(), e.getTotal(), e.getCoordinatorStaffId()))
        .toList();
    }

        @GetMapping("/coordinator/{staffId}")
        public ResponseEntity<?> getEventsForCoordinator(@PathVariable String staffId) {
            try {
                List<Event> events = eventService.getEventsForCoordinator(staffId);
                List<EventDTO> dtos = events.stream().map(e -> new EventDTO(e.getId(), e.getEventCode(), e.getCustomerCode(), e.getPackageName(), e.getDate(), e.getTime(), e.getGuests(), e.getStatus(), e.getAdvance(), e.getRemaining(), e.getTotal(), e.getCoordinatorStaffId())).toList();
                return ResponseEntity.ok(dtos);
            } catch (Exception e) {
                // Provide a helpful hint when schema mismatch occurs
                String msg = e.getMessage() != null ? e.getMessage() : "Unknown error fetching events for coordinator";
                java.util.Map<String, Object> body = new java.util.HashMap<>();
                body.put("error", "Failed to fetch coordinator events");
                body.put("details", msg);
                body.put("hint", "If you recently added 'coordinatorStaffId' to Event, ensure the database column 'coordinator_staff_id' exists and the migration has been applied.");
                return ResponseEntity.status(500).body(body);
            }
        }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        return eventService.getEventById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Event createEvent(@RequestBody Event event) {
        return eventService.createEvent(event);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @RequestBody Event eventDetails) {
        try {
            Event updated = eventService.updateEvent(id, eventDetails);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
}
