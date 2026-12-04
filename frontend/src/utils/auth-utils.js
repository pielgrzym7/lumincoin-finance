import config from "../config/config";

export class AuthUtils {
    static accessTokenKey = 'accessToken';
    static refreshTokenKey = 'refreshToken';
    static userInfoTokenKey = 'userInfo';


    static setAuthInfo(accessToken = null, refreshToken = null, userInfo = null) {
        if (accessToken) {
            localStorage.setItem(this.accessTokenKey, accessToken);
        }
        if (refreshToken) {
            localStorage.setItem(this.refreshTokenKey, refreshToken);
        }
        if (userInfo) {
            localStorage.setItem(this.userInfoTokenKey, JSON.stringify(userInfo));
        }
    }


    static removeAuthInfo() {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.userInfoTokenKey);
    }

    static getAuthInfo(key = null) {
        if (key && [this.accessTokenKey, this.refreshTokenKey, this.userInfoTokenKey].includes(key)) {
            return localStorage.getItem(key);

        } else {
            //Отдадим все данные
            return {
                [this.accessTokenKey]: localStorage.getItem(this.accessTokenKey),
                [this.refreshTokenKey]: localStorage.getItem(this.refreshTokenKey),
                [this.userInfoTokenKey]: localStorage.getItem(this.userInfoTokenKey),
            }
        }
    }

    //
    // static noAccessRefreshTokens () {
    //     if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)) {
    //         // if (AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || AuthUtils.getAuthInfo(AuthUtils.userInfoTokenKey)) {
    //         // return result.redirect = '/login';;
    //         return this.openNewRoute('/');
    //
    //     }
    // }

    // static async updateRefreshToken() {
    //
    //     let result = false;//т.е. не получилось обновить токен
    //     const refreshToken = this.getAuthInfo(this.refreshTokenKey);
    //     if (refreshToken) {
    //         const response = await fetch(config.api + '/refresh', {
    //             method: 'POST',
    //             headers: {
    //                 'Content-type': 'application/json',
    //                 'Accept': 'application/json',
    //             },
    //             body: JSON.stringify({refreshToken: refreshToken}) //Рефреш токен получили из локал стораге
    //         });
    //
    //
    //         if (response && response.status === 200) {
    //             //Токен преобразуем в json
    //             const tokens2 = await response.json(); //в tokens у нас будет объект (из ответа от сервера), состоящий из полей: accessToken, refreshToken, userId.
    //             if (tokens2 && !tokens2.error) {
    //                 //новую пару токен устанавливаем в  setAuthInfo в локал стораге
    //                 this.setAuthInfo(tokens2.tokens.accessToken, tokens2.tokens.refreshToken);
    //                 result = true;
    //             }
    //         }
    //     }
    //     if (!result) {
    //         this.removeAuthInfo();
    //     }
    //
    //
    //     return result;
    //
    // }

}