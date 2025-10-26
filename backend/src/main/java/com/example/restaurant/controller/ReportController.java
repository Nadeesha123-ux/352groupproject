package com.example.restaurant.controller;

import org.springframework.beans.factory.annotation.Autowired;
import com.example.restaurant.service.FeedbackService;
import com.example.restaurant.service.MenuItemService;
import com.example.restaurant.service.OrderService;
import com.example.restaurant.service.RoomService;
import com.example.restaurant.service.PaymentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/reports")
public class ReportController {
    @Autowired
    private FeedbackService feedbackService;
    @Autowired
    private MenuItemService menuItemService;
    @Autowired
    private OrderService orderService;
    @Autowired
    private RoomService roomService;
    @Autowired
    private PaymentService paymentService;
    @GetMapping
    public Map<String, Object> getReports(@RequestParam(defaultValue = "week") String period) {
        Map<String, Object> report = new HashMap<>();

        // Feedback
        var feedbackList = feedbackService.getAllFeedback();
        report.put("feedback", Map.of(
            "week", feedbackList.stream().filter(f -> isWithinPeriod(f.getDate(), period)).toArray(),
            "month", feedbackList.stream().filter(f -> isWithinPeriod(f.getDate(), "month")).toArray()
        ));

        // Menu Popularity (count orders per menu item)
        var orders = orderService.getAllOrders();
        var menuItems = menuItemService.getAllMenuItems();
        Map<String, Long> weekPopularity = new HashMap<>();
        Map<String, Long> monthPopularity = new HashMap<>();
        for (var item : menuItems) {
            weekPopularity.put(item.getName(), orders.stream().filter(o -> o.getMenuItem().getId().equals(item.getId()) && isWithinPeriod(o.getOrderTime().toString(), period)).count());
            monthPopularity.put(item.getName(), orders.stream().filter(o -> o.getMenuItem().getId().equals(item.getId()) && isWithinPeriod(o.getOrderTime().toString(), "month")).count());
        }
        report.put("menuPopularity", Map.of("week", weekPopularity, "month", monthPopularity));

        // Income (sum payments)
        var payments = paymentService.getAllPayments();
        double weekIncome = payments.stream().filter(p -> isWithinPeriod(p.getDate(), period)).mapToDouble(p -> p.getAmount()).sum();
        double monthIncome = payments.stream().filter(p -> isWithinPeriod(p.getDate(), "month")).mapToDouble(p -> p.getAmount()).sum();
        report.put("income", Map.of("week", weekIncome, "month", monthIncome));

        // Room Stats
        var rooms = roomService.getAllRooms();
        report.put("roomStats", Map.of(
            "week", rooms.stream().map(r -> r.getName() + ": " + r.getStatus()).toArray(),
            "month", rooms.stream().map(r -> r.getName() + ": " + r.getStatus()).toArray()
        ));

        return report;
    }

    // Helper to check if date is within period (week/month)
    private boolean isWithinPeriod(String dateStr, String period) {
        // Simple implementation: checks if date string contains current week/month
        // Replace with proper date logic as needed
        java.time.LocalDate now = java.time.LocalDate.now();
        java.time.LocalDate date;
        try {
            date = java.time.LocalDate.parse(dateStr);
        } catch (Exception e) {
            return false;
        }
        if ("week".equals(period)) {
            java.time.temporal.WeekFields weekFields = java.time.temporal.WeekFields.of(java.util.Locale.getDefault());
            return date.get(weekFields.weekOfWeekBasedYear()) == now.get(weekFields.weekOfWeekBasedYear()) && date.getYear() == now.getYear();
        } else {
            return date.getMonth() == now.getMonth() && date.getYear() == now.getYear();
        }
    }
}
