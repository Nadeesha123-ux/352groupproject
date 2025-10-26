package com.example.restaurant.service;

import com.example.restaurant.model.ReceptionistActivity;
import com.example.restaurant.repository.ReceptionistActivityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReceptionistActivityService {
    @Autowired
    private ReceptionistActivityRepository activityRepository;

    public List<ReceptionistActivity> getRecentActivities() {
        return activityRepository.findTop10ByOrderByTimestampDesc();
    }

    public ReceptionistActivity logActivity(String type, String description, String tableOrRoom) {
        ReceptionistActivity activity = new ReceptionistActivity();
        activity.setType(type);
        activity.setDescription(description);
        activity.setTableOrRoom(tableOrRoom);
        activity.setTimestamp(java.time.LocalDateTime.now());
        return activityRepository.save(activity);
    }
}
