package com.example.restaurant.service;

import com.example.restaurant.model.EventPackage;
import com.example.restaurant.repository.EventPackageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EventPackageService {
    @Autowired
    private EventPackageRepository eventPackageRepository;

    public List<EventPackage> getAllEventPackages() {
        return eventPackageRepository.findAll();
    }

    public EventPackage createEventPackage(EventPackage eventPackage) {
        return eventPackageRepository.save(eventPackage);
    }

    public void deleteEventPackage(Long id) {
        eventPackageRepository.deleteById(id);
    }
}
