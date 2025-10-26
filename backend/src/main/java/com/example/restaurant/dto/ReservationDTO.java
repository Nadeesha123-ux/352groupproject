package com.example.restaurant.dto;

public class ReservationDTO {
    private Long id;
    private String customerCode;
    private String customerName;
    private String type;
    private String tableNumber;
    private String date;
    private String time;
    private int guests;
    private String status;

    public ReservationDTO(Long id, String customerCode, String customerName, String type, String tableNumber, String date, String time, int guests, String status) {
        this.id = id;
        this.customerCode = customerCode;
        this.customerName = customerName;
        this.type = type;
        this.tableNumber = tableNumber;
        this.date = date;
        this.time = time;
        this.guests = guests;
        this.status = status;
    }

    public Long getId() { return id; }
    public String getCustomerCode() { return customerCode; }
    public String getCustomerName() { return customerName; }
    public String getType() { return type; }
    public String getTableNumber() { return tableNumber; }
    public String getDate() { return date; }
    public String getTime() { return time; }
    public int getGuests() { return guests; }
    public String getStatus() { return status; }
}