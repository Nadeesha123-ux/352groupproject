package com.example.restaurant.repository;

import com.example.restaurant.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByUsernameAndPassword(String username, String password);
    User findByUsernameAndPasswordAndRole(String username, String password, String role);
    User findByUsername(String username);
    // Additional lookup helpers to handle legacy/sample data that stores email or staff_id
    User findByEmailAndPassword(String email, String password);
    User findByStaffIdAndPassword(String staffId, String password);
}
