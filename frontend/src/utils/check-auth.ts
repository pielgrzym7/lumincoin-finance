import {AuthUtils} from "./auth-utils";
import {LoginResponseType} from "../types/login-response.type";

export class CheckAuth {
    public openNewRoute: (route: string) => void;

    constructor(openNewRoute: (route: string) => void) {
        this.openNewRoute = openNewRoute;
        this.token().then();
    }

    async token(): Promise<void> {
        const newTokens: LoginResponseType | boolean = await AuthUtils.updateRefreshToken();
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) || !newTokens) {
            return this.openNewRoute('/login');
        }
    }

}

