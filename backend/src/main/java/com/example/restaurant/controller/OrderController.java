package com.example.restaurant.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.restaurant.model.Order;
import com.example.restaurant.repository.OrderRepository;
import com.example.restaurant.repository.TableRepository;
import com.example.restaurant.model.TableEntity;
import com.example.restaurant.model.Customer;
import java.util.stream.Collectors;
import java.time.format.DateTimeFormatter;
import com.example.restaurant.repository.CustomerRepository;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    // DTO for frontend
    public static class OrderDTO {
        public Long id;
        public String customerCode;
        public String tableNumber;
        public java.util.List<String> items;
        public double total;
        public String status;
        public String time;
        public OrderDTO(Order order) {
            this.id = order.getId();
            this.customerCode = order.getCustomerCode();
            this.tableNumber = order.getTableNumber();
            this.items = new java.util.ArrayList<>();
            if (order.getMenuItem() != null) {
                this.items.add(order.getMenuItem().getName());
            }
            this.total = order.getMenuItem() != null && order.getQuantity() != null ? order.getMenuItem().getPrice() * order.getQuantity() : 0.0;
            this.status = order.getStatus();
            this.time = order.getOrderTime() != null ? order.getOrderTime().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")) : "";
        }
    }
    // Complete a single order and record payment
    @PostMapping("/{id}/complete")
    public Order completeOrder(@PathVariable Long id) {
        Order order = orderRepository.findById(id).orElse(null);
        if (order != null && !"completed".equalsIgnoreCase(order.getStatus())) {
            order.setStatus("completed");
            orderRepository.save(order);
            // Record payment
            com.example.restaurant.model.Payment payment = new com.example.restaurant.model.Payment();
            payment.setAmount(order.getMenuItem() != null ? order.getMenuItem().getPrice() * order.getQuantity() : 0.0);
            payment.setMethod("cash"); // or get from order if available
            payment.setStatus("completed");
            payment.setDate(java.time.LocalDate.now().toString());
            payment.setOrderRef(order.getId().toString());
            paymentRepository.save(payment);
        }
        return order;
    }
    @Autowired
    private com.example.restaurant.repository.PaymentRepository paymentRepository;

    // Complete multiple orders and record payments
    @PostMapping("/complete-multiple")
    public List<Order> completeMultipleOrders(@RequestBody List<Long> orderIds) {
        List<Order> updatedOrders = new java.util.ArrayList<>();
        for (Long id : orderIds) {
            Order order = orderRepository.findById(id).orElse(null);
            if (order != null && !"completed".equalsIgnoreCase(order.getStatus())) {
                order.setStatus("completed");
                orderRepository.save(order);
                // Record payment
                com.example.restaurant.model.Payment payment = new com.example.restaurant.model.Payment();
                payment.setAmount(order.getMenuItem() != null ? order.getMenuItem().getPrice() * order.getQuantity() : 0.0);
                payment.setMethod("cash"); // or get from order if available
                payment.setStatus("completed");
                payment.setDate(java.time.LocalDate.now().toString());
                payment.setOrderRef(order.getId().toString());
                paymentRepository.save(payment);
                updatedOrders.add(order);
            }
        }
        return updatedOrders;
    }
    // Get all orders for a specific customerId (registered customer)
    @GetMapping("/customer/{customerId}")
    public List<Order> getOrdersByCustomerId(@PathVariable String customerId) {
        return orderRepository.findByCustomer_CustomerId(customerId);
    }
    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private TableRepository tableRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @GetMapping
    public List<OrderDTO> getOrders() {
        return orderRepository.findAll().stream().map(OrderDTO::new).collect(Collectors.toList());
    }

    @PostMapping
    public Order placeOrder(@RequestBody Order order) {
        // Validate customer code and table number before placing order
        TableEntity table = tableRepository.findByTableNumber(order.getTableNumber());
        if (table == null || table.getCustomerCode() == null || !table.getCustomerCode().equals(order.getCustomerCode()) || !"occupied".equals(table.getStatus())) {
            throw new RuntimeException("Invalid customer code or table number");
        }

        // Handle optional customer_id (for registered customers)
        if (order.getCustomer() != null && order.getCustomer().getCustomerId() != null) {
            Customer customer = customerRepository.findByCustomerId(order.getCustomer().getCustomerId());
            if (customer == null) {
                throw new RuntimeException("Invalid customer_id");
            }
            order.setCustomer(customer);
        } else {
            order.setCustomer(null); // Unregistered customer
        }

        // Set initial status and notify chef (placeholder)
        order.setStatus("pending");
        // TODO: Implement real chef notification (e.g., via messaging, websocket, etc.)
        System.out.println("Chef notified: New order placed for table " + order.getTableNumber());

        return orderRepository.save(order);
    }

    // Update order status
    @PatchMapping("/{id}/status")
    public Order updateOrderStatus(@PathVariable Long id, @RequestParam String status) {
        Order order = orderRepository.findById(id).orElse(null);
        if (order != null) {
            order.setStatus(status);
            // If order is completed, invalidate customer code for the table
            if ("completed".equalsIgnoreCase(status)) {
                String tableNumber = order.getTableNumber();
                TableEntity table = tableRepository.findByTableNumber(tableNumber);
                if (table != null) {
                    table.setCustomerCode(null);
                    table.setStatus("available");
                    tableRepository.save(table);
                }
            }
            return orderRepository.save(order);
        }
        return null;
    }

    // Validate customer code and table number
    @GetMapping("/validate")
    public boolean validateOrderInfo(@RequestParam String customerCode, @RequestParam String tableNumber) {
    TableEntity table = tableRepository.findByTableNumber(tableNumber);
        return table != null && table.getCustomerCode() != null && table.getCustomerCode().equals(customerCode) && "occupied".equals(table.getStatus());
    }
}
