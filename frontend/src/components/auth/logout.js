import {AuthUtils} from "../../utils/auth-utils";
import {HttpUtils} from "../../utils/http-utils";

export class Logout {
    constructor(openNewRoute) {

        console.log('logout')
        this.openNewRoute = openNewRoute;

        this.logout().then();

    }

    async logout() {

        // const result = await HttpUtils.request('/logout', 'POST', {
        await HttpUtils.request('/logout', 'POST', {
            refreshToken: AuthUtils.getAuthInfo(AuthUtils.refreshTokenKey)
        });

        AuthUtils.removeAuthInfo();
        this.openNewRoute('/login');

    }
}



























