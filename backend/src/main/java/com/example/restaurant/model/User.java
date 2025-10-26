package com.example.restaurant.model;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Column(name = "staff_id")
    private String staffId;

    @Column(name = "profile_image")
    private String profileImage;
    public String getStaffId() { return staffId; }
    public void setStaffId(String staffId) { this.staffId = staffId; }
    public String getProfileImage() { return profileImage; }
    public void setProfileImage(String profileImage) { this.profileImage = profileImage; }
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String username; // staffId or customerId
    private String email;
    private String password;
    private String role;
    @Column(name = "ref_id")
    private Long refId; // references customer or staff table
    private String name;
    private String phone;

    public User() {}

    public User(String username, String password, String role, Long refId) {
        this.username = username;
        this.password = password;
        this.role = role;
        this.refId = refId;
    // name and phone can be set separately
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public Long getRefId() { return refId; }
    public void setRefId(Long refId) { this.refId = refId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
}
