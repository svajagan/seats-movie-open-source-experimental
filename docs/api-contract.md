# Rust booking API contract

This document describes the current loopback-only demo API. It is not a production reservation contract.

Base URL: `http://127.0.0.1:3000`

## Endpoints

### `GET /health`

Returns HTTP 200:

```json
{"status":"ok","service":"booking-api"}
```

### `GET /api/shows`

Returns HTTP 200 with an array of show summaries:

```json
[{
  "id":"show-001",
  "movie_title":"The Last Horizon (Demo)",
  "theatre_name":"Grand Cinemas (Demo)",
  "starts_at":"2026-12-14T10:30:00+05:30",
  "price_inr":180
}]
```

### `GET /api/shows/{show_id}/seats`

Returns HTTP 200:

```json
{
  "show_id":"show-001",
  "seats":[{"id":"A1","available":true},{"id":"A2","available":false}]
}
```

An unknown show returns HTTP 404 with the common error envelope below and code `show_not_found`.

### `POST /api/bookings`

Request JSON:

```json
{"show_id":"show-001","seats":["A1","A2"]}
```

Success returns HTTP 201:

```json
{
  "id":"demo-000001",
  "show_id":"show-001",
  "seats":["A1","A2"],
  "total_price_inr":360
}
```

The server calculates the total from the show price; clients must not submit a price. The API accepts at most eight seat IDs, each no longer than four bytes, and show IDs between 1 and 64 bytes. The request body limit is 16 KiB.

## Errors

Error responses use:

```json
{"error":{"code":"seat_unavailable","message":"Seat A2 is no longer available."}}
```

| HTTP | Code | Meaning |
|---|---|---|
| 400 | `invalid_json` | Body is malformed or cannot be deserialized |
| 400 | `invalid_show_id` | Show ID is empty or exceeds 64 bytes |
| 400 | `invalid_seat_selection` | More than eight IDs or an ID exceeds four bytes |
| 400 | `empty_selection` | No seats were supplied |
| 400 | `duplicate_seat` | A seat ID occurs more than once |
| 400 | `invalid_seat` | A seat does not exist for the show |
| 404 | `show_not_found` | The requested show does not exist |
| 409 | `seat_unavailable` | At least one requested seat is already booked |

Malformed JSON is normalized to the error envelope. Axum may reject an oversized body before the handler runs; callers should treat non-2xx responses as failures and must not assume every framework rejection has the same envelope.

## Reproducible local calls

Start the API with `cargo run -p booking-api`, then:

```sh
curl -i http://127.0.0.1:3000/health
curl -i http://127.0.0.1:3000/api/shows
curl -i http://127.0.0.1:3000/api/shows/show-001/seats
curl -i -X POST http://127.0.0.1:3000/api/bookings \
  -H 'content-type: application/json' \
  --data '{"show_id":"show-001","seats":["A1","A2"]}'
```

There is no `GET /api/bookings` endpoint. The API keeps shows, booked seats and its booking counter in process memory. State resets when the process restarts. It has no authentication, durable storage, rate limiting, payment processing or real ticket issuance. It binds to loopback and must not be exposed publicly or used for real bookings.
