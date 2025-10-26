package com.example.restaurant.model;

import jakarta.persistence.*;

@Entity
@Table(name = "events")
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id")
    private Integer userId;
    @Column(name = "event_code")
    private String eventCode;
    @Column(name = "customer_code")
    private String customerCode;
    // 'package' is a reserved word in Java; map to column named `package`
    @Column(name = "package")
    private String packageName;
    private String date;
    private String time;
    private Integer guests;
    private String status;
    private java.math.BigDecimal advance;
    private java.math.BigDecimal remaining;
    private java.math.BigDecimal total;
    @Column(name = "coordinator_staff_id")
    private String coordinatorStaffId;

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }
    public String getEventCode() { return eventCode; }
    public void setEventCode(String eventCode) { this.eventCode = eventCode; }
    public String getCustomerCode() { return customerCode; }
    public void setCustomerCode(String customerCode) { this.customerCode = customerCode; }
    public String getPackageName() { return packageName; }
    public void setPackageName(String packageName) { this.packageName = packageName; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public Integer getGuests() { return guests; }
    public void setGuests(Integer guests) { this.guests = guests; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public java.math.BigDecimal getAdvance() { return advance; }
    public void setAdvance(java.math.BigDecimal advance) { this.advance = advance; }
    public java.math.BigDecimal getRemaining() { return remaining; }
    public void setRemaining(java.math.BigDecimal remaining) { this.remaining = remaining; }
    public java.math.BigDecimal getTotal() { return total; }
    public void setTotal(java.math.BigDecimal total) { this.total = total; }
    public String getCoordinatorStaffId() { return coordinatorStaffId; }
    public void setCoordinatorStaffId(String coordinatorStaffId) { this.coordinatorStaffId = coordinatorStaffId; }
}
