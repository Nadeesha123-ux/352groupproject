package com.example.restaurant.repository;

import com.example.restaurant.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
	java.util.List<Event> findByCoordinatorStaffId(String coordinatorStaffId);
}
