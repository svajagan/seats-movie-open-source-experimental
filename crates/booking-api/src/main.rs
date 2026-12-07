use std::net::SocketAddr;

#[tokio::main]
async fn main() {
    // Keep the demo API loopback-only. Public hosting requires a separately
    // reviewed architecture with authentication and durable transactional state.
    let address = SocketAddr::from(([127, 0, 0, 1], 3000));
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .expect("bind API listener");
    println!("Booking API listening on http://{address}");
    axum::serve(listener, booking_api::app())
        .await
        .expect("serve API");
}
