package com.example.restaurant.service;

import com.example.restaurant.model.TableEntity;
import com.example.restaurant.repository.TableRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TableService {
    public void setTableAvailable(String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        if (table != null) {
            table.setStatus("available");
            table.setCustomerCode(null);
            tableRepository.save(table);
        }
    }
    public List<TableEntity> generateCustomerCodesForTables(List<String> tableIds) {
        List<TableEntity> updatedTables = new java.util.ArrayList<>();
        for (String tableNumber : tableIds) {
            TableEntity table = tableRepository.findByTableNumber(tableNumber);
            if (table == null) {
                System.out.println("Table not found in DB: " + tableNumber);
                continue;
            }
            if (!"available".equals(table.getStatus())) {
                System.out.println("Table not available: " + tableNumber + " (status: " + table.getStatus() + ")");
                continue;
            }
            String code = "TC" + java.util.UUID.randomUUID().toString().substring(0, 8);
            table.setCustomerCode(code);
            table.setStatus("occupied");
            tableRepository.save(table);
            updatedTables.add(table);
            System.out.println("Customer code generated for table: " + tableNumber + " code: " + code);
        }
        return updatedTables;
    }
    @Autowired
    private TableRepository tableRepository;

    public List<TableEntity> getAllTables() {
        return tableRepository.findAll();
    }

    public Optional<TableEntity> getTableById(Long id) {
        return tableRepository.findById(id);
    }

    public TableEntity createTable(TableEntity table) {
        return tableRepository.save(table);
    }

    public TableEntity updateTable(Long id, TableEntity tableDetails) {
        TableEntity table = tableRepository.findById(id).orElseThrow();
        // Update fields as needed
    table.setTableNumber(tableDetails.getTableNumber());
        table.setCapacity(tableDetails.getCapacity());
        table.setStatus(tableDetails.getStatus());
        return tableRepository.save(table);
    }

    public void deleteTable(Long id) {
        tableRepository.deleteById(id);
    }

    public TableEntity generateCustomerCode(String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        if (table != null && "available".equals(table.getStatus())) {
            String code = "TC" + java.util.UUID.randomUUID().toString().substring(0, 8);
            table.setCustomerCode(code);
            table.setStatus("occupied");
            tableRepository.save(table);
        }
        return table;
    }

    public boolean validateCustomerCode(String customerCode, String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        return table != null && table.getCustomerCode() != null && table.getCustomerCode().equals(customerCode) && "occupied".equals(table.getStatus());
    }

    public TableEntity invalidateCustomerCode(String tableNumber) {
        TableEntity table = tableRepository.findByTableNumber(tableNumber);
        if (table != null) {
            table.setCustomerCode(null);
            table.setStatus("available");
            tableRepository.save(table);
        }
        return table;
    }
}
