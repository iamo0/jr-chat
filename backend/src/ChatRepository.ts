import { Client } from "pg";

type User = {
  "user_id": number,
  "username": string,
};

type Message = {
  "id": number,
  "user_id": number | null,
  "username": string | null,
  "text": string,
  "timestamp": string,
};

export class ChatRepository {
    private pgClient;

    constructor() {
        this.pgClient = new Client();
    }

    async getUsers() {
        const usersResponse = await this.pgClient.query("SELECT * FROM users");
        return usersResponse.rows as User[];
    }

    async getUserById(userId: number) {

        let usersResponse;

        try {
            usersResponse = await this.pgClient.query(
            `SELECT * 
                FROM users 
                    WHERE user_id = $1::integer
                LIMIT 1`, [userId]);

            if (usersResponse.rows.length > 0) {
                return usersResponse.rows[0] as User;
            }

            return null;
        } catch(error) {
            console.error(error);
            console.dir(usersResponse, {
                depth: 10
            });

            return null;
        }   
    }

    async getUserByName(username: string) {
        let usersResponse
        try {
            usersResponse = await this.pgClient.query(
                `SELECT * 
                    FROM users 
                        WHERE username = $1::text
                    LIMIT 1`, [username]);

            if (usersResponse.rows.length > 0) {
                return usersResponse.rows[0] as User;
            }

            return null;
        } catch (error) {
            console.error(error);
            console.dir(usersResponse, {
                depth: 10
            });

            return null;
        }
    }

    async updateUser(userId: number, newUsername:string) {
        let userUpdateResponse;

        try {
            userUpdateResponse = await this.pgClient.query(
            `UPDATE users
                SET username = $1::text
                WHERE user_id = $2::integer`, [newUsername, userId]
            );

            console.log(userUpdateResponse);

            if (userUpdateResponse.rowCount === 0) {
                return false;
            } else {
                return true;
            }
        } catch(error) {
            console.error(error);
            console.dir(userUpdateResponse, {
                depth: 10
            });

            return false;
        }   
    }

    async createUser(username: string) {

        let newUserResponse;

        try{
            newUserResponse = await this.pgClient.query(
                `INSERT INTO users(username) 
                    VALUES ( $1::text)`, 
                    [username]
                );
            
            if (newUserResponse.rowCount === 0) {
                return false;
            } else {
                return true;
            }
        } catch(error) {
            console.error(error);
            console.dir(newUserResponse, {
                depth: 10
            });

            return false;
        }

        
    }

    async deleteMessage(message_id: number) {

        let deleteMessageResponse;

        try {
            const deleteMessageResponse = await this.pgClient.query(
                `DELETE FROM messages
                    WHERE message_id = $1::integer`, [message_id]
            );

            if (deleteMessageResponse.rowCount === 0) {
                return false;
            } else {
                return true;
            }
        } catch(error) {
            console.error(error);
            console.dir(deleteMessageResponse, {
                depth: 10
            });
            return false;
        }
    }

    async getMessages(afterId?: number | undefined) {

        let messagesResponse;

        try {
            let query = 
                `SELECT
                    messages.message_id AS id,
                    users.user_id,
                    users.username      AS username,
                    messages.text       AS text,
                    messages.created_at AS timestamp
                FROM messages
                    LEFT JOIN users 
                        ON messages.user_id = users.user_id
                        WHERE messages.message_id > $1 ORDER BY messages.created_at ASC`;
            
            messagesResponse = await this.pgClient.query(query, [afterId ?? 0]);

            return messagesResponse.rows as Message[];
        } catch (error) {
            console.error(error);
            console.dir(messagesResponse, {
                depth: 10
            });
            
            return null;
        }       
    }

    async createMessage(userId: number, text: string) {
        let newMessageResponse;

        try {
            newMessageResponse = await this.pgClient.query(
                `INSERT INTO messages(
                    text,
                    user_id) 
                VALUES 
                    ($1::text, 
                     $2::integer)`, [text, userId]);

            return true;
        } catch (err) {
            console.error(err);
            console.dir(newMessageResponse, {
                depth: 10
            });

            return false;
        }
    }

    async connectRepository() {
        await this.pgClient.connect();
    }

    async disconnectRepository() {
        await this.pgClient.end();
    }
}