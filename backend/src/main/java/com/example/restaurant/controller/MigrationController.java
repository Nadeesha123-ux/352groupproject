package com.example.restaurant.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Autowired;
import javax.sql.DataSource;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/debug")
public class MigrationController {
    @Autowired
    private DataSource dataSource;

    @PostMapping("/apply-migration")
    public Object applyMigration() {
        List<String> results = new ArrayList<>();
        try (var c = dataSource.getConnection()) {
            try (Statement st = c.createStatement()) {
                try {
                    st.execute("ALTER TABLE staff MODIFY COLUMN role VARCHAR(64) NOT NULL");
                    results.add("staff.role modified to VARCHAR(64)");
                } catch (Exception e) {
                    results.add("staff.role modify skipped: " + e.getMessage());
                }
                try {
                    st.execute("ALTER TABLE users MODIFY COLUMN role VARCHAR(64) NULL");
                    results.add("users.role modified to VARCHAR(64)");
                } catch (Exception e) {
                    results.add("users.role modify skipped: " + e.getMessage());
                }
                try {
                    st.execute("ALTER TABLE events ADD COLUMN IF NOT EXISTS coordinator_staff_id VARCHAR(64) NULL");
                    results.add("events.coordinator_staff_id ensured");
                } catch (Exception e) {
                    results.add("events coordinator add skipped: " + e.getMessage());
                }
            }
        } catch (Exception e) {
            results.add("connection failed: " + e.getMessage());
        }
        return results;
    }
}
