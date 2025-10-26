package com.example.restaurant.dto;

public class EventDTO {
    private Long id;
    private String eventCode;
    private String customerCode;
    private String packageName;
    private String date;
    private String time;
    private Integer guests;
    private String status;
    private java.math.BigDecimal advance;
    private java.math.BigDecimal remaining;
    private java.math.BigDecimal total;
    private String coordinatorStaffId;

    public EventDTO() {}

    public EventDTO(Long id, String eventCode, String customerCode, String packageName, String date, String time, Integer guests, String status, java.math.BigDecimal advance, java.math.BigDecimal remaining, java.math.BigDecimal total, String coordinatorStaffId) {
        this.id = id;
        this.eventCode = eventCode;
        this.customerCode = customerCode;
        this.packageName = packageName;
        this.date = date;
        this.time = time;
        this.guests = guests;
        this.status = status;
        this.advance = advance;
        this.remaining = remaining;
        this.total = total;
        this.coordinatorStaffId = coordinatorStaffId;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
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