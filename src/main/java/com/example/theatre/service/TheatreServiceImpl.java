package com.example.theatre.service;

import com.example.theatre.dto.TheatreBookingDTO;
import com.example.theatre.entity.TheatreBooking;
import com.example.theatre.repository.TheatreRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class TheatreServiceImpl implements TheatreService {

    private static final BigDecimal DEFAULT_TICKET_PRICE = BigDecimal.valueOf(250.00);
    private static final Pattern TIME_PATTERN = Pattern.compile("^([01]\\d|2[0-3]):[0-5]\\d$");

    private final TheatreRepository repository;

    public TheatreServiceImpl(TheatreRepository repository) {
        this.repository = repository;
    }

    private BigDecimal resolveTicketPrice(TheatreBookingDTO dto) {
        if (dto.getTicketPrice() == null) {
            return DEFAULT_TICKET_PRICE;
        }
        if (dto.getTicketPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Ticket price must be greater than 0");
        }
        return dto.getTicketPrice();
    }

    private void validateInput(TheatreBookingDTO dto) {
        if (dto.getCustomerName() == null || dto.getCustomerName().isBlank()) {
            throw new IllegalArgumentException("Customer name is required");
        }
        if (dto.getMovieName() == null || dto.getMovieName().isBlank()) {
            throw new IllegalArgumentException("Movie name is required");
        }
        if (dto.getShowDate() == null) {
            throw new IllegalArgumentException("Show date is required");
        }
        if (dto.getShowTime() == null || !TIME_PATTERN.matcher(dto.getShowTime().trim()).matches()) {
            throw new IllegalArgumentException("Show time must be in HH:mm format");
        }
        if (dto.getSeatsBooked() == null || dto.getSeatsBooked() <= 0) {
            throw new IllegalArgumentException("Seats booked must be greater than 0");
        }
        resolveTicketPrice(dto);
    }

    private TheatreBookingDTO toDTO(TheatreBooking entity) {
        TheatreBookingDTO dto = new TheatreBookingDTO();
        dto.setBookingID(entity.getBookingID());
        dto.setCustomerName(entity.getCustomerName());
        dto.setMovieName(entity.getMovieName());
        dto.setShowDate(entity.getShowDate());
        dto.setShowTime(entity.getShowTime());
        dto.setSeatsBooked(entity.getSeatsBooked());
        dto.setTicketPrice(entity.getTicketPrice());
        dto.setTotalAmount(entity.getTotalAmount());
        return dto;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        validateInput(dto);
        BigDecimal price = resolveTicketPrice(dto);

        TheatreBooking entity = new TheatreBooking();
        entity.setCustomerName(dto.getCustomerName().trim());
        entity.setMovieName(dto.getMovieName().trim());
        entity.setShowDate(dto.getShowDate());
        entity.setShowTime(dto.getShowTime().trim());
        entity.setSeatsBooked(dto.getSeatsBooked());
        entity.setTicketPrice(price);
        entity.setTotalAmount(price.multiply(BigDecimal.valueOf(dto.getSeatsBooked())));
        return toDTO(repository.save(entity));
    }

    @Override
    public List<TheatreBookingDTO> getAllBookings() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    public TheatreBookingDTO getBookingById(Integer id) {
        TheatreBooking entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
        return toDTO(entity);
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        validateInput(dto);
        BigDecimal price = resolveTicketPrice(dto);

        TheatreBooking entity = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
        entity.setCustomerName(dto.getCustomerName().trim());
        entity.setMovieName(dto.getMovieName().trim());
        entity.setShowDate(dto.getShowDate());
        entity.setShowTime(dto.getShowTime().trim());
        entity.setSeatsBooked(dto.getSeatsBooked());
        entity.setTicketPrice(price);
        entity.setTotalAmount(price.multiply(BigDecimal.valueOf(dto.getSeatsBooked())));
        return toDTO(repository.save(entity));
    }

    @Override
    public void cancelBooking(Integer id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Booking not found with id: " + id);
        }
        repository.deleteById(id);
    }

    @Override
    public List<TheatreBookingDTO> getReportByDate(LocalDate showDate) {
        return repository.findByShowDate(showDate).stream().map(this::toDTO).toList();
    }

    @Override
    public List<TheatreBookingDTO> getReportByMovie(String movieName) {
        return repository.findByMovieNameIgnoreCase(movieName.trim()).stream().map(this::toDTO).toList();
    }

    @Override
    public List<TheatreBookingDTO> getReportByCustomer(String customerName) {
        return repository.findByCustomerNameIgnoreCase(customerName.trim()).stream().map(this::toDTO).toList();
    }
}