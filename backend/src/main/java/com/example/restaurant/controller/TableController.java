package com.example.restaurant.controller;

import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.CrossOrigin;
import com.example.restaurant.model.TableEntity;
import com.example.restaurant.repository.TableRepository;
import com.example.restaurant.service.TableService;
import com.example.restaurant.repository.TableRepository;
import com.example.restaurant.service.TableService;

@RestController
@RequestMapping("/api/tables")
@CrossOrigin(origins = "http://localhost:5175")
public class TableController {
    // Get only available tables
    @GetMapping("/available")
    public List<TableEntity> getAvailableTables() {
        return tableRepository.findByStatus("available");
    }
    @Autowired
    private TableService tableService;
    // Generate customer code for selected tables
    @PostMapping("/generate-customer-code")
    public List<TableEntity> generateCustomerCodeForTables(@RequestBody TableCodeRequest request) {
        System.out.println("Received tableIds: " + request.getTableIds());
        List<TableEntity> result = tableService.generateCustomerCodesForTables(request.getTableIds());
        if (result == null || result.isEmpty()) {
            System.out.println("No tables updated. Possible reasons: table not found, not available, or database mismatch.");
        } else {
            System.out.println("Customer codes generated for tables: " + result);
        }
        return result;
    }

    // DTO for request
    public static class TableCodeRequest {
        private List<String> tableIds;
        public List<String> getTableIds() { return tableIds; }
        public void setTableIds(List<String> tableIds) { this.tableIds = tableIds; }
    }
    @Autowired
    private TableRepository tableRepository;

    // Get all tables
    @GetMapping
    public List<TableEntity> getAllTables() {
        return tableRepository.findAll();
    }

    // Generate customer code for a table
    @PostMapping("/{tableNumber}/generate-code")
    public TableEntity generateCustomerCode(@PathVariable String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        if (table != null && "available".equals(table.getStatus())) {
            String code = "TC" + UUID.randomUUID().toString().substring(0, 8);
            table.setCustomerCode(code);
            table.setStatus("occupied");
            tableRepository.save(table);
        }
        return table;
    }

    // Validate customer code and table number
    @GetMapping("/validate")
    public boolean validateCustomerCode(@RequestParam String customerCode, @RequestParam String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        return table != null && table.getCustomerCode() != null && table.getCustomerCode().equals(customerCode) && "occupied".equals(table.getStatus());
    }

    // Invalidate customer code and mark table as available (order complete)
    @PostMapping("/{tableNumber}/invalidate-code")
    public TableEntity invalidateCustomerCode(@PathVariable String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        if (table != null) {
            table.setCustomerCode(null);
            table.setStatus("available");
            tableRepository.save(table);
        }
        return table;
    }

    // Add new table
    @PostMapping
    public TableEntity createTable(@RequestBody TableEntity table) {
        return tableRepository.save(table);
    }

    // Update existing table
    @PutMapping("/{id}")
    public TableEntity updateTable(@PathVariable Long id, @RequestBody TableEntity tableDetails) {
        TableEntity table = tableRepository.findById(id).orElseThrow();
        table.setTableNumber(tableDetails.getTableNumber());
        table.setStatus(tableDetails.getStatus());
        table.setCustomerCode(tableDetails.getCustomerCode());
        table.setSeats(tableDetails.getSeats());
        return tableRepository.save(table);
    }
}
