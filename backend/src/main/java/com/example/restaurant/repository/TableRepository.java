
package com.example.restaurant.repository;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.restaurant.model.TableEntity;

@Repository
public interface TableRepository extends JpaRepository<TableEntity, Long> {
    TableEntity findByTableNumber(String tableNumber);
    TableEntity findByCustomerCode(String customerCode);
    List<TableEntity> findByStatus(String status);
}
