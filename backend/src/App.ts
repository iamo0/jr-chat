import express, { Request, Response } from "express";
import cors from "cors";
import { ChatRepository } from "./ChatRepository";

export class App {
    private readonly PORT;
    private server;
    private chatRepository;

    constructor() {
        this.PORT = process.env.APP_PORT || 4000;
        this.server = express();
        this.chatRepository = new ChatRepository();
    }

    private validateText(text: any): string | null {
        if (typeof text !== "string") {
            return `Incorrect type of field "text"`;
        } else if (text.length < 1 || text.length > 500) {
            return `The "text" is allowed in the range from 1 to 500 characters`;
        }

        return null;
    }

    public async initServer() {
        if (!process.env.PGUSER) {
            throw new Error("Server cannot be started without database credentials provided in .env file");
        }

        await this.chatRepository.connectRepository();

        this.server.use(cors());
        this.server.use(express.json());

        this.server.get("/", (req: Request, res: Response) =>{
            res.status(200).json("Server is running");
        });

        // this.server.get("/users", async (req: Request, res: Response) => {
        //     const usersResponse = await this.chatRepository.getUsers();
        //     res.status(200).send(usersResponse);
        // });

        this.server.put("/user", async (req: Request, res: Response) => {
            const {user_id, newUsername} = req.body;

            console.log(user_id);
            console.log(newUsername);

            const userUpdateResponse = await this.chatRepository.updateUser(user_id, newUsername);
            if (userUpdateResponse) {
                res.sendStatus(200);
            } else {
                res.status(500).send({
                    "error": "Update error to DB" 
                });
            }
        });

        this.server.post("/user", async (req: Request, res: Response) => {
            const { username } = req.body;

            if (!username) {
                res.status(400).send({
                    "error": "field username is obligatory", 
                })

                return;
            }

            const user = await this.chatRepository.getUserByName(username);

            if (user !== null) {
                res.status(200).send({
                    "user_id": user.user_id,
                });

                return;
            }

            const newUserResponse = await this.chatRepository.createUser(username);
            if (!newUserResponse) {
                res.status(500).send(
                    {
                        "error": "Insert error to DB" 
                    })
                return;    
            }

            const newUser = await this.chatRepository.getUserByName(username);
            if (!newUser) {
                res.status(500).send(
                    {
                        "error": "Select DB error" 
                    })
                return;    
            } 

            res.status(200).send({
                "user_id": newUser.user_id,
            });
        })

        this.server.get("/messages", async (req: Request, res: Response) => {
            const afterId = req.query.afterId as number | undefined;

            const messagesResponse = await this.chatRepository.getMessages(afterId);

            if (messagesResponse) {
                res.status(200).send(messagesResponse);
            } else {
                res.status(500).send({
                    "error": "Read DB error"
                })
            }
        });

        this.server.delete("/message", async (req: Request, res: Response) => {
            const {message_id} = req.body;
            const messageDeleteResponse = await this.chatRepository.deleteMessage(message_id);

            if (messageDeleteResponse) {
                res.sendStatus(200);
            } else {
                res.status(500).send({
                    "error": "Delete DB error"
                });
            }
        });

        this.server.post("/messages", async (req: Request, res: Response) => {
            const { user_id, text } = req.body;

            const validateTextErrorMes = this.validateText(text);

            if (validateTextErrorMes) {
                res.status(400).send({
                    message: validateTextErrorMes,
                });

                return;
            }

            const user = await this.chatRepository.getUserById(user_id);

            if (user === null) {
                res.status(401).send({
                    message: "Incorrect username",
                });

                return;
            }

            const messageCreated = await this.chatRepository.createMessage(user_id, text);
            if (messageCreated) {
                res.status(201).send({ 
                    "response": "message created"
                });
            } else {
                res.status(500).send({
                    "error": "Insert error to DB"
                });
            }
        });

        this.server.listen(this.PORT, () => {
            console.log(`[server]: Server is running at http://localhost:${this.PORT}`);
        });
    }

    public async disconnectRepository() {
        await this.chatRepository.disconnectRepository();
    }
}