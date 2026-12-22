import config from "../config/config";
import {LoginResponseType} from "../types/login-response.type";

export class AuthUtils {
    public static accessTokenKey = 'accessToken';
    public static refreshTokenKey = 'refreshToken';
    public static userInfoTokenKey = 'userInfo';

    public static setAuthInfo(
        accessToken: string | null = null,
        refreshToken: string | null = null,
        userInfo: unknown = null
    ): void {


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


    public static removeAuthInfo(): void {
        localStorage.removeItem(this.accessTokenKey);
        localStorage.removeItem(this.refreshTokenKey);
        localStorage.removeItem(this.userInfoTokenKey);
    }

    public static getAuthInfo(key: string | null = null):
        string | { [x: string]: string | null } | null {
        if (key && [this.accessTokenKey, this.refreshTokenKey, this.userInfoTokenKey].includes(key)) {
            return localStorage.getItem(key);
        } else {
            return {
                [this.accessTokenKey]: localStorage.getItem(this.accessTokenKey),
                [this.refreshTokenKey]: localStorage.getItem(this.refreshTokenKey),
                [this.userInfoTokenKey]: localStorage.getItem(this.userInfoTokenKey),
            };
        }
    }


    public static async updateRefreshToken(): Promise<LoginResponseType | boolean> {
        let result: LoginResponseType | boolean = false;//т.е. не получилось обновить токен
        const refreshToken = this.getAuthInfo(this.refreshTokenKey) as string | null;

        if (refreshToken) {
            const response: Response = await fetch(config.api + '/refresh', {
                method: 'POST',
                headers: {
                    'Content-type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({refreshToken: refreshToken}) //Рефреш токен получили из локал стораге
            });


            if (response && response.status === 200) {
                //Токен преобразуем в json
                const tokens2 = await response.json();
                if (tokens2 && !tokens2.error) {
                    //новую пару токен устанавливаем в  setAuthInfo в локал стораге
                    this.setAuthInfo(tokens2.tokens.accessToken, tokens2.tokens.refreshToken);
                    // result = true;
                    result = tokens2;
                }
            }
        }
        if (!result) {
            this.removeAuthInfo();
        }

        return result;

    }


}