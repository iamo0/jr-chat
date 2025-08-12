import { App } from "./App";

{
  const app: App = new App();
  app.initServer();

  process.on("exit", async function () {
    await app.disconnectRepository;
  });
}

// import express, { Request, Response } from "express";
// import cors from "cors";
// import { Client } from "pg";

// type User = {
//   "user_id": number,
//   "username": string,
// };

// type Message = {
//   "id": number,
//   "username": string | null,
//   "text": string,
//   "timestamp": string,
// };

// const pgClient = new Client();

// const server = express();
// const PORT = process.env.APP_PORT || 4000;

// const messages:Message[] = [];

// function* infiniteSequence() {
//   let i = 0;
//   while (true) {
//     yield ++i;
//   }
// }

// const idIterator = infiniteSequence();

// server.use(cors());
// server.use(express.json());

// server.get("/", function(req: Request, res: Response) {
//   res.status(200).json("Server is running");
// });

// server.get("/messages", function(req: Request, res: Response) {


//   const after = req.query.after as string | undefined;
  
//   let messagesForSend = [...messages];

//   if (after) {
//     const afterTime = new Date(after).getTime();
//     messagesForSend = messagesForSend.filter((m) => new Date(m.timestamp).getTime() > afterTime);
//   }

//   res.status(200).json(messagesForSend);
// });

// server.post("/messages", function(req: Request, res: Response) {
//   const { username, text } = req.body;


//   const errors:string = [validateUsername(username), validateText(text)]
//     .filter(error => error !== null)
//     .join(', ');

//   if (errors) {
//     res.status(400).json({
//       errorMessage: errors
//     })

//     return;
//   }

//   const newMessage = {
//     id: idIterator.next().value as number,
//     text,
//     timestamp: new Date().toISOString(),
//     username,
//   };

//   messages.push(newMessage);

//   res.status(201).send(newMessage);
// });

// function validateUsername(username: any): string | null{
//   if (typeof username !== "string") {
//     return `Incorrect type of field "username"`;
//   } else if (username.length < 2 || username.length > 50) {
//     return `The "username" is allowed in the range from 2 to 50 characters`;
//   }

//   return null;
// }

// function validateText(text: any): string | null {
//   if (typeof text !== "string") {
//     return `Incorrect type of field "text"`;
//   } else if (text.length < 1 || text.length > 500) {
//     return `The "text" is allowed in the range from 1 to 500 characters`;
//   }

//   return null;
// }

// server.listen(PORT, function() {
//   console.log(`[server]: Server is running at http://localhost:${PORT}`);
// });



// async function initServer() {
//   if (!process.env.PGUSER) {
//     throw new Error("Server cannot be started without database credentials provided in .env file");
//   }

//   server.use(cors());
//   server.use(express.json());
// }