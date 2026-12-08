import {AuthUtils} from "./auth-utils";
import config from "../config/config";

export class CheckAuth {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        this.token().then();
        // const newTokens = await AuthUtils.updateRefreshToken();
        // if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) || !newTokens) {
        //
        //     // } else {
        //     return this.openNewRoute('/login');
        // }
    }

    async token() {
        const newTokens = await AuthUtils.updateRefreshToken();
        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) || !AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey) || !newTokens) {
            return this.openNewRoute('/login');
        }
    }

}