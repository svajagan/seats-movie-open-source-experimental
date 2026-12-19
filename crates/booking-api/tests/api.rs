use axum::{
    body::{to_bytes, Body},
    http::{Method, Request, StatusCode},
    Router,
};
use booking_api::app;
use serde_json::{json, Value};
use tower::ServiceExt;

async fn send(
    router: Router,
    method: Method,
    uri: &str,
    body: Option<String>,
) -> axum::response::Response {
    let mut builder = Request::builder().method(method).uri(uri);
    if body.is_some() {
        builder = builder.header("content-type", "application/json");
    }
    router
        .oneshot(builder.body(Body::from(body.unwrap_or_default())).unwrap())
        .await
        .unwrap()
}

async fn json_body(response: axum::response::Response) -> Value {
    let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    serde_json::from_slice(&bytes).unwrap()
}

fn booking(show_id: &str, seats: &[&str]) -> String {
    json!({ "show_id": show_id, "seats": seats }).to_string()
}

#[tokio::test]
async fn health_shows_and_seat_map_endpoints_return_expected_shapes() {
    let response = send(app(), Method::GET, "/health", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(
        json_body(response).await,
        json!({"status":"ok","service":"booking-api"})
    );

    let response = send(app(), Method::GET, "/api/shows", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let shows = json_body(response).await;
    assert_eq!(shows[0]["id"], "show-001");
    assert_eq!(shows[0]["price_inr"], 180);

    let response = send(app(), Method::GET, "/api/shows/show-001/seats", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let seats = json_body(response).await;
    assert_eq!(seats["show_id"], "show-001");
    assert_eq!(seats["seats"].as_array().unwrap().len(), 48);
    assert_eq!(seats["seats"][0], json!({"id":"A1","available":true}));
}

#[tokio::test]
async fn unknown_show_returns_stable_not_found_error() {
    let response = send(app(), Method::GET, "/api/shows/missing/seats", None).await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["error"]["code"], "show_not_found");
}

#[tokio::test]
async fn valid_booking_uses_server_price_and_returns_created() {
    let response = send(
        app(),
        Method::POST,
        "/api/bookings",
        Some(booking("show-001", &["A1", "A2"])),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let value = json_body(response).await;
    assert_eq!(value["id"], "demo-000001");
    assert_eq!(value["seats"], json!(["A1", "A2"]));
    assert_eq!(value["total_price_inr"], 360);
}

#[tokio::test]
async fn malformed_json_has_a_stable_error_envelope() {
    let response = send(
        app(),
        Method::POST,
        "/api/bookings",
        Some("{not-json".into()),
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let value = json_body(response).await;
    assert_eq!(value["error"]["code"], "invalid_json");
    assert!(value["error"]["message"].is_string());
}

#[tokio::test]
async fn oversized_body_is_rejected_before_booking() {
    let body = " ".repeat(16 * 1024 + 1);
    let response = send(app(), Method::POST, "/api/bookings", Some(body)).await;
    // Axum's DefaultBodyLimit rejects oversized extractor bodies with 413.
    assert_eq!(response.status(), StatusCode::PAYLOAD_TOO_LARGE);
    assert_eq!(
        json_body(response).await["error"]["code"],
        "request_too_large"
    );
}

#[tokio::test]
async fn invalid_show_id_and_selection_bounds_are_rejected() {
    let response = send(
        app(),
        Method::POST,
        "/api/bookings",
        Some(booking("", &["A1"])),
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(
        json_body(response).await["error"]["code"],
        "invalid_show_id"
    );

    let too_many: Vec<&str> = vec!["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "B1"];
    let response = send(
        app(),
        Method::POST,
        "/api/bookings",
        Some(booking("show-001", &too_many)),
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(
        json_body(response).await["error"]["code"],
        "invalid_seat_selection"
    );

    let response = send(
        app(),
        Method::POST,
        "/api/bookings",
        Some(booking("show-001", &["A1234"])),
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(
        json_body(response).await["error"]["code"],
        "invalid_seat_selection"
    );
}

#[tokio::test]
async fn empty_duplicate_and_unknown_seats_have_stable_errors() {
    for (seats, code) in [
        (vec![], "empty_selection"),
        (vec!["A1", "A1"], "duplicate_seat"),
        (vec!["Z9"], "invalid_seat"),
    ] {
        let response = send(
            app(),
            Method::POST,
            "/api/bookings",
            Some(booking("show-001", &seats)),
        )
        .await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
        assert_eq!(json_body(response).await["error"]["code"], code);
    }
}

#[tokio::test]
async fn rejected_mixed_booking_does_not_partially_reserve_available_seats() {
    let router = app();
    let first = send(
        router.clone(),
        Method::POST,
        "/api/bookings",
        Some(booking("show-001", &["A1"])),
    )
    .await;
    assert_eq!(first.status(), StatusCode::CREATED);

    let rejected = send(
        router.clone(),
        Method::POST,
        "/api/bookings",
        Some(booking("show-001", &["A2", "A1"])),
    )
    .await;
    assert_eq!(rejected.status(), StatusCode::CONFLICT);
    assert_eq!(
        json_body(rejected).await["error"]["code"],
        "seat_unavailable"
    );

    let inventory = send(router, Method::GET, "/api/shows/show-001/seats", None).await;
    let seats = json_body(inventory).await;
    assert_eq!(seats["seats"][0]["available"], false);
    assert_eq!(seats["seats"][1]["available"], true);
}

#[tokio::test]
async fn list_all_bookings_endpoint_is_not_exposed() {
    let response = send(app(), Method::GET, "/api/bookings", None).await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
}
