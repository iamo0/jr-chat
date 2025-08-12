import { Authentificator } from "./authenticator.js";
import { CHAT_BACKEND_HOST, CHAT_BACKEND_PORT } from "./config.js";

{ 
    if (Authentificator.isAuthenticated()) {
        window.location.href = 'index.html';
    }
    
    document.addEventListener('DOMContentLoaded', () => {
        let inputUserName = document.querySelector('.username-input')
        let btnLogin = document.querySelector('.btn-login');
        let authForm = document.querySelector('.authorization-form');

        inputUserName.addEventListener('input', () => {
            btnLogin.disabled = !inputUserName.value;
        })

        authForm.addEventListener('submit', (event) => {
            event.preventDefault();

            // if (Authentificator.login(inputUserName.value)) {
            //     window.location.href = 'index.html';
            // } else {
            //     alert('Неверный логин или пароль');
            // }

            const messageData = {
                username: inputUserName.value,
            };
            //Перенести запрос в Authentificator.login
            fetch(`${CHAT_BACKEND_HOST}:${CHAT_BACKEND_PORT}/user`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(messageData),
            })
            .then(async (userResponse) => {
                if (!userResponse.ok ) {
                    console.log(userResponse.status);
                } else {
                    const {user_id} = await userResponse.json();
                    Authentificator.login(inputUserName.value, user_id);
                    window.location.href = 'index.html';
                }
            }); 
        })
    })
}

