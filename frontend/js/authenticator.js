export class Authentificator {
    static login(username, user_id) {

        //Добавить проверку на пользователя в БД, когда будет подключена БД

        localStorage.setItem('chatUserId', user_id);
        localStorage.setItem('chatUserName', username);

        return true;
    }

    static logout() {
        localStorage.removeItem('chatUserName');
        localStorage.removeItem('chatUserId');
    }

    static isAuthenticated() {
        return !!localStorage.getItem('chatUserName') || !!localStorage.getItem('chatUserId');
    }
}