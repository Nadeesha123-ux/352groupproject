package com.example.restaurant.service;

import com.example.restaurant.model.Reservation;
import com.example.restaurant.repository.ReservationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ReservationService {
    @Autowired
    private com.example.restaurant.repository.UserRepository userRepository;
    @Autowired
    private ReservationRepository reservationRepository;

    public List<Reservation> getReservationsByCustomerId(String customerId) {
        // Convert customerId to Long for userId lookup
        try {
            Long userId = Long.valueOf(customerId);
            return reservationRepository.findByUserId(userId);
        } catch (NumberFormatException e) {
            return List.of();
        }
    }

    // public List<Reservation> getReservationsByUserEmail(String email) {
    //     // Method removed: ReservationRepository does not have findByUserEmail
    //     return List.of();
    // }

    public List<com.example.restaurant.dto.ReservationDTO> getAllReservations() {
        List<Reservation> reservations = reservationRepository.findAll();
        List<com.example.restaurant.dto.ReservationDTO> dtos = new java.util.ArrayList<>();
        for (Reservation r : reservations) {
            String customerCode = null;
            String customerName = null;
            if (r.getUserId() != null) {
                var userOpt = userRepository.findById(r.getUserId());
                if (userOpt.isPresent()) {
                    var user = userOpt.get();
                    customerCode = user.getUsername();
                    customerName = user.getName();
                }
            }
            dtos.add(new com.example.restaurant.dto.ReservationDTO(
                r.getId(),
                customerCode,
                customerName,
                r.getType(),
                r.getTableNumber(),
                r.getDate(),
                r.getTime(),
                r.getGuests(),
                r.getStatus()
            ));
        }
        return dtos;
    }

    public Optional<Reservation> getReservationById(Long id) {
        return reservationRepository.findById(id);
    }

    public Reservation createReservation(Reservation reservation) {
        // Set default status if not provided
        if (reservation.getStatus() == null || reservation.getStatus().isEmpty()) {
            if ("table".equalsIgnoreCase(reservation.getType())) {
                reservation.setStatus("pending");
            } else if ("room".equalsIgnoreCase(reservation.getType())) {
                reservation.setStatus("booked");
            } else {
                reservation.setStatus("pending");
            }
        }
        // Ensure all required fields are set
        if (reservation.getDate() == null) {
            reservation.setDate(java.time.LocalDate.now().toString());
        }
        if (reservation.getTime() == null) {
            reservation.setTime(java.time.LocalTime.now().toString().substring(0,5));
        }
        return reservationRepository.save(reservation);
    }

    public Reservation updateReservation(Long id, Reservation reservationDetails) {
        Reservation reservation = reservationRepository.findById(id).orElseThrow();
        // Update fields as needed
    reservation.setDate(reservationDetails.getDate());
    reservation.setTime(reservationDetails.getTime());
    reservation.setTableNumber(reservationDetails.getTableNumber());
    reservation.setUserId(reservationDetails.getUserId());
    reservation.setGuests(reservationDetails.getGuests());
        return reservationRepository.save(reservation);
    }

    public void deleteReservation(Long id) {
        reservationRepository.deleteById(id);
    }
}
