package com.example.restaurant.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class DatabaseMigrationRunner implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(DatabaseMigrationRunner.class);

    @Autowired
    private DataSource dataSource;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        log.info("DatabaseMigrationRunner: checking database schema for required columns...");
        try (Connection c = dataSource.getConnection()) {
            // Check coordinator_staff_id existence
            String checkCoordinatorSql = "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='events' AND COLUMN_NAME='coordinator_staff_id'";
            try (PreparedStatement ps = c.prepareStatement(checkCoordinatorSql)) {
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        int count = rs.getInt(1);
                        if (count == 0) {
                            log.warn("coordinator_staff_id column missing in events table - attempting to add it");
                            try (Statement st = c.createStatement()) {
                                st.execute("ALTER TABLE events ADD COLUMN coordinator_staff_id VARCHAR(64) NULL");
                                log.info("Added events.coordinator_staff_id column");
                            } catch (Exception e) {
                                log.error("Failed to add coordinator_staff_id column: {}", e.getMessage());
                            }
                        } else {
                            log.info("coordinator_staff_id column already present");
                        }
                    }
                }
            }

            // Ensure role columns are VARCHAR(64) to avoid enum truncation issues
            try (Statement st = c.createStatement()) {
                try {
                    st.execute("ALTER TABLE staff MODIFY COLUMN role VARCHAR(64) NOT NULL");
                    log.info("Ensured staff.role is VARCHAR(64)");
                } catch (Exception e) {
                    log.warn("Could not modify staff.role: {}", e.getMessage());
                }
                try {
                    st.execute("ALTER TABLE users MODIFY COLUMN role VARCHAR(64) NULL");
                    log.info("Ensured users.role is VARCHAR(64)");
                } catch (Exception e) {
                    log.warn("Could not modify users.role: {}", e.getMessage());
                }
                // Ensure event_package uses utf8mb4 so descriptions can store 4-byte characters (emojis etc.)
                try {
                    log.info("Attempting to convert event_package table to utf8mb4 and alter description column to LONGTEXT");
                    // Change table default charset
                    st.execute("ALTER TABLE event_package CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                    // Make description a LONGTEXT with utf8mb4 to avoid truncation on large/4-byte input
                    st.execute("ALTER TABLE event_package MODIFY COLUMN description LONGTEXT CHARACTER SET utf8mb4 NULL");
                    log.info("Converted event_package to utf8mb4 and modified description column");
                } catch (Exception e) {
                    log.warn("Could not convert event_package charset or modify description: {}", e.getMessage());
                }
                // Ensure menu table has an ingredients_text column for deployments that don't use a join table
                try {
                    String checkMenuIngredients = "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='menu' AND COLUMN_NAME='ingredients_text'";
                    try (PreparedStatement ps2 = c.prepareStatement(checkMenuIngredients)) {
                        try (ResultSet rs2 = ps2.executeQuery()) {
                            if (rs2.next()) {
                                int count = rs2.getInt(1);
                                if (count == 0) {
                                    log.warn("menu.ingredients_text missing - attempting to add it");
                                    try (Statement st2 = c.createStatement()) {
                                        st2.execute("ALTER TABLE menu ADD COLUMN ingredients_text TEXT NULL");
                                        log.info("Added menu.ingredients_text column");
                                    } catch (Exception e) {
                                        log.error("Failed to add menu.ingredients_text column: {}", e.getMessage());
                                    }
                                } else {
                                    log.info("menu.ingredients_text column already present");
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    log.warn("Could not check/add menu.ingredients_text: {}", e.getMessage());
                }
                // Ensure orders.order_time exists (some deployments use orderTime or order_time)
                try {
                    String checkOrderTime = "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='orders' AND COLUMN_NAME='order_time'";
                    try (PreparedStatement ps3 = c.prepareStatement(checkOrderTime)) {
                        try (ResultSet rs3 = ps3.executeQuery()) {
                            if (rs3.next()) {
                                int count = rs3.getInt(1);
                                if (count == 0) {
                                    log.warn("orders.order_time missing - attempting to add it");
                                    try (Statement st3 = c.createStatement()) {
                                        st3.execute("ALTER TABLE orders ADD COLUMN order_time DATETIME NULL");
                                        log.info("Added orders.order_time column");
                                    } catch (Exception e) {
                                        log.error("Failed to add orders.order_time column: {}", e.getMessage());
                                    }
                                } else {
                                    log.info("orders.order_time column already present");
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    log.warn("Could not check/add orders.order_time: {}", e.getMessage());
                }

                // Ensure events.customer_code exists (some code expects customer_code)
                try {
                    String checkEventCustomerCode = "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME='events' AND COLUMN_NAME='customer_code'";
                    try (PreparedStatement ps4 = c.prepareStatement(checkEventCustomerCode)) {
                        try (ResultSet rs4 = ps4.executeQuery()) {
                            if (rs4.next()) {
                                int count = rs4.getInt(1);
                                if (count == 0) {
                                    log.warn("events.customer_code missing - attempting to add it");
                                    try (Statement st4 = c.createStatement()) {
                                        st4.execute("ALTER TABLE events ADD COLUMN customer_code VARCHAR(64) NULL");
                                        log.info("Added events.customer_code column");
                                    } catch (Exception e) {
                                        log.error("Failed to add events.customer_code column: {}", e.getMessage());
                                    }
                                } else {
                                    log.info("events.customer_code column already present");
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    log.warn("Could not check/add events.customer_code: {}", e.getMessage());
                }
            }

        } catch (Exception e) {
            log.error("DatabaseMigrationRunner failed: {}", e.getMessage());
        }
        log.info("DatabaseMigrationRunner: schema check complete.");
    }
}
