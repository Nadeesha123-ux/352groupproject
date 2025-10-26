package com.example.restaurant.repository;

import com.example.restaurant.model.ReceptionistActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReceptionistActivityRepository extends JpaRepository<ReceptionistActivity, Long> {
    List<ReceptionistActivity> findTop10ByOrderByTimestampDesc();
}
