use serde::Serialize;
use std::collections::HashSet;
use std::fmt;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum BookingError {
    EmptySelection,
    DuplicateSeat(String),
    InvalidSeat(String),
    SeatUnavailable(String),
}

impl fmt::Display for BookingError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::EmptySelection => write!(f, "Select at least one seat."),
            Self::DuplicateSeat(seat) => write!(f, "Seat {seat} was selected more than once."),
            Self::InvalidSeat(seat) => write!(f, "Seat {seat} does not exist for this show."),
            Self::SeatUnavailable(seat) => write!(f, "Seat {seat} is no longer available."),
        }
    }
}

impl std::error::Error for BookingError {}

#[derive(Debug, Clone, Serialize)]
pub struct ShowSummary {
    pub id: String,
    pub movie_title: String,
    pub theatre_name: String,
    pub starts_at: String,
    pub price_inr: u32,
}

#[derive(Debug, Clone, Serialize)]
pub struct SeatStatus {
    pub id: String,
    pub available: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct SeatMap {
    pub show_id: String,
    pub seats: Vec<SeatStatus>,
}

#[derive(Debug, Clone, Serialize)]
pub struct Booking {
    pub id: String,
    pub show_id: String,
    pub seats: Vec<String>,
    pub total_price_inr: u32,
}

#[derive(Debug, Clone)]
pub struct Show {
    summary: ShowSummary,
    booked_seats: HashSet<String>,
    rows: Vec<char>,
    seats_per_row: u8,
}

impl Show {
    pub fn new(
        id: impl Into<String>,
        movie_title: impl Into<String>,
        theatre_name: impl Into<String>,
        starts_at: impl Into<String>,
        price_inr: u32,
        rows: Vec<char>,
        seats_per_row: u8,
    ) -> Self {
        Self {
            summary: ShowSummary {
                id: id.into(),
                movie_title: movie_title.into(),
                theatre_name: theatre_name.into(),
                starts_at: starts_at.into(),
                price_inr,
            },
            booked_seats: HashSet::new(),
            rows,
            seats_per_row,
        }
    }

    pub fn summary(&self) -> ShowSummary {
        self.summary.clone()
    }

    pub fn seat_map(&self) -> SeatMap {
        let seats = self
            .all_seat_ids()
            .into_iter()
            .map(|id| SeatStatus {
                available: !self.booked_seats.contains(&id),
                id,
            })
            .collect();

        SeatMap {
            show_id: self.summary.id.clone(),
            seats,
        }
    }

    pub fn book(
        &mut self,
        booking_id: impl Into<String>,
        requested_seats: Vec<String>,
    ) -> Result<Booking, BookingError> {
        if requested_seats.is_empty() {
            return Err(BookingError::EmptySelection);
        }

        let valid_seats = self.all_seat_ids();
        let mut unique = HashSet::new();

        for seat in &requested_seats {
            if !unique.insert(seat.clone()) {
                return Err(BookingError::DuplicateSeat(seat.clone()));
            }
            if !valid_seats.contains(seat) {
                return Err(BookingError::InvalidSeat(seat.clone()));
            }
            if self.booked_seats.contains(seat) {
                return Err(BookingError::SeatUnavailable(seat.clone()));
            }
        }

        // Validate the entire request before changing inventory: all-or-nothing.
        for seat in &requested_seats {
            self.booked_seats.insert(seat.clone());
        }

        Ok(Booking {
            id: booking_id.into(),
            show_id: self.summary.id.clone(),
            total_price_inr: self.summary.price_inr * requested_seats.len() as u32,
            seats: requested_seats,
        })
    }

    fn all_seat_ids(&self) -> Vec<String> {
        self.rows
            .iter()
            .flat_map(|row| (1..=self.seats_per_row).map(move |number| format!("{row}{number}")))
            .collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_show() -> Show {
        Show::new(
            "show-1",
            "Sample Film",
            "Sample Theatre",
            "2026-12-14T10:30:00+05:30",
            180,
            vec!['A', 'B'],
            4,
        )
    }

    #[test]
    fn books_seats_and_calculates_total() {
        let mut show = sample_show();
        let booking = show
            .book("booking-1", vec!["A1".into(), "A2".into()])
            .unwrap();
        assert_eq!(booking.total_price_inr, 360);
        assert_eq!(booking.seats, vec!["A1", "A2"]);
        assert!(
            !show
                .seat_map()
                .seats
                .iter()
                .find(|seat| seat.id == "A1")
                .unwrap()
                .available
        );
    }

    fn assert_seat_map_unchanged(show: &Show, before: &SeatMap) {
        let after = show.seat_map();
        assert_eq!(after.show_id, before.show_id);
        assert_eq!(after.seats.len(), before.seats.len());
        for (actual, expected) in after.seats.iter().zip(&before.seats) {
            assert_eq!(actual.id, expected.id);
            assert_eq!(actual.available, expected.available);
        }
    }

    #[test]
    fn rejects_empty_selection_without_changing_any_inventory() {
        let mut show = sample_show();
        let before = show.seat_map();
        assert_eq!(
            show.book("booking-empty", vec![]).unwrap_err(),
            BookingError::EmptySelection
        );
        assert_seat_map_unchanged(&show, &before);
    }

    #[test]
    fn rejects_mixed_valid_and_unknown_seats_without_partial_booking() {
        let mut show = sample_show();
        let before = show.seat_map();
        assert_eq!(
            show.book("booking-mixed", vec!["A1".into(), "Z9".into()])
                .unwrap_err(),
            BookingError::InvalidSeat("Z9".into())
        );
        assert_seat_map_unchanged(&show, &before);
    }

    #[test]
    fn rejects_mixed_available_and_already_booked_seats_without_partial_booking() {
        let mut show = sample_show();
        show.book("booking-first", vec!["A1".into()]).unwrap();
        let before = show.seat_map();
        assert_eq!(
            show.book("booking-mixed", vec!["A2".into(), "A1".into()])
                .unwrap_err(),
            BookingError::SeatUnavailable("A1".into())
        );
        assert_seat_map_unchanged(&show, &before);
    }

    #[test]
    fn rejects_empty_selection() {
        let mut show = sample_show();
        assert_eq!(
            show.book("booking-1", vec![]).unwrap_err(),
            BookingError::EmptySelection
        );
    }

    #[test]
    fn rejects_duplicate_seats_without_partial_booking() {
        let mut show = sample_show();
        assert_eq!(
            show.book("booking-1", vec!["A1".into(), "A1".into()])
                .unwrap_err(),
            BookingError::DuplicateSeat("A1".into())
        );
        assert!(
            show.seat_map()
                .seats
                .iter()
                .find(|seat| seat.id == "A1")
                .unwrap()
                .available
        );
    }

    #[test]
    fn rejects_invalid_seats() {
        let mut show = sample_show();
        assert_eq!(
            show.book("booking-1", vec!["Z9".into()]).unwrap_err(),
            BookingError::InvalidSeat("Z9".into())
        );
    }

    #[test]
    fn rejects_already_booked_seats() {
        let mut show = sample_show();
        show.book("booking-1", vec!["A1".into()]).unwrap();
        assert_eq!(
            show.book("booking-2", vec!["A1".into()]).unwrap_err(),
            BookingError::SeatUnavailable("A1".into())
        );
    }
}
