# Node.js RabbitMQ Project

A Node.js application demonstrating RabbitMQ message queue implementation with Express.js, featuring dead letter exchange (DLX) for handling failed messages.

## Features

- **Message Producer**: Express API endpoint to send messages to RabbitMQ
- **Message Consumer**: Background worker that processes messages from the queue
- **Dead Letter Queue (DLQ)**: Automatic retry mechanism for failed messages
- **Message TTL**: Failed messages are retried after 1 minute

## Prerequisites

- Node.js (v14 or higher)
- RabbitMQ server running locally or remotely
- npm or yarn package manager

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd node-rabbitmq
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```env
PORT=3000
RABBITMQ_URL=amqp://localhost
EMAIL_QUEUE_NAME=email_queue
EMAIL_DLX_QUEUE_NAME=email_dlx_queue
```

## Usage

### Start the Producer (API Server)

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

### Start the Consumer

In a separate terminal:

```bash
node consumer.js
```

### Send a Message

Make a POST request to `/send`:

```bash
curl -X POST http://localhost:3000/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "user@example.com",
    "subject": "Test Email",
    "body": "This is a test message"
  }'
```

## API Endpoints

### GET `/`

Health check endpoint.

**Response:**

```
Hello, RabbitMQ with Express!
```

### POST `/send`

Send a message to the RabbitMQ queue.

**Request Body:**

```json
{
  "to": "recipient@example.com",
  "subject": "Email subject",
  "body": "Email body content"
}
```

**Response:**

- `200 OK`: Message sent successfully
- `500 Internal Server Error`: Failed to send message

## Queue Configuration

### Main Queue (`email_queue`)

- **Durable**: Messages persist across RabbitMQ restarts
- **Dead Letter Exchange**: Failed messages route to DLX queue

### Dead Letter Queue (`email_dlx_queue`)

- **Durable**: Messages persist across RabbitMQ restarts
- **TTL**: 60 seconds (messages return to main queue after 1 minute)
- **Retry Logic**: Failed messages automatically retry after TTL expires

## Message Flow

1. Message sent to `email_queue`
2. Consumer processes the message
3. If message has valid `to` field → Acknowledged (removed from queue)
4. If message is invalid → Rejected (sent to `email_dlx_queue`)
5. After 60 seconds in DLX → Message returns to `email_queue` for retry

## Project Structure

```
node-rabbitmq/
├── index.js          # Express server and producer
├── consumer.js       # Message consumer worker
├── package.json      # Project dependencies
├── .env              # Environment variables (not committed)
└── README.md         # This file
```

## Dependencies

- **express**: Web framework for API server
- **amqplib**: RabbitMQ client library
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management

## Error Handling

- Connection errors are logged to console
- Failed message sends return 500 status code
- Invalid messages are automatically sent to DLX for retry

## License

ISC
