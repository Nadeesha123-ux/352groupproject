package com.example.restaurant.controller;

import com.example.restaurant.model.Staff;
import com.example.restaurant.repository.StaffRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/staff")
public class StaffController {
    @PostMapping
    public ResponseEntity<Staff> addStaff(@RequestBody Staff staff) {
        Staff saved = staffRepository.save(staff);
        return ResponseEntity.ok(saved);
    }
    @Autowired
    private StaffRepository staffRepository;

    @GetMapping
    public List<Staff> getAllStaff() {
        return staffRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Staff> getStaffById(@PathVariable Long id) {
        return staffRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Staff> updateStaff(@PathVariable Long id, @RequestBody Staff staffDetails) {
        return staffRepository.findById(id)
                .map(staff -> {
                    staff.setName(staffDetails.getName());
                    staff.setEmail(staffDetails.getEmail());
                    staff.setPhone(staffDetails.getPhone());
                    staff.setAddress(staffDetails.getAddress());
                    staff.setRole(staffDetails.getRole());
                    staff.setSalary(staffDetails.getSalary());
                    staff.setProfileImage(staffDetails.getProfileImage());
                    staff.setEnrollDate(staffDetails.getEnrollDate());
                    staff.setResignDate(staffDetails.getResignDate());
                    return ResponseEntity.ok(staffRepository.save(staff));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStaff(@PathVariable Long id) {
        staffRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
