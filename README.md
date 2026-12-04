# Theatre Ticket Booking System

A full-stack web-based mini project developed using Java, Spring Boot, Spring Data JPA, H2 Database (no MySQL), HTML5, CSS3, and JavaScript.

## Features

- Add new theatre ticket bookings with automatic booking ID generation
- Manual customer name text input along with movie selection, show date, show time (`HH:mm`), and seats booked
- View all booking details in a structured table
- Update existing ticket booking information
- Delete/cancel booking records
- Generate booking summaries and analytical reports
- Input validation for customer name, movie selection, date/time, and seats booked
- Clear confirmation messages when bookings are added, updated, or deleted
- Responsive and clean user interface across booking, management, and reporting pages
- H2 embedded database for storing ticket booking records without external database setup

## Requirements

- JDK 21 (or JDK 17+)
- Eclipse IDE with Spring Tools
- Maven
- Internet connection for the first Maven dependency download

## Import into Eclipse

1. Clone or download the project from GitHub.
2. Open Eclipse with Spring Tools.
3. Select **File → Import → Maven → Existing Maven Projects**.
4. Browse to the extracted `Theatre-Ticket-Booking` folder.
5. Select `pom.xml` and click **Finish**.
6. If required, right-click the project → **Maven → Update Project**.

## Run the project

1. Open the main Spring Boot application class (`*Application.java`).
2. Right-click → **Run As → Spring Boot App**.
3. Wait until the Console shows that the application has started on port `8080`.
4. Open `http://localhost:8080/` in Chrome.
5. The Theatre Ticket Booking System interface will appear.

## Main Interface & Navigation

The application provides navigation across different booking and reporting operations:

- **Add Booking:** Enter customer name, select a movie, choose show date and time (`HH:mm`), specify seats booked, and submit.
- **View Bookings:** Display all ticket booking records in a structured view.
- **Edit Booking:** Modify existing booking details.
- **Delete Booking:** Remove or cancel booking records.
- **Reports:** Generate booking summaries and ticket reports.

## H2 Database

The project uses an embedded H2 database. No MySQL installation, MySQL Workbench, database creation, or external database server is required.

Database configuration:

- **Database:** H2
- **JDBC URL:** `jdbc:h2:mem:testdb` *(or check `application.properties` for your configured H2 URL)*
- **User Name:** `sa`
- **Password:** leave blank

**H2 Console:** `http://localhost:8080/h2-console`

The booking table is managed automatically through Spring Data JPA and Hibernate.

## REST API Endpoints

**Base URL:** `/api/bookings` *(verify exact path in your `BookingController.java`)*

| Operation | Method | URL |
| :--- | :--- | :--- |
| Add booking | `POST` | `/api/bookings` |
| View all bookings | `GET` | `/api/bookings` |
| View booking by ID | `GET` | `/api/bookings/{id}` |
| Update booking | `PUT` | `/api/bookings/{id}` |
| Delete booking | `DELETE` | `/api/bookings/{id}` |
| Booking reports | `GET` | `/api/bookings/reports` |

## Booking Details

Each ticket booking record contains:

- Booking ID (Auto-generated)
- Customer Name (Text input)
- Movie Name
- Show Date
- Show Time (`HH:mm`)
- Seats Booked

## Screenshots

- Interface views included in repository: `1a.png`, `1b.png`, `1c.png`, `1d.png`

## Before Project Evaluation

1. Open the application (`https://theatre-ticket-booking-w4x4.onrender.com/` or `http://localhost:8080/`) and verify the Add Booking page loads properly.
2. Add a new booking by typing a customer name, choosing a movie, date, time, and seats booked, and verify the confirmation message.
3. Open **View Bookings** and verify the newly added booking record appears.
4. Edit an existing booking record and verify the updated details.
5. Delete a test booking record.
6. Open **Reports** and verify the summary and report data.

## 🚀 Live Demo

Click here to access the application:

[Theatre Ticket Booking System - Live Demo](https://theatre-ticket-booking-w4x4.onrender.com/)

## GitHub Repository

[Theatre Ticket Booking System - Source Code](https://github.com/ranjitadev/Theatre-Ticket-Booking)

# Theatre Ticket Booking System

## 1. Add Booking
![Add Booking](1a.png)

## 2. View Bookings
![View Bookings](1b.png)

## 3. Manage Bookings
![Manage Bookings](1c.png)

## 4. Reports
![Reports](1d.png)
