import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import amqp from "amqplib";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

let rabbitmq_channel;
let rabbitmq_connection;
const RABBITMQ_URL = process.env.RABBITMQ_URL;

const queueList = [
  {
    name: process.env.EMAIL_QUEUE_NAME,
    options: {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": "",
        "x-dead-letter-routing-key": process.env.EMAIL_DLX_QUEUE_NAME,
      },
    },
  },
  {
    name: process.env.EMAIL_DLX_QUEUE_NAME,
    options: {
      durable: true,
      arguments: {
        "x-dead-letter-exchange": "",
        "x-dead-letter-routing-key": process.env.EMAIL_QUEUE_NAME,
        "x-message-ttl": 60000, // 1 minute
      },
    },
  },
];

async function connectRabbit() {
  try {
    rabbitmq_connection = await amqp.connect(RABBITMQ_URL);
    rabbitmq_channel = await rabbitmq_connection.createChannel();
    console.log("Connected to RabbitMQ");
    for (const queue of queueList) {
      await rabbitmq_channel.assertQueue(queue.name, queue.options);
    }
  } catch (error) {
    console.error("RabbitMQ connection error:", error);
  }
}

app.get("/", (req, res) => {
  res.send("Hello, RabbitMQ with Express!");
});

app.post("/send", async (req, res) => {
  const { to, subject, body } = await req.body;
  const message = {
    to: to,
    subject: subject,
    body: body,
  };
  try {
    await rabbitmq_channel.sendToQueue(
      process.env.EMAIL_QUEUE_NAME,
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );
    res.status(200).send("Message sent to RabbitMQ");
  } catch (error) {
    console.error("Error sending message to RabbitMQ:", error);
    res.status(500).send("Error sending message to RabbitMQ");
  }
});

connectRabbit();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
