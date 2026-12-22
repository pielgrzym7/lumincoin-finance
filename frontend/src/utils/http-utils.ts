import config from "../config/config";
import {AuthUtils} from "./auth-utils";
import {ResultResponseType} from "../types/result-response.type";
import {LoginResponseType} from "../types/login-response.type";

export class HttpUtils {
    public static async request<T>(url: string, method: string = 'GET', useAuth: boolean = true, body: any = null): Promise<ResultResponseType<T> | null> {
        const result: ResultResponseType<any> = {
            error: false,
            response: null,
        };

        const params: any = {
            method: method,
            headers: {
                'Content-type': 'application/json',
                'Accept': 'application/json',
            },
        };


        let token: string | null = null;
        if (useAuth) {
            const tokenInfo: string | {
                [x: string]: string | null
            } | null = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
            if (typeof tokenInfo === 'string') {
                token = tokenInfo;
            }

            if (token !== null && token !== '') {
                params.headers['x-auth-token'] = token;
            }
        }

        if (body) {
            params.body = JSON.stringify(body)
        }

        // let response = null;
        let response: Response;
        try {
            response = await fetch(config.api + url, params);
            result.response = await response.json();
        } catch (e) {
            result.error = true;
            return result;
        }

        if (response.status < 200 || response.status >= 300) {
            result.error = true;

            if (useAuth && response.status === 401) {
                if (!token) {
                    //1 - токена нет
                    result.redirect = '/login';
                } else {
                    //2 - токен устарел/невалидный (надо обновить)
                    const updateTokenResult: LoginResponseType | boolean = await AuthUtils.updateRefreshToken();
                    if (updateTokenResult) {
                        // запрос повторно
                        return this.request<T>(url, method, useAuth, body);
                    } else {
                        result.redirect = '/login';

                    }
                }
            }

        }
        return result;
    }
}


