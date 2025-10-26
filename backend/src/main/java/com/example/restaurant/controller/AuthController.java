// ...existing code...
package com.example.restaurant.controller;
import com.example.restaurant.dto.StaffLoginRequest;
import com.example.restaurant.model.Staff;
import com.example.restaurant.repository.StaffRepository;

import com.example.restaurant.model.User;
import com.example.restaurant.repository.UserRepository;
import com.example.restaurant.model.Customer;
import com.example.restaurant.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    // Staff login endpoint (accept generic payload to avoid early classloading of User)
    @PostMapping("/staff-login")
    public ResponseEntity<?> staffLogin(@RequestBody java.util.Map<String, Object> req) {
        String username = req.getOrDefault("username", req.getOrDefault("staffId", "")).toString();
        String password = req.getOrDefault("password", "").toString();
        // Try multiple lookup strategies (username, email, staffId) to handle sample/legacy data
        User user = userRepository.findByUsernameAndPassword(username, password);
        if (user == null) user = userRepository.findByEmailAndPassword(username, password);
        if (user == null) user = userRepository.findByStaffIdAndPassword(username, password);
        if (user != null && ("receptionist".equals(user.getRole()) || "chef".equals(user.getRole()) || "admin".equals(user.getRole()) || "event coordinator".equals(user.getRole()))) {
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }
    // Get staff profile by staffId
    @GetMapping("/staff/{staffId}")
    public ResponseEntity<?> getStaffProfile(@PathVariable String staffId) {
        Staff staff = staffRepository.findByStaffId(staffId);
        if (staff == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Staff not found");
        }
        return ResponseEntity.ok(staff);
    }
    @Autowired
    private StaffRepository staffRepository;
    @Autowired
    private CustomerRepository customerRepository;
    // Admin-only endpoint to register staff
    @PostMapping("/register-staff")
    public ResponseEntity<?> registerStaff(@RequestHeader("role") String role, @RequestBody Staff staffReq) {
        if (!"admin".equals(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admin can add staff members.");
        }
        // Validate role value to avoid DB enum truncation
        java.util.Set<String> allowedRoles = new java.util.HashSet<>();
        allowedRoles.add("receptionist");
        allowedRoles.add("chef");
        allowedRoles.add("admin");
        allowedRoles.add("event coordinator");
        if (staffReq.getRole() == null || !allowedRoles.contains(staffReq.getRole())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid role. Allowed: receptionist, chef, admin, event coordinator");
        }
        // Save staff in staff table
        Staff staff = new Staff();
        staff.setStaffId(staffReq.getStaffId());
        staff.setName(staffReq.getName());
        staff.setEmail(staffReq.getEmail());
        staff.setPhone(staffReq.getPhone());
        staff.setAddress(staffReq.getAddress());
        staff.setNic(staffReq.getNic());
        staff.setRole(staffReq.getRole());
        staff.setSalary(staffReq.getSalary());
        // Always set enrollDate to current date
        staff.setEnrollDate(java.time.LocalDate.now().toString());
        // Set resignDate to NULL unless provided
        if (staffReq.getResignDate() == null || staffReq.getResignDate().isEmpty()) {
            staff.setResignDate(null);
        } else {
            staff.setResignDate(staffReq.getResignDate());
        }
        staff.setProfileImage(staffReq.getProfileImage());
        try {
            staffRepository.save(staff);
        } catch (Exception e) {
            // Return a clearer error message if DB enum constraint or other issue occurs
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to save staff: " + e.getMessage());
        }

        // Save user in users table
        User user = new User();
        user.setUsername(staffReq.getStaffId());
        user.setEmail(staffReq.getEmail());
        user.setPassword(staffReq.getPassword());
        user.setName(staffReq.getName());
        user.setRole(staffReq.getRole());
        user.setStaffId(staffReq.getStaffId());
        user.setPhone(staffReq.getPhone());
        user.setProfileImage(staffReq.getProfileImage());
        user.setRefId(staff.getId());
        try {
            userRepository.save(user);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to save user: " + e.getMessage());
        }

        return ResponseEntity.ok(user);
    }
    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody java.util.Map<String, Object> req) {
        // Accept either email or username for login
        String username = req.getOrDefault("username", req.getOrDefault("email", "")).toString();
        String password = req.getOrDefault("password", "").toString();
        User user = userRepository.findByUsernameAndPassword(username, password);
        if (user == null) user = userRepository.findByEmailAndPassword(username, password);
        if (user == null) user = userRepository.findByStaffIdAndPassword(username, password);
        if (user != null) return ResponseEntity.ok(user);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody java.util.Map<String, Object> req) {
        String role = req.getOrDefault("role", "").toString();
        String username = req.getOrDefault("username", req.getOrDefault("email", "")).toString();
        String password = req.getOrDefault("password", "").toString();
        String email = req.getOrDefault("email", "").toString();
        String name = req.getOrDefault("name", "").toString();
        String phone = req.getOrDefault("phone", "").toString();
        String profileImage = req.getOrDefault("profileImage", "").toString();

        // If role is customer, save customer first, then user with customer_id
        if ("customer".equalsIgnoreCase(role)) {
            Customer customer = new Customer();
            customer.setCustomerId(username);
            customer.setName(name);
            customer.setEmail(email);
            customer.setPhone(phone);
            customer.setProfileImage(profileImage);
            customerRepository.save(customer);

            User user = new User();
            user.setUsername(username);
            user.setPassword(password);
            user.setRole(role);
            user.setEmail(email);
            user.setName(name);
            user.setPhone(phone);
            userRepository.save(user);

            java.util.Map<String, Object> response = new java.util.HashMap<>();
            response.put("user", user);
            response.put("customerId", customer.getCustomerId());
            return ResponseEntity.ok(response);
        } else {
            // Non-customer registration (e.g., staff)
            User user = new User();
            user.setUsername(username);
            user.setPassword(password);
            user.setRole(role);
            user.setEmail(email);
            user.setName(name);
            user.setPhone(phone);
            userRepository.save(user);
            return ResponseEntity.ok(user);
        }
    }

}
