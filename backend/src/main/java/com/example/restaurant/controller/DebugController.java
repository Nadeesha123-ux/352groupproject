package com.example.restaurant.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.PreparedStatement;
import java.io.File;

@RestController
@RequestMapping("/api/debug")
public class DebugController {

    @Autowired
    private DataSource dataSource;

    @GetMapping("/schema/coordinator-column")
    public ResponseEntity<?> checkCoordinatorColumn(@RequestParam(defaultValue = "restaurant") String db) {
        try (Connection c = dataSource.getConnection()) {
            String q = "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='events' AND COLUMN_NAME='coordinator_staff_id'";
            try (PreparedStatement ps = c.prepareStatement(q)) {
                ps.setString(1, db);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        return ResponseEntity.ok(java.util.Map.of("exists", true));
                    } else {
                        return ResponseEntity.ok(java.util.Map.of("exists", false));
                    }
                }
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/schema/events-columns")
    public ResponseEntity<?> listEventColumns(@RequestParam(defaultValue = "restaurant") String db) {
        try (Connection c = dataSource.getConnection()) {
            String q = "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='events' ORDER BY ORDINAL_POSITION";
            try (PreparedStatement ps = c.prepareStatement(q)) {
                ps.setString(1, db);
                try (ResultSet rs = ps.executeQuery()) {
                    java.util.List<String> cols = new java.util.ArrayList<>();
                    while (rs.next()) cols.add(rs.getString(1));
                    return ResponseEntity.ok(java.util.Map.of("columns", cols));
                }
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/schema/users-columns")
    public ResponseEntity<?> listUsersColumns(@RequestParam(defaultValue = "restaurant") String db) {
        try (Connection c = dataSource.getConnection()) {
            String q = "SELECT COLUMN_NAME, DATA_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME='users' ORDER BY ORDINAL_POSITION";
            try (PreparedStatement ps = c.prepareStatement(q)) {
                ps.setString(1, db);
                try (ResultSet rs = ps.executeQuery()) {
                    java.util.List<java.util.Map<String, String>> cols = new java.util.ArrayList<>();
                    while (rs.next()) {
                        java.util.Map<String, String> m = new java.util.HashMap<>();
                        m.put("name", rs.getString(1));
                        m.put("type", rs.getString(2));
                        cols.add(m);
                    }
                    return ResponseEntity.ok(java.util.Map.of("columns", cols));
                }
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/uploads/writable")
    public ResponseEntity<?> checkUploadsWritable() {
        try {
            String uploadsDir = "./backend/src/main/resources/static/uploads";
            File dir = new File(uploadsDir);
            if (!dir.exists()) {
                boolean ok = dir.mkdirs();
                if (!ok) return ResponseEntity.status(500).body(java.util.Map.of("writable", false, "message", "Failed to create uploads dir"));
            }
            File tmp = File.createTempFile("probe", ".tmp", dir);
            boolean deleted = tmp.delete();
            return ResponseEntity.ok(java.util.Map.of("writable", deleted));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(java.util.Map.of("error", e.getMessage()));
        }
    }
}
