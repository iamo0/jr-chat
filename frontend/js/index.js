import { Authentificator } from "./authenticator.js";
import { CHAT_BACKEND_HOST, CHAT_BACKEND_PORT } from "./config.js";

{
  if (!Authentificator.isAuthenticated()) {
    console.log('Что-то есть');
    window.location.href = 'login.html';
    console.log('Чего-то нет');
  } else {
    document.addEventListener('DOMContentLoaded', () => {
        const chat = new Chat();
        chat.initChat();
    })
  } 

  class Chat {
    #messagesContainer;
    #formContainer;
    #formTextField;
    #formSubmitButton;
    #usernameField;
    #lastMessageId;
    #headerMenu;
    #messageTemplate;
    #currentUser;
    #modalEditName;
    #messageMenu;


    constructor() {
        this.#currentUser = { 
          username: localStorage.getItem('chatUserName'),
          userId: localStorage.getItem('chatUserId')
        }
        this.#messagesContainer = document.querySelector(".chat-container");
        this.#formContainer = document.querySelector('#message-section');
        this.#formTextField = this.#formContainer.querySelector('textarea');
        this.#formSubmitButton = this.#formContainer.querySelector("button");
        this.#usernameField = this.#formContainer.querySelector("input[name=username]");
        this.#usernameField.value = this.#currentUser.username;
        this.#headerMenu = document.querySelector('.header-menu');
        this.#messageTemplate = document.getElementById('message-template');
        this.#lastMessageId = null;
        this.#modalEditName = document.getElementById("modal-edit_name-container");
        this.#messageMenu = document.getElementById('message-menu-dialog');
        this.#setEventListeners();
    }

    initChat() {
        this.#initForm();
        this.#getMessages(() => this.#scrollToBottom());
        setInterval(() => this.#getMessages(), 3000);
    }

    #scrollToBottom() {
        this.#messagesContainer.scrollTop = this.#messagesContainer.scrollHeight;
    }

    #initForm() {
        this.#formContainer.onsubmit = (event) => {
            event.preventDefault();

            const formData = new FormData(event.target);

            const messageData = {
                user_id: this.#currentUser.userId,
                text: formData.get("text"),
            };

            this.#formTextField.disabled = true;
            this.#formSubmitButton.disabled = true;
            this.#formSubmitButton.classList.add('deactivated');

            fetch(`${CHAT_BACKEND_HOST}:${CHAT_BACKEND_PORT}/messages`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(messageData),
            })
            .then((newMessageResponse) => {
                if (!newMessageResponse.ok ) {
                  console.log(newMessageResponse.status);
                    alert('Отправка не удалась')
                    this.#formTextField.disabled = false;
                    this.#formSubmitButton.disabled = false;
                    this.#formSubmitButton.classList.remove('deactivated');
                }

                this.#formTextField.disabled = false;
                this.#formTextField.value = "";
                this.#formSubmitButton.disabled = false;
                this.#formSubmitButton.classList.remove('deactivated');
                this.#getMessages(() => this.#scrollToBottom());
            })
            //Поймать исключение
        }
    }

    #getMessages(cb) {
        const url = this.#lastMessageId
          ? `${CHAT_BACKEND_HOST}:${CHAT_BACKEND_PORT}/messages?afterId=${encodeURIComponent(this.#lastMessageId)}`
          : `${CHAT_BACKEND_HOST}:${CHAT_BACKEND_PORT}/messages`;

        fetch(url, {
          method: "GET",
        })
        .then(function (messagesResponse) {
          if (messagesResponse.status !== 200) {
            throw new Error("Couldn't get messages from server");
          }

          return messagesResponse.json();
        })
        .then((messagesList) => {
          if (messagesList.length > 0) {

            this.#lastMessageId = messagesList[messagesList.length - 1].id;
            this.#renderMessages(messagesList);
          }

          if (typeof cb === "function") {
            cb();
          }
        });
        // Поймать исключения
      }

    #renderMessages(messages) {
        for (const message of messages) {
          const messageElement = this.#messageTemplate.content.cloneNode(true).querySelector('.message');
          messageElement.dataset.user_id = message.user_id;
          messageElement.dataset.message_id = message.id;
          messageElement.classList.toggle("own-message", this.#currentUser.userId == message.user_id)
          messageElement.querySelector(".message-username").textContent = message.username;
          messageElement.querySelector(".message-content").innerText = message.text;
          messageElement.querySelector(".message-time").textContent = message.timestamp.slice(11, 16);

          this.#messagesContainer.appendChild(messageElement);
        }
    }

    #setEventListeners() {
        let headerMenuList = document.querySelector('.header-menu-list');

        const inputEditName = this.#modalEditName.querySelector(".edit_name-input");

        headerMenuList.querySelector('.edit_name').addEventListener("click", () => {
          headerMenuList.style.display = 'none';
          this.#modalEditName.classList.remove("hidden");
          inputEditName.focus();
        });

        this.#modalEditName.querySelector(".edit_name-form").addEventListener("reset", (event) => {
          event.preventDefault();
          this.#modalEditName.classList.add("hidden");
          inputEditName.value = "";
        });

        this.#modalEditName.querySelector(".edit_name-form").addEventListener("submit", (event) => {
          event.preventDefault();

          const newName = this.#modalEditName.querySelector(".edit_name-input").value.trim();
          if (newName) {
            fetch(`${CHAT_BACKEND_HOST}:${CHAT_BACKEND_PORT}/user`, {
              method: "PUT",
              headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(
                  {
                    user_id: this.#currentUser.userId, 
                    newUsername: newName
                  }),
            })
            .then((userUpdateResponse) =>{
              if (userUpdateResponse.status !== 200) {
                throw new Error("Couldn't update User from server");
              } else {
                localStorage.setItem('chatUserName', newName);
                this.#currentUser.username = newName;
                console.log(this.#currentUser.username);
                this.#modalEditName.classList.add("hidden");
                inputEditName.value = "";
              }
            })
            // Поймать исключения
            
          } else {
            alert("Name cannot be empty.");
          }
        });

        this.#headerMenu.addEventListener('click', () => {
            headerMenuList.style.display = 'block';
        });

        document.addEventListener('click', (event) => {
            if (!headerMenuList.contains(event.target) && !this.#headerMenu.contains(event.target)) {
                headerMenuList.style.display = 'none';
            }

            if (!this.#messageMenu.contains(event.target) && !event.target.closest('.message-menu')) {
              this.#messageMenu.classList.add('hidden');
            }
        });

        headerMenuList.querySelector('.logout').addEventListener('click', () => {
            Authentificator.logout();
            window.location.href = 'login.html';
        })

        this.#formTextField.addEventListener('input', () => {
            this.#formTextField.style.height = 'auto';
            this.#formTextField.style.height = this.#formTextField.scrollHeight + 'px';

            if (!this.#formTextField.value) {
                this.#formSubmitButton.classList.add('deactivated');
                this.#formSubmitButton.disabled = true;
            } else {
                this.#formSubmitButton.classList.remove('deactivated');
                this.#formSubmitButton.disabled = false;
            }
        });

        this.#messagesContainer.addEventListener('click', (e) => {
            const menuMessage = e.target.closest('.message-menu');
            if (!menuMessage) return;

            const message =  menuMessage.closest('.message');
            if (!message) return;

            if(this.#currentUser.userId !== message.dataset.user_id) return;

            const messageRect = message.getBoundingClientRect();
            const containerRect = this.#messagesContainer.getBoundingClientRect();
            const isInTopHalf = messageRect.top < (containerRect.top + containerRect.height / 2);

            const top = isInTopHalf
              ? messageRect.bottom + 3 + window.scrollY
              : messageRect.top - 40 - 3 + window.scrollY;

            const rightOffset = document.body.clientWidth - messageRect.right;

            this.#messageMenu.style.top = `${top}px`;
            this.#messageMenu.style.right = `${rightOffset}px`;
            this.#messageMenu.style.left = 'unset';
            this.#messageMenu.dataset.message_id = message.dataset.message_id;

            this.#messageMenu.classList.remove('hidden');
        });

        let optionDelete = document.querySelector('.option-delete');

        optionDelete.addEventListener('click', () => {
          let messageIdDel = optionDelete.parentElement.dataset.message_id;

          fetch(`${CHAT_BACKEND_HOST}:${CHAT_BACKEND_PORT}/message`, {
              method: "DELETE",
              headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(
                  {
                    message_id: messageIdDel, 
                  }),
            })
            .then((userUpdateResponse) =>{
              if (userUpdateResponse.status !== 200) {
                throw new Error("Couldn't delete message from server");
              } else {
                optionDelete.parentElement.dataset.message_id = 0;
                this.#messagesContainer.querySelector(`[data-message_id="${messageIdDel}"]`).remove();
                this.#messageMenu.classList.add('hidden');
              }
            })
            // Поймать исключения
        })
    }
  }
}