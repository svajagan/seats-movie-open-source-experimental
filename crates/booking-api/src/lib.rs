use axum::{
    extract::{rejection::JsonRejection, DefaultBodyLimit, Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use booking_domain::{Booking, BookingError, SeatMap, Show, ShowSummary};
use serde::Deserialize;
use std::{collections::HashMap, sync::Arc};
use tokio::sync::Mutex;

#[derive(Clone)]
struct AppState {
    store: Arc<Mutex<Store>>,
}

struct Store {
    shows: HashMap<String, Show>,
    next_booking_number: u64,
}

#[derive(Debug, Deserialize)]
struct CreateBookingRequest {
    show_id: String,
    seats: Vec<String>,
}

#[derive(Debug)]
struct ApiError(StatusCode, &'static str, String);

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let body = serde_json::json!({
            "error": {
                "code": self.1,
                "message": self.2,
            }
        });
        (self.0, Json(body)).into_response()
    }
}

impl From<BookingError> for ApiError {
    fn from(error: BookingError) -> Self {
        let (status, code) = match &error {
            BookingError::SeatUnavailable(_) => (StatusCode::CONFLICT, "seat_unavailable"),
            BookingError::EmptySelection => (StatusCode::BAD_REQUEST, "empty_selection"),
            BookingError::DuplicateSeat(_) => (StatusCode::BAD_REQUEST, "duplicate_seat"),
            BookingError::InvalidSeat(_) => (StatusCode::BAD_REQUEST, "invalid_seat"),
        };
        Self(status, code, error.to_string())
    }
}

/// Construct a fresh in-memory demo router. Each call gets isolated inventory,
/// which makes HTTP tests independent and keeps the API loopback-demo-only.
pub fn app() -> Router {
    let state = AppState {
        store: Arc::new(Mutex::new(seed_store())),
    };
    Router::new()
        .route("/health", get(health))
        .route("/api/shows", get(list_shows))
        .route("/api/shows/:show_id/seats", get(get_seats))
        .route("/api/bookings", post(create_booking))
        .layer(DefaultBodyLimit::max(16 * 1024))
        .with_state(state)
}

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({ "status": "ok", "service": "booking-api" }))
}

async fn list_shows(State(state): State<AppState>) -> Json<Vec<ShowSummary>> {
    let store = state.store.lock().await;
    Json(store.shows.values().map(Show::summary).collect())
}

async fn get_seats(
    Path(show_id): Path<String>,
    State(state): State<AppState>,
) -> Result<Json<SeatMap>, ApiError> {
    let store = state.store.lock().await;
    let show = store.shows.get(&show_id).ok_or_else(|| {
        ApiError(
            StatusCode::NOT_FOUND,
            "show_not_found",
            "Show not found.".into(),
        )
    })?;
    Ok(Json(show.seat_map()))
}

async fn create_booking(
    State(state): State<AppState>,
    payload: Result<Json<CreateBookingRequest>, JsonRejection>,
) -> Result<(StatusCode, Json<Booking>), ApiError> {
    let Json(request) = payload.map_err(|rejection| {
        let rejected_status = rejection.into_response().status();
        if rejected_status == StatusCode::PAYLOAD_TOO_LARGE {
            ApiError(
                StatusCode::PAYLOAD_TOO_LARGE,
                "request_too_large",
                "Request body exceeds the 16 KiB limit.".into(),
            )
        } else {
            ApiError(
                StatusCode::BAD_REQUEST,
                "invalid_json",
                "Request body must be valid JSON with show_id and seats.".into(),
            )
        }
    })?;

    if request.show_id.is_empty() || request.show_id.len() > 64 {
        return Err(ApiError(
            StatusCode::BAD_REQUEST,
            "invalid_show_id",
            "The show ID must contain between 1 and 64 bytes.".into(),
        ));
    }
    if request.seats.len() > 8 || request.seats.iter().any(|seat| seat.len() > 4) {
        return Err(ApiError(
            StatusCode::BAD_REQUEST,
            "invalid_seat_selection",
            "A demo booking may contain at most 8 seat IDs, each no longer than 4 bytes.".into(),
        ));
    }

    let mut store = state.store.lock().await;
    let booking_number = store.next_booking_number;
    let booking_id = format!("demo-{booking_number:06}");

    let booking = store
        .shows
        .get_mut(&request.show_id)
        .ok_or_else(|| {
            ApiError(
                StatusCode::NOT_FOUND,
                "show_not_found",
                "Show not found.".into(),
            )
        })?
        .book(booking_id, request.seats)?;

    store.next_booking_number += 1;
    Ok((StatusCode::CREATED, Json(booking)))
}

fn seed_store() -> Store {
    let show = Show::new(
        "show-001",
        "The Last Horizon (Demo)",
        "Grand Cinemas (Demo)",
        "2026-12-14T10:30:00+05:30",
        180,
        vec!['A', 'B', 'C', 'D', 'E', 'F'],
        8,
    );

    Store {
        shows: HashMap::from([(show.summary().id.clone(), show)]),
        next_booking_number: 1,
    }
}
