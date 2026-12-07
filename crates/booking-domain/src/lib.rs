use serde::Serialize;
use std::collections::HashSet;
use std::fmt;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum BookingError {
    EmptySelection,
    DuplicateSeat(String),
    InvalidSeat(String),
    SeatUnavailable(String),
    PriceOverflow,
}

impl fmt::Display for BookingError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::EmptySelection => write!(f, "Select at least one seat."),
            Self::DuplicateSeat(seat) => write!(f, "Seat {seat} was selected more than once."),
            Self::InvalidSeat(seat) => write!(f, "Seat {seat} does not exist for this show."),
            Self::SeatUnavailable(seat) => write!(f, "Seat {seat} is no longer available."),
            Self::PriceOverflow => write!(
                f,
                "The booking total exceeds the supported price range."
            ),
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

        // Calculate the total before mutating inventory. A failed calculation
        // must preserve the same all-or-nothing guarantee as seat validation.
        let seat_count = u32::try_from(requested_seats.len())
            .map_err(|_| BookingError::PriceOverflow)?;
        let total_price_inr = self
            .summary
            .price_inr
            .checked_mul(seat_count)
            .ok_or(BookingError::PriceOverflow)?;

        // Validate the entire request before changing inventory: all-or-nothing.
        for seat in &requested_seats {
            self.booked_seats.insert(seat.clone());
        }

        Ok(Booking {
            id: booking_id.into(),
            show_id: self.summary.id.clone(),
            total_price_inr,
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

    #[test]
    fn rejects_price_overflow_without_partial_booking() {
        let mut show = Show::new(
            "show-overflow",
            "Sample Film",
            "Sample Theatre",
            "2026-12-14T10:30:00+05:30",
            u32::MAX,
            vec!['A'],
            4,
        );

        assert_eq!(
            show.book("booking-overflow", vec!["A1".into(), "A2".into()])
                .unwrap_err(),
            BookingError::PriceOverflow
        );
        let seat_map = show.seat_map();
        assert!(seat_map.seats.iter().all(|seat| seat.available));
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
