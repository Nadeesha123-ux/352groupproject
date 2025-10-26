package com.example.restaurant.service;

import com.example.restaurant.model.Room;
import com.example.restaurant.repository.RoomRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RoomService {
    public void setRoomAvailableWithCheckout(String roomNumber, java.time.LocalDateTime checkoutTime) {
        Room room = roomRepository.findByName(roomNumber);
        if (room != null) {
            room.setStatus("available");
            // If you have a checkout field, set it here. Otherwise, add it to Room model.
            // room.setCheckoutTime(checkoutTime.toString());
            room.setCustomerCode(null);
            roomRepository.save(room);
        }
    }
    public List<Room> generateCustomerCodesForRooms(List<Long> roomIds) {
        List<Room> updatedRooms = new java.util.ArrayList<>();
        for (Long id : roomIds) {
            Room room = roomRepository.findById(id).orElse(null);
            if (room != null && "available".equals(room.getStatus())) {
                String code = "RC" + java.util.UUID.randomUUID().toString().substring(0, 8);
                // Add customerCode field if not present
                try {
                    java.lang.reflect.Field f = Room.class.getDeclaredField("customerCode");
                    f.setAccessible(true);
                    f.set(room, code);
                } catch (Exception e) {
                    // If field doesn't exist, ignore
                }
                room.setStatus("booked");
                roomRepository.save(room);
                updatedRooms.add(room);
            }
        }
        return updatedRooms;
    }
    @Autowired
    private RoomRepository roomRepository;

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public Optional<Room> getRoomById(Long id) {
        return roomRepository.findById(id);
    }

    public Room createRoom(Room room) {
        return roomRepository.save(room);
    }

    public Room updateRoom(Long id, Room roomDetails) {
        Room room = roomRepository.findById(id).orElseThrow();
        // Update fields as needed
        room.setName(roomDetails.getName());
        room.setCapacity(roomDetails.getCapacity());
        room.setStatus(roomDetails.getStatus());
        return roomRepository.save(room);
    }

    public void deleteRoom(Long id) {
        roomRepository.deleteById(id);
    }
}
