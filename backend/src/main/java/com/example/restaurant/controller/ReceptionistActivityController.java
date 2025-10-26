package com.example.restaurant.controller;

import com.example.restaurant.model.ReceptionistActivity;
import com.example.restaurant.service.ReceptionistActivityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/receptionist/activity")
public class ReceptionistActivityController {
    @Autowired
    private ReceptionistActivityService activityService;

    @GetMapping("/recent")
    public List<ReceptionistActivity> getRecentActivities() {
        return activityService.getRecentActivities();
    }

    @PostMapping
    public ReceptionistActivity logActivity(@RequestBody ReceptionistActivity activity) {
        return activityService.logActivity(activity.getType(), activity.getDescription(), activity.getTableOrRoom());
    }
}
