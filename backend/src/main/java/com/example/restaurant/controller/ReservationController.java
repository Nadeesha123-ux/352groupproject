package com.example.restaurant.controller;

import com.example.restaurant.model.Reservation;
import com.example.restaurant.service.ReservationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {
    // Removed: getReservationsByUserEmail endpoint, as ReservationService no longer has this method
    // Get all reservations for a specific customerId (registered customer)
    @GetMapping("/customer/{customerId}")
    public List<Reservation> getReservationsByCustomerId(@PathVariable String customerId) {
        return reservationService.getReservationsByCustomerId(customerId);
    }
    @Autowired
    private com.example.restaurant.service.TableService tableService;
    @Autowired
    private com.example.restaurant.service.RoomService roomService;
    @Autowired
    private com.example.restaurant.service.PaymentService paymentService;

    // Complete table reservation
    @PostMapping("/table/{id}/complete")
    public ResponseEntity<Void> completeTableReservation(@PathVariable Long id) {
        var reservationOpt = reservationService.getReservationById(id);
        if (reservationOpt.isPresent()) {
            var reservation = reservationOpt.get();
            if ("table".equalsIgnoreCase(reservation.getType())) {
                // Mark table as available
                tableService.setTableAvailable(reservation.getTableNumber());
                // Create payment
                com.example.restaurant.model.Payment payment = new com.example.restaurant.model.Payment();
                payment.setAmount(200);
                payment.setMethod("cash");
                payment.setStatus("completed");
                payment.setDate(java.time.LocalDate.now().toString());
                payment.setOrderRef("table:" + reservation.getTableNumber());
                paymentService.createPayment(payment);
                // Update reservation status before deletion (for audit/UI refresh)
                reservation.setStatus("completed");
                reservationService.updateReservation(id, reservation);
                // Delete reservation
                reservationService.deleteReservation(id);
                return ResponseEntity.ok().build();
            }
        }
        return ResponseEntity.notFound().build();
    }

    // Complete room booking
    @PostMapping("/room/{id}/complete")
    public ResponseEntity<Void> completeRoomBooking(@PathVariable Long id) {
        var reservationOpt = reservationService.getReservationById(id);
        if (reservationOpt.isPresent()) {
            var reservation = reservationOpt.get();
            if ("room".equalsIgnoreCase(reservation.getType())) {
                // Mark room as available and set checkout time
                roomService.setRoomAvailableWithCheckout(reservation.getTableNumber(), java.time.LocalDateTime.now());
                // Create payment
                com.example.restaurant.model.Payment payment = new com.example.restaurant.model.Payment();
                payment.setAmount(15000);
                payment.setMethod("cash");
                payment.setStatus("completed");
                payment.setDate(java.time.LocalDate.now().toString());
                payment.setOrderRef("room:" + reservation.getTableNumber());
                paymentService.createPayment(payment);
                // Update reservation status before deletion (for audit/UI refresh)
                reservation.setStatus("completed");
                reservationService.updateReservation(id, reservation);
                // Delete reservation
                reservationService.deleteReservation(id);
                return ResponseEntity.ok().build();
            }
        }
        return ResponseEntity.notFound().build();
    }
    @Autowired
    private ReservationService reservationService;
    @Autowired
    private com.example.restaurant.repository.UserRepository userRepository;

    @GetMapping
    public List<com.example.restaurant.dto.ReservationDTO> getAllReservations() {
        return reservationService.getAllReservations();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reservation> getReservationById(@PathVariable Long id) {
        return reservationService.getReservationById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Reservation> createReservation(@RequestBody Reservation reservation, Principal principal) {
        // If frontend didn't send userId but request is authenticated, try to map principal -> user
        if ((reservation.getUserId() == null || reservation.getUserId() == 0L) && principal != null) {
            try {
                var u = userRepository.findByUsername(principal.getName());
                if (u != null) {
                    reservation.setUserId(u.getId());
                }
            } catch (Exception ignored) {
                // ignore lookup errors and allow guest booking if mapping fails
            }
        }
        Reservation saved = reservationService.createReservation(reservation);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Reservation> updateReservation(@PathVariable Long id, @RequestBody Reservation reservationDetails) {
        try {
            Reservation updated = reservationService.updateReservation(id, reservationDetails);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReservation(@PathVariable Long id) {
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }
}
