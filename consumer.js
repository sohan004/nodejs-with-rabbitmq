import dotenv from "dotenv";
import amqp from "amqplib";
dotenv.config();

let rabbitmq_channel;
let rabbitmq_connection;
const RABBITMQ_URL = process.env.RABBITMQ_URL;
const EMAIL_QUEUE_NAME = process.env.EMAIL_QUEUE_NAME;
const EMAIL_DLX_QUEUE_NAME = process.env.EMAIL_DLX_QUEUE_NAME;

console.log("Consumer starting...", EMAIL_QUEUE_NAME, EMAIL_DLX_QUEUE_NAME);

async function connectRabbit() {
  try {
    rabbitmq_connection = await amqp.connect(RABBITMQ_URL);
    rabbitmq_channel = await rabbitmq_connection.createChannel();
    await rabbitmq_channel.assertQueue(EMAIL_QUEUE_NAME, {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": "",
        "x-dead-letter-routing-key": EMAIL_DLX_QUEUE_NAME,
      },
    });
    rabbitmq_channel.consume(
      EMAIL_QUEUE_NAME,
      (msg) => {
        if (msg !== null) {
          const messageContent = JSON.parse(msg.content.toString());
          console.log("Received message:", messageContent);
          if (messageContent?.to) {
            rabbitmq_channel.ack(msg); // Acknowledge message
          } else {
            rabbitmq_channel.nack(msg, false, false); // Send to DLX
          }
        }
      },
      { noAck: false }
    );
    console.log("Connected to RabbitMQ and consuming messages...");
  } catch (error) {
    console.error("RabbitMQ connection error:", error);
  }
}

connectRabbit();
