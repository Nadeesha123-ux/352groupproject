package com.example.restaurant.controller;

import com.example.restaurant.model.Room;
import com.example.restaurant.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    // Invalidate customer code and mark room as available (booking complete)
    @PostMapping("/{id}/invalidate-code")
    public ResponseEntity<Room> invalidateCustomerCode(@PathVariable Long id) {
        Room room = roomService.getRoomById(id).orElse(null);
        if (room != null) {
            try {
                java.lang.reflect.Field f = Room.class.getDeclaredField("customerCode");
                f.setAccessible(true);
                f.set(room, null);
            } catch (Exception e) {
                // If field doesn't exist, ignore
            }
            room.setStatus("available");
            roomService.createRoom(room);
        }
        return ResponseEntity.ok(room);
    }
    // Generate customer code for selected rooms
    @PostMapping("/generate-customer-code")
    public ResponseEntity<?> generateCustomerCodeForRooms(@RequestBody RoomCodeRequest request) {
        System.out.println("[RoomController] Received roomIds: " + request.getRoomIds());
        try {
            List<Room> updatedRooms = roomService.generateCustomerCodesForRooms(request.getRoomIds());
            if (updatedRooms == null || updatedRooms.isEmpty()) {
                System.out.println("[RoomController] No rooms updated. Possible reasons: room not found, not available, or database mismatch.");
            } else {
                System.out.println("[RoomController] Customer codes generated for rooms: " + updatedRooms);
            }
            return ResponseEntity.ok(updatedRooms);
        } catch (Exception e) {
            System.out.println("[RoomController] ERROR: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Internal server error: " + e.getMessage());
        }
    }

    // DTO for request
    public static class RoomCodeRequest {
        private List<Long> roomIds;
        public List<Long> getRoomIds() { return roomIds; }
        public void setRoomIds(List<Long> roomIds) { this.roomIds = roomIds; }
    }
    @Autowired
    private RoomService roomService;

    @GetMapping
    public List<Room> getAllRooms() {
        return roomService.getAllRooms();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Room> getRoomById(@PathVariable Long id) {
        return roomService.getRoomById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Room createRoom(@RequestBody Room room) {
        return roomService.createRoom(room);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Room> updateRoom(@PathVariable Long id, @RequestBody Room roomDetails) {
        try {
            Room updated = roomService.updateRoom(id, roomDetails);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.noContent().build();
    }
}
