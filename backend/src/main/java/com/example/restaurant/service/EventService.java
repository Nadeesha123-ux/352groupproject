package com.example.restaurant.service;

import com.example.restaurant.model.Event;
import com.example.restaurant.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EventService {
    @Autowired
    private EventRepository eventRepository;

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public List<Event> getEventsForCoordinator(String staffId) {
        return eventRepository.findByCoordinatorStaffId(staffId);
    }

    public Optional<Event> getEventById(Long id) {
        return eventRepository.findById(id);
    }

    public Event createEvent(Event event) {
        return eventRepository.save(event);
    }

    public Event updateEvent(Long id, Event eventDetails) {
        Event event = eventRepository.findById(id).orElseThrow();
        // Update fields that exist on Event entity
        event.setEventCode(eventDetails.getEventCode());
        event.setCustomerCode(eventDetails.getCustomerCode());
        event.setPackageName(eventDetails.getPackageName());
        event.setDate(eventDetails.getDate());
        event.setTime(eventDetails.getTime());
        event.setGuests(eventDetails.getGuests());
        event.setStatus(eventDetails.getStatus());
        event.setAdvance(eventDetails.getAdvance());
        event.setRemaining(eventDetails.getRemaining());
        event.setTotal(eventDetails.getTotal());
        event.setCoordinatorStaffId(eventDetails.getCoordinatorStaffId());
        return eventRepository.save(event);
    }

    public void deleteEvent(Long id) {
        eventRepository.deleteById(id);
    }
}
