package com.example.theatre.controller;

import com.example.theatre.dto.TheatreBookingDTO;
import com.example.theatre.service.TheatreService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/theatre-bookings")
@CrossOrigin
public class TheatreController {

    private final TheatreService service;

    public TheatreController(TheatreService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<TheatreBookingDTO> addBooking(@RequestBody TheatreBookingDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addBooking(dto));
    }

    @GetMapping
    public ResponseEntity<List<TheatreBookingDTO>> getAllBookings() {
        return ResponseEntity.ok(service.getAllBookings());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> getBookingById(@PathVariable Integer id) {
        return ResponseEntity.ok(service.getBookingById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> updateBooking(@PathVariable Integer id, @RequestBody TheatreBookingDTO dto) {
        return ResponseEntity.ok(service.updateBooking(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelBooking(@PathVariable Integer id) {
        service.cancelBooking(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/date")
    public ResponseEntity<List<TheatreBookingDTO>> reportByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
        return ResponseEntity.ok(service.getReportByDate(showDate));
    }

    @GetMapping("/reports/movie")
    public ResponseEntity<List<TheatreBookingDTO>> reportByMovie(@RequestParam String movieName) {
        return ResponseEntity.ok(service.getReportByMovie(movieName));
    }

    @GetMapping("/reports/customer")
    public ResponseEntity<List<TheatreBookingDTO>> reportByCustomer(@RequestParam String customerName) {
        return ResponseEntity.ok(service.getReportByCustomer(customerName));
    }
}