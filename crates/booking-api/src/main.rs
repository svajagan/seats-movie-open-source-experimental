use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use booking_domain::{Booking, BookingError, SeatMap, Show, ShowSummary};
use serde::Deserialize;
use std::{collections::HashMap, net::SocketAddr, sync::Arc};
use tokio::sync::Mutex;

#[derive(Clone)]
struct AppState {
    store: Arc<Mutex<Store>>,
}

struct Store {
    shows: HashMap<String, Show>,
    bookings: Vec<Booking>,
    next_booking_number: u64,
}

#[derive(Debug, Deserialize)]
struct CreateBookingRequest {
    show_id: String,
    seats: Vec<String>,
}

#[derive(Debug)]
struct ApiError(StatusCode, String);

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.0, self.1).into_response()
    }
}

impl From<BookingError> for ApiError {
    fn from(error: BookingError) -> Self {
        let status = match &error {
            BookingError::SeatUnavailable(_) => StatusCode::CONFLICT,
            BookingError::EmptySelection
            | BookingError::DuplicateSeat(_)
            | BookingError::InvalidSeat(_) => StatusCode::BAD_REQUEST,
        };
        Self(status, error.to_string())
    }
}

#[tokio::main]
async fn main() {
    let state = AppState {
        store: Arc::new(Mutex::new(seed_store())),
    };
    let app = Router::new()
        .route("/health", get(health))
        .route("/api/shows", get(list_shows))
        .route("/api/shows/:show_id/seats", get(get_seats))
        .route("/api/bookings", get(list_bookings).post(create_booking))
        .with_state(state);

    let address = SocketAddr::from(([0, 0, 0, 0], 3000));
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .expect("bind API listener");
    println!("Booking API listening on http://{address}");
    axum::serve(listener, app).await.expect("serve API");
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
    let show = store
        .shows
        .get(&show_id)
        .ok_or_else(|| ApiError(StatusCode::NOT_FOUND, "Show not found.".into()))?;
    Ok(Json(show.seat_map()))
}

async fn list_bookings(State(state): State<AppState>) -> Json<Vec<Booking>> {
    let store = state.store.lock().await;
    Json(store.bookings.clone())
}

async fn create_booking(
    State(state): State<AppState>,
    Json(request): Json<CreateBookingRequest>,
) -> Result<(StatusCode, Json<Booking>), ApiError> {
    let mut store = state.store.lock().await;
    let booking_number = store.next_booking_number;
    let booking_id = format!("demo-{booking_number:06}");

    let booking = store
        .shows
        .get_mut(&request.show_id)
        .ok_or_else(|| ApiError(StatusCode::NOT_FOUND, "Show not found.".into()))?
        .book(booking_id, request.seats)?;

    store.next_booking_number += 1;
    store.bookings.push(booking.clone());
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
        bookings: Vec::new(),
        next_booking_number: 1,
    }
}
